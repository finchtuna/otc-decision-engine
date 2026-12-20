# OTC Clinical Decision & Safety Engine (10 Safety Invariants)

> **Live Interactive Demo:** [https://finchtuna.github.io/otc-decision-engine/](https://finchtuna.github.io/otc-decision-engine/) *(zero install — try 6 one-click safety scenarios or all 32 OTC conditions live)*  
> **2-Minute Walkthrough (Cap):** `[Add Cap recording link here]`

## Problem & Clinical Context
Patients choosing over-the-counter (OTC) medications routinely miss hidden active-ingredient overlaps (such as taking Tylenol alongside NyQuil), pediatric contraindications (Aspirin under 18 / cough-cold under 4), pregnancy NSAID risks, and red-flag symptoms that require immediate referral. This engine pairs a structured **32-condition clinical OTC database** with **10 deterministic safety invariants**—so dosing, contraindications, and referral triggers never rely on an LLM's guess.

## Guardrails & Flow
Every recommendation passes through `engine.js` (shared by both the browser UI and automated Node verification tests) enforcing all 10 rules documented in [`docs/safety-invariants.md`](docs/safety-invariants.md):

```text
Structured Patient Intake (Age, Pregnancy, Conditions, Current Meds, Allergies, Red Flags)
        │
        ▼
  data/otc_clinical_database.json  ← 32 self-care conditions + Big-3 hidden-ingredient maps
        │
        ▼
  engine.js                        ← 10 deterministic safety invariants (blocks, overlaps, Beers, FDA)
        │
        ▼
  tests/verify_invariants.js       ← Automated 10-invariant guardrail test suite (zero dependencies)
        │
        ▼
  index.html / app.js              ← Zero-build GitHub Pages interactive triage & safety checker
```

Key enforced invariants:
1. **Intake Required First** — refuses to recommend if age is missing.
2. **Red-Flag Exclusions Checked First** — suppresses ALL OTC products and refers immediately when any red flag is checked.
3. **Big-3 Hidden Overlap Check** — detects acetaminophen, NSAID, and diphenhydramine hidden inside combination products (*NyQuil*, *DayQuil*, *Excedrin*, *Advil PM*, *Tylenol PM*, etc.).
4. **Hard Clinical Safety Blocks** — Aspirin/salicylates unconditionally blocked under age 18 (Reye's syndrome); no OTC cough/cold under age 4 (FDA); oral phenylephrine flagged **INEFFECTIVE** (FDA advisory); AGS Beers Criteria warnings for age ≥65; non-drug measures + *"When to See a Doctor"* ALWAYS displayed.

## Inspect Before & After (`/sample_data`)
- **Synthetic Patient Intakes:** [`sample_data/01_input_patient_scenarios.json`](sample_data/01_input_patient_scenarios.json) — 4 realistic safety edge-case intakes (NyQuil overlap, 14 y/o fever, 3 y/o cold, thunderclap headache).
- **Deterministic Engine Outputs:** [`sample_data/02_output_safety_decisions.json`](sample_data/02_output_safety_decisions.json) — Exact JSON recommendations, blocked ingredients with clinical rationales, and referral flags produced by `engine.js`.
- **10-Invariant Verification Log:** [`sample_data/03_output_invariant_verification.txt`](sample_data/03_output_invariant_verification.txt) — Passing run of `node tests/verify_invariants.js`.

## Run Locally (Zero Dependencies)
- **Open directly:** Double-click `index.html` (no npm install, build step, or API key required).
- **Rebuild bundle & verify all 10 invariants:**
  ```bash
  python3 scripts/build_bundle.py && node tests/verify_invariants.js
  ```

*Disclaimer: Clinical decision-support prototype grounded in standard nonprescription therapy guidelines. Not a substitute for licensed pharmacist or physician advice.*
