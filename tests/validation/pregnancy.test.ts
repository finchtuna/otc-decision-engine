/**
 * Pregnancy Filtering — 13 Tests
 *
 * Tests that pregnancy-unsafe ingredients are properly filtered
 * and that structured triage handles Correction #1 (coarse matching).
 */

import { describe, it, expect } from "vitest";

describe("Pregnancy — Ingredient Filtering", () => {
  it.todo("Filters NSAIDs (ibuprofen, naproxen, aspirin) for pregnant patients");
  it.todo("Allows acetaminophen for pregnant patients");
  it.todo("Filters pseudoephedrine for pregnant patients");
  it.todo("Filters bismuth subsalicylate for pregnant patients");
  it.todo("Filters first-trimester contraindicated ingredients");
  it.todo("Filters third-trimester contraindicated ingredients");
  it.todo("Handles 'unknown' pregnancy status conservatively");
});

describe("Pregnancy — Triage and Exclusions (Correction #1)", () => {
  it.todo("Pregnant patient with ROUTINE headache — proceeds to acetaminophen (not referral)");
  it.todo("Pregnant patient with NEW headache pattern — triggers referral");
  it.todo("Pregnant patient with CHANGED headache pattern — triggers referral");
  it.todo("Structured triage asks specific question about headache pattern change");
  it.todo("Pregnant patient with non-headache condition — pregnancy exclusions still apply");
  it.todo("Breastfeeding patient — filters breastfeeding-unsafe ingredients");
});
