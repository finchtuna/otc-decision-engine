/**
 * Overlap Detection — Big 3
 *
 * BIDIRECTIONAL overlap detection (Correction #3):
 * - Forward: Is the recommended ingredient hidden in patient's current meds?
 * - Reverse: Are patient's current meds already stacking dangerously?
 *
 * Covers: acetaminophen, NSAIDs, diphenhydramine
 */

import type { Big3OverlapDangers, Ingredient } from "../types/database.js";
import type { OverlapWarning } from "../types/recommendation.js";

/** Map overlap danger keys to their OverlapWarning type */
const OVERLAP_TYPE_MAP: Record<
  keyof Big3OverlapDangers,
  OverlapWarning["type"]
> = {
  acetaminophen_stacking: "acetaminophen",
  nsaid_stacking: "nsaid",
  diphenhydramine_stacking: "diphenhydramine",
};

/** Active ingredient names that belong to each Big 3 category */
const INGREDIENT_CATEGORY: Record<OverlapWarning["type"], string[]> = {
  acetaminophen: ["acetaminophen"],
  nsaid: ["ibuprofen", "naproxen", "naproxen sodium", "aspirin"],
  diphenhydramine: ["diphenhydramine", "doxylamine"],
};

/**
 * Run full bidirectional overlap detection.
 *
 * 1. Reverse check FIRST: scan current meds against each other
 * 2. Forward check: scan recommended ingredients against current meds
 * 3. Combine all warnings
 */
export function detectOverlaps(
  recommendedIngredients: Ingredient[],
  currentMedications: string[],
  big3Rules: Big3OverlapDangers
): OverlapWarning[] {
  const warnings: OverlapWarning[] = [];

  // 1. Reverse overlaps first
  const reverseWarnings = checkReverseOverlaps(currentMedications, big3Rules);
  warnings.push(...reverseWarnings);

  // 2. Forward overlaps for each recommended ingredient
  for (const ingredient of recommendedIngredients) {
    const forwardWarnings = checkForwardOverlaps(
      ingredient,
      currentMedications,
      big3Rules
    );
    warnings.push(...forwardWarnings);
  }

  return warnings;
}

/**
 * Reverse overlap check: do the patient's CURRENT medications
 * already contain dangerous stacking?
 */
export function checkReverseOverlaps(
  currentMedications: string[],
  big3Rules: Big3OverlapDangers
): OverlapWarning[] {
  const warnings: OverlapWarning[] = [];
  if (currentMedications.length < 2) return warnings;

  for (const [key, rule] of Object.entries(big3Rules)) {
    const type = OVERLAP_TYPE_MAP[key as keyof Big3OverlapDangers];
    const matchingMeds: string[] = [];

    for (const med of currentMedications) {
      if (isHiddenIn(med, rule.hidden_in)) {
        matchingMeds.push(med);
      }
      // Also check if the med IS the ingredient directly
      const ingredientNames = INGREDIENT_CATEGORY[type];
      if (ingredientNames.some((n) => med.toLowerCase().trim() === n)) {
        matchingMeds.push(med);
      }
    }

    // Deduplicate
    const unique = [...new Set(matchingMeds.map((m) => m.toLowerCase().trim()))];

    if (unique.length >= 2) {
      warnings.push({
        type,
        direction: "reverse",
        involvedMedications: matchingMeds,
        message: `WARNING: Patient's current medications contain multiple sources of ${type}: ${matchingMeds.join(", ")}. ${rule.danger}`,
        severity: "danger",
      });
    }
  }

  return warnings;
}

/**
 * Forward overlap check: does the ingredient we're about to recommend
 * overlap with something the patient already takes?
 */
export function checkForwardOverlaps(
  ingredient: Ingredient,
  currentMedications: string[],
  big3Rules: Big3OverlapDangers
): OverlapWarning[] {
  const warnings: OverlapWarning[] = [];
  const ingredientName = ingredient.name.toLowerCase();

  for (const [key, rule] of Object.entries(big3Rules)) {
    const type = OVERLAP_TYPE_MAP[key as keyof Big3OverlapDangers];
    const ingredientNames = INGREDIENT_CATEGORY[type];

    // Is this recommended ingredient in this Big 3 category?
    if (!ingredientNames.includes(ingredientName)) continue;

    // Check if any current med also contains this category
    const overlappingMeds: string[] = [];

    for (const med of currentMedications) {
      if (isHiddenIn(med, rule.hidden_in)) {
        overlappingMeds.push(med);
      }
      // Check if the med is the ingredient itself
      if (ingredientNames.some((n) => med.toLowerCase().trim() === n)) {
        overlappingMeds.push(med);
      }
      // Check brand_examples of recommended ingredient
      const brands = ingredient.brand_examples ?? [];
      if (brands.some((b) => med.toLowerCase().trim() === b.toLowerCase())) {
        overlappingMeds.push(med);
      }
    }

    if (overlappingMeds.length > 0) {
      warnings.push({
        type,
        direction: "forward",
        involvedMedications: [ingredient.name, ...overlappingMeds],
        message: `WARNING: Recommending ${ingredient.name} but patient already takes ${overlappingMeds.join(", ")} which also contains ${type}. ${rule.danger}`,
        severity: "warning",
      });
    }
  }

  return warnings;
}

/**
 * Check if a medication name matches any item in a hidden_in list.
 * Case-insensitive substring matching for brand names.
 * Handles "most PM products" via suffix matching.
 */
export function isHiddenIn(
  medication: string,
  hiddenInList: string[]
): boolean {
  const medLower = medication.toLowerCase().trim();

  for (const hidden of hiddenInList) {
    const hiddenLower = hidden.toLowerCase();

    // Handle "most PM products" — match any medication ending in "PM"
    if (hiddenLower === "most pm products") {
      if (medLower.endsWith(" pm") || medLower.endsWith("pm")) {
        return true;
      }
      continue;
    }

    // Handle "many store-brand cold products" — skip (too vague for deterministic matching)
    if (hiddenLower.includes("many store-brand")) {
      continue;
    }

    // Case-insensitive exact or substring matching
    if (
      medLower === hiddenLower ||
      medLower.includes(hiddenLower) ||
      hiddenLower.includes(medLower)
    ) {
      return true;
    }
  }

  return false;
}
