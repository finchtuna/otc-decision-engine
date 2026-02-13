/**
 * Overlap Detection — Big 3
 *
 * BIDIRECTIONAL overlap detection (Correction #3):
 * - Forward: Is the recommended ingredient hidden in patient's current meds?
 * - Reverse: Are patient's current meds already stacking dangerously?
 *
 * Covers: acetaminophen, NSAIDs, diphenhydramine
 */

import type { Big3OverlapDangers } from "../types/database";
import type { Ingredient } from "../types/database";
import type { OverlapWarning } from "../types/recommendation";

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
  // TODO: Implement bidirectional detection
  throw new Error("Not implemented");
}

/**
 * Reverse overlap check: do the patient's CURRENT medications
 * already contain dangerous stacking?
 *
 * Example: NyQuil + Tylenol + Excedrin = triple acetaminophen stacking
 */
export function checkReverseOverlaps(
  currentMedications: string[],
  big3Rules: Big3OverlapDangers
): OverlapWarning[] {
  // TODO: Check each current med against hidden_in lists
  // Group by overlap type and flag if 2+ meds contain same ingredient
  throw new Error("Not implemented");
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
  // TODO: Check ingredient name/class against hidden_in lists
  // Then check if any current med also contains it
  throw new Error("Not implemented");
}

/**
 * Check if a medication name matches any item in a hidden_in list.
 * Case-insensitive matching with brand name normalization.
 */
export function isHiddenIn(
  medication: string,
  hiddenInList: string[]
): boolean {
  // TODO: Implement fuzzy brand name matching
  throw new Error("Not implemented");
}
