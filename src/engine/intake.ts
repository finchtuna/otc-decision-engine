/**
 * Clinical Intake
 *
 * Collects and validates patient intake information required before
 * any recommendation. Fields come from global_safety_rules.always_collect_before_recommending.
 */

import type { GlobalSafetyRules } from "../types/database";
import type { PatientIntake, PatientAge, AgeBracket, AgeUnit } from "../types/intake";

/**
 * Validate that all required intake fields are present.
 * Returns list of missing fields, or empty array if complete.
 */
export function validateIntake(
  intake: Partial<PatientIntake>,
  safetyRules: GlobalSafetyRules
): string[] {
  // TODO: Check each field in always_collect_before_recommending
  throw new Error("Not implemented");
}

/**
 * Parse and normalize age into a structured PatientAge object.
 * Handles various input formats: "3 months", "67", "2 years", "14 days"
 */
export function parseAge(value: number, unit: AgeUnit): PatientAge {
  // TODO: Normalize to years/months, determine bracket
  throw new Error("Not implemented");
}

/**
 * Determine age bracket from age in months.
 * Brackets defined with clear boundaries (addresses Correction #2):
 * - neonate: 0-29 days (< 1 month)
 * - infant: 1-11 months
 * - toddler: 12-35 months (1-2 years)
 * - child: 36-143 months (3-11 years)
 * - adolescent: 144-215 months (12-17 years)
 * - adult: 216-779 months (18-64 years)
 * - elderly: 780+ months (65+ years)
 */
export function getAgeBracket(ageInMonths: number): AgeBracket {
  // TODO: Implement with clear boundary definitions
  throw new Error("Not implemented");
}

/**
 * Normalize medication names for overlap detection.
 * Maps brand names to their known active ingredients.
 */
export function normalizeMedications(medications: string[]): string[] {
  // TODO: Normalize medication names
  throw new Error("Not implemented");
}
