/**
 * Recommendation output types — what the engine returns to the user
 */

import type { Ingredient } from "./database";

export interface Recommendation {
  /** The matched condition */
  conditionId: string;
  conditionName: string;

  /** Overall outcome */
  outcome: RecommendationOutcome;

  /** Recommended ingredients (survived all filters) */
  recommendedIngredients: RecommendedIngredient[];

  /** Ingredients that were filtered out, with reasons */
  filteredIngredients: FilteredIngredient[];

  /** Overlap warnings (Big 3 — both forward and reverse) */
  overlapWarnings: OverlapWarning[];

  /** Safety flags (phenylephrine, Beers, etc.) */
  safetyFlags: SafetyFlag[];

  /** Non-drug measures from the database */
  nonDrugMeasures: string[];

  /** Always included — from the database */
  whenToSeeDoctor: string[];

  /** Max self-treatment duration from the database */
  maxSelfTreatmentDuration: string;

  /** Referral info if outcome is "refer" or "emergency" */
  referral?: ReferralInfo;
}

export type RecommendationOutcome =
  | "recommend"    // Safe ingredients found
  | "refer"        // Exclusion triggered or all ingredients filtered
  | "emergency";   // Universal red flag or critical exclusion

export interface RecommendedIngredient {
  ingredient: Ingredient;
  /** Product info (Phase 3) */
  products?: ProductMatch[];
}

export interface FilteredIngredient {
  ingredientName: string;
  reason: FilterReason;
  details: string;
}

export type FilterReason =
  | "age_restriction"
  | "pregnancy"
  | "breastfeeding"
  | "allergy"
  | "medical_condition"
  | "medication_overlap"
  | "beers_criteria";

export interface OverlapWarning {
  type: "acetaminophen" | "nsaid" | "diphenhydramine";
  direction: "forward" | "reverse";
  involvedMedications: string[];
  message: string;
  severity: "warning" | "danger";
}

export interface SafetyFlag {
  type: SafetyFlagType;
  ingredientName?: string;
  message: string;
}

export type SafetyFlagType =
  | "phenylephrine_ineffective"
  | "reyes_syndrome"        // Aspirin under 18
  | "fda_cough_cold_ban"    // Under 4
  | "beers_criteria"        // 65+ diphenhydramine/doxylamine
  | "global_safety_rule";

export interface ReferralInfo {
  urgency: "routine" | "urgent" | "emergency";
  reason: string;
  matchedExclusions: string[];
}

/** Phase 3 — Product catalog types */
export interface ProductMatch {
  brandName: string;
  activeIngredients: string[];
  storeBrandEquivalent?: string;
  estimatedSavings?: string;
}
