/**
 * Triage Flow
 *
 * Presents triage questions from the matched condition and checks answers
 * against exclusion criteria. Uses structured yes/no format (Correction #5).
 * Checks exclusions in priority order (Correction #2).
 */

import type { Condition } from "../types/database";
import type { PatientIntake, TriageAnswer, TriageResult } from "../types/intake";

/**
 * Get triage questions for a condition.
 * Prefers layman_triage_questions when available.
 */
export function getTriageQuestions(condition: Condition): string[] {
  return condition.layman_triage_questions?.length
    ? condition.layman_triage_questions
    : condition.triage_questions;
}

/**
 * Evaluate triage answers against exclusion criteria.
 *
 * Exclusion checking priority (Correction #2 — ordered by severity):
 * 1. Universal red flags → always referral
 * 2. Age-based exclusions (most restrictive first: <3mo before 3-6mo)
 * 3. Pregnancy/breastfeeding exclusions (structured matching — Correction #1)
 * 4. Elderly/Beers exclusions
 * 5. Immunocompromised exclusions
 * 6. Duration-based exclusions
 */
export function evaluateTriage(
  condition: Condition,
  answers: TriageAnswer[],
  intake: PatientIntake,
  universalRedFlags: string[]
): TriageResult {
  // TODO: Implement priority-ordered exclusion checking
  // 1. Check universal red flags first
  // 2. Check age-based exclusions (ordered by severity)
  // 3. Check pregnancy exclusions with structured matching
  // 4. Check elderly/Beers exclusions
  // 5. Check immunocompromised exclusions
  // 6. Check duration-based exclusions
  throw new Error("Not implemented");
}

/**
 * Check if patient's symptoms match universal red flags.
 * Any match = immediate referral regardless of condition.
 */
export function checkUniversalRedFlags(
  symptomText: string,
  redFlags: string[]
): string[] {
  // TODO: Return matched red flags
  throw new Error("Not implemented");
}
