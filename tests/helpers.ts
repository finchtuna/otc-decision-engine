/**
 * Test Helpers
 *
 * Shared utilities for creating test fixtures and loading the database.
 */

import type { OTCDatabase, Ingredient, GlobalSafetyRules, Big3OverlapDangers, Condition } from "../src/types/database.js";
import type { PatientIntake, PatientAge, TriageAnswer } from "../src/types/intake.js";
import { parseAge } from "../src/engine/intake.js";
import { getDatabase, getConditionById } from "../src/db/loader.js";

/** Load the test database */
export function loadTestDatabase(): OTCDatabase {
  return getDatabase();
}

/** Get a condition by ID from the test database */
export function getTestCondition(id: string): Condition {
  const condition = getConditionById(id);
  if (!condition) throw new Error(`Test condition not found: ${id}`);
  return condition;
}

/** Create a test age */
export function createTestAge(
  value: number,
  unit: "days" | "weeks" | "months" | "years" = "years"
): PatientAge {
  return parseAge(value, unit);
}

/** Create a full test intake with sensible defaults */
export function createTestIntake(
  overrides: Partial<PatientIntake> = {}
): PatientIntake {
  return {
    age: createTestAge(35),
    currentMedications: [],
    allergies: [],
    pregnancyStatus: "not_pregnant",
    breastfeeding: false,
    medicalConditions: [],
    symptomDescription: "headache",
    ...overrides,
  };
}

/** Create a test ingredient with defaults */
export function createTestIngredient(
  overrides: Partial<Ingredient> = {}
): Ingredient {
  return {
    name: "Acetaminophen",
    brand_examples: ["Tylenol"],
    mechanism: "Central prostaglandin inhibition",
    adult_dose: "500-1000 mg every 4-6 hours",
    adult_max_daily: "3000-3250 mg",
    pediatric_dose: "10-15 mg/kg every 4-6 hours",
    pediatric_min_age: "Any age (weight-based dosing)",
    risks: ["Liver toxicity if exceeded"],
    contraindications: ["Liver disease"],
    pregnancy_safety: "Generally considered safe all trimesters",
    ...overrides,
  };
}

/** Get global safety rules from the test database */
export function getTestSafetyRules(): GlobalSafetyRules {
  return loadTestDatabase().global_safety_rules;
}

/** Get Big 3 overlap rules from the test database */
export function getTestBig3Rules(): Big3OverlapDangers {
  return loadTestDatabase().global_safety_rules.big_3_overlap_dangers;
}

/** Create empty triage answers (all "no") for proceeding through triage */
export function createNoTriageAnswers(questions: string[]): TriageAnswer[] {
  return questions.map((q, i) => ({
    questionIndex: i,
    question: q,
    answer: false,
  }));
}
