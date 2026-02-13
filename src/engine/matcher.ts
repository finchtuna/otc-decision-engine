/**
 * Symptom Matcher
 *
 * Phase 1: Deterministic keyword-based matching.
 * Scores conditions by term overlap with common_search_terms + real_world_phrases.
 * Tests inject condition IDs directly, so this is not critical-path.
 */

import type { Condition, OTCDatabase } from "../types/database.js";
import { interpretSymptoms } from "../api/anthropic.js";

export interface MatchResult {
  condition: Condition;
  confidence: number; // 0-1
  matchedTerms: string[];
}

/**
 * Match user symptoms to database conditions.
 * Phase 1: deterministic keyword matching (no Claude API).
 */
export async function matchSymptoms(
  symptomText: string,
  database: OTCDatabase
): Promise<MatchResult[]> {
  const normalizedTerms = tokenize(symptomText);
  const results: MatchResult[] = [];

  for (const condition of database.conditions) {
    const score = scoreCondition(condition, normalizedTerms);
    if (score > 0) {
      // Collect matched terms
      const allTerms = [
        ...condition.common_search_terms,
        ...(condition.real_world_phrases ?? []),
      ];
      const matchedTerms = allTerms.filter((term) =>
        normalizedTerms.some(
          (nt) =>
            nt.includes(term.toLowerCase()) ||
            term.toLowerCase().includes(nt)
        )
      );

      results.push({
        condition,
        confidence: Math.min(score, 1),
        matchedTerms,
      });
    }
  }

  // Sort by confidence descending
  results.sort((a, b) => b.confidence - a.confidence);

  return results;
}

/**
 * Score a condition against normalized search terms.
 * Checks both common_search_terms and real_world_phrases.
 */
export function scoreCondition(
  condition: Condition,
  normalizedTerms: string[]
): number {
  if (normalizedTerms.length === 0) return 0;

  const searchTerms = condition.common_search_terms.map((t) => t.toLowerCase());
  const realWorldPhrases = (condition.real_world_phrases ?? []).map((t) =>
    t.toLowerCase()
  );

  let matches = 0;
  let totalPossible = searchTerms.length + realWorldPhrases.length;
  if (totalPossible === 0) return 0;

  // Check common_search_terms (higher weight)
  for (const term of searchTerms) {
    const termWords = term.split(/\s+/);
    for (const nt of normalizedTerms) {
      if (nt === term || term.includes(nt) || nt.includes(term)) {
        matches += 2; // Higher weight for search terms
        break;
      }
      // Partial word matching
      if (termWords.some((tw) => tw === nt || nt.includes(tw) || tw.includes(nt))) {
        matches += 1;
        break;
      }
    }
  }

  // Check real_world_phrases
  for (const phrase of realWorldPhrases) {
    const phraseWords = phrase.split(/\s+/);
    for (const nt of normalizedTerms) {
      if (nt === phrase || phrase.includes(nt) || nt.includes(phrase)) {
        matches += 1.5;
        break;
      }
      if (phraseWords.some((pw) => pw === nt || nt.includes(pw) || pw.includes(nt))) {
        matches += 0.5;
        break;
      }
    }
  }

  // Normalize to 0-1 range
  const maxScore = searchTerms.length * 2 + realWorldPhrases.length * 1.5;
  return maxScore > 0 ? matches / maxScore : 0;
}

/**
 * Match symptoms using Claude API for normalization, then deterministic scoring.
 * Falls back to keyword-only matchSymptoms() if API is unavailable.
 */
export async function matchSymptomsWithAI(
  symptomText: string,
  database: OTCDatabase
): Promise<MatchResult[]> {
  const interpretation = await interpretSymptoms(symptomText);

  // If fallback kicked in, the terms are raw tokens — same as matchSymptoms
  const aiTerms = interpretation.normalizedTerms.map((t) => t.toLowerCase());

  // Combine AI-normalized terms with raw tokenization for broader matching
  const rawTokens = tokenize(symptomText);
  const allTerms = [...new Set([...aiTerms, ...rawTokens])];

  const results: MatchResult[] = [];

  for (const condition of database.conditions) {
    const score = scoreCondition(condition, allTerms);
    if (score > 0) {
      const allSearchTerms = [
        ...condition.common_search_terms,
        ...(condition.real_world_phrases ?? []),
      ];
      const matchedTerms = allSearchTerms.filter((term) =>
        allTerms.some(
          (nt) =>
            nt.includes(term.toLowerCase()) ||
            term.toLowerCase().includes(nt)
        )
      );

      results.push({
        condition,
        confidence: Math.min(score, 1),
        matchedTerms,
      });
    }
  }

  results.sort((a, b) => b.confidence - a.confidence);
  return results;
}

/** Tokenize input into lowercase terms, bigrams, and trigrams */
function tokenize(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 1);

  const tokens = [...words];

  // Generate bigrams
  for (let i = 0; i < words.length - 1; i++) {
    tokens.push(`${words[i]} ${words[i + 1]}`);
  }

  // Generate trigrams
  for (let i = 0; i < words.length - 2; i++) {
    tokens.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }

  return tokens;
}
