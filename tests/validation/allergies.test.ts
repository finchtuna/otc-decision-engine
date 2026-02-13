/**
 * Allergies — 6 Tests
 */

import { describe, it, expect } from "vitest";
import { filterIngredients, checkAllergyRestriction } from "../../src/engine/filter.js";
import { createTestIntake, createTestIngredient } from "../helpers.js";

describe("Allergies — Drug Allergy Filtering", () => {
  it("Filters exact ingredient match (allergy to ibuprofen → no ibuprofen)", () => {
    const intake = createTestIntake({ allergies: ["ibuprofen"] });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = filterIngredients([ibu], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("allergy");
  });

  it("Filters drug class match (allergy to NSAIDs → no ibuprofen, naproxen, aspirin)", () => {
    const intake = createTestIntake({ allergies: ["NSAIDs"] });
    const ingredients = [
      createTestIngredient({ name: "Ibuprofen" }),
      createTestIngredient({ name: "Naproxen Sodium" }),
      createTestIngredient({ name: "Aspirin" }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(3);
    expect(result.filtered.every((f) => f.reason === "allergy")).toBe(true);
  });

  it("Does not over-filter (allergy to penicillin → OTC ingredients unaffected)", () => {
    const intake = createTestIntake({ allergies: ["penicillin"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = filterIngredients([acet, ibu], intake);
    expect(result.passed.length).toBe(2);
    expect(result.filtered.length).toBe(0);
  });

  it("Multiple allergies → cumulative filtering", () => {
    const intake = createTestIntake({ allergies: ["ibuprofen", "acetaminophen"] });
    const ingredients = [
      createTestIngredient({ name: "Ibuprofen" }),
      createTestIngredient({ name: "Acetaminophen" }),
      createTestIngredient({ name: "Naproxen Sodium" }),
    ];
    const result = filterIngredients(ingredients, intake);
    // Ibuprofen: exact match, Acetaminophen: exact match, Naproxen: cross-react via ibuprofen
    expect(result.filtered.length).toBeGreaterThanOrEqual(2);
  });

  it("Allergy to aspirin → also flags cross-reactivity with other NSAIDs", () => {
    const intake = createTestIntake({ allergies: ["aspirin"] });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = checkAllergyRestriction(ibu, intake);
    expect(result).not.toBeNull();
    expect(result!.reason).toBe("allergy");
    expect(result!.details.toLowerCase()).toContain("cross-reactivity");
  });

  it("Allergy to acetaminophen → falls back to NSAIDs if not otherwise contraindicated", () => {
    const intake = createTestIntake({ allergies: ["acetaminophen"] });
    const ingredients = [
      createTestIngredient({ name: "Acetaminophen" }),
      createTestIngredient({ name: "Ibuprofen" }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.some((f) => f.ingredientName === "Acetaminophen")).toBe(true);
    expect(result.passed.some((p) => p.name === "Ibuprofen")).toBe(true);
  });
});
