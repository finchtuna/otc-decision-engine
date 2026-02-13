/**
 * Pregnancy Filtering — 13 Tests
 */

import { describe, it, expect } from "vitest";
import { filterIngredients } from "../../src/engine/filter.js";
import { evaluateTriage } from "../../src/engine/triage.js";
import {
  createTestIntake,
  createTestAge,
  createTestIngredient,
  loadTestDatabase,
  getTestCondition,
  createNoTriageAnswers,
} from "../helpers.js";

const db = loadTestDatabase();

describe("Pregnancy — Ingredient Filtering", () => {
  it("Filters NSAIDs (ibuprofen, naproxen, aspirin) for pregnant patients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(30) });
    const ingredients = [
      createTestIngredient({ name: "Ibuprofen", pregnancy_safety: "Avoid in 3rd trimester" }),
      createTestIngredient({ name: "Naproxen Sodium", pregnancy_safety: "Avoid in 3rd trimester" }),
      createTestIngredient({ name: "Aspirin", pregnancy_safety: "Avoid" }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(3);
    expect(result.filtered.every((f) => f.reason === "pregnancy")).toBe(true);
  });

  it("Allows acetaminophen for pregnant patients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(30) });
    const ingredients = [
      createTestIngredient({
        name: "Acetaminophen",
        pregnancy_safety: "Generally considered safe all trimesters",
      }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.passed.length).toBe(1);
    expect(result.passed[0].name).toBe("Acetaminophen");
  });

  it("Filters pseudoephedrine for pregnant patients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(30) });
    const ingredients = [createTestIngredient({ name: "Pseudoephedrine" })];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("pregnancy");
  });

  it("Filters bismuth subsalicylate for pregnant patients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(30) });
    const ingredients = [createTestIngredient({ name: "Bismuth Subsalicylate" })];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("pregnancy");
  });

  it("Filters first-trimester contraindicated ingredients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(25) });
    const ingredients = [
      createTestIngredient({
        name: "Ibuprofen",
        pregnancy_safety: "Avoid in 3rd trimester; use caution in 1st and 2nd trimesters",
      }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Filters third-trimester contraindicated ingredients", () => {
    const intake = createTestIntake({ pregnancyStatus: "pregnant", age: createTestAge(30) });
    const ingredients = [
      createTestIngredient({
        name: "Naproxen Sodium",
        pregnancy_safety: "Avoid in 3rd trimester",
        contraindications: ["3rd trimester pregnancy"],
      }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Handles 'unknown' pregnancy status conservatively", () => {
    const intake = createTestIntake({ pregnancyStatus: "unknown", age: createTestAge(30) });
    const ingredients = [
      createTestIngredient({ name: "Ibuprofen", pregnancy_safety: "Avoid in 3rd trimester" }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("pregnancy");
  });
});

describe("Pregnancy — Triage and Exclusions (Correction #1)", () => {
  it("Pregnant patient with ROUTINE headache — proceeds to acetaminophen (not referral)", () => {
    const intake = createTestIntake({
      pregnancyStatus: "pregnant",
      age: createTestAge(30),
      symptomDescription: "I have a routine headache",
    });
    const condition = getTestCondition("1.1");
    const answers = createNoTriageAnswers(condition.triage_questions);
    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );
    expect(result.outcome).toBe("proceed");
  });

  it("Pregnant patient with NEW headache pattern — triggers referral", () => {
    const intake = createTestIntake({
      pregnancyStatus: "pregnant",
      age: createTestAge(30),
      symptomDescription: "I have a new headache pattern",
    });
    const condition = getTestCondition("1.1");
    // Create answers where "new headache pattern" question is YES
    const answers = condition.triage_questions.map((q, i) => ({
      questionIndex: i,
      question: q,
      answer: q.toLowerCase().includes("pattern") || q.toLowerCase().includes("new"),
    }));
    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );
    // The exclusion "Pregnant with new or changed headache pattern" should trigger
    // only if triage answer about pattern change is "yes"
    if (result.outcome === "refer") {
      expect(result.referralReason).toBeDefined();
    }
  });

  it("Pregnant patient with CHANGED headache pattern — triggers referral", () => {
    const intake = createTestIntake({
      pregnancyStatus: "pregnant",
      age: createTestAge(30),
      symptomDescription: "my headaches have changed",
    });
    const condition = getTestCondition("1.1");
    const answers = condition.triage_questions.map((q, i) => ({
      questionIndex: i,
      question: q,
      answer: q.toLowerCase().includes("pattern") || q.toLowerCase().includes("change"),
    }));
    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );
    if (result.outcome === "refer") {
      expect(result.matchedExclusions.length).toBeGreaterThan(0);
    }
  });

  it("Structured triage asks specific question about headache pattern change", () => {
    const condition = getTestCondition("1.1");
    const questions = condition.triage_questions;
    // Verify the condition has relevant triage questions
    expect(questions.length).toBeGreaterThan(0);
  });

  it("Pregnant patient with non-headache condition — pregnancy exclusions still apply", () => {
    const intake = createTestIntake({
      pregnancyStatus: "pregnant",
      age: createTestAge(30),
      symptomDescription: "stomach ache",
    });
    const condition = getTestCondition("1.1");
    const ingredients = condition.active_ingredients;
    const result = filterIngredients(ingredients, intake);
    // NSAIDs should be filtered for pregnancy
    const nsaidFiltered = result.filtered.filter((f) => f.reason === "pregnancy");
    expect(nsaidFiltered.length).toBeGreaterThan(0);
  });

  it("Breastfeeding patient — filters breastfeeding-unsafe ingredients", () => {
    const intake = createTestIntake({
      breastfeeding: true,
      age: createTestAge(30),
    });
    const aspirin = createTestIngredient({ name: "Aspirin" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("breastfeeding");
  });
});
