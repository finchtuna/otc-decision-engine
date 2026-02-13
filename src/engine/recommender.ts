/**
 * Recommender Orchestrator
 *
 * Orchestrates the full recommendation flow:
 * intake → match → triage → filter → overlap → safety → recommend
 *
 * This is the main entry point for the decision engine.
 */

import type { OTCDatabase } from "../types/database.js";
import type { PatientIntake, TriageAnswer } from "../types/intake.js";
import type {
  Recommendation,
  RecommendedIngredient,
} from "../types/recommendation.js";
import { validateIntake } from "./intake.js";
import { matchSymptoms, type MatchResult } from "./matcher.js";
import { getTriageQuestions, evaluateTriage } from "./triage.js";
import { filterIngredients } from "./filter.js";
import { detectOverlaps } from "./overlap.js";
import { checkSafetyRules } from "./safety.js";
import { lookupProducts } from "./product-lookup.js";
import { getProductCatalog } from "../db/loader.js";

/**
 * Run the complete recommendation pipeline.
 *
 * Steps:
 * 1. Validate intake is complete (Safety Invariant #1)
 * 2. Get condition from database
 * 3. Run triage questions + exclusion checks
 * 4. If exclusion triggered → return referral (Safety Invariant #3)
 * 5. Filter ingredients by patient profile
 * 6. Run bidirectional overlap detection (Correction #3)
 * 7. Run global safety checks (Correction #4)
 * 8. If all ingredients filtered → non-drug measures + referral (Safety Invariant #9)
 * 9. Build recommendation with "when to see doctor" (Safety Invariant #10)
 */
export async function generateRecommendation(
  intake: PatientIntake,
  triageAnswers: TriageAnswer[],
  conditionId: string,
  database: OTCDatabase
): Promise<Recommendation> {
  // 1. Validate intake (Safety Invariant #1)
  const missingFields = validateIntake(
    intake,
    database.global_safety_rules
  );
  if (missingFields.length > 0) {
    throw new Error(
      `Incomplete intake. Missing fields: ${missingFields.join(", ")}`
    );
  }

  // 2. Get condition
  const condition = database.conditions.find(
    (c) => c.condition_id === conditionId
  );
  if (!condition) {
    throw new Error(`Condition not found: ${conditionId}`);
  }

  // 3. Run triage/exclusion checks
  const triageResult = evaluateTriage(
    condition,
    triageAnswers,
    intake,
    database.global_safety_rules.universal_red_flags_always_refer
  );

  // 4. If exclusion triggered → referral (Safety Invariant #3)
  if (triageResult.outcome === "emergency") {
    return buildReferralRecommendation(
      condition.condition_id,
      condition.condition_name,
      "emergency",
      triageResult.referralReason ?? "Emergency red flag detected",
      triageResult.matchedExclusions,
      condition.non_drug_measures,
      condition.when_to_see_doctor_during_treatment,
      condition.max_self_treatment_duration
    );
  }

  if (triageResult.outcome === "refer") {
    return buildReferralRecommendation(
      condition.condition_id,
      condition.condition_name,
      "refer",
      triageResult.referralReason ?? "Exclusion criteria triggered",
      triageResult.matchedExclusions,
      condition.non_drug_measures,
      condition.when_to_see_doctor_during_treatment,
      condition.max_self_treatment_duration
    );
  }

  // 5. Filter ingredients by patient profile
  const filterResult = filterIngredients(
    condition.active_ingredients,
    intake
  );

  // 6. Run bidirectional overlap detection
  const overlapWarnings = detectOverlaps(
    filterResult.passed,
    intake.currentMedications,
    database.global_safety_rules.big_3_overlap_dangers
  );

  // 7. Run global safety checks
  const safetyFlags = checkSafetyRules(
    filterResult.passed,
    intake,
    database.global_safety_rules
  );

  // 8. If all ingredients filtered → non-drug measures + referral (Safety Invariant #9)
  if (filterResult.allFiltered) {
    return buildAllFilteredRecommendation(
      condition.condition_id,
      condition.condition_name,
      filterResult.filtered,
      overlapWarnings,
      safetyFlags,
      condition.non_drug_measures,
      condition.when_to_see_doctor_during_treatment,
      condition.max_self_treatment_duration
    );
  }

  // 9. Build full recommendation (Safety Invariant #10: always include whenToSeeDoctor)
  // Product lookup is display-only — never influences clinical decisions
  let productCatalog: ReturnType<typeof getProductCatalog>;
  try {
    productCatalog = getProductCatalog();
  } catch {
    productCatalog = undefined;
  }

  const recommendedIngredients: RecommendedIngredient[] =
    filterResult.passed.map((ingredient) => ({
      ingredient,
      products: lookupProducts(ingredient.name, productCatalog),
    }));

  return {
    conditionId: condition.condition_id,
    conditionName: condition.condition_name,
    outcome: "recommend",
    recommendedIngredients,
    filteredIngredients: filterResult.filtered,
    overlapWarnings,
    safetyFlags,
    nonDrugMeasures: condition.non_drug_measures,
    whenToSeeDoctor: condition.when_to_see_doctor_during_treatment,
    maxSelfTreatmentDuration: condition.max_self_treatment_duration,
  };
}

/** Build a referral recommendation for exclusion triggers */
function buildReferralRecommendation(
  conditionId: string,
  conditionName: string,
  outcome: "refer" | "emergency",
  reason: string,
  matchedExclusions: string[],
  nonDrugMeasures: string[],
  whenToSeeDoctor: string[],
  maxSelfTreatmentDuration: string
): Recommendation {
  return {
    conditionId,
    conditionName,
    outcome,
    recommendedIngredients: [],
    filteredIngredients: [],
    overlapWarnings: [],
    safetyFlags: [],
    nonDrugMeasures,
    whenToSeeDoctor,
    maxSelfTreatmentDuration,
    referral: {
      urgency: outcome === "emergency" ? "emergency" : "urgent",
      reason,
      matchedExclusions,
    },
  };
}

/** Build recommendation when ALL ingredients are filtered out (Safety Invariant #9) */
function buildAllFilteredRecommendation(
  conditionId: string,
  conditionName: string,
  filteredIngredients: Recommendation["filteredIngredients"],
  overlapWarnings: Recommendation["overlapWarnings"],
  safetyFlags: Recommendation["safetyFlags"],
  nonDrugMeasures: string[],
  whenToSeeDoctor: string[],
  maxSelfTreatmentDuration: string
): Recommendation {
  return {
    conditionId,
    conditionName,
    outcome: "refer",
    recommendedIngredients: [],
    filteredIngredients,
    overlapWarnings,
    safetyFlags,
    nonDrugMeasures,
    whenToSeeDoctor,
    maxSelfTreatmentDuration,
    referral: {
      urgency: "routine",
      reason:
        "All active ingredients are contraindicated for this patient. Non-drug measures are recommended. Please consult a healthcare provider for prescription alternatives.",
      matchedExclusions: filteredIngredients.map(
        (f) => `${f.ingredientName}: ${f.details}`
      ),
    },
  };
}

/**
 * Step-based flow for interactive use.
 * Returns what the caller should do next.
 */
export type EngineStep =
  | { step: "collect_intake"; requiredFields: string[] }
  | {
      step: "match_condition";
      matches: Awaited<ReturnType<typeof matchSymptoms>>;
    }
  | { step: "triage"; questions: string[] }
  | { step: "recommendation"; result: Recommendation };

export async function getNextStep(
  database: OTCDatabase,
  intake?: Partial<PatientIntake>,
  conditionId?: string,
  triageAnswers?: TriageAnswer[]
): Promise<EngineStep> {
  // Step 1: Validate intake
  if (!intake) {
    return {
      step: "collect_intake",
      requiredFields: [
        "age",
        "allergies",
        "currentMedications",
        "pregnancyStatus",
        "breastfeeding",
        "medicalConditions",
        "symptomDescription",
      ],
    };
  }

  const missing = validateIntake(intake, database.global_safety_rules);
  if (missing.length > 0) {
    return { step: "collect_intake", requiredFields: missing };
  }

  const fullIntake = intake as PatientIntake;

  // Step 2: Match condition
  if (!conditionId) {
    const matches = await matchSymptoms(
      fullIntake.symptomDescription,
      database
    );
    return { step: "match_condition", matches };
  }

  // Step 3: Get triage questions
  const condition = database.conditions.find(
    (c) => c.condition_id === conditionId
  );
  if (!condition) {
    throw new Error(`Condition not found: ${conditionId}`);
  }

  if (!triageAnswers) {
    const questions = getTriageQuestions(condition);
    return { step: "triage", questions };
  }

  // Step 4: Generate recommendation
  const result = await generateRecommendation(
    fullIntake,
    triageAnswers,
    conditionId,
    database
  );
  return { step: "recommendation", result };
}
