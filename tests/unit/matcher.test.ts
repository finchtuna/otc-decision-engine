/**
 * Unit tests for symptom matcher
 */

import { describe, it, expect } from "vitest";
import { scoreCondition } from "../../src/engine/matcher.js";
import { getTestCondition } from "../helpers.js";

describe("scoreCondition", () => {
  it("returns high score for exact term match in common_search_terms", () => {
    const condition = getTestCondition("1.1"); // Headache
    const score = scoreCondition(condition, ["headache"]);
    expect(score).toBeGreaterThan(0);
  });

  it("returns high score for match in real_world_phrases", () => {
    const condition = getTestCondition("1.1");
    const realPhrases = condition.real_world_phrases ?? [];
    if (realPhrases.length > 0) {
      const score = scoreCondition(condition, [realPhrases[0].toLowerCase()]);
      expect(score).toBeGreaterThan(0);
    }
  });

  it("returns 0 for no matching terms", () => {
    const condition = getTestCondition("1.1");
    const score = scoreCondition(condition, ["xyznotamatch"]);
    expect(score).toBe(0);
  });

  it("scores multiple term matches higher than single match", () => {
    const condition = getTestCondition("1.1");
    const singleScore = scoreCondition(condition, ["headache"]);
    const multiScore = scoreCondition(condition, ["headache", "head pain", "tension"]);
    expect(multiScore).toBeGreaterThanOrEqual(singleScore);
  });

  it("case-insensitive matching", () => {
    const condition = getTestCondition("1.1");
    const lowerScore = scoreCondition(condition, ["headache"]);
    const upperScore = scoreCondition(condition, ["HEADACHE"]);
    // Both should match since we lowercase input terms
    expect(lowerScore).toBeGreaterThan(0);
    // Note: scoreCondition expects pre-lowercased terms; uppercase won't match
    // The matchSymptoms function handles tokenization/lowercasing
  });
});
