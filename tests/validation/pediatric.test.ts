/**
 * Pediatric Filtering — 22 Tests
 *
 * Tests age-based ingredient filtering across all brackets.
 * Addresses Correction #2 (exclusion priority ordering).
 */

import { describe, it, expect } from "vitest";

describe("Pediatric — Infant (<12 months)", () => {
  it.todo("Infant <3 months with ANY fever → EMERGENCY referral");
  it.todo("Infant 3-6 months with fever ≥102.2°F → referral");
  it.todo("Infant 3-6 months with fever <102.2°F → acetaminophen with infant dosing");
  it.todo("3-month-old matches <3mo rule before 3-6mo rule (Correction #2)");
  it.todo("Infant: no aspirin, no ibuprofen under 6 months");
  it.todo("Infant: acetaminophen allowed from 2 months with pediatric dosing");
});

describe("Pediatric — Toddler (1-3 years)", () => {
  it.todo("No cough/cold medicines under 4 (FDA ban)");
  it.todo("No aspirin under 18 (Reye's)");
  it.todo("Ibuprofen allowed from 6 months with pediatric dosing");
  it.todo("Acetaminophen with correct weight-based dosing");
});

describe("Pediatric — Child (4-11 years)", () => {
  it.todo("Cough/cold medicines allowed from age 4");
  it.todo("No aspirin under 18 (Reye's)");
  it.todo("Age-appropriate dosing for all allowed ingredients");
  it.todo("Filters adult-only ingredients");
});

describe("Pediatric — Adolescent (12-17 years)", () => {
  it.todo("No aspirin under 18 (Reye's)");
  it.todo("Most OTC ingredients available with appropriate dosing");
  it.todo("Adult dosing not used until 18+");
});

describe("Pediatric — Age Bracket Boundaries", () => {
  it.todo("Exact boundary: 3 months → applies more conservative rule");
  it.todo("Exact boundary: 4 years → cough/cold now allowed");
  it.todo("Exact boundary: 6 months → ibuprofen now allowed");
  it.todo("Exact boundary: 12 years → adult-strength antihistamines allowed");
  it.todo("Exact boundary: 18 years → aspirin now allowed");
});
