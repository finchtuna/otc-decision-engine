# OTC Clinical Decision & Safety Engine (10 Safety Invariants)

> **Try It Now (1 Click — No Install, No Login):** **[Open Live Web App](https://finchtuna.github.io/otc-decision-engine/)**

[![Preview of OTC Clinical Decision and Safety Engine](preview.svg)](https://finchtuna.github.io/otc-decision-engine/)

## Problem & Clinical Context
People buying over-the-counter (OTC) medications often accidentally double up on hidden active ingredients (like taking *Tylenol* while already taking *NyQuil*), miss age restrictions (no aspirin under age 18; no cold medicine under age 4), overlook pregnancy or kidney/liver contraindications, or self-treat red-flag symptoms that require a doctor. This engine combines a structured **32-condition clinical OTC database** with **10 hard safety rules** that cannot be bypassed.

## Try It in 30 Seconds (No Coding Needed)
1. Click **[Open Live Web App](https://finchtuna.github.io/otc-decision-engine/)**.
2. Click the **one-click safety scenario buttons** across the top (*NyQuil + Headache*, *14 y/o Fever*, *3 y/o Cold*, *72 y/o Insomnia*, *Pregnant + Headache*, *Thunderclap Headache*) to see how each safety rule blocks risky ingredients or refers straight to a doctor.
3. Or pick any of the **32 self-care conditions** and adjust Age, Current Meds, Pregnancy, or Chronic Conditions yourself to watch the guidance update live.

## Guardrails & Flow
Every recommendation runs through `engine.js` enforcing all 10 safety rules in [`docs/safety-invariants.md`](docs/safety-invariants.md) and tested automatically by `tests/verify_invariants.js`:

```text
Patient Intake (Age, Pregnancy, Medical Conditions, Current Meds, Allergies, Red Flags)
        │
        ▼
  data/otc_clinical_database.json  ← 32 OTC conditions + hidden-ingredient overlap maps
        │
        ▼
  engine.js                        ← 10 hard safety rules (blocks, overlaps, Beers, FDA advisories)
        │
        ▼
  tests/verify_invariants.js       ← Automated test suite verifying all 10 safety rules
        │
        ▼
  index.html / app.js              ← Zero-install interactive web checker
```

Key enforced rules:
- **Red flags come first:** Checking any warning sign suppresses ALL OTC products and directs the patient to a healthcare provider.
- **Hidden ingredient overlap detection:** Flags hidden acetaminophen, NSAIDs, and diphenhydramine inside multi-symptom brands (*NyQuil*, *DayQuil*, *Excedrin*, *Advil PM*, *Tylenol PM*).
- **Hard age, FDA, & geriatric blocks:** Aspirin unconditionally blocked under age 18 (Reye's syndrome); no OTC cough/cold under age 4 (FDA); oral phenylephrine flagged **INEFFECTIVE** (FDA advisory); AGS Beers Criteria warnings for age 65+; non-drug measures & *"When to See a Doctor"* always displayed.

## Inspect Before & After (`/sample_data`)
- **Sample Patient Scenarios:** [`sample_data/01_input_patient_scenarios.json`](sample_data/01_input_patient_scenarios.json)
- **Safety Engine Decisions:** [`sample_data/02_output_safety_decisions.json`](sample_data/02_output_safety_decisions.json)
- **10-Rule Verification Log:** [`sample_data/03_output_invariant_verification.txt`](sample_data/03_output_invariant_verification.txt)

## Run Locally
- **Open directly:** Double-click `index.html` (no install or API key needed).
- **Verify all 10 safety rules:** `node tests/verify_invariants.js`

*Disclaimer: Educational clinical prototype grounded in standard nonprescription therapy guidelines. Not a substitute for licensed pharmacist or physician advice.*
