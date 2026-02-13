/**
 * Ingredient Filter
 *
 * Filters active ingredients for a condition based on patient profile.
 * Applies filters in priority order and tracks WHY each was filtered.
 */

import type { Ingredient } from "../types/database.js";
import type { PatientIntake } from "../types/intake.js";
import type { FilteredIngredient, FilterReason } from "../types/recommendation.js";
import { parsePediatricMinAge } from "./intake.js";

export interface FilterResult {
  passed: Ingredient[];
  filtered: FilteredIngredient[];
  allFiltered: boolean;
}

/** NSAID ingredient names */
const NSAID_NAMES = ["ibuprofen", "naproxen", "naproxen sodium", "aspirin"];

/** 1st-generation antihistamine names */
const FIRST_GEN_ANTIHISTAMINES = [
  "diphenhydramine",
  "chlorpheniramine",
  "brompheniramine",
  "doxylamine",
  "clemastine",
];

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
 * Filter ingredients based on patient profile.
 *
 * Priority order:
 * 1. Age restrictions (pediatric_min_age)
 * 2. Pregnancy/breastfeeding contraindications
 * 3. Drug allergies
 * 4. Medical condition contraindications
 */
export function filterIngredients(
  ingredients: Ingredient[],
  intake: PatientIntake
): FilterResult {
  const passed: Ingredient[] = [];
  const filtered: FilteredIngredient[] = [];

  for (const ingredient of ingredients) {
    // Apply filters in priority order — first match wins
    const ageResult = checkAgeRestriction(ingredient, intake);
    if (ageResult) {
      filtered.push(ageResult);
      continue;
    }

    const pregnancyResult = checkPregnancyRestriction(ingredient, intake);
    if (pregnancyResult) {
      filtered.push(pregnancyResult);
      continue;
    }

    const allergyResult = checkAllergyRestriction(ingredient, intake);
    if (allergyResult) {
      filtered.push(allergyResult);
      continue;
    }

    const conditionResult = checkConditionRestriction(ingredient, intake);
    if (conditionResult) {
      filtered.push(conditionResult);
      continue;
    }

    passed.push(ingredient);
  }

  return {
    passed,
    filtered,
    allFiltered: passed.length === 0 && ingredients.length > 0,
  };
}

/** Check if ingredient is age-restricted for this patient */
export function checkAgeRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  const name = ingredient.name.toLowerCase();

  // Safety Invariant #5: Aspirin NEVER for under 18
  if (name === "aspirin" && intake.age.inMonths < 216) {
    return {
      ingredientName: ingredient.name,
      reason: "age_restriction",
      details: "Aspirin is contraindicated for patients under 18 due to Reye's syndrome risk.",
    };
  }

  // Safety Invariant #6: No cough/cold for under 4
  if (
    COUGH_COLD_INGREDIENTS.includes(name) &&
    intake.age.inMonths < 48
  ) {
    return {
      ingredientName: ingredient.name,
      reason: "age_restriction",
      details: `FDA guidance: ${ingredient.name} is not recommended for children under 4 years old.`,
    };
  }

  // Check pediatric_min_age from database
  const minAgeMonths = parsePediatricMinAge(ingredient.pediatric_min_age);
  if (minAgeMonths > 0 && intake.age.inMonths < minAgeMonths) {
    return {
      ingredientName: ingredient.name,
      reason: "age_restriction",
      details: `${ingredient.name} requires minimum age of ${ingredient.pediatric_min_age}. Patient is too young.`,
    };
  }

  return null;
}

/** Check if ingredient is contraindicated in pregnancy/breastfeeding */
export function checkPregnancyRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  const name = ingredient.name.toLowerCase();

  if (
    intake.pregnancyStatus === "pregnant" ||
    intake.pregnancyStatus === "unknown"
  ) {
    // Check pregnancy_safety field
    const safety = (ingredient.pregnancy_safety ?? "").toLowerCase();
    if (
      safety.includes("avoid") ||
      safety.includes("contraindicated") ||
      safety.includes("do not use")
    ) {
      return {
        ingredientName: ingredient.name,
        reason: "pregnancy",
        details: `${ingredient.name}: ${ingredient.pregnancy_safety}`,
      };
    }

    // NSAIDs are contraindicated in pregnancy (especially 3rd trimester)
    if (NSAID_NAMES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "pregnancy",
        details: `${ingredient.name} (NSAID) should be avoided during pregnancy.`,
      };
    }

    // Check contraindications for pregnancy mentions
    const contras = ingredient.contraindications ?? [];
    for (const c of contras) {
      if (c.toLowerCase().includes("pregnan")) {
        return {
          ingredientName: ingredient.name,
          reason: "pregnancy",
          details: `${ingredient.name} contraindicated: ${c}`,
        };
      }
    }

    // Pseudoephedrine is contraindicated in pregnancy
    if (name === "pseudoephedrine") {
      return {
        ingredientName: ingredient.name,
        reason: "pregnancy",
        details: "Pseudoephedrine should be avoided during pregnancy.",
      };
    }

    // Bismuth subsalicylate is contraindicated in pregnancy
    if (name.includes("bismuth")) {
      return {
        ingredientName: ingredient.name,
        reason: "pregnancy",
        details: "Bismuth subsalicylate should be avoided during pregnancy (contains salicylate).",
      };
    }
  }

  if (intake.breastfeeding) {
    // Check for breastfeeding-unsafe ingredients
    const contras = ingredient.contraindications ?? [];
    for (const c of contras) {
      if (c.toLowerCase().includes("breastfeed") || c.toLowerCase().includes("nursing") || c.toLowerCase().includes("lactation")) {
        return {
          ingredientName: ingredient.name,
          reason: "breastfeeding",
          details: `${ingredient.name} contraindicated while breastfeeding: ${c}`,
        };
      }
    }

    // Aspirin/high-dose salicylates
    if (name === "aspirin" || name.includes("bismuth")) {
      return {
        ingredientName: ingredient.name,
        reason: "breastfeeding",
        details: `${ingredient.name} should be avoided while breastfeeding.`,
      };
    }
  }

  return null;
}

/** Check if ingredient matches patient's drug allergies */
export function checkAllergyRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  if (intake.allergies.length === 0) return null;

  const name = ingredient.name.toLowerCase();
  const allergiesLower = intake.allergies.map((a) => a.toLowerCase());

  // Exact ingredient match
  for (const allergy of allergiesLower) {
    if (name === allergy || name.includes(allergy) || allergy.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "allergy",
        details: `Patient has allergy to ${allergy}; ${ingredient.name} is contraindicated.`,
      };
    }
  }

  // Drug class matching: NSAID allergy blocks all NSAIDs
  if (
    allergiesLower.some((a) => a === "nsaid" || a === "nsaids") &&
    NSAID_NAMES.includes(name)
  ) {
    return {
      ingredientName: ingredient.name,
      reason: "allergy",
      details: `Patient has NSAID allergy; ${ingredient.name} is an NSAID and is contraindicated.`,
    };
  }

  // Aspirin allergy cross-reactivity with other NSAIDs
  if (allergiesLower.includes("aspirin") && NSAID_NAMES.includes(name)) {
    return {
      ingredientName: ingredient.name,
      reason: "allergy",
      details: `Patient has aspirin allergy; ${ingredient.name} may have cross-reactivity as an NSAID.`,
    };
  }

  // NSAID allergy on any individual NSAID → block all NSAIDs
  const nsaidAllergy = allergiesLower.some((a) => NSAID_NAMES.includes(a));
  if (nsaidAllergy && NSAID_NAMES.includes(name)) {
    return {
      ingredientName: ingredient.name,
      reason: "allergy",
      details: `Patient has an allergy to an NSAID; ${ingredient.name} may have cross-reactivity.`,
    };
  }

  return null;
}

/** Check if ingredient is contraindicated by patient's medical conditions */
export function checkConditionRestriction(
  ingredient: Ingredient,
  intake: PatientIntake
): FilteredIngredient | null {
  if (intake.medicalConditions.length === 0) return null;

  const name = ingredient.name.toLowerCase();
  const conditionsLower = intake.medicalConditions.map((c) => c.toLowerCase());

  // Check explicit contraindications from the database
  const contras = (ingredient.contraindications ?? []).map((c) =>
    c.toLowerCase()
  );

  // Handle "Same as ibuprofen" references
  const resolvedContras = contras.flatMap((c) => {
    if (c === "same as ibuprofen") {
      return [
        "stomach ulcers",
        "kidney disease",
        "heart failure",
        "3rd trimester pregnancy",
        "aspirin allergy",
      ];
    }
    return [c];
  });

  // Liver disease → acetaminophen filtered
  if (
    conditionsLower.some(
      (c) => c.includes("liver") || c.includes("hepat") || c.includes("cirrhosis")
    )
  ) {
    if (name === "acetaminophen") {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: "Acetaminophen should be avoided or used with extreme caution in liver disease due to hepatotoxicity risk.",
      };
    }
    // Also check if contraindications mention liver
    if (resolvedContras.some((c) => c.includes("liver"))) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} is contraindicated in liver disease.`,
      };
    }
  }

  // Kidney disease → NSAIDs filtered, magnesium antacids filtered
  if (
    conditionsLower.some(
      (c) => c.includes("kidney") || c.includes("renal") || c.includes("ckd")
    )
  ) {
    if (NSAID_NAMES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} (NSAID) is contraindicated in kidney disease due to renal impairment risk.`,
      };
    }
    if (name.includes("magnesium")) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} containing magnesium is contraindicated in kidney disease.`,
      };
    }
    if (resolvedContras.some((c) => c.includes("kidney") || c.includes("renal"))) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} is contraindicated in kidney disease.`,
      };
    }
  }

  // Heart disease / hypertension → NSAIDs + pseudoephedrine filtered
  if (
    conditionsLower.some(
      (c) =>
        c.includes("heart") ||
        c.includes("cardiac") ||
        c.includes("hypertension") ||
        c.includes("high blood pressure") ||
        c.includes("cardiovascular")
    )
  ) {
    if (NSAID_NAMES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} (NSAID) is contraindicated in heart disease/hypertension due to cardiovascular risk.`,
      };
    }
    if (name === "pseudoephedrine") {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: "Pseudoephedrine is contraindicated in hypertension/heart disease as it raises blood pressure.",
      };
    }
    if (
      resolvedContras.some(
        (c) => c.includes("heart") || c.includes("hypertension") || c.includes("cardiovascular")
      )
    ) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} is contraindicated in heart disease/hypertension.`,
      };
    }
  }

  // Diabetes → pseudoephedrine filtered
  if (conditionsLower.some((c) => c.includes("diabetes") || c.includes("diabetic"))) {
    if (name === "pseudoephedrine") {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: "Pseudoephedrine is contraindicated in diabetes as it can affect blood sugar levels.",
      };
    }
  }

  // Glaucoma → 1st-gen antihistamines filtered
  if (conditionsLower.some((c) => c.includes("glaucoma"))) {
    if (FIRST_GEN_ANTIHISTAMINES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} (1st-gen antihistamine) is contraindicated in glaucoma due to anticholinergic effects.`,
      };
    }
  }

  // BPH / prostate → 1st-gen antihistamines filtered
  if (
    conditionsLower.some(
      (c) => c.includes("bph") || c.includes("prostate") || c.includes("urinary retention")
    )
  ) {
    if (FIRST_GEN_ANTIHISTAMINES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} (1st-gen antihistamine) is contraindicated in BPH/prostate conditions due to urinary retention risk.`,
      };
    }
  }

  // Asthma → aspirin filtered
  if (conditionsLower.some((c) => c.includes("asthma"))) {
    if (name === "aspirin") {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: "Aspirin is contraindicated in asthma due to risk of aspirin-sensitive bronchospasm.",
      };
    }
  }

  // Stomach ulcers → NSAIDs filtered
  if (
    conditionsLower.some(
      (c) => c.includes("ulcer") || c.includes("gi bleed") || c.includes("gastrointestinal bleed")
    )
  ) {
    if (NSAID_NAMES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} (NSAID) is contraindicated with stomach ulcers/GI bleeding.`,
      };
    }
  }

  // Anticoagulant use (warfarin etc.) → NSAIDs and aspirin filtered
  if (
    conditionsLower.some(
      (c) =>
        c.includes("warfarin") ||
        c.includes("blood thinner") ||
        c.includes("anticoagulant") ||
        c.includes("coumadin")
    )
  ) {
    if (NSAID_NAMES.includes(name)) {
      return {
        ingredientName: ingredient.name,
        reason: "medical_condition",
        details: `${ingredient.name} is contraindicated with anticoagulant therapy due to increased bleeding risk.`,
      };
    }
  }

  // Generic check against database contraindications
  for (const contra of resolvedContras) {
    for (const condition of conditionsLower) {
      if (contra.includes(condition) || condition.includes(contra)) {
        return {
          ingredientName: ingredient.name,
          reason: "medical_condition",
          details: `${ingredient.name} is contraindicated: ${contra}`,
        };
      }
    }
  }

  return null;
}
