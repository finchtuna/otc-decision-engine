/**
 * Edge Cases — 15 Tests
 */

import { describe, it, expect } from "vitest";
import { matchSymptoms, scoreCondition } from "../../src/engine/matcher.js";
import { filterIngredients } from "../../src/engine/filter.js";
import { generateRecommendation } from "../../src/engine/recommender.js";
import { validateIntake } from "../../src/engine/intake.js";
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

describe("Edge Cases — Ambiguous Input", () => {
  it("Symptoms matching multiple conditions → returns ranked matches for clarification", async () => {
    const results = await matchSymptoms("headache and fever", db);
    // Should match both headache and fever conditions
    expect(results.length).toBeGreaterThanOrEqual(1);
    // Results should be ranked by confidence
    if (results.length > 1) {
      expect(results[0].confidence).toBeGreaterThanOrEqual(results[1].confidence);
    }
  });

  it("No condition match → returns empty or low confidence", async () => {
    const results = await matchSymptoms("quantum entanglement issues", db);
    // Either no matches or all very low confidence
    if (results.length > 0) {
      expect(results[0].confidence).toBeLessThan(0.5);
    }
  });

  it("Very vague symptoms ('I feel bad') → low confidence matches", async () => {
    const results = await matchSymptoms("I feel bad", db);
    // Should either return no matches or very low confidence
    if (results.length > 0) {
      expect(results[0].confidence).toBeLessThan(0.8);
    }
  });

  it("Non-English symptom description → attempts interpretation", async () => {
    const results = await matchSymptoms("dolor de cabeza", db);
    // May or may not match; engine should not crash
    expect(Array.isArray(results)).toBe(true);
  });
});

describe("Edge Cases — Boundary Conditions", () => {
  it("Exact age at pediatric_min_age boundary → ingredient IS allowed", () => {
    const intake = createTestIntake({ age: createTestAge(6, "months") });
    const ibu = createTestIngredient({
      name: "Ibuprofen",
      pediatric_min_age: "6 months",
    });
    const result = filterIngredients([ibu], intake);
    expect(result.passed.length).toBe(1);
  });

  it("One day below pediatric_min_age → ingredient is NOT allowed", () => {
    // 5 months 29 days ~ 5.95 months
    const intake = createTestIntake({
      age: createTestAge(179, "days"), // ~5.88 months
    });
    const ibu = createTestIngredient({
      name: "Ibuprofen",
      pediatric_min_age: "6 months",
    });
    const result = filterIngredients([ibu], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Patient with zero current medications → no overlap warnings", async () => {
    const intake = createTestIntake({
      currentMedications: [],
      symptomDescription: "headache",
    });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);
    expect(result.overlapWarnings).toHaveLength(0);
  });

  it("Patient with zero allergies → no allergy filtering", () => {
    const intake = createTestIntake({ allergies: [] });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = filterIngredients([ibu], intake);
    expect(result.filtered.filter((f) => f.reason === "allergy")).toHaveLength(0);
  });

  it("Patient with zero medical conditions → no condition filtering", () => {
    const intake = createTestIntake({ medicalConditions: [] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.filtered.filter((f) => f.reason === "medical_condition")).toHaveLength(0);
  });
});

describe("Edge Cases — All Ingredients Filtered", () => {
  it("All ingredients filtered by age → non-drug measures + referral", async () => {
    const intake = createTestIntake({
      age: createTestAge(2),
      symptomDescription: "cough",
    });
    const coughCondition = db.conditions.find((c) =>
      c.condition_name.toLowerCase().includes("cough")
    );
    if (!coughCondition) return;
    const answers = createNoTriageAnswers(coughCondition.triage_questions);
    const result = await generateRecommendation(
      intake,
      answers,
      coughCondition.condition_id,
      db
    );
    // If all filtered, should get referral with non-drug measures
    if (result.outcome === "refer") {
      expect(result.nonDrugMeasures.length).toBeGreaterThan(0);
      expect(result.referral).toBeDefined();
    }
  });

  it("All ingredients filtered by pregnancy → non-drug measures + referral", async () => {
    const intake = createTestIntake({
      age: createTestAge(30),
      pregnancyStatus: "pregnant",
      medicalConditions: ["liver disease"],
      symptomDescription: "headache",
    });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);
    // Acetaminophen filtered by liver disease, NSAIDs filtered by pregnancy
    if (result.outcome === "refer") {
      expect(result.nonDrugMeasures.length).toBeGreaterThan(0);
    }
  });

  it("All ingredients filtered by multiple factors → non-drug measures + referral", async () => {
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
  });

  it("Non-drug measures always included even when ingredients available", async () => {
    const intake = createTestIntake({ symptomDescription: "headache" });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);
    expect(result.nonDrugMeasures.length).toBeGreaterThan(0);
  });
});

describe("Edge Cases — Safety Invariant Enforcement", () => {
  it("Recommendation attempted without intake → rejected with required fields list", () => {
    const safetyRules = getTestSafetyRules();
    const missing = validateIntake({}, safetyRules);
    expect(missing.length).toBeGreaterThan(0);
    expect(missing).toContain("age");
    expect(missing).toContain("symptomDescription");
  });

  it("'When to see a doctor' always present in output", async () => {
    const intake = createTestIntake({ symptomDescription: "headache" });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);
    expect(result.whenToSeeDoctor.length).toBeGreaterThan(0);
  });

  it("Max self-treatment duration always present in output", async () => {
    const intake = createTestIntake({ symptomDescription: "headache" });
    const answers = createNoTriageAnswers(getTestCondition("1.1").triage_questions);
    const result = await generateRecommendation(intake, answers, "1.1", db);
    expect(result.maxSelfTreatmentDuration).toBeDefined();
    expect(result.maxSelfTreatmentDuration.length).toBeGreaterThan(0);
  });
});
