import { describe, it, expect } from "vitest";
import { checkUniversalRedFlags, evaluateTriage } from "../../src/engine/triage.js";
import type { Condition } from "../../src/types/database.js";
import { createTestAge, createTestIntake } from "../helpers.js";

function createCondition(overrides: Partial<Condition> = {}): Condition {
  return {
    condition_id: "test.1",
    condition_name: "Test Condition",
    category: "Test",
    chapter_reference: "Chapter 0",
    common_search_terms: ["test"],
    triage_questions: [],
    exclusions_for_self_treatment: [],
    active_ingredients: [],
    non_drug_measures: [],
    overlap_warnings: [],
    max_self_treatment_duration: "10 days",
    when_to_see_doctor_during_treatment: [],
    ...overrides,
  };
}

describe("checkUniversalRedFlags", () => {
  it("does not match infant red flag without fever terms", () => {
    const redFlags = ["Symptoms in infant < 3 months with fever"];
    const matched = checkUniversalRedFlags("newborn has runny nose", redFlags);
    expect(matched).toHaveLength(0);
  });

  it("matches infant red flag when infant and fever terms are both present", () => {
    const redFlags = ["Symptoms in infant < 3 months with fever"];
    const matched = checkUniversalRedFlags("2 month infant with fever", redFlags);
    expect(matched).toHaveLength(1);
  });
});

describe("evaluateTriage", () => {
  it("refers breastfeeding patient when exclusion says pregnant or breastfeeding", () => {
    const condition = createCondition({
      exclusions_for_self_treatment: [
        "Pregnant or breastfeeding patients should be referred before self-treatment",
      ],
    });
    const intake = createTestIntake({
      pregnancyStatus: "not_pregnant",
      breastfeeding: true,
    });

    const result = evaluateTriage(condition, [], intake, []);
    expect(result.outcome).toBe("refer");
    expect(result.matchedExclusions).toContain(
      "Pregnant or breastfeeding patients should be referred before self-treatment"
    );
  });

  it("uses pediatric duration limit for children under threshold", () => {
    const condition = createCondition({
      exclusions_for_self_treatment: ["Symptoms worsening despite OTC treatment at maximum duration"],
      max_self_treatment_duration: "3 days adults, 24 hours children <2 years",
    });
    const intake = createTestIntake({
      age: createTestAge(1),
      symptomDuration: "2 days",
    });

    const result = evaluateTriage(condition, [], intake, []);
    expect(result.outcome).toBe("refer");
  });

  it("uses adult duration limit for adults", () => {
    const condition = createCondition({
      exclusions_for_self_treatment: ["Symptoms worsening despite OTC treatment at maximum duration"],
      max_self_treatment_duration: "3 days adults, 24 hours children <2 years",
    });
    const intake = createTestIntake({
      age: createTestAge(30),
      symptomDuration: "2 days",
    });

    const result = evaluateTriage(condition, [], intake, []);
    expect(result.outcome).toBe("proceed");
  });
});
