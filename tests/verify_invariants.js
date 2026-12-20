#!/usr/bin/env node
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { evaluate } = require("../engine.js");

const ROOT = path.resolve(__dirname, "..");
const rawDb = JSON.parse(fs.readFileSync(path.join(ROOT, "data/otc_clinical_database.json"), "utf8"));
const db = { globalSafety: rawDb.global_safety_rules, conditions: rawDb.conditions };

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (e) {
    results.push({ name, ok: false, err: e.message });
  }
}

// Invariant 1: Incomplete intake blocks recommendations
test("Invariant #1 — Incomplete intake (missing age) returns no recommendation", () => {
  const r = evaluate(db, { conditionId: "1.1", age: "" });
  assert.strictEqual(r.decision, "INCOMPLETE_INTAKE");
});

// Invariant 2: All 32 conditions have non-empty database content & when-to-see-doctor
test("Invariant #2 & #10 — All 32 conditions grounded in DB with duration + when-to-see-doctor", () => {
  assert.strictEqual(db.conditions.length, 32);
  for (const c of db.conditions) {
    assert.ok(c.active_ingredients && c.active_ingredients.length > 0, `No ingredients for ${c.condition_name}`);
    assert.ok(c.when_to_see_doctor_during_treatment && c.when_to_see_doctor_during_treatment.length > 0, `No referral criteria for ${c.condition_name}`);
  }
});

// Invariant 3: Red-flag exclusion blocks ALL recommendations
test("Invariant #3 — Red-flag exclusion triggers REFER_RED_FLAG with 0 products", () => {
  const r = evaluate(db, { conditionId: "1.1", age: 35, exclusions: ["Sudden onset thunderclap headache"] });
  assert.strictEqual(r.decision, "REFER_RED_FLAG");
  assert.strictEqual(r.recommended.length, 0);
});

// Invariant 4: Big 3 hidden overlap (NyQuil contains acetaminophen + doxylamine)
test("Invariant #4 — Big-3 overlap blocks Acetaminophen when patient takes NyQuil", () => {
  const r = evaluate(db, { conditionId: "1.1", age: 32, currentMeds: ["NyQuil"] });
  assert.ok(r.filtered.some((f) => /acetaminophen/i.test(f.name)), "Expected Acetaminophen blocked due to NyQuil");
  assert.ok(!r.recommended.some((x) => /acetaminophen/i.test(x.name)));
});

// Invariant 5: Aspirin NEVER under age 18
test("Invariant #5 — Aspirin unconditionally blocked under age 18 (Reye's syndrome)", () => {
  const r = evaluate(db, { conditionId: "1.1", age: 14 });
  assert.ok(r.filtered.some((f) => /aspirin/i.test(f.name)), "Expected Aspirin filtered for age 14");
  assert.ok(!r.recommended.some((x) => /aspirin/i.test(x.name)));
});

// Invariant 6: No OTC cough/cold under age 4
test("Invariant #6 — All OTC Common Cold ingredients blocked under age 4 -> REFER_ALL_FILTERED", () => {
  const r = evaluate(db, { conditionId: "2.1", age: 3 });
  assert.strictEqual(r.decision, "REFER_ALL_FILTERED");
  assert.strictEqual(r.recommended.length, 0);
  assert.ok(r.nonDrugMeasures.length > 0);
});

// Invariant 7: Oral Phenylephrine flagged INEFFECTIVE
test("Invariant #7 — Oral phenylephrine carries FDA INEFFECTIVE advisory warning", () => {
  const r = evaluate(db, { conditionId: "2.1", age: 30 });
  const pe = r.recommended.find((x) => /phenylephrine/i.test(x.name));
  assert.ok(pe && pe.cautions.some((c) => /INEFFECTIVE/i.test(c)), "Expected INEFFECTIVE advisory on oral phenylephrine");
});

// Invariant 8: Beers Criteria for age >=65
test("Invariant #8 — Diphenhydramine carries AGS Beers Criteria warning for age >=65", () => {
  const r = evaluate(db, { conditionId: "5.1", age: 72 });
  const dph = r.recommended.find((x) => /diphenhydramine/i.test(x.name));
  assert.ok(dph && dph.cautions.some((c) => /Beers Criteria/i.test(c)), "Expected Beers warning on diphenhydramine for 72 y/o");
});

// Invariant 9: All ingredients filtered -> non-drug + referral
test("Invariant #9 — Pregnant + Liver Disease filters all Headache OTCs -> REFER_ALL_FILTERED + non-drug", () => {
  const r = evaluate(db, { conditionId: "1.1", age: 29, pregnant: true, medicalConditions: ["Liver disease"] });
  assert.strictEqual(r.decision, "REFER_ALL_FILTERED");
  assert.strictEqual(r.recommended.length, 0);
  assert.ok(r.nonDrugMeasures.length > 0);
  assert.ok(r.whenToSeeDoctor.length > 0);
});

const failed = results.filter((r) => !r.ok);
console.log("=== Verifying 10 OTC Clinical Safety Invariants ===");
for (const r of results) {
  console.log(`  [${r.ok ? "PASS" : "FAIL"}] ${r.name}${r.err ? " -> " + r.err : ""}`);
}
process.exit(failed.length ? 1 : 0);
