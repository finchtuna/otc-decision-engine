/**
 * Validation tests for keyword matching with enriched database.
 * Tests that real_world_phrases improve matching for casual/non-clinical input.
 */

import { describe, it, expect } from "vitest";
import { matchSymptoms } from "../../src/engine/matcher.js";
import { loadTestDatabase } from "../helpers.js";

const db = loadTestDatabase();

describe("enriched matching — casual language", () => {
  it("'my head is killing me' matches Headache (1.1)", async () => {
    const results = await matchSymptoms("my head is killing me", db);
    const headache = results.find((r) => r.condition.condition_id === "1.1");
    expect(headache).toBeDefined();
    expect(headache!.confidence).toBeGreaterThan(0);
  });

  it("'so congested I can't breathe through my nose' matches Common Cold (2.1)", async () => {
    const results = await matchSymptoms(
      "so congested I can't breathe through my nose",
      db
    );
    const cold = results.find((r) => r.condition.condition_id === "2.1");
    expect(cold).toBeDefined();
    expect(cold!.confidence).toBeGreaterThan(0);
  });

  it("'my back is killing me' matches Musculoskeletal Pain (1.3)", async () => {
    const results = await matchSymptoms("my back is killing me", db);
    const pain = results.find((r) => r.condition.condition_id === "1.3");
    expect(pain).toBeDefined();
    expect(pain!.confidence).toBeGreaterThan(0);
  });

  it("'I can't sleep no matter what I do' matches Insomnia (5.1)", async () => {
    const results = await matchSymptoms("I can't sleep no matter what I do", db);
    const insomnia = results.find((r) => r.condition.condition_id === "5.1");
    expect(insomnia).toBeDefined();
    expect(insomnia!.confidence).toBeGreaterThan(0);
  });
});

describe("enriched matching — parent describing child", () => {
  it("'baby feels really warm and fussy' matches Fever (1.2)", async () => {
    const results = await matchSymptoms("baby feels really warm and fussy", db);
    const fever = results.find((r) => r.condition.condition_id === "1.2");
    expect(fever).toBeDefined();
    expect(fever!.confidence).toBeGreaterThan(0);
  });

  it("'my kid has a runny nose and sore throat' matches Common Cold (2.1)", async () => {
    const results = await matchSymptoms(
      "my kid has a runny nose and sore throat",
      db
    );
    const cold = results.find((r) => r.condition.condition_id === "2.1");
    expect(cold).toBeDefined();
    expect(cold!.confidence).toBeGreaterThan(0);
  });

  it("'baby's bottom is so red and raw' matches Diaper Dermatitis (4.9)", async () => {
    const results = await matchSymptoms("baby's bottom is so red and raw", db);
    const diaper = results.find((r) => r.condition.condition_id === "4.9");
    expect(diaper).toBeDefined();
    expect(diaper!.confidence).toBeGreaterThan(0);
  });
});

describe("enriched matching — Google search style", () => {
  it("'best cold medicine' matches Common Cold (2.1)", async () => {
    const results = await matchSymptoms("best cold medicine", db);
    const cold = results.find((r) => r.condition.condition_id === "2.1");
    expect(cold).toBeDefined();
    expect(cold!.confidence).toBeGreaterThan(0);
  });

  it("'how to get rid of a headache fast' matches Headache (1.1)", async () => {
    const results = await matchSymptoms("how to get rid of a headache fast", db);
    const headache = results.find((r) => r.condition.condition_id === "1.1");
    expect(headache).toBeDefined();
    expect(headache!.confidence).toBeGreaterThan(0);
  });

  it("'best yeast infection treatment' matches Vaginal Yeast (9.1)", async () => {
    const results = await matchSymptoms("best yeast infection treatment", db);
    const yeast = results.find((r) => r.condition.condition_id === "9.1");
    expect(yeast).toBeDefined();
    expect(yeast!.confidence).toBeGreaterThan(0);
  });
});

describe("enriched matching — multi-symptom descriptions", () => {
  it("'stuffed up and my whole body aches' matches Common Cold (2.1)", async () => {
    const results = await matchSymptoms(
      "stuffed up and my whole body aches",
      db
    );
    const cold = results.find((r) => r.condition.condition_id === "2.1");
    expect(cold).toBeDefined();
    expect(cold!.confidence).toBeGreaterThan(0);
  });

  it("'headache and feel nauseous' matches Headache (1.1)", async () => {
    const results = await matchSymptoms("headache and feel nauseous", db);
    const headache = results.find((r) => r.condition.condition_id === "1.1");
    expect(headache).toBeDefined();
    expect(headache!.confidence).toBeGreaterThan(0);
  });

  it("'burning in chest after eating spicy food' matches Heartburn (3.1)", async () => {
    const results = await matchSymptoms(
      "burning in chest after eating spicy food",
      db
    );
    const heartburn = results.find((r) => r.condition.condition_id === "3.1");
    expect(heartburn).toBeDefined();
    expect(heartburn!.confidence).toBeGreaterThan(0);
  });
});

describe("enriched matching — non-native English", () => {
  it("'head pain very bad all day' matches Headache (1.1)", async () => {
    const results = await matchSymptoms("head pain very bad all day", db);
    const headache = results.find((r) => r.condition.condition_id === "1.1");
    expect(headache).toBeDefined();
    expect(headache!.confidence).toBeGreaterThan(0);
  });

  it("'nose blocked, throat hurting' matches Common Cold (2.1)", async () => {
    const results = await matchSymptoms("nose blocked, throat hurting", db);
    const cold = results.find((r) => r.condition.condition_id === "2.1");
    expect(cold).toBeDefined();
  });
});

describe("all conditions have real_world_phrases", () => {
  it("every condition has at least 8 real_world_phrases", () => {
    for (const condition of db.conditions) {
      const rwp = condition.real_world_phrases ?? [];
      expect(
        rwp.length,
        `${condition.condition_id} ${condition.condition_name} has only ${rwp.length} real_world_phrases`
      ).toBeGreaterThanOrEqual(8);
    }
  });
});
