/**
 * Clinical Intake
 *
 * Collects and validates patient intake information required before
 * any recommendation. Fields come from global_safety_rules.always_collect_before_recommending.
 */

import type { GlobalSafetyRules } from "../types/database.js";
import type {
  PatientIntake,
  PatientAge,
  AgeBracket,
  AgeUnit,
} from "../types/intake.js";

/**
 * Validate that all required intake fields are present.
 * Returns list of missing fields, or empty array if complete.
 */
export function validateIntake(
  intake: Partial<PatientIntake>,
  _safetyRules: GlobalSafetyRules
): string[] {
  const missing: string[] = [];

  if (!intake.age) {
    missing.push("age");
  }
  if (!intake.allergies) {
    missing.push("allergies");
  }
  if (!intake.currentMedications) {
    missing.push("currentMedications");
  }
  if (intake.pregnancyStatus === undefined) {
    missing.push("pregnancyStatus");
  }
  if (intake.breastfeeding === undefined) {
    missing.push("breastfeeding");
  }
  if (!intake.medicalConditions) {
    missing.push("medicalConditions");
  }
  if (!intake.symptomDescription) {
    missing.push("symptomDescription");
  }

  return missing;
}

/**
 * Parse and normalize age into a structured PatientAge object.
 */
export function parseAge(value: number, unit: AgeUnit): PatientAge {
  let inMonths: number;

  switch (unit) {
    case "days":
      inMonths = value / 30.44; // average days per month
      break;
    case "weeks":
      inMonths = (value * 7) / 30.44;
      break;
    case "months":
      inMonths = value;
      break;
    case "years":
      inMonths = value * 12;
      break;
  }

  const inYears = inMonths / 12;
  const bracket = getAgeBracket(inMonths);

  return { value, unit, inYears, inMonths, bracket };
}

/**
 * Determine age bracket from age in months.
 * - neonate: < 1 month
 * - infant: 1-11 months
 * - toddler: 12-35 months (1-2 years)
 * - child: 36-143 months (3-11 years)
 * - adolescent: 144-215 months (12-17 years)
 * - adult: 216-779 months (18-64 years)
 * - elderly: 780+ months (65+ years)
 */
export function getAgeBracket(ageInMonths: number): AgeBracket {
  if (ageInMonths < 1) return "neonate";
  if (ageInMonths < 12) return "infant";
  if (ageInMonths < 36) return "toddler";
  if (ageInMonths < 144) return "child";
  if (ageInMonths < 216) return "adolescent";
  if (ageInMonths < 780) return "adult";
  return "elderly";
}

/**
 * Parse the pediatric_min_age string from the database into months.
 * Handles many formats:
 * - "Any age" / "Any age (weight-based dosing)" → 0
 * - "6 months" → 6
 * - "2 months" → 2
 * - "12 years (OTC)" → 144
 * - "18 years ONLY" → 216
 * - "NOT approved OTC for children <12 years" → 144
 * - "2 years" → 24
 * - "6 years" → 72
 * - "DO NOT USE in children/teens <18 years" → 216 (handled by Reye's check)
 */
export function parsePediatricMinAge(ageString: string | undefined): number {
  if (!ageString) return 216; // Default to adult-only if not specified
  const lower = ageString.toLowerCase().trim();

  // "Any age" variants
  if (lower.startsWith("any age")) return 0;

  // "NOT approved" / "DO NOT USE" patterns
  const notApprovedMatch = lower.match(
    /(?:not approved|do not use).*?(?:<|under\s+)?(\d+)\s*(year|month)/i
  );
  if (notApprovedMatch) {
    const val = parseInt(notApprovedMatch[1], 10);
    return notApprovedMatch[2].toLowerCase().startsWith("year")
      ? val * 12
      : val;
  }

  // Standard patterns: "6 months", "12 years (OTC)", "18 years ONLY"
  const stdMatch = lower.match(/(\d+)\s*(year|month)/);
  if (stdMatch) {
    const val = parseInt(stdMatch[1], 10);
    return stdMatch[2].startsWith("year") ? val * 12 : val;
  }

  // Fallback: assume adult-only
  return 216;
}

/**
 * Normalize medication names for overlap detection.
 * Lowercase and trim for consistent matching.
 */
export function normalizeMedications(medications: string[]): string[] {
  return medications.map((m) => m.toLowerCase().trim()).filter((m) => m.length > 0);
}
