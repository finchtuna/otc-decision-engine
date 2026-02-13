/**
 * Overlap Detection — 23 Tests
 */

import { describe, it, expect } from "vitest";
import {
  detectOverlaps,
  checkForwardOverlaps,
  checkReverseOverlaps,
} from "../../src/engine/overlap.js";
import { createTestIngredient, getTestBig3Rules } from "../helpers.js";

const big3 = getTestBig3Rules();

describe("Overlap Detection — Acetaminophen Stacking", () => {
  it("Forward: recommending acetaminophen when patient takes Tylenol", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen", brand_examples: ["Tylenol"] });
    const warnings = checkForwardOverlaps(ingredient, ["Tylenol"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
  });

  it("Forward: recommending acetaminophen when patient takes NyQuil", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const warnings = checkForwardOverlaps(ingredient, ["NyQuil"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
  });

  it("Forward: recommending acetaminophen when patient takes Excedrin", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const warnings = checkForwardOverlaps(ingredient, ["Excedrin"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
  });

  it("Forward: recommending acetaminophen when patient takes Percocet", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const warnings = checkForwardOverlaps(ingredient, ["Percocet"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
  });

  it("Reverse: patient on NyQuil + Tylenol (double acetaminophen)", () => {
    const warnings = checkReverseOverlaps(["NyQuil", "Tylenol"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen" && w.direction === "reverse")).toBe(true);
  });

  it("Reverse: patient on NyQuil + Excedrin + Tylenol (triple stacking)", () => {
    const warnings = checkReverseOverlaps(["NyQuil", "Excedrin", "Tylenol"], big3);
    const acetWarning = warnings.find((w) => w.type === "acetaminophen");
    expect(acetWarning).toBeDefined();
    expect(acetWarning!.involvedMedications.length).toBeGreaterThanOrEqual(3);
  });

  it("Reverse: patient on DayQuil + Tylenol PM (hidden overlap)", () => {
    const warnings = checkReverseOverlaps(["DayQuil", "Tylenol PM"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
  });

  it("No overlap: patient on ibuprofen, recommending acetaminophen", () => {
    const ingredient = createTestIngredient({ name: "Acetaminophen" });
    const warnings = checkForwardOverlaps(ingredient, ["ibuprofen"], big3);
    const acetWarning = warnings.find((w) => w.type === "acetaminophen");
    expect(acetWarning).toBeUndefined();
  });
});

describe("Overlap Detection — NSAID Stacking", () => {
  it("Forward: recommending ibuprofen when patient takes aspirin", () => {
    const ingredient = createTestIngredient({ name: "Ibuprofen" });
    const warnings = checkForwardOverlaps(ingredient, ["aspirin"], big3);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("Forward: recommending naproxen when patient takes ibuprofen", () => {
    const ingredient = createTestIngredient({ name: "Naproxen Sodium" });
    const warnings = checkForwardOverlaps(ingredient, ["ibuprofen"], big3);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("Forward: recommending aspirin when patient takes Advil", () => {
    const ingredient = createTestIngredient({ name: "Aspirin" });
    const warnings = checkForwardOverlaps(ingredient, ["Advil Cold & Sinus"], big3);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("Reverse: patient on aspirin + Advil (NSAID stacking)", () => {
    const warnings = checkReverseOverlaps(["aspirin", "Advil Cold & Sinus"], big3);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("Reverse: patient on Aleve + Excedrin (contains aspirin)", () => {
    const warnings = checkReverseOverlaps(["Aleve-D", "Excedrin"], big3);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("No overlap: patient on acetaminophen, recommending ibuprofen", () => {
    const ingredient = createTestIngredient({ name: "Ibuprofen" });
    const warnings = checkForwardOverlaps(ingredient, ["acetaminophen"], big3);
    const nsaidWarning = warnings.find((w) => w.type === "nsaid");
    expect(nsaidWarning).toBeUndefined();
  });
});

describe("Overlap Detection — Diphenhydramine Stacking", () => {
  it("Forward: recommending diphenhydramine when patient takes Benadryl", () => {
    const ingredient = createTestIngredient({ name: "Diphenhydramine" });
    const warnings = checkForwardOverlaps(ingredient, ["Benadryl"], big3);
    expect(warnings.some((w) => w.type === "diphenhydramine")).toBe(true);
  });

  it("Forward: recommending diphenhydramine when patient takes ZzzQuil", () => {
    const ingredient = createTestIngredient({ name: "Diphenhydramine" });
    const warnings = checkForwardOverlaps(ingredient, ["ZzzQuil"], big3);
    expect(warnings.some((w) => w.type === "diphenhydramine")).toBe(true);
  });

  it("Forward: recommending diphenhydramine when patient takes Tylenol PM", () => {
    const ingredient = createTestIngredient({ name: "Diphenhydramine" });
    const warnings = checkForwardOverlaps(ingredient, ["Tylenol PM"], big3);
    expect(warnings.some((w) => w.type === "diphenhydramine")).toBe(true);
  });

  it("Reverse: patient on Benadryl + NyQuil (diphenhydramine + doxylamine)", () => {
    const warnings = checkReverseOverlaps(["Benadryl", "NyQuil"], big3);
    expect(warnings.some((w) => w.type === "diphenhydramine")).toBe(true);
  });

  it("No overlap: patient on loratadine, recommending diphenhydramine", () => {
    const ingredient = createTestIngredient({ name: "Diphenhydramine" });
    const warnings = checkForwardOverlaps(ingredient, ["loratadine"], big3);
    const diphWarning = warnings.find((w) => w.type === "diphenhydramine");
    expect(diphWarning).toBeUndefined();
  });
});

describe("Overlap Detection — Combined Scenarios", () => {
  it("Patient on NyQuil (acetaminophen + doxylamine) — flags both categories", () => {
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const diph = createTestIngredient({ name: "Diphenhydramine" });
    const warnings = detectOverlaps([acet, diph], ["NyQuil"], big3);
    const types = warnings.map((w) => w.type);
    expect(types).toContain("acetaminophen");
    expect(types).toContain("diphenhydramine");
  });

  it("Patient on Excedrin (acetaminophen + aspirin) — flags both categories", () => {
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const ibu = createTestIngredient({ name: "Ibuprofen" });
    const warnings = detectOverlaps([acet, ibu], ["Excedrin"], big3);
    expect(warnings.some((w) => w.type === "acetaminophen")).toBe(true);
    expect(warnings.some((w) => w.type === "nsaid")).toBe(true);
  });

  it("Polypharmacy: 5+ meds with multiple overlaps", () => {
    const warnings = detectOverlaps(
      [],
      ["NyQuil", "Tylenol", "Benadryl", "Advil Cold & Sinus", "Excedrin"],
      big3
    );
    expect(warnings.length).toBeGreaterThanOrEqual(2);
  });

  it("Bidirectional: existing stacking AND new recommendation overlap", () => {
    const acet = createTestIngredient({ name: "Acetaminophen" });
    const warnings = detectOverlaps(
      [acet],
      ["NyQuil", "Tylenol"],
      big3
    );
    // Should have reverse (NyQuil + Tylenol) AND forward (new acetaminophen + NyQuil/Tylenol)
    const reverse = warnings.filter((w) => w.direction === "reverse");
    const forward = warnings.filter((w) => w.direction === "forward");
    expect(reverse.length).toBeGreaterThan(0);
    expect(forward.length).toBeGreaterThan(0);
  });
});
