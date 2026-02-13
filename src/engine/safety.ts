/**
 * Safety Rules
 *
 * Global safety checks that run at recommendation time (Correction #4).
 * Enforces invariants that must NEVER be violated.
 */

import type { GlobalSafetyRules, Ingredient } from "../types/database";
import type { PatientIntake } from "../types/intake";
import type { SafetyFlag } from "../types/recommendation";

/**
 * Run all global safety checks on recommended ingredients.
 * Called AFTER filtering, on the final recommendation set.
 */
export function checkSafetyRules(
  recommendedIngredients: Ingredient[],
  intake: PatientIntake,
  safetyRules: GlobalSafetyRules
): SafetyFlag[] {
  const flags: SafetyFlag[] = [];

  // TODO: Check each safety rule
  // 1. Phenylephrine advisory
  // 2. Aspirin under-18 (Reye's — should be caught by filter, but double-check)
  // 3. Cough/cold under-4 (FDA — should be caught by filter, but double-check)
  // 4. Beers Criteria for 65+ (diphenhydramine, doxylamine)

  return flags;
}

/**
 * Check if any recommended ingredient is an oral phenylephrine product.
 * If so, flag as ineffective per FDA advisory (Correction #4).
 */
export function checkPhenylephrine(
  ingredients: Ingredient[],
  advisory: GlobalSafetyRules["phenylephrine_advisory"]
): SafetyFlag | null {
  // TODO: Match ingredient names against affected_products
  throw new Error("Not implemented");
}

/**
 * Check for aspirin in recommendations for patients under 18.
 * Aspirin + under 18 = Reye's syndrome risk → NEVER recommend.
 */
export function checkReyesSyndrome(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  // TODO: Block aspirin for under-18
  throw new Error("Not implemented");
}

/**
 * Check for cough/cold medications for children under 4.
 * FDA guidance: no OTC cough/cold for under 4.
 */
export function checkFDACoughColdBan(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  // TODO: Block cough/cold ingredients for under-4
  throw new Error("Not implemented");
}

/**
 * Check for Beers Criteria concerns in elderly patients (65+).
 * Diphenhydramine and doxylamine are flagged.
 */
export function checkBeersCriteria(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  // TODO: Flag diphenhydramine/doxylamine for 65+
  throw new Error("Not implemented");
}
