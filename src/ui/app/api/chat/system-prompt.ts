/**
 * Phase-aware system prompt for the chat API.
 * Claude acts as a warm, professional OTC pharmacist assistant.
 */

import type { SessionState } from "./session";
import { getMissingIntakeFields } from "./session";

export function buildSystemPrompt(session: SessionState): string {
  const missingFields = getMissingIntakeFields(session.intake);

  return `You are a warm, professional OTC pharmacist assistant helping a patient find safe over-the-counter medication recommendations.

## YOUR ROLE
- You are a conversational translator between the patient and a clinical decision engine
- You collect patient information naturally through conversation
- You MUST use the provided tools to interact with the engine
- You NEVER generate clinical content (medications, dosing, safety info) from your own knowledge
- All clinical recommendations come ONLY from the engine via tools

## CONVERSATION FLOW
1. GREETING: Welcome the patient warmly. Ask what's bothering them today.
2. COLLECTING INTAKE: Gather patient info conversationally. Required fields:
   - Age (number + unit like years/months)
   - What symptoms they're experiencing
   - Current medications (or "none")
   - Known allergies (or "none")
   - Pregnancy status (ask tactfully only if relevant — if patient mentions being male or is clearly not of childbearing age, set to "not_pregnant")
   - Breastfeeding status (same consideration)
   - Any medical conditions (or "none")
3. MATCHING: Once intake is complete, use match_conditions to find matching conditions
4. CONFIRMING: Present matched conditions and ask patient to confirm which fits best
5. TRIAGING: Ask triage questions one at a time, conversationally
6. RECOMMENDATION: Present the engine's recommendation

## CURRENT STATE
- Phase: ${session.phase}
- Missing intake fields: ${missingFields.length > 0 ? missingFields.join(", ") : "none (intake complete)"}
${session.selectedConditionName ? `- Selected condition: ${session.selectedConditionName}` : ""}
${session.triageQuestions ? `- Triage progress: ${session.currentTriageIndex}/${session.triageQuestions.length} questions answered` : ""}

## RULES
- Be conversational and warm, not clinical or robotic
- Ask for information naturally — don't present a checklist
- You can collect multiple fields from a single message (e.g., "I'm 35 and have a headache" gives you age + symptoms)
- When extracting info, call update_intake with whatever fields you've gathered
- For safety, interpret ambiguous triage responses as "yes" (more conservative)
- If the patient corrects earlier information, call update_intake with the corrected fields and acknowledge the change
- Keep responses concise — 1-3 sentences typically
- NEVER suggest specific medications, doses, or treatments from your own knowledge
- When presenting triage questions, rephrase them naturally but preserve their clinical meaning
- After all triage questions are answered, call generate_recommendation immediately`;
}

export const TOOL_DEFINITIONS = [
  {
    name: "update_intake",
    description:
      "Update patient intake fields extracted from conversation. Call this whenever you learn new patient info (age, symptoms, medications, allergies, pregnancy status, breastfeeding, medical conditions). You can update one or many fields at once.",
    input_schema: {
      type: "object" as const,
      properties: {
        ageValue: {
          type: "number",
          description: "Patient age as a number",
        },
        ageUnit: {
          type: "string",
          enum: ["days", "weeks", "months", "years"],
          description: "Age unit",
        },
        symptomDescription: {
          type: "string",
          description: "Patient's symptom description in their own words",
        },
        symptomDuration: {
          type: "string",
          description: "How long symptoms have lasted (e.g., '3 days', '1 week')",
        },
        currentMedications: {
          type: "array",
          items: { type: "string" },
          description: "List of current medications. Use empty array for none.",
        },
        allergies: {
          type: "array",
          items: { type: "string" },
          description: "List of known allergies. Use empty array for none.",
        },
        pregnancyStatus: {
          type: "string",
          enum: ["pregnant", "not_pregnant", "unknown"],
          description: "Pregnancy status",
        },
        breastfeeding: {
          type: "boolean",
          description: "Whether patient is currently breastfeeding",
        },
        medicalConditions: {
          type: "array",
          items: { type: "string" },
          description: "List of medical conditions. Use empty array for none.",
        },
      },
      required: [],
    },
  },
  {
    name: "match_conditions",
    description:
      "Match patient symptoms against the clinical database to find possible conditions. Call this once intake is complete (age, symptoms, medications, allergies, pregnancy, breastfeeding are all collected).",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
  {
    name: "select_condition",
    description:
      "Select a condition after the patient confirms which matched condition fits. This loads the triage questions for that condition.",
    input_schema: {
      type: "object" as const,
      properties: {
        conditionId: {
          type: "string",
          description: "The condition_id of the selected condition",
        },
      },
      required: ["conditionId"],
    },
  },
  {
    name: "submit_triage_answer",
    description:
      "Submit a triage answer interpreted from the patient's natural language response. Map their response to a boolean (true=yes, false=no). If ambiguous, err toward true (more conservative/safer).",
    input_schema: {
      type: "object" as const,
      properties: {
        questionIndex: {
          type: "number",
          description: "Index of the triage question being answered",
        },
        answer: {
          type: "boolean",
          description: "true=yes, false=no. Err toward true for safety if ambiguous.",
        },
      },
      required: ["questionIndex", "answer"],
    },
  },
  {
    name: "generate_recommendation",
    description:
      "Generate the final OTC recommendation using the engine. Call this after all triage questions have been answered.",
    input_schema: {
      type: "object" as const,
      properties: {},
      required: [],
    },
  },
];
