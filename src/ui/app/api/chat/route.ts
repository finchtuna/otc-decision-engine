/**
 * Chat API Route — orchestrates conversation via Claude tool-use.
 * Claude acts as a pharmacist assistant, collecting patient info conversationally
 * and calling deterministic engine tools. The engine never changes.
 *
 * Uses raw fetch instead of @anthropic-ai/sdk because the SDK's HTTP client
 * is incompatible with Node.js v24 on Vercel (APIConnectionError).
 */

import { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  match,
  getTriage,
  recommend,
  buildPatientIntake,
} from "@/lib/engine-server";
import {
  type SessionState,
  type IntakeFields,
  createInitialSession,
  isIntakeComplete,
} from "./session";
import { buildSystemPrompt, TOOL_DEFINITIONS } from "./system-prompt";

const MODEL = "claude-sonnet-4-5-20250929";
const MAX_TOOL_ROUNDS = 5;
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// ── Anthropic API types (subset we need) ────────────────────────────

interface AnthropicTextBlock {
  type: "text";
  text: string;
}

interface AnthropicToolUseBlock {
  type: "tool_use";
  id: string;
  name: string;
  input: Record<string, unknown>;
}

type AnthropicContentBlock = AnthropicTextBlock | AnthropicToolUseBlock;

interface AnthropicResponse {
  content: AnthropicContentBlock[];
  stop_reason: string;
  error?: { type: string; message: string };
}

interface AnthropicMessageParam {
  role: "user" | "assistant";
  content: string | Array<Record<string, unknown>>;
}

async function callClaude(
  apiKey: string,
  system: string,
  messages: AnthropicMessageParam[],
  tools: Record<string, unknown>[]
): Promise<AnthropicResponse> {
  const resp = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system,
      tools,
      messages,
    }),
  });

  const data = await resp.json();

  if (!resp.ok) {
    const errMsg = data?.error?.message || JSON.stringify(data);
    throw new Error(`Anthropic API ${resp.status}: ${errMsg}`);
  }

  return data as AnthropicResponse;
}

export async function POST(req: NextRequest) {
  // Rate limit by IP
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const limit = checkRateLimit(`chat:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return new Response(
      JSON.stringify({ error: "Rate limited. Please wait a moment." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "API key not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: { messages: ChatMessage[]; sessionState?: SessionState };
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { messages } = body;
  let session: SessionState = body.sessionState ?? createInitialSession();

  if (
    session.phase !== "greeting" &&
    session.phase !== "collecting_intake" &&
    !isIntakeComplete(session.intake)
  ) {
    session = {
      ...session,
      phase: "collecting_intake",
      conditionMatches: undefined,
      selectedConditionId: undefined,
      selectedConditionName: undefined,
      triageQuestions: undefined,
      triageAnswers: [],
      currentTriageIndex: 0,
      recommendation: undefined,
    };
  }

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return new Response(
      JSON.stringify({ error: "Messages array required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Build Claude messages from conversation history
  const claudeMessages: AnthropicMessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Stream response
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function send(data: Record<string, unknown>) {
        controller.enqueue(encoder.encode(JSON.stringify(data) + "\n"));
      }

      try {
        let assistantText = "";
        let toolRounds = 0;
        let currentMessages = [...claudeMessages];

        // Tool-use loop: keep calling Claude until we get a text response with no tool calls
        while (toolRounds < MAX_TOOL_ROUNDS) {
          const response = await callClaude(
            apiKey,
            buildSystemPrompt(session),
            currentMessages,
            TOOL_DEFINITIONS as Record<string, unknown>[]
          );

          // Process response content blocks
          const toolUseBlocks: Array<Record<string, unknown>> = [];
          const toolResults: Array<Record<string, unknown>> = [];

          for (const block of response.content) {
            if (block.type === "text") {
              assistantText += block.text;
              // Stream text tokens
              send({ type: "token", content: block.text });
            } else if (block.type === "tool_use") {
              // Execute the tool
              const result = await executeTool(
                block.name,
                block.input,
                session
              );
              session = result.session;

              toolUseBlocks.push({
                type: "tool_use",
                id: block.id,
                name: block.name,
                input: block.input,
              });
              toolResults.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: JSON.stringify(result.output),
              });
            }
          }

          // If there were tool calls, add them to messages and continue the loop
          if (toolUseBlocks.length > 0) {
            currentMessages = [
              ...currentMessages,
              { role: "assistant" as const, content: [...toolUseBlocks] },
              { role: "user" as const, content: toolResults },
            ];
            toolRounds++;
            continue;
          }

          // No tool calls — we're done
          break;
        }

        // Send metadata (session state + recommendation if available)
        const metadata: Record<string, unknown> = { sessionState: session };
        if (session.recommendation) {
          metadata.recommendation = session.recommendation;
        }
        if (session.conditionMatches && session.phase === "confirming") {
          metadata.conditionMatches = session.conditionMatches;
        }
        send({ type: "metadata", data: metadata });
        send({ type: "done" });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unknown error occurred";
        console.error("[chat] Error:", message);
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "Transfer-Encoding": "chunked",
    },
  });
}

// ── Tool execution ──────────────────────────────────────────────────

interface ToolResult {
  session: SessionState;
  output: Record<string, unknown>;
}

async function executeTool(
  name: string,
  input: Record<string, unknown>,
  session: SessionState
): Promise<ToolResult> {
  switch (name) {
    case "update_intake":
      return handleUpdateIntake(input, session);
    case "match_conditions":
      return await handleMatchConditions(session);
    case "select_condition":
      return handleSelectCondition(input, session);
    case "submit_triage_answer":
      return handleSubmitTriageAnswer(input, session);
    case "generate_recommendation":
      return await handleGenerateRecommendation(session);
    default:
      return { session, output: { error: `Unknown tool: ${name}` } };
  }
}

function handleUpdateIntake(
  input: Record<string, unknown>,
  session: SessionState
): ToolResult {
  const updatedIntake: IntakeFields = { ...session.intake };
  let isMale = updatedIntake.sex === "male";

  if (input.ageValue !== undefined) updatedIntake.ageValue = input.ageValue as number;
  if (input.ageUnit !== undefined) updatedIntake.ageUnit = input.ageUnit as IntakeFields["ageUnit"];
  if (input.sex !== undefined) {
    updatedIntake.sex = input.sex as IntakeFields["sex"];
    isMale = updatedIntake.sex === "male";
  }
  if (input.symptomDescription !== undefined) updatedIntake.symptomDescription = input.symptomDescription as string;
  if (input.symptomDuration !== undefined) updatedIntake.symptomDuration = input.symptomDuration as string;
  if (input.currentMedications !== undefined) updatedIntake.currentMedications = input.currentMedications as string[];
  if (input.allergies !== undefined) updatedIntake.allergies = input.allergies as string[];
  if (input.pregnancyStatus !== undefined && !isMale) {
    updatedIntake.pregnancyStatus = input.pregnancyStatus as IntakeFields["pregnancyStatus"];
  }
  if (input.breastfeeding !== undefined && !isMale) {
    updatedIntake.breastfeeding = input.breastfeeding as boolean;
  }
  if (input.medicalConditions !== undefined) updatedIntake.medicalConditions = input.medicalConditions as string[];
  if (isMale) {
    updatedIntake.pregnancyStatus = "not_pregnant";
    updatedIntake.breastfeeding = false;
  }

  const newSession: SessionState = {
    ...session,
    intake: updatedIntake,
    phase: isIntakeComplete(updatedIntake) ? "exploring_symptoms" : "collecting_intake",
  };

  // If we were past exploring and intake changed, reset downstream state
  if (
    session.phase === "exploring_symptoms" ||
    session.phase === "triaging" ||
    session.phase === "confirming" ||
    session.phase === "recommendation"
  ) {
    newSession.conditionMatches = undefined;
    newSession.selectedConditionId = undefined;
    newSession.selectedConditionName = undefined;
    newSession.triageQuestions = undefined;
    newSession.triageAnswers = [];
    newSession.currentTriageIndex = 0;
    newSession.recommendation = undefined;
    newSession.phase = isIntakeComplete(updatedIntake) ? "matching" : "collecting_intake";
  }

  return {
    session: newSession,
    output: {
      success: true,
      intakeComplete: isIntakeComplete(updatedIntake),
      updatedFields: Object.keys(input),
    },
  };
}

async function handleMatchConditions(
  session: SessionState
): Promise<ToolResult> {
  if (!isIntakeComplete(session.intake)) {
    return {
      session,
      output: { error: "Intake not complete. Still need information before matching." },
    };
  }

  try {
    const symptomText = session.intake.symptomDescription!;
    const { matches, aiUsed } = await match(symptomText, true);

    // All matches above threshold — Claude sees these to pick the right one
    const MIN_CONFIDENCE = 0.20;
    const allMatches = matches
      .filter((m) => m.confidence >= MIN_CONFIDENCE)
      .map((m) => ({
        conditionId: m.condition.condition_id,
        conditionName: m.condition.condition_name,
        confidence: m.confidence,
        category: m.condition.category,
        matchedTerms: m.matchedTerms,
      }));

    // Only top 3 shown as clickable chips in the UI
    const MAX_CHIPS = 3;
    const chipMatches = allMatches.slice(0, MAX_CHIPS);

    return {
      session: {
        ...session,
        phase: "confirming",
        conditionMatches: chipMatches,
      },
      output: {
        success: true,
        aiUsed,
        allMatches,
        message:
          allMatches.length === 0
            ? "No conditions matched. The patient should consult a healthcare provider."
            : `Found ${allMatches.length} matching condition(s). Review the FULL list below and select the one that best fits what the patient described. You may select a condition that is NOT in the top 3 if it fits better based on the conversation. Call select_condition with the conditionId directly if you are confident.`,
      },
    };
  } catch (err) {
    return {
      session,
      output: {
        error: `Matching failed: ${err instanceof Error ? err.message : "unknown error"}`,
      },
    };
  }
}

function handleSelectCondition(
  input: Record<string, unknown>,
  session: SessionState
): ToolResult {
  const conditionId = input.conditionId as string;
  if (!conditionId) {
    return { session, output: { error: "conditionId is required" } };
  }

  try {
    const triage = getTriage(conditionId);
    const matchedCondition = session.conditionMatches?.find(
      (c) => c.conditionId === conditionId
    );

    return {
      session: {
        ...session,
        phase: triage.questions.length > 0 ? "triaging" : "recommendation",
        selectedConditionId: conditionId,
        selectedConditionName:
          matchedCondition?.conditionName ?? triage.conditionName,
        triageQuestions: triage.questions,
        triageAnswers: [],
        currentTriageIndex: 0,
      },
      output: {
        success: true,
        conditionName: triage.conditionName,
        totalQuestions: triage.questions.length,
        firstQuestion:
          triage.questions.length > 0 ? triage.questions[0].question : null,
        message:
          triage.questions.length > 0
            ? `Condition selected. There are ${triage.questions.length} safety screening question(s). Ask them one at a time, conversationally.`
            : "Condition selected. No triage questions needed — proceed to generate recommendation.",
      },
    };
  } catch (err) {
    return {
      session,
      output: {
        error: `Failed to load triage: ${err instanceof Error ? err.message : "unknown"}`,
      },
    };
  }
}

function handleSubmitTriageAnswer(
  input: Record<string, unknown>,
  session: SessionState
): ToolResult {
  const questionIndex = input.questionIndex as number;
  const answer = input.answer as boolean;

  if (!session.triageQuestions || session.triageQuestions.length === 0) {
    return { session, output: { error: "No triage questions loaded" } };
  }

  const question = session.triageQuestions.find(
    (q) => q.index === questionIndex
  );
  if (!question) {
    return {
      session,
      output: { error: `Invalid question index: ${questionIndex}` },
    };
  }

  const newAnswers = [
    ...session.triageAnswers,
    { questionIndex, question: question.question, answer },
  ];
  const nextIndex = session.currentTriageIndex + 1;
  const allAnswered = nextIndex >= session.triageQuestions.length;

  const nextQuestion = allAnswered
    ? null
    : session.triageQuestions[nextIndex]?.question;

  return {
    session: {
      ...session,
      triageAnswers: newAnswers,
      currentTriageIndex: nextIndex,
      phase: allAnswered ? "recommendation" : "triaging",
    },
    output: {
      success: true,
      answeredIndex: questionIndex,
      answer,
      allAnswered,
      nextQuestion,
      message: allAnswered
        ? "All triage questions answered. Now call generate_recommendation."
        : `Answer recorded. Ask the next question: "${nextQuestion}"`,
    },
  };
}

async function handleGenerateRecommendation(
  session: SessionState
): Promise<ToolResult> {
  if (!session.selectedConditionId) {
    return { session, output: { error: "No condition selected" } };
  }
  if (!isIntakeComplete(session.intake)) {
    return { session, output: { error: "Intake not complete" } };
  }

  try {
    const intake = buildPatientIntake({
      ageValue: session.intake.ageValue!,
      ageUnit: session.intake.ageUnit!,
      currentMedications: session.intake.currentMedications ?? [],
      allergies: session.intake.allergies ?? [],
      pregnancyStatus: session.intake.pregnancyStatus!,
      breastfeeding: session.intake.breastfeeding ?? false,
      medicalConditions: session.intake.medicalConditions ?? [],
      symptomDescription: session.intake.symptomDescription!,
      symptomDuration: session.intake.symptomDuration,
    });

    const triageAnswers = session.triageAnswers.map((a) => ({
      questionIndex: a.questionIndex,
      question: a.question,
      answer: a.answer,
    }));

    const recommendation = await recommend(
      intake,
      session.selectedConditionId,
      triageAnswers
    );

    const recData = recommendation as unknown as Record<string, unknown>;

    return {
      session: {
        ...session,
        phase: "recommendation",
        recommendation: recData,
      },
      output: {
        success: true,
        recommendation: recData,
        message:
          "Recommendation generated. Present the results to the patient clearly, including all safety information. Use the recommendation data — do NOT add clinical content from your own knowledge.",
      },
    };
  } catch (err) {
    return {
      session,
      output: {
        error: `Recommendation failed: ${err instanceof Error ? err.message : "unknown"}`,
      },
    };
  }
}
