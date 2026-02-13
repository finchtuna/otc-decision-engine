# Layman Language Enrichment — Specification

## Overview

Each of the 32 conditions in the database gets two additional fields to improve matching accuracy and user experience for non-clinical users.

## Field: `real_world_phrases`

**Purpose:** How actual humans describe this condition (not clinical terms).

**Categories per condition:**

1. **Teen/young adult casual**
   - "my head is killing me"
   - "I feel like crap"
   - "my stomach is wrecked"

2. **Parent describing child**
   - "my baby feels really warm and fussy"
   - "she screams when I change her diaper"
   - "he's been tugging at his ear all day"

3. **Non-native/simple English**
   - "head pain very bad"
   - "nose running, throat hurting"
   - "stomach no good, feel sick"

4. **Google search style**
   - "best cold medicine"
   - "how to stop diarrhea fast"
   - "what to take for sore throat"

5. **Combo/multi-symptom descriptions**
   - "stuffed up and my whole body aches"
   - "headache and I feel nauseous"
   - "runny nose won't stop and I'm coughing"

**Target:** 8-15 phrases per condition, covering all 5 categories.

## Field: `layman_triage_questions`

**Purpose:** Same clinical intent as `triage_questions`, but in plain conversational English.

**Requirements:**
- Uses plain conversational English (no medical jargon)
- Includes empathetic parentheticals where appropriate
- Contextualizes scales and measurements
- Designed for clear yes/no answers (Correction #5)

**Examples:**

| Clinical triage question | Layman version |
|---|---|
| "Is the headache sudden in onset and severe?" | "Did this headache come on suddenly and is it the worst you've ever had? (This is important for safety)" |
| "Any associated visual disturbances?" | "Are you seeing anything unusual — like spots, flashing lights, or blurry vision?" |
| "Duration exceeding 72 hours?" | "Has this been going on for more than 3 days?" |
| "Presence of hematemesis?" | "Have you thrown up anything that looked like blood or coffee grounds? (I know it's gross but it matters)" |

## Status

- 9 of 32 conditions: enrichment drafted
- 23 remaining: need enrichment
- All enrichment must be validated for clinical accuracy before merging into database
