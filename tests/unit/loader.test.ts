/**
 * Unit tests for database loader
 */

import { describe, it, expect } from "vitest";
import {
  getDatabase,
  getConditions,
  getConditionById,
  getGlobalSafetyRules,
} from "../../src/db/loader.js";

describe("Database Loader", () => {
  it("loads database with correct version", () => {
    const db = getDatabase();
    expect(db._metadata.version).toMatch(/^1\.\d+\.\d+/);
  });

  it("returns all conditions", () => {
    const conditions = getConditions();
    expect(conditions.length).toBeGreaterThan(0);
    expect(conditions[0].condition_id).toBeDefined();
  });

  it("finds condition by ID", () => {
    const condition = getConditionById("1.1");
    expect(condition).toBeDefined();
    expect(condition!.condition_name).toContain("Headache");
  });

  it("returns undefined for non-existent condition", () => {
    const condition = getConditionById("99.99");
    expect(condition).toBeUndefined();
  });

  it("returns global safety rules", () => {
    const rules = getGlobalSafetyRules();
    expect(rules.always_collect_before_recommending.length).toBeGreaterThan(0);
    expect(rules.universal_red_flags_always_refer.length).toBeGreaterThan(0);
    expect(rules.big_3_overlap_dangers).toBeDefined();
    expect(rules.phenylephrine_advisory).toBeDefined();
  });
});
