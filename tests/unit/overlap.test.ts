/**
 * Unit tests for overlap detection
 */

import { describe, it, expect } from "vitest";
import {
  isHiddenIn,
  checkReverseOverlaps,
  checkForwardOverlaps,
} from "../../src/engine/overlap.js";
import { createTestIngredient, getTestBig3Rules } from "../helpers.js";

const big3 = getTestBig3Rules();

describe("isHiddenIn", () => {
  it("returns true for exact match in hidden_in list", () => {
    expect(isHiddenIn("NyQuil", big3.acetaminophen_stacking.hidden_in)).toBe(true);
  });

  it("returns true for case-insensitive match", () => {
    expect(isHiddenIn("nyquil", big3.acetaminophen_stacking.hidden_in)).toBe(true);
    expect(isHiddenIn("NYQUIL", big3.acetaminophen_stacking.hidden_in)).toBe(true);
  });

  it("returns false when medication not in list", () => {
    expect(isHiddenIn("Zyrtec", big3.acetaminophen_stacking.hidden_in)).toBe(false);
  });
});

describe("checkReverseOverlaps", () => {
  it("detects two medications containing acetaminophen", () => {
    const warnings = checkReverseOverlaps(["NyQuil", "Tylenol"], big3);
    const acetWarning = warnings.find((w) => w.type === "acetaminophen");
    expect(acetWarning).toBeDefined();
    expect(acetWarning!.direction).toBe("reverse");
    expect(acetWarning!.severity).toBe("danger");
  });

  it("detects two medications containing NSAIDs", () => {
    const warnings = checkReverseOverlaps(["Excedrin", "Advil Cold & Sinus"], big3);
    const nsaidWarning = warnings.find((w) => w.type === "nsaid");
    expect(nsaidWarning).toBeDefined();
  });

  it("returns empty array when no overlaps exist", () => {
    const warnings = checkReverseOverlaps(["Zyrtec", "Prilosec"], big3);
    expect(warnings).toHaveLength(0);
  });
});

describe("checkForwardOverlaps", () => {
  it("detects overlap between recommended ingredient and current med", () => {
    const ingredient = createTestIngredient({
      name: "Acetaminophen",
      brand_examples: ["Tylenol"],
    });
    const warnings = checkForwardOverlaps(ingredient, ["NyQuil"], big3);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0].type).toBe("acetaminophen");
    expect(warnings[0].direction).toBe("forward");
  });

  it("returns empty array when no overlap", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const warnings = checkForwardOverlaps(ingredient, ["Zyrtec"], big3);
    expect(warnings).toHaveLength(0);
  });
});
