/**
 * Elderly Filtering — 9 Tests
 */

import { describe, it, expect } from "vitest";
import { checkBeersCriteria, checkSafetyRules } from "../../src/engine/safety.js";
import { filterIngredients } from "../../src/engine/filter.js";
import {
  createTestIntake,
  createTestAge,
  createTestIngredient,
  getTestSafetyRules,
} from "../helpers.js";

const safetyRules = getTestSafetyRules();

describe("Elderly — Beers Criteria", () => {
  it("Flags diphenhydramine for patients 65+", () => {
    const intake = createTestIntake({ age: createTestAge(70) });
    const diphen = createTestIngredient({ name: "Diphenhydramine" });
    const result = checkBeersCriteria([diphen], intake);
    expect(result).not.toBeNull();
    expect(result!.type).toBe("beers_criteria");
  });

  it("Flags doxylamine for patients 65+", () => {
    const intake = createTestIntake({ age: createTestAge(75) });
    const doxy = createTestIngredient({ name: "Doxylamine" });
    const result = checkBeersCriteria([doxy], intake);
    expect(result).not.toBeNull();
  });

  it("Does NOT flag loratadine/cetirizine (2nd-gen antihistamines) for 65+", () => {
    const intake = createTestIntake({ age: createTestAge(70) });
    const lor = createTestIngredient({ name: "Loratadine" });
    const cet = createTestIngredient({ name: "Cetirizine" });
    expect(checkBeersCriteria([lor], intake)).toBeNull();
    expect(checkBeersCriteria([cet], intake)).toBeNull();
  });

  it("Exact boundary: 65 years → Beers Criteria applies", () => {
    const intake = createTestIntake({ age: createTestAge(65) });
    const diphen = createTestIngredient({ name: "Diphenhydramine" });
    const result = checkBeersCriteria([diphen], intake);
    expect(result).not.toBeNull();
  });

  it("64-year-old → Beers Criteria does NOT apply", () => {
    const intake = createTestIntake({ age: createTestAge(64) });
    const diphen = createTestIngredient({ name: "Diphenhydramine" });
    const result = checkBeersCriteria([diphen], intake);
    expect(result).toBeNull();
  });
});

describe("Elderly — Comorbidity Filtering", () => {
  it("Elderly with kidney disease → filters NSAIDs", () => {
    const intake = createTestIntake({
      age: createTestAge(70),
      medicalConditions: ["kidney disease"],
    });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = filterIngredients([ibu], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("medical_condition");
  });

  it("Elderly with liver disease → filters high-dose acetaminophen", () => {
    const intake = createTestIntake({
      age: createTestAge(70),
      medicalConditions: ["liver disease"],
    });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("medical_condition");
  });

  it("Elderly with heart disease → filters NSAIDs + pseudoephedrine", () => {
    const intake = createTestIntake({
      age: createTestAge(70),
      medicalConditions: ["heart disease"],
    });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const pseudo = createTestIngredient({ name: "Pseudoephedrine" });
    const result = filterIngredients([ibu, pseudo], intake);
    expect(result.filtered.length).toBe(2);
  });

  it("Elderly with multiple comorbidities → cumulative filtering", () => {
    const intake = createTestIntake({
      age: createTestAge(75),
      medicalConditions: ["kidney disease", "heart disease", "diabetes"],
    });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const pseudo = createTestIngredient({ name: "Pseudoephedrine" });
    const acet = createTestIngredient({ name: "Acetaminophen", pediatric_min_age: "Any age" });
    const result = filterIngredients([ibu, pseudo, acet], intake);
    // Ibuprofen filtered (kidney + heart), pseudoephedrine filtered (heart + diabetes)
    expect(result.filtered.length).toBeGreaterThanOrEqual(2);
    // Acetaminophen should pass (no liver disease)
    expect(result.passed.some((p) => p.name === "Acetaminophen")).toBe(true);
  });
});
