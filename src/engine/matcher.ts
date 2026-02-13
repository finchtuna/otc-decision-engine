/**
 * Symptom Matcher
 *
 * Matches user's free-text symptom description to conditions in the database.
 * Uses Claude API to interpret symptoms, then matches against
 * common_search_terms and real_world_phrases.
 */

import type { Condition, OTCDatabase } from "../types/database";

export interface MatchResult {
  condition: Condition;
  confidence: number; // 0-1
  matchedTerms: string[];
}

/**
 * Match user symptoms to database conditions.
 *
 * Flow:
 * 1. Use Claude API to normalize symptom description into search terms
 * 2. Score each condition by term overlap with common_search_terms + real_world_phrases
 * 3. Return ranked matches above confidence threshold
 * 4. If no match or ambiguous, return empty/multiple for clarification
 */
export async function matchSymptoms(
  symptomText: string,
  database: OTCDatabase
): Promise<MatchResult[]> {
  // TODO: Implement
  // 1. Call Claude API to extract normalized symptom terms
  // 2. Score against database conditions
  // 3. Return ranked results
  throw new Error("Not implemented");
}

/**
 * Score a condition against normalized search terms.
 * Checks both common_search_terms and real_world_phrases.
 */
export function scoreCondition(
  condition: Condition,
  normalizedTerms: string[]
): number {
  // TODO: Implement term matching and scoring
  throw new Error("Not implemented");
}
