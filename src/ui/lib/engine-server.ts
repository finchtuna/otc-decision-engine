/**
 * Server-side engine wrapper.
 * Loads the clinical database via bundled JSON imports and re-exports
 * engine functions that can be called from API routes.
 */
import type { OTCDatabase, Condition, GlobalSafetyRules } from "@otc-types/database.js";
import type { ProductCatalog } from "@otc-types/product.js";
import type { PatientIntake, TriageAnswer, TriageResult } from "@otc-types/intake.js";
import type { Recommendation } from "@otc-types/recommendation.js";
import { matchSymptoms, matchSymptomsWithAI, type MatchResult } from "@engine/matcher.js";
import { getTriageQuestions, evaluateTriage, checkUniversalRedFlags } from "@engine/triage.js";
import { generateRecommendation } from "@engine/recommender.js";
import { parseAge } from "@engine/intake.js";
import type { AgeUnit } from "@otc-types/intake.js";

// Bundled at build time — works on Vercel serverless
import clinicalDb from "@db/otc_clinical_database.json";
import productCatalogData from "@db/product_catalog.json";

// ── Database access ─────────────────────────────────────────────────

const db = clinicalDb as unknown as OTCDatabase;
const catalog = productCatalogData as unknown as ProductCatalog;

export function getDatabase(): OTCDatabase {
  return db;
}

export function getProductCatalog(): ProductCatalog | undefined {
  return catalog;
}

// ── Convenience accessors ───────────────────────────────────────────

export function getConditions(): Condition[] {
  return getDatabase().conditions;
}

export function getConditionById(id: string): Condition | undefined {
  return getDatabase().conditions.find((c) => c.condition_id === id);
}

export function getSafetyRules(): GlobalSafetyRules {
  return getDatabase().global_safety_rules;
}

// ── Engine wrappers ─────────────────────────────────────────────────

export async function match(symptomText: string, useAI: boolean): Promise<{ matches: MatchResult[]; aiUsed: boolean }> {
  const db = getDatabase();
  if (useAI && process.env.ANTHROPIC_API_KEY) {
    try {
      const matches = await matchSymptomsWithAI(symptomText, db);
      return { matches, aiUsed: true };
    } catch {
      // Fall back to keyword matching
    }
  }
  const matches = await matchSymptoms(symptomText, db);
  return { matches, aiUsed: false };
}

export function getTriage(conditionId: string): { conditionName: string; questions: { index: number; question: string }[] } {
  const condition = getConditionById(conditionId);
  if (!condition) throw new Error(`Condition not found: ${conditionId}`);
  const questions = getTriageQuestions(condition);
  return {
    conditionName: condition.condition_name,
    questions: questions.map((q, i) => ({ index: i, question: q })),
  };
}

export async function recommend(
  intake: PatientIntake,
  conditionId: string,
  triageAnswers: TriageAnswer[]
): Promise<Recommendation> {
  const db = getDatabase();
  return generateRecommendation(intake, triageAnswers, conditionId, db);
}

export function buildPatientIntake(data: {
  ageValue: number;
  ageUnit: AgeUnit;
  currentMedications: string[];
  allergies: string[];
  pregnancyStatus: "pregnant" | "not_pregnant" | "unknown";
  breastfeeding: boolean;
  medicalConditions: string[];
  symptomDescription: string;
  symptomDuration?: string;
}): PatientIntake {
  return {
    age: parseAge(data.ageValue, data.ageUnit),
    currentMedications: data.currentMedications,
    allergies: data.allergies,
    pregnancyStatus: data.pregnancyStatus,
    breastfeeding: data.breastfeeding,
    medicalConditions: data.medicalConditions,
    symptomDescription: data.symptomDescription,
    symptomDuration: data.symptomDuration,
  };
}

// Re-export types for convenience
export type { MatchResult, PatientIntake, TriageAnswer, TriageResult, Recommendation, Condition };
