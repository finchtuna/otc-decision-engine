/**
 * Unit tests for overlap detection
 */

import { describe, it, expect } from "vitest";
import { isHiddenIn, checkReverseOverlaps, checkForwardOverlaps } from "../../src/engine/overlap";

describe("isHiddenIn", () => {
  it.todo("returns true for exact match in hidden_in list");
  it.todo("returns true for case-insensitive match");
  it.todo("returns false when medication not in list");
});

describe("checkReverseOverlaps", () => {
  it.todo("detects two medications containing acetaminophen");
  it.todo("detects two medications containing NSAIDs");
  it.todo("returns empty array when no overlaps exist");
});

describe("checkForwardOverlaps", () => {
  it.todo("detects overlap between recommended ingredient and current med");
  it.todo("returns empty array when no overlap");
});
