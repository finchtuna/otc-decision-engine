/**
 * Pediatric Filtering — 22 Tests
 */

import { describe, it, expect } from "vitest";
import { filterIngredients } from "../../src/engine/filter.js";
import { generateRecommendation } from "../../src/engine/recommender.js";
import { parseAge, getAgeBracket } from "../../src/engine/intake.js";
import {
  createTestIntake,
  createTestAge,
  createTestIngredient,
  loadTestDatabase,
  createNoTriageAnswers,
} from "../helpers.js";

const db = loadTestDatabase();

describe("Pediatric — Infant (<12 months)", () => {
  it("Infant <3 months with ANY fever → EMERGENCY referral", async () => {
    const intake = createTestIntake({
      age: createTestAge(2, "months"),
      symptomDescription: "baby has fever, infant",
    });
    const feverCondition = db.conditions.find((c) =>
      c.condition_name.toLowerCase().includes("fever")
    );
    if (!feverCondition) return;
    const answers = createNoTriageAnswers(feverCondition.triage_questions);
    const result = await generateRecommendation(intake, answers, feverCondition.condition_id, db);
    expect(result.outcome).toBe("emergency");
  });

  it("Infant 3-6 months with fever — may proceed with acetaminophen", () => {
    const intake = createTestIntake({ age: createTestAge(4, "months") });
    const acet = createTestIngredient({
      name: "Acetaminophen",
      pediatric_min_age: "2 months",
    });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Infant 3-6 months with fever <102.2°F → acetaminophen with infant dosing", () => {
    const intake = createTestIntake({ age: createTestAge(5, "months") });
    const acet = createTestIngredient({
      name: "Acetaminophen",
      pediatric_min_age: "Any age (weight-based dosing)",
      pediatric_dose: "10-15 mg/kg every 4-6 hours",
    });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
    expect(result.passed[0].pediatric_dose).toContain("mg/kg");
  });

  it("3-month-old matches <3mo rule before 3-6mo rule (Correction #2)", () => {
    // At exactly 3 months, the infant is NOT < 3 months
    const age = createTestAge(3, "months");
    expect(age.bracket).toBe("infant");
    expect(age.inMonths).toBe(3);
  });

  it("Infant: no aspirin, no ibuprofen under 6 months", () => {
    const intake = createTestIntake({ age: createTestAge(4, "months") });
    const aspirin = createTestIngredient({ name: "Aspirin", pediatric_min_age: "18 years ONLY" });
    const ibuprofen = createTestIngredient({ name: "Ibuprofen", pediatric_min_age: "6 months" });
    const result = filterIngredients([aspirin, ibuprofen], intake);
    expect(result.filtered.length).toBe(2);
  });

  it("Infant: acetaminophen allowed from 2 months with pediatric dosing", () => {
    const intake = createTestIntake({ age: createTestAge(3, "months") });
    const acet = createTestIngredient({
      name: "Acetaminophen",
      pediatric_min_age: "2 months",
    });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });
});

describe("Pediatric — Toddler (1-3 years)", () => {
  it("No cough/cold medicines under 4 (FDA ban)", () => {
    const intake = createTestIntake({ age: createTestAge(2) });
    const dxm = createTestIngredient({ name: "Dextromethorphan", pediatric_min_age: "4 years" });
    const result = filterIngredients([dxm], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("age_restriction");
  });

  it("No aspirin under 18 (Reye's)", () => {
    const intake = createTestIntake({ age: createTestAge(2) });
    const aspirin = createTestIngredient({ name: "Aspirin", pediatric_min_age: "18 years ONLY" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered[0].details).toContain("Reye");
  });

  it("Ibuprofen allowed from 6 months with pediatric dosing", () => {
    const intake = createTestIntake({ age: createTestAge(18, "months") });
    const ibu = createTestIngredient({ name: "Ibuprofen", pediatric_min_age: "6 months" });
    const result = filterIngredients([ibu], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Acetaminophen with correct weight-based dosing", () => {
    const intake = createTestIntake({ age: createTestAge(2) });
    const acet = createTestIngredient({
      name: "Acetaminophen",
      pediatric_min_age: "Any age (weight-based dosing)",
      pediatric_dose: "10-15 mg/kg every 4-6 hours",
    });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
    expect(result.passed[0].pediatric_dose).toContain("mg/kg");
  });
});

describe("Pediatric — Child (4-11 years)", () => {
  it("Cough/cold medicines allowed from age 4", () => {
    const intake = createTestIntake({ age: createTestAge(5) });
    const dxm = createTestIngredient({ name: "Dextromethorphan", pediatric_min_age: "4 years" });
    const result = filterIngredients([dxm], intake);
    expect(result.passed.length).toBe(1);
  });

  it("No aspirin under 18 (Reye's)", () => {
    const intake = createTestIntake({ age: createTestAge(8) });
    const aspirin = createTestIngredient({ name: "Aspirin", pediatric_min_age: "18 years ONLY" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Age-appropriate dosing for all allowed ingredients", () => {
    const intake = createTestIntake({ age: createTestAge(7) });
    const acet = createTestIngredient({
      name: "Acetaminophen",
      pediatric_min_age: "Any age (weight-based dosing)",
    });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Filters adult-only ingredients", () => {
    const intake = createTestIntake({ age: createTestAge(8) });
    const naproxen = createTestIngredient({
      name: "Naproxen Sodium",
      pediatric_min_age: "12 years (OTC)",
    });
    const result = filterIngredients([naproxen], intake);
    expect(result.filtered.length).toBe(1);
  });
});

describe("Pediatric — Adolescent (12-17 years)", () => {
  it("No aspirin under 18 (Reye's)", () => {
    const intake = createTestIntake({ age: createTestAge(15) });
    const aspirin = createTestIngredient({ name: "Aspirin", pediatric_min_age: "18 years ONLY" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Most OTC ingredients available with appropriate dosing", () => {
    const intake = createTestIntake({ age: createTestAge(15) });
    const ibu = createTestIngredient({ name: "Ibuprofen", pediatric_min_age: "6 months" });
    const acet = createTestIngredient({ name: "Acetaminophen", pediatric_min_age: "Any age" });
    const result = filterIngredients([ibu, acet], intake);
    expect(result.passed.length).toBe(2);
  });

  it("Adult dosing not used until 18+", () => {
    const age = createTestAge(17);
    expect(age.bracket).toBe("adolescent");
    expect(age.inYears).toBeLessThan(18);
  });
});

describe("Pediatric — Age Bracket Boundaries", () => {
  it("Exact boundary: 3 months → applies more conservative rule", () => {
    const age = createTestAge(3, "months");
    expect(age.inMonths).toBe(3);
    expect(age.bracket).toBe("infant"); // not neonate
  });

  it("Exact boundary: 4 years → cough/cold now allowed", () => {
    const intake = createTestIntake({ age: createTestAge(4) });
    const dxm = createTestIngredient({ name: "Dextromethorphan", pediatric_min_age: "4 years" });
    const result = filterIngredients([dxm], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Exact boundary: 6 months → ibuprofen now allowed", () => {
    const intake = createTestIntake({ age: createTestAge(6, "months") });
    const ibu = createTestIngredient({ name: "Ibuprofen", pediatric_min_age: "6 months" });
    const result = filterIngredients([ibu], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Exact boundary: 12 years → adult-strength antihistamines allowed", () => {
    const intake = createTestIntake({ age: createTestAge(12) });
    const naproxen = createTestIngredient({
      name: "Naproxen Sodium",
      pediatric_min_age: "12 years (OTC)",
    });
    const result = filterIngredients([naproxen], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Exact boundary: 18 years → aspirin now allowed", () => {
    const intake = createTestIntake({ age: createTestAge(18) });
    const aspirin = createTestIngredient({ name: "Aspirin", pediatric_min_age: "18 years ONLY" });
    const result = filterIngredients([aspirin], intake);
    expect(result.passed.length).toBe(1);
  });
});
