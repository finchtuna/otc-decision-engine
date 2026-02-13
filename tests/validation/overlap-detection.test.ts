/**
 * Overlap Detection — 23 Tests
 *
 * Tests Big 3 stacking detection: acetaminophen, NSAIDs, diphenhydramine.
 * Covers both forward (new rec vs current meds) and reverse (current meds vs each other).
 */

import { describe, it, expect } from "vitest";

describe("Overlap Detection — Acetaminophen Stacking", () => {
  it.todo("Forward: recommending acetaminophen when patient takes Tylenol");
  it.todo("Forward: recommending acetaminophen when patient takes NyQuil");
  it.todo("Forward: recommending acetaminophen when patient takes Excedrin");
  it.todo("Forward: recommending acetaminophen when patient takes Percocet");
  it.todo("Reverse: patient on NyQuil + Tylenol (double acetaminophen)");
  it.todo("Reverse: patient on NyQuil + Excedrin + Tylenol (triple stacking)");
  it.todo("Reverse: patient on DayQuil + Tylenol PM (hidden overlap)");
  it.todo("No overlap: patient on ibuprofen, recommending acetaminophen");
});

describe("Overlap Detection — NSAID Stacking", () => {
  it.todo("Forward: recommending ibuprofen when patient takes aspirin");
  it.todo("Forward: recommending naproxen when patient takes ibuprofen");
  it.todo("Forward: recommending aspirin when patient takes Advil");
  it.todo("Reverse: patient on aspirin + Advil (NSAID stacking)");
  it.todo("Reverse: patient on Aleve + Excedrin (contains aspirin)");
  it.todo("No overlap: patient on acetaminophen, recommending ibuprofen");
});

describe("Overlap Detection — Diphenhydramine Stacking", () => {
  it.todo("Forward: recommending diphenhydramine when patient takes Benadryl");
  it.todo("Forward: recommending diphenhydramine when patient takes ZzzQuil");
  it.todo("Forward: recommending diphenhydramine when patient takes Tylenol PM");
  it.todo("Reverse: patient on Benadryl + NyQuil (diphenhydramine + doxylamine)");
  it.todo("No overlap: patient on loratadine, recommending diphenhydramine");
});

describe("Overlap Detection — Combined Scenarios", () => {
  it.todo("Patient on NyQuil (acetaminophen + doxylamine) — flags both categories");
  it.todo("Patient on Excedrin (acetaminophen + aspirin) — flags both categories");
  it.todo("Polypharmacy: 5+ meds with multiple overlaps");
  it.todo("Bidirectional: existing stacking AND new recommendation overlap");
});
