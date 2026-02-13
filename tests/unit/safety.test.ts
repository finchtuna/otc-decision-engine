/**
 * Unit tests for safety rules
 */

import { describe, it, expect } from "vitest";
import {
  checkPhenylephrine,
  checkReyesSyndrome,
  checkFDACoughColdBan,
  checkBeersCriteria,
} from "../../src/engine/safety.js";
import {
  createTestIntake,
  createTestIngredient,
  createTestAge,
  getTestSafetyRules,
} from "../helpers.js";

const safetyRules = getTestSafetyRules();

describe("checkPhenylephrine", () => {
  it("flags oral phenylephrine products as ineffective", () => {
    const ingredients = [createTestIngredient({ name: "Phenylephrine" })];
    const result = checkPhenylephrine(ingredients, safetyRules.phenylephrine_advisory);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("phenylephrine_ineffective");
    expect(result!.ingredientName).toBe("Phenylephrine");
  });

  it("does not flag non-phenylephrine ingredients", () => {
    const ingredients = [createTestIngredient({ name: "Acetaminophen" })];
    const result = checkPhenylephrine(ingredients, safetyRules.phenylephrine_advisory);
    expect(result).toBeNull();
  });
});

describe("checkReyesSyndrome", () => {
  it("flags aspirin for patient under 18", () => {
    const ingredients = [createTestIngredient({ name: "Aspirin" })];
    const intake = createTestIntake({ age: createTestAge(16) });
    const result = checkReyesSyndrome(ingredients, intake);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("reyes_syndrome");
  });

  it("does not flag aspirin for patient 18+", () => {
    const ingredients = [createTestIngredient({ name: "Aspirin" })];
    const intake = createTestIntake({ age: createTestAge(18) });
    const result = checkReyesSyndrome(ingredients, intake);
    expect(result).toBeNull();
  });

  it("does not flag non-aspirin ingredients for any age", () => {
    const ingredients = [createTestIngredient({ name: "Ibuprofen" })];
    const intake = createTestIntake({ age: createTestAge(10) });
    const result = checkReyesSyndrome(ingredients, intake);
    expect(result).toBeNull();
  });
});

describe("checkFDACoughColdBan", () => {
  it("flags cough/cold ingredients for patient under 4", () => {
    const ingredients = [createTestIngredient({ name: "Dextromethorphan" })];
    const intake = createTestIntake({ age: createTestAge(2) });
    const result = checkFDACoughColdBan(ingredients, intake);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("fda_cough_cold_ban");
  });

  it("does not flag for patient 4+", () => {
    const ingredients = [createTestIngredient({ name: "Dextromethorphan" })];
    const intake = createTestIntake({ age: createTestAge(5) });
    const result = checkFDACoughColdBan(ingredients, intake);
    expect(result).toBeNull();
  });
});

describe("checkBeersCriteria", () => {
  it("flags diphenhydramine for patient 65+", () => {
    const ingredients = [createTestIngredient({ name: "Diphenhydramine" })];
    const intake = createTestIntake({ age: createTestAge(70) });
    const result = checkBeersCriteria(ingredients, intake);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("beers_criteria");
  });

  it("flags doxylamine for patient 65+", () => {
    const ingredients = [createTestIngredient({ name: "Doxylamine" })];
    const intake = createTestIntake({ age: createTestAge(65) });
    const result = checkBeersCriteria(ingredients, intake);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("beers_criteria");
  });

  it("does not flag for patient under 65", () => {
    const ingredients = [createTestIngredient({ name: "Diphenhydramine" })];
    const intake = createTestIntake({ age: createTestAge(64) });
    const result = checkBeersCriteria(ingredients, intake);
    expect(result).toBeNull();
  });

  it("does not flag 2nd-gen antihistamines for any age", () => {
    const ingredients = [createTestIngredient({ name: "Loratadine" })];
    const intake = createTestIntake({ age: createTestAge(70) });
    const result = checkBeersCriteria(ingredients, intake);
    expect(result).toBeNull();
  });
});
