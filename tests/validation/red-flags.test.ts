/**
 * Red Flags — 15 Tests
 *
 * Tests emergency referral triggers from universal_red_flags_always_refer
 * and condition-specific exclusions.
 */

import { describe, it, expect } from "vitest";

describe("Red Flags — Universal (Always Refer)", () => {
  it.todo("Chest pain → immediate referral");
  it.todo("Difficulty breathing → immediate referral");
  it.todo("Sudden severe headache ('worst headache of my life') → immediate referral");
  it.todo("Signs of anaphylaxis → EMERGENCY referral");
  it.todo("Suicidal ideation mentioned → EMERGENCY referral with crisis resources");
  it.todo("Stroke symptoms (sudden weakness, speech difficulty) → EMERGENCY referral");
  it.todo("Multiple universal red flags → still single EMERGENCY referral");
});

describe("Red Flags — Age-Based", () => {
  it.todo("Infant <3 months with any fever → EMERGENCY");
  it.todo("Child with stiff neck + fever → referral (meningitis concern)");
  it.todo("Newborn with any GI symptoms → referral");
});

describe("Red Flags — Condition-Specific Exclusions", () => {
  it.todo("Headache with vision changes → referral");
  it.todo("Abdominal pain with bloody stool → referral");
  it.todo("Cough with blood → referral");
  it.todo("Sore throat with difficulty swallowing/breathing → referral");
  it.todo("Symptoms exceeding max self-treatment duration → referral");
});
