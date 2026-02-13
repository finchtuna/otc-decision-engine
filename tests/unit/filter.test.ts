/**
 * Unit tests for ingredient filter
 */

import { describe, it, expect } from "vitest";
import {
  checkAgeRestriction,
  checkPregnancyRestriction,
  checkAllergyRestriction,
  checkConditionRestriction,
} from "../../src/engine/filter";

describe("checkAgeRestriction", () => {
  it.todo("returns null when patient meets minimum age");
  it.todo("returns FilteredIngredient when patient is below minimum age");
  it.todo("always filters aspirin for under 18");
});

describe("checkPregnancyRestriction", () => {
  it.todo("returns null for pregnancy-safe ingredients");
  it.todo("returns FilteredIngredient for pregnancy-unsafe ingredients");
  it.todo("returns null when patient is not pregnant");
});

describe("checkAllergyRestriction", () => {
  it.todo("returns null when no allergy match");
  it.todo("returns FilteredIngredient for exact allergy match");
  it.todo("returns FilteredIngredient for drug class allergy match");
});

describe("checkConditionRestriction", () => {
  it.todo("filters acetaminophen for liver disease");
  it.todo("filters NSAIDs for kidney disease");
  it.todo("filters pseudoephedrine for heart disease");
  it.todo("returns null when no condition contraindication");
});
