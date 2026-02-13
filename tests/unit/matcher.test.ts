/**
 * Unit tests for symptom matcher
 */

import { describe, it, expect } from "vitest";
import { scoreCondition } from "../../src/engine/matcher";

describe("scoreCondition", () => {
  it.todo("returns high score for exact term match in common_search_terms");
  it.todo("returns high score for match in real_world_phrases");
  it.todo("returns 0 for no matching terms");
  it.todo("scores multiple term matches higher than single match");
  it.todo("case-insensitive matching");
});
