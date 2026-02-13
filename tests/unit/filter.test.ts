/**
 * Unit tests for ingredient filter
 */

import { describe, it, expect } from "vitest";
import {
  checkAgeRestriction,
  checkPregnancyRestriction,
  checkAllergyRestriction,
  checkConditionRestriction,
} from "../../src/engine/filter.js";
import {
  createTestIntake,
  createTestIngredient,
  createTestAge,
} from "../helpers.js";

describe("checkAgeRestriction", () => {
  it("returns null when patient meets minimum age", () => {
    const ingredient = createTestIngredient({
      name: "Ibuprofen",
      pediatric_min_age: "6 months",
    });
    const intake = createTestIntake({ age: createTestAge(12, "months") });
    expect(checkAgeRestriction(ingredient, intake)).toBeNull();
  });

  it("returns FilteredIngredient when patient is below minimum age", () => {
    const ingredient = createTestIngredient({
      name: "Ibuprofen",
      pediatric_min_age: "6 months",
    });
    const intake = createTestIntake({ age: createTestAge(4, "months") });
    const result = checkAgeRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("age_restriction");
  });

  it("always filters aspirin for under 18", () => {
    const ingredient = createTestIngredient({
      name: "Aspirin",
      pediatric_min_age: "18 years ONLY",
    });
    const intake = createTestIntake({ age: createTestAge(16) });
    const result = checkAgeRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("age_restriction");
    expect(result!.details).toContain("Reye");
  });
});

describe("checkPregnancyRestriction", () => {
  it("returns null for pregnancy-safe ingredients", () => {
    const ingredient = createTestIngredient({
      name: "Acetaminophen",
      pregnancy_safety: "Generally considered safe all trimesters",
    });
    const intake = createTestIntake({ pregnancyStatus: "pregnant" });
    expect(checkPregnancyRestriction(ingredient, intake)).toBeNull();
  });

  it("returns FilteredIngredient for pregnancy-unsafe ingredients", () => {
    const ingredient = createTestIngredient({
      name: "Ibuprofen",
      pregnancy_safety: "Avoid in 3rd trimester",
      contraindications: ["3rd trimester pregnancy"],
    });
    const intake = createTestIntake({ pregnancyStatus: "pregnant" });
    const result = checkPregnancyRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("pregnancy");
  });

  it("returns null when patient is not pregnant", () => {
    const ingredient = createTestIngredient({
      name: "Ibuprofen",
      pregnancy_safety: "Avoid in 3rd trimester",
    });
    const intake = createTestIntake({ pregnancyStatus: "not_pregnant" });
    expect(checkPregnancyRestriction(ingredient, intake)).toBeNull();
  });
});

describe("checkAllergyRestriction", () => {
  it("returns null when no allergy match", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const intake = createTestIntake({ allergies: ["penicillin"] });
    expect(checkAllergyRestriction(ingredient, intake)).toBeNull();
  });

  it("returns FilteredIngredient for exact allergy match", () => {
    const ingredient = createTestIngredient({ name: "Ibuprofen" });
    const intake = createTestIntake({ allergies: ["ibuprofen"] });
    const result = checkAllergyRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("allergy");
  });

  it("returns FilteredIngredient for drug class allergy match", () => {
    const ingredient = createTestIngredient({ name: "Ibuprofen" });
    const intake = createTestIntake({ allergies: ["NSAIDs"] });
    const result = checkAllergyRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("allergy");
  });
});

describe("checkConditionRestriction", () => {
  it("filters acetaminophen for liver disease", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const intake = createTestIntake({ medicalConditions: ["liver disease"] });
    const result = checkConditionRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("medical_condition");
  });

  it("filters NSAIDs for kidney disease", () => {
    const ingredient = createTestIngredient({ name: "Ibuprofen" });
    const intake = createTestIntake({ medicalConditions: ["kidney disease"] });
    const result = checkConditionRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("medical_condition");
  });

  it("filters pseudoephedrine for heart disease", () => {
    const ingredient = createTestIngredient({ name: "Pseudoephedrine" });
    const intake = createTestIntake({ medicalConditions: ["heart disease"] });
    const result = checkConditionRestriction(ingredient, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("medical_condition");
  });

  it("returns null when no condition contraindication", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const intake = createTestIntake({ medicalConditions: ["diabetes"] });
    expect(checkConditionRestriction(ingredient, intake)).toBeNull();
  });
});
