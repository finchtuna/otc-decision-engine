/**
 * Claude API Integration
 *
 * Uses Anthropic Claude for symptom interpretation ONLY.
 * The LLM NEVER generates clinical content — it translates
 * user input into terms the database engine can match.
 */

import Anthropic from "@anthropic-ai/sdk";
import {
  SYMPTOM_MATCHING_PROMPT,
  RECOMMENDATION_FORMATTING_PROMPT,
} from "./prompts.js";

export interface SymptomInterpretation {
  /** Normalized symptom terms for database matching */
  normalizedTerms: string[];
  /** Body system/category hint */
  suggestedCategory?: string;
  /** User's primary complaint in clinical terms */
  primaryComplaint: string;
  /** Additional context extracted */
  context?: string;
}

const MODEL = "claude-sonnet-4-5-20250929";

function getClient(): Anthropic {
  return new Anthropic(); // reads ANTHROPIC_API_KEY from env
}

/**
 * Call Claude API to interpret free-text symptoms into normalized search terms.
 *
 * CONSTRAINT: The LLM output is used ONLY for matching against the database.
 * It does not generate any clinical recommendations, dosing, or safety info.
 */
export async function interpretSymptoms(
  userSymptomText: string
): Promise<SymptomInterpretation> {
  try {
    const client = getClient();
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 512,
      system: SYMPTOM_MATCHING_PROMPT,
      messages: [{ role: "user", content: userSymptomText }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text content in API response");
    }

    const parsed = JSON.parse(textBlock.text);

    if (
      !Array.isArray(parsed.normalizedTerms) ||
      parsed.normalizedTerms.length === 0 ||
      typeof parsed.primaryComplaint !== "string"
    ) {
      throw new Error("Malformed response: missing required fields");
    }

    return {
      normalizedTerms: parsed.normalizedTerms,
      suggestedCategory: parsed.suggestedCategory,
      primaryComplaint: parsed.primaryComplaint,
      context: parsed.context,
    };
  } catch (error) {
    // Graceful fallback: tokenize the raw input so the system still works
    const terms = userSymptomText
      .toLowerCase()
      .replace(/[^a-z0-9\s'-]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 2);

    return {
      normalizedTerms: terms,
      primaryComplaint: userSymptomText,
      context: `Fallback: API unavailable (${error instanceof Error ? error.message : "unknown error"})`,
    };
  }
}

/**
 * Call Claude API to format a database-sourced recommendation conversationally.
 *
 * CONSTRAINT: The LLM receives the COMPLETE recommendation object
 * and formats it for human readability. It MUST NOT add, modify, or
 * omit any clinical information from the recommendation.
 */
export async function formatRecommendation(
  recommendationJson: string
): Promise<string> {
  try {
    const client = getClient();
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: RECOMMENDATION_FORMATTING_PROMPT,
      messages: [{ role: "user", content: recommendationJson }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text content in API response");
    }

    return textBlock.text;
  } catch {
    // Graceful fallback: return the raw JSON
    return recommendationJson;
  }
}
