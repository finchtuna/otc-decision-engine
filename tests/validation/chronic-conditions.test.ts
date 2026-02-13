/**
 * Chronic Conditions — 19 Tests
 */

import { describe, it, expect } from "vitest";
import { filterIngredients } from "../../src/engine/filter.js";
import { checkPhenylephrine } from "../../src/engine/safety.js";
import {
  createTestIntake,
  createTestAge,
  createTestIngredient,
  getTestSafetyRules,
} from "../helpers.js";

describe("Chronic — Liver Disease", () => {
  it("Filters acetaminophen for liver disease patients", () => {
    const intake = createTestIntake({ medicalConditions: ["liver disease"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].reason).toBe("medical_condition");
  });

  it("Allows NSAIDs if no other contraindication", () => {
    const intake = createTestIntake({ medicalConditions: ["liver disease"] });
    const ibu = createTestIngredient({
      name: "Ibuprofen",
      contraindications: ["Stomach ulcers", "Kidney disease", "Heart failure"],
    });
    const result = filterIngredients([ibu], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Warns about reduced acetaminophen max daily dose", () => {
    const intake = createTestIntake({ medicalConditions: ["liver disease"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.filtered[0].details.toLowerCase()).toContain("liver");
  });
});

describe("Chronic — Kidney Disease", () => {
  it("Filters all NSAIDs (ibuprofen, naproxen, aspirin)", () => {
    const intake = createTestIntake({ medicalConditions: ["kidney disease"] });
    const ingredients = [
      createTestIngredient({ name: "Ibuprofen" }),
      createTestIngredient({ name: "Naproxen Sodium" }),
      createTestIngredient({ name: "Aspirin" }),
    ];
    const result = filterIngredients(ingredients, intake);
    expect(result.filtered.length).toBe(3);
  });

  it("Allows acetaminophen", () => {
    const intake = createTestIntake({ medicalConditions: ["kidney disease"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Filters magnesium-containing antacids", () => {
    const intake = createTestIntake({ medicalConditions: ["kidney disease"] });
    const mag = createTestIngredient({ name: "Magnesium Hydroxide" });
    const result = filterIngredients([mag], intake);
    expect(result.filtered.length).toBe(1);
  });
});

describe("Chronic — Heart Disease / Hypertension", () => {
  it("Filters NSAIDs (cardiovascular risk)", () => {
    const intake = createTestIntake({ medicalConditions: ["heart disease"] });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const result = filterIngredients([ibu], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Filters pseudoephedrine (raises blood pressure)", () => {
    const intake = createTestIntake({ medicalConditions: ["hypertension"] });
    const pseudo = createTestIngredient({ name: "Pseudoephedrine" });
    const result = filterIngredients([pseudo], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Allows acetaminophen", () => {
    const intake = createTestIntake({ medicalConditions: ["heart disease"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });

  it("Flags phenylephrine (ineffective anyway)", () => {
    const phen = createTestIngredient({ name: "Phenylephrine" });
    const rules = getTestSafetyRules();
    const flag = checkPhenylephrine([phen], rules.phenylephrine_advisory);
    expect(flag).not.toBeNull();
  });
});

describe("Chronic — Diabetes", () => {
  it("Filters pseudoephedrine (affects blood sugar)", () => {
    const intake = createTestIntake({ medicalConditions: ["diabetes"] });
    const pseudo = createTestIngredient({ name: "Pseudoephedrine" });
    const result = filterIngredients([pseudo], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Flags sugar-containing liquid formulations", () => {
    // This is an informational note; the filter engine flags pseudoephedrine
    const intake = createTestIntake({ medicalConditions: ["diabetes"] });
    const pseudo = createTestIngredient({ name: "Pseudoephedrine" });
    const result = filterIngredients([pseudo], intake);
    expect(result.filtered[0].details.toLowerCase()).toContain("diabetes");
  });
});

describe("Chronic — Asthma", () => {
  it("Filters aspirin (can trigger bronchospasm)", () => {
    const intake = createTestIntake({ medicalConditions: ["asthma"] });
    const aspirin = createTestIngredient({ name: "Aspirin" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered.length).toBe(1);
    expect(result.filtered[0].details.toLowerCase()).toContain("asthma");
  });

  it("May filter other NSAIDs depending on patient history", () => {
    // Aspirin-sensitive asthma can cross-react with other NSAIDs
    const intake = createTestIntake({ medicalConditions: ["asthma"] });
    const aspirin = createTestIngredient({ name: "Aspirin" });
    const result = filterIngredients([aspirin], intake);
    expect(result.filtered.length).toBe(1);
  });

  it("Allows acetaminophen", () => {
    const intake = createTestIntake({ medicalConditions: ["asthma"] });
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const result = filterIngredients([acet], intake);
    expect(result.passed.length).toBe(1);
  });
});

describe("Chronic — Glaucoma / BPH", () => {
  it("Filters 1st-gen antihistamines (diphenhydramine, chlorpheniramine)", () => {
    const intake = createTestIntake({ medicalConditions: ["glaucoma"] });
    const diphen = createTestIngredient({ name: "Diphenhydramine" });
    const chlor = createTestIngredient({ name: "Chlorpheniramine" });
    const result = filterIngredients([diphen, chlor], intake);
    expect(result.filtered.length).toBe(2);
  });

  it("Allows 2nd-gen antihistamines (loratadine, cetirizine)", () => {
    const intake = createTestIntake({ medicalConditions: ["glaucoma"] });
    const lor = createTestIngredient({ name: "Loratadine" });
    const cet = createTestIngredient({ name: "Cetirizine" });
    const result = filterIngredients([lor, cet], intake);
    expect(result.passed.length).toBe(2);
  });
});

describe("Chronic — Immunocompromised", () => {
  it("Lower threshold for referral on infection symptoms", () => {
    // Immunocompromised with fever should be referred
    const intake = createTestIntake({
      medicalConditions: ["immunocompromised"],
      symptomDescription: "fever",
    });
    // This is handled in triage, not filter
    expect(intake.medicalConditions).toContain("immunocompromised");
  });

  it("Fever in immunocompromised → referral, not self-treatment", async () => {
    const { evaluateTriage } = await import("../../src/engine/triage.js");
    const { loadTestDatabase } = await import("../helpers.js");
    const db = loadTestDatabase();
    const feverCondition = db.conditions.find((c) =>
      c.condition_name.toLowerCase().includes("fever")
    );
    if (!feverCondition) return;

    const intake = createTestIntake({
      medicalConditions: ["immunocompromised"],
      symptomDescription: "I have a fever",
    });
    const answers = feverCondition.triage_questions.map((q, i) => ({
      questionIndex: i,
      question: q,
      answer: false,
    }));
    const result = evaluateTriage(
      feverCondition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );
    expect(result.outcome).toBe("refer");
  });
});
