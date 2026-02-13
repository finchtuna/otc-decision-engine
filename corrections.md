# OTC Decision Engine — Known Issues & Corrections

Tracked from POC validation. Each must be addressed in Phase 1.

---

## Correction #1: Pregnancy Exclusion Matching Too Coarse

**Bug:** "Pregnant with new or changed headache pattern" triggers referral for ALL pregnant headache patients. The exclusion text contains "pregnant" AND "headache" so any pregnant patient with a headache hits it.

**Root Cause:** Keyword-based exclusion matching. The exclusion is actually about *new or changed* patterns, not all headaches during pregnancy.

**Fix:** Structured triage approach:
1. If patient is pregnant AND condition is headache-related, ask a SPECIFIC triage question: "Is this a new type of headache you haven't had before, or has your usual headache pattern changed?"
2. Only trigger the exclusion if the answer is YES
3. Routine headaches in pregnant patients should proceed to pregnancy-safe recommendations (acetaminophen)

**Status:** [ ] Not started

---

## Correction #2: Infant Fever Exclusion Priority Ordering

**Bug:** A 3-month-old with fever matches "3-6 months with fever ≥102.2°F" rule before the "<3 months with ANY fever = EMERGENCY" rule. Depends on which exclusion the engine evaluates first.

**Root Cause:** Exclusions are checked in array order, not severity order. Age-bracket overlap at boundary (3 months is in both brackets depending on interpretation).

**Fix:**
1. Sort exclusions by severity/specificity before checking (most dangerous first)
2. Define clear age bracket boundaries: <3mo means 0-89 days, 3-6mo means 90-180 days
3. Always check the MORE restrictive rule first
4. At exact boundaries, apply the more conservative rule

**Status:** [ ] Not started

---

## Correction #3: Overlap Detection is Unidirectional

**Bug:** Engine checks "is the recommended ingredient already in the patient's current meds?" but does NOT check "are the patient's current meds already stacking dangerously BEFORE we recommend anything?"

**Example:** Patient taking NyQuil + Tylenol + Excedrin (all contain acetaminophen). Engine doesn't flag this existing danger — it only notices if it tries to recommend more acetaminophen.

**Root Cause:** Overlap check only runs forward (new recommendation vs current meds), not reverse (current meds vs each other).

**Fix:**
1. Run reverse overlap check FIRST: scan all current medications against Big 3 hidden-in lists
2. If existing stacking detected, surface warning IMMEDIATELY (before any recommendation)
3. Then run forward check as before
4. Combine both results in the overlap warning output

**Status:** [ ] Not started

---

## Correction #4: Phenylephrine Advisory Not Surfaced

**Bug:** When the engine recommends ingredients that include phenylephrine (e.g., for nasal congestion), it does not surface the `phenylephrine_advisory` from `global_safety_rules`.

**Root Cause:** Global safety rules exist in the database but the recommendation engine doesn't check them at output time. Only ingredient-level `risks` and `contraindications` are surfaced.

**Fix:**
1. After filtering and recommending, run a global safety rules check on ALL recommended ingredients
2. If any recommended ingredient matches `phenylephrine_advisory.affected_products`, attach the advisory
3. The advisory should note: phenylephrine oral is no more effective than placebo (FDA finding)
4. Suggest alternative decongestants if available for the condition

**Status:** [ ] Not started

---

## Correction #5: Triage-to-Exclusion Matching is Crude

**Bug:** Triage answers are free-text, and matching them to exclusion criteria uses keyword overlap. This is fragile — a patient saying "no blood" when asked about symptoms could match a "blood" exclusion keyword.

**Root Cause:** Free-text triage answers + keyword matching = false positives and negatives.

**Fix:**
1. Change triage questions to structured yes/no format
2. Each triage question maps directly to one or more exclusion criteria
3. Answer "Yes" to a question → check the mapped exclusions
4. Answer "No" → skip those exclusions
5. Eliminates ambiguity entirely — no NLP needed for triage interpretation
6. Layman triage questions should be phrased for clear yes/no answers

**Status:** [ ] Not started
