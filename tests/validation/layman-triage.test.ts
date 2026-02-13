/**
 * Validation tests for layman_triage_questions.
 * Ensures every condition's layman questions match the count of clinical questions,
 * and that they work with the triage system.
 */

import { describe, it, expect } from "vitest";
import { getTriageQuestions, evaluateTriage } from "../../src/engine/triage.js";
import { loadTestDatabase, getTestCondition, createTestIntake, createNoTriageAnswers } from "../helpers.js";

const db = loadTestDatabase();

describe("layman_triage_questions count validation", () => {
  it("every condition with triage_questions has matching layman_triage_questions count", () => {
    for (const condition of db.conditions) {
      const tq = condition.triage_questions ?? [];
      const ltq = condition.layman_triage_questions ?? [];

      if (tq.length === 0) {
        // Conditions without triage questions (e.g., 8.1) may have empty layman too
        continue;
      }

      expect(
        ltq.length,
        `${condition.condition_id} ${condition.condition_name}: ` +
        `triage_questions has ${tq.length} but layman_triage_questions has ${ltq.length}`
      ).toBe(tq.length);
    }
  });

  it("layman_triage_questions are non-empty strings", () => {
    for (const condition of db.conditions) {
      const ltq = condition.layman_triage_questions ?? [];
      for (let i = 0; i < ltq.length; i++) {
        expect(
          ltq[i].trim().length,
          `${condition.condition_id} layman question ${i} is empty`
        ).toBeGreaterThan(0);
      }
    }
  });

  it("layman_triage_questions contain no medical jargon terms", () => {
    const jargonTerms = [
      "hematemesis",
      "melena",
      "dysphagia",
      "syncope",
      "paresthesia",
      "pruritus",
      "erythema",
      "edema",
      "cephalgia",
      "myalgia",
      "arthralgia",
      "diplopia",
      "photophobia",
      "rhinorrhea",
    ];

    for (const condition of db.conditions) {
      const ltq = condition.layman_triage_questions ?? [];
      for (const question of ltq) {
        const lower = question.toLowerCase();
        for (const jargon of jargonTerms) {
          expect(
            lower.includes(jargon),
            `${condition.condition_id}: "${question}" contains jargon "${jargon}"`
          ).toBe(false);
        }
      }
    }
  });
});

describe("getTriageQuestions prefers layman versions", () => {
  it("returns layman_triage_questions when available", () => {
    const headache = getTestCondition("1.1");
    const questions = getTriageQuestions(headache);

    // Should get layman questions (which are more conversational)
    expect(questions.length).toBe(headache.triage_questions.length);
    // Layman questions typically use simpler language
    expect(questions[0]).toContain("?");
  });

  it("falls back to triage_questions when layman not available", () => {
    // Condition 8.1 has no triage_questions or layman versions
    const oral = getTestCondition("8.1");
    const questions = getTriageQuestions(oral);
    expect(questions.length).toBe(0);
  });
});

describe("layman triage questions work with evaluateTriage", () => {
  it("all-no answers proceed through triage for headache (1.1)", () => {
    const condition = getTestCondition("1.1");
    const questions = getTriageQuestions(condition);
    const answers = createNoTriageAnswers(questions);
    const intake = createTestIntake({ symptomDescription: "my head hurts" });

    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );

    expect(result.outcome).toBe("proceed");
  });

  it("all-no answers proceed through triage for fever (1.2)", () => {
    const condition = getTestCondition("1.2");
    const questions = getTriageQuestions(condition);
    const answers = createNoTriageAnswers(questions);
    const intake = createTestIntake({ symptomDescription: "fever" });

    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );

    expect(result.outcome).toBe("proceed");
  });

  it("all-no answers proceed through triage for common cold (2.1)", () => {
    const condition = getTestCondition("2.1");
    const questions = getTriageQuestions(condition);
    const answers = createNoTriageAnswers(questions);
    const intake = createTestIntake({ symptomDescription: "stuffy nose" });

    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );

    expect(result.outcome).toBe("proceed");
  });

  it("all-no answers proceed through triage for diarrhea (3.3)", () => {
    const condition = getTestCondition("3.3");
    const questions = getTriageQuestions(condition);
    const answers = createNoTriageAnswers(questions);
    const intake = createTestIntake({ symptomDescription: "loose stools" });

    const result = evaluateTriage(
      condition,
      answers,
      intake,
      db.global_safety_rules.universal_red_flags_always_refer
    );

    expect(result.outcome).toBe("proceed");
  });
});
