/**
 * Safety Rules
 *
 * Global safety checks that run at recommendation time.
 * Enforces invariants that must NEVER be violated.
 */

import type { GlobalSafetyRules, Ingredient } from "../types/database.js";
import type { PatientIntake } from "../types/intake.js";
import type { SafetyFlag } from "../types/recommendation.js";

/**
 * Extract base ingredient name: "Diphenhydramine (1st-gen)" → "diphenhydramine"
 */
function baseName(ingredient: Ingredient): string {
  const idx = ingredient.name.indexOf("(");
  return (idx > 0 ? ingredient.name.slice(0, idx) : ingredient.name)
    .trim()
    .toLowerCase();
}

/** Cough/cold ingredient names for FDA under-4 ban */
const COUGH_COLD_INGREDIENTS = [
  "dextromethorphan",
  "guaifenesin",
  "pseudoephedrine",
  "phenylephrine",
  "chlorpheniramine",
  "brompheniramine",
  "diphenhydramine",
  "doxylamine",
];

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

  const phenFlag = checkPhenylephrine(
    recommendedIngredients,
    safetyRules.phenylephrine_advisory
  );
  if (phenFlag) flags.push(phenFlag);

  const reyesFlag = checkReyesSyndrome(recommendedIngredients, intake);
  if (reyesFlag) flags.push(reyesFlag);

  const fdaFlag = checkFDACoughColdBan(recommendedIngredients, intake);
  if (fdaFlag) flags.push(fdaFlag);

  const beersFlag = checkBeersCriteria(recommendedIngredients, intake);
  if (beersFlag) flags.push(beersFlag);

  return flags;
}

/**
 * Check if any recommended ingredient is oral phenylephrine.
 * If so, flag as ineffective per FDA advisory.
 */
export function checkPhenylephrine(
  ingredients: Ingredient[],
  _advisory: GlobalSafetyRules["phenylephrine_advisory"]
): SafetyFlag | null {
  const match = ingredients.find(
    (i) => baseName(i) === "phenylephrine"
  );
  if (match) {
    return {
      type: "phenylephrine_ineffective",
      ingredientName: match.name,
      message:
        "FDA September 2023: Oral phenylephrine found INEFFECTIVE as decongestant at OTC doses. Consider pseudoephedrine (behind pharmacy counter) or nasal spray decongestants instead.",
    };
  }
  return null;
}

/**
 * Check for aspirin in recommendations for patients under 18.
 * Aspirin + under 18 = Reye's syndrome risk.
 */
export function checkReyesSyndrome(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  if (intake.age.inMonths >= 216) return null; // 18+ years

  const match = ingredients.find(
    (i) => baseName(i) === "aspirin"
  );
  if (match) {
    return {
      type: "reyes_syndrome",
      ingredientName: match.name,
      message:
        "NEVER use aspirin for patients under 18 years old due to risk of Reye's syndrome, a rare but potentially fatal condition.",
    };
  }
  return null;
}

/**
 * Check for cough/cold medications for children under 4.
 * FDA guidance: no OTC cough/cold for under 4.
 */
export function checkFDACoughColdBan(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  if (intake.age.inMonths >= 48) return null; // 4+ years

  const match = ingredients.find((i) =>
    COUGH_COLD_INGREDIENTS.includes(baseName(i))
  );
  if (match) {
    return {
      type: "fda_cough_cold_ban",
      ingredientName: match.name,
      message:
        "FDA guidance: Do not use OTC cough and cold medications in children under 4 years old. Use non-drug measures instead.",
    };
  }
  return null;
}

/**
 * Check for Beers Criteria concerns in elderly patients (65+).
 * Diphenhydramine and doxylamine are flagged.
 */
export function checkBeersCriteria(
  ingredients: Ingredient[],
  intake: PatientIntake
): SafetyFlag | null {
  if (intake.age.inMonths < 780) return null; // under 65

  const beersIngredients = ["diphenhydramine", "doxylamine"];
  const match = ingredients.find((i) =>
    beersIngredients.includes(baseName(i))
  );
  if (match) {
    return {
      type: "beers_criteria",
      ingredientName: match.name,
      message: `Beers Criteria: ${match.name} is potentially inappropriate for patients 65 and older due to increased risk of confusion, sedation, falls, and anticholinergic effects. Consider a 2nd-generation antihistamine instead.`,
    };
  }
  return null;
}
