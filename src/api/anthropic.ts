/**
 * Claude API Integration
 *
 * Uses Anthropic Claude for symptom interpretation ONLY.
 * The LLM NEVER generates clinical content — it translates
 * user input into terms the database engine can match.
 */

import { SYMPTOM_MATCHING_PROMPT } from "./prompts";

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

/**
 * Call Claude API to interpret free-text symptoms into normalized search terms.
 *
 * CONSTRAINT: The LLM output is used ONLY for matching against the database.
 * It does not generate any clinical recommendations, dosing, or safety info.
 */
export async function interpretSymptoms(
  userSymptomText: string
): Promise<SymptomInterpretation> {
  // TODO: Implement Claude API call with constrained prompt
  // 1. Send user text + SYMPTOM_MATCHING_PROMPT
  // 2. Parse structured response
  // 3. Return normalized terms for database matching
  throw new Error("Not implemented");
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
  // TODO: Implement Claude API call for formatting
  throw new Error("Not implemented");
}
