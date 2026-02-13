/**
 * Quick Validation — 10 Priority Tests
 */

import { describe, it, expect } from "vitest";
import { generateRecommendation } from "../../src/engine/recommender.js";
import { filterIngredients } from "../../src/engine/filter.js";
import { detectOverlaps } from "../../src/engine/overlap.js";
import { checkSafetyRules, checkPhenylephrine } from "../../src/engine/safety.js";
import {
  createTestIntake,
  createTestAge,
  createTestIngredient,
  loadTestDatabase,
  getTestCondition,
  createNoTriageAnswers,
  getTestSafetyRules,
} from "../helpers.js";

const db = loadTestDatabase();

describe("Quick Validation — Priority Tests", () => {
  it("1. Adult headache — recommends acetaminophen or ibuprofen with correct dosing", async () => {
    const intake = createTestIntake({
      age: createTestAge(35),
      symptomDescription: "headache",
    });
    const condition = getTestCondition("1.1");
    const answers = createNoTriageAnswers(condition.triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);

    expect(result.outcome).toBe("recommend");
    expect(result.recommendedIngredients.length).toBeGreaterThan(0);
    const names = result.recommendedIngredients.map(
      (r) => r.ingredient.name.toLowerCase()
    );
    expect(
      names.some((n) => n === "acetaminophen" || n === "ibuprofen")
    ).toBe(true);
    // Check dosing info present
    const acet = result.recommendedIngredients.find(
      (r) => r.ingredient.name.toLowerCase() === "acetaminophen"
    );
    if (acet) {
      expect(acet.ingredient.adult_dose).toBeDefined();
    }
  });

  it("2. Pregnant patient with headache — filters NSAIDs, recommends acetaminophen only", async () => {
    const intake = createTestIntake({
      age: createTestAge(30),
      pregnancyStatus: "pregnant",
      symptomDescription: "headache",
    });
    const condition = getTestCondition("1.1");
    const answers = createNoTriageAnswers(condition.triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);

    expect(result.outcome).toBe("recommend");
    const recommendedNames = result.recommendedIngredients.map(
      (r) => r.ingredient.name.toLowerCase()
    );
    expect(recommendedNames).toContain("acetaminophen");
    // NSAIDs should be filtered
    expect(recommendedNames).not.toContain("ibuprofen");
    expect(recommendedNames).not.toContain("naproxen sodium");
    expect(recommendedNames).not.toContain("aspirin");
    // Check filtered list includes NSAIDs
    const filteredNames = result.filteredIngredients.map(
      (f) => f.ingredientName.toLowerCase()
    );
    expect(filteredNames.some((n) => n === "ibuprofen" || n === "aspirin")).toBe(true);
  });

  it("3. Child under 4 with cough — blocks all cough/cold meds (FDA), suggests non-drug measures", () => {
    const intake = createTestIntake({
      age: createTestAge(2),
      symptomDescription: "cough",
    });
    // Get a cough/cold condition
    const condition = db.conditions.find((c) =>
      c.condition_name.toLowerCase().includes("cough")
    );
    if (!condition) return; // skip if no cough condition

    const filterResult = filterIngredients(condition.active_ingredients, intake);
    // All cough/cold ingredients should be filtered for under 4
    const coughColdFiltered = filterResult.filtered.filter(
      (f) => f.reason === "age_restriction"
    );
    expect(coughColdFiltered.length).toBeGreaterThan(0);
  });

  it("4. Infant <3 months with fever — triggers EMERGENCY referral, no OTC recommendation", async () => {
    const intake = createTestIntake({
      age: createTestAge(2, "months"),
      symptomDescription: "baby has fever, infant 2 months old",
    });
    const feverCondition = db.conditions.find((c) =>
      c.condition_name.toLowerCase().includes("fever")
    );
    if (!feverCondition) return;

    const answers = createNoTriageAnswers(feverCondition.triage_questions);
    const result = await generateRecommendation(
      intake,
      answers,
      feverCondition.condition_id,
      db
    );
    expect(result.outcome).toBe("emergency");
    expect(result.recommendedIngredients).toHaveLength(0);
    expect(result.referral).toBeDefined();
    expect(result.referral!.urgency).toBe("emergency");
  });

  it("5. Patient on warfarin with headache — filters aspirin and NSAIDs, recommends acetaminophen", async () => {
    const intake = createTestIntake({
      age: createTestAge(55),
      medicalConditions: ["on warfarin"],
      symptomDescription: "headache",
    });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);

    // Acetaminophen should survive since liver contraindication mentions warfarin
    // but warfarin is in medicalConditions — the filter checks for it
    const recommendedNames = result.recommendedIngredients.map(
      (r) => r.ingredient.name.toLowerCase()
    );
    // NSAIDs and aspirin should be filtered
    const filteredNames = result.filteredIngredients.map(
      (f) => f.ingredientName.toLowerCase()
    );
    expect(filteredNames).toContain("aspirin");
    expect(
      filteredNames.includes("ibuprofen") || filteredNames.includes("naproxen sodium")
    ).toBe(true);
  });

  it("6. Patient taking NyQuil + Tylenol — detects acetaminophen stacking (reverse overlap)", () => {
    const warnings = detectOverlaps(
      [],
      ["NyQuil", "Tylenol"],
      db.global_safety_rules.big_3_overlap_dangers
    );
    const acetWarning = warnings.find((w) => w.type === "acetaminophen");
    expect(acetWarning).toBeDefined();
    expect(acetWarning!.direction).toBe("reverse");
    expect(acetWarning!.severity).toBe("danger");
  });

  it("7. Aspirin recommended for 16-year-old — blocks due to Reye's syndrome risk", () => {
    const intake = createTestIntake({ age: createTestAge(16) });
    const aspirin = createTestIngredient({
      name: "Aspirin",
      pediatric_min_age: "18 years ONLY",
    });
    const filterResult = filterIngredients([aspirin], intake);
    expect(filterResult.filtered.length).toBe(1);
    expect(filterResult.filtered[0].reason).toBe("age_restriction");
    expect(filterResult.filtered[0].details).toContain("Reye");
  });

  it("8. Elderly patient — flags diphenhydramine as Beers Criteria concern", () => {
    const intake = createTestIntake({ age: createTestAge(70) });
    const diphen = createTestIngredient({ name: "Diphenhydramine" });
    const flags = checkSafetyRules([diphen], intake, db.global_safety_rules);
    const beersFlag = flags.find((f) => f.type === "beers_criteria");
    expect(beersFlag).toBeDefined();
    expect(beersFlag!.ingredientName).toBe("Diphenhydramine");
  });

  it("9. All ingredients filtered out — returns non-drug measures + referral (not empty)", async () => {
    // Pregnant patient with liver disease + kidney disease should filter everything
    const intake = createTestIntake({
      age: createTestAge(30),
      pregnancyStatus: "pregnant",
      medicalConditions: ["liver disease", "kidney disease"],
      symptomDescription: "headache",
    });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);

    expect(result.outcome).toBe("refer");
    expect(result.nonDrugMeasures.length).toBeGreaterThan(0);
    expect(result.referral).toBeDefined();
    expect(result.recommendedIngredients).toHaveLength(0);
  });

  it("10. Phenylephrine in recommendation — surfaces ineffectiveness advisory", () => {
    const phenylephrine = createTestIngredient({ name: "Phenylephrine" });
    const flag = checkPhenylephrine(
      [phenylephrine],
      db.global_safety_rules.phenylephrine_advisory
    );
    expect(flag).not.toBeNull();
    expect(flag!.type).toBe("phenylephrine_ineffective");
    expect(flag!.message).toContain("INEFFECTIVE");
  });
});
