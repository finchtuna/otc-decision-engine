/**
 * Ingredient Filter
 *
 * Filters active ingredients for a condition based on patient profile.
 * Applies filters in priority order and tracks WHY each was filtered.
 */

import type { Ingredient } from "../types/database";
import type { PatientIntake } from "../types/intake";
import type { FilteredIngredient, FilterReason } from "../types/recommendation";

export interface FilterResult {
  /** Ingredients that passed all filters */
  passed: Ingredient[];
  /** Ingredients that were filtered out, with reasons */
  filtered: FilteredIngredient[];
  /** True if ALL ingredients were filtered out */
  allFiltered: boolean;
}

/**
 * Filter ingredients based on patient profile.
 *
 * Priority order:
 * 1. Age restrictions (pediatric_min_age)
 * 2. Pregnancy/breastfeeding contraindications
 * 3. Drug allergies
 * 4. Medical condition contraindications
 *    - liver → acetaminophen
 *    - kidney → NSAIDs
 *    - heart → NSAIDs + pseudoephedrine
 *    - diabetes → pseudoephedrine
 *    - glaucoma/BPH → 1st-gen antihistamines
 *    - asthma → aspirin
 * 5. Current medication overlaps (Big 3) — handled separately in overlap.ts
 */
export function filterIngredients(
  ingredients: Ingredient[],
  intake: PatientIntake
): FilterResult {
  // TODO: Apply each filter in order, collect reasons
  throw new Error("Not implemented");
}

/** Check if ingredient is age-restricted for this patient */
export function checkAgeRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  // TODO: Compare patient age against pediatric_min_age
  // Safety: Aspirin NEVER for under 18 (Reye's syndrome)
  // Safety: No cough/cold for under 4 (FDA)
  throw new Error("Not implemented");
}

/** Check if ingredient is contraindicated in pregnancy/breastfeeding */
export function checkPregnancyRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  // TODO: Check pregnancy_safety field + contraindications
  throw new Error("Not implemented");
}

/** Check if ingredient matches patient's drug allergies */
export function checkAllergyRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  // TODO: Match ingredient name and class against allergy list
  throw new Error("Not implemented");
}

/** Check if ingredient is contraindicated by patient's medical conditions */
export function checkConditionRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  // TODO: Check contraindications against medical conditions
  throw new Error("Not implemented");
}
