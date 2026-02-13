# OTC Decision Engine — Development Plan

## Phase 1: Core Engine
**Goal:** Fully functional clinical decision engine (no UI, CLI/test-driven)

### 1.1 — Type Definitions
- [ ] Define TypeScript types matching JSON database schema (`src/types/database.ts`)
- [ ] Define patient intake types (`src/types/intake.ts`)
- [ ] Define recommendation output types (`src/types/recommendation.ts`)
- [ ] Validate types compile against actual `otc_clinical_database.json`

### 1.2 — Database Loader
- [ ] Load and parse `otc_clinical_database.json` at startup
- [ ] Validate schema version matches expected (v1.1.1)
- [ ] Export typed accessors: `getConditions()`, `getGlobalSafetyRules()`, `getConditionById()`

### 1.3 — Symptom Matcher (`src/engine/matcher.ts`)
- [ ] Accept free-text symptom description
- [ ] Use Claude API to interpret symptoms into normalized search terms
- [ ] Match against `common_search_terms` and `real_world_phrases` in database
- [ ] Return ranked list of matching conditions (with confidence scores)
- [ ] Handle ambiguous matches (ask clarifying questions)
- [ ] Handle no-match (suggest rephrasing or referral)

### 1.4 — Clinical Intake (`src/engine/intake.ts`)
- [ ] Collect required fields from `global_safety_rules.always_collect_before_recommending`
- [ ] Validate and normalize: age (with brackets), current medications, allergies, pregnancy status, medical conditions
- [ ] Parse medication names for overlap detection prep
- [ ] Return structured `PatientIntake` object

### 1.5 — Triage Flow (`src/engine/triage.ts`)
- [ ] Present triage questions from matched condition
- [ ] Use `layman_triage_questions` when available, fall back to `triage_questions`
- [ ] Collect yes/no answers (structured, not free-text — fixes correction #5)
- [ ] Map triage answers to exclusion criteria
- [ ] Return triage result: PROCEED or REFER (with reason)

### 1.6 — Exclusion Checking (integrated into triage)
- [ ] Check exclusions in PRIORITY ORDER (fixes correction #2):
  1. Universal red flags
  2. Age-based exclusions (ordered: <3mo before 3-6mo)
  3. Pregnancy exclusions (structured matching — fixes correction #1)
  4. Elderly/Beers exclusions
  5. Immunocompromised exclusions
  6. Duration-based exclusions
- [ ] Any exclusion match → STOP, return referral with reason

### 1.7 — Ingredient Filter (`src/engine/filter.ts`)
- [ ] Filter `active_ingredients` for matched condition based on patient profile
- [ ] Apply filters in order: age → pregnancy → allergies → conditions → overlaps
- [ ] Track WHY each ingredient was filtered (for transparency)
- [ ] If ALL ingredients filtered → return non-drug measures + referral (Safety Invariant #9)

### 1.8 — Overlap Detection (`src/engine/overlap.ts`)
- [ ] Implement BIDIRECTIONAL overlap detection (fixes correction #3):
  - Forward: check recommended ingredient against patient's current meds
  - Reverse: check patient's current meds against each other for existing stacking
- [ ] Cover Big 3: acetaminophen, NSAIDs, diphenhydramine
- [ ] Use `hidden_in` lists from `global_safety_rules.big_3_overlap_dangers`
- [ ] Surface specific warnings: "NyQuil + Tylenol = double acetaminophen"

### 1.9 — Safety Rules (`src/engine/safety.ts`)
- [ ] Check global safety rules at recommendation time (fixes correction #4)
- [ ] Phenylephrine advisory: flag oral products as ineffective
- [ ] Aspirin under-18 block (Reye's syndrome)
- [ ] Cough/cold under-4 block (FDA)
- [ ] Beers Criteria flagging for 65+

### 1.10 — Recommender Orchestrator (`src/engine/recommender.ts`)
- [ ] Orchestrate full flow: intake → match → triage → filter → overlap → safety → recommend
- [ ] Return structured recommendation with:
  - Recommended ingredients (with dosing from DB)
  - Filtered-out ingredients (with reasons)
  - Overlap warnings
  - Safety flags
  - Non-drug measures
  - "When to see a doctor" criteria (always included)
  - Max self-treatment duration

### 1.11 — Validation Test Suite
- [ ] Implement all 109 test cases from `data/test-suite.md`
- [ ] Organize by category: quick-validation, overlap, pregnancy, pediatric, elderly, chronic, allergies, red-flags, edge-cases
- [ ] All tests pass before Phase 1 complete

---

## Phase 2: Layman Language Enrichment
**Goal:** All 32 conditions have `real_world_phrases` and `layman_triage_questions`

- [ ] Audit existing 9 conditions with enrichment — validate quality
- [ ] Draft enrichment for remaining 23 conditions
- [ ] Categories per condition: teen/casual, parent/child, non-native/simple, Google-style, combo/multi-symptom
- [ ] Layman triage questions: plain English, empathetic tone, no jargon
- [ ] Merge into database, bump version
- [ ] Update matcher tests to verify real_world_phrases improve matching
- [ ] Update triage tests to verify layman questions maintain clinical accuracy

---

## Phase 3: Product Catalog Layer
**Goal:** Map active ingredients to brand-name products and store-brand equivalents

- [ ] Design `product_catalog.json` schema (separate from clinical DB)
- [ ] Map brand names to active ingredients
- [ ] Add store-brand equivalents with pricing comparisons
- [ ] Build product lookup module: ingredient → brand products → store alternatives
- [ ] Add "savings" calculation (brand vs store-brand)
- [ ] Ensure product data NEVER influences clinical decisions
- [ ] Test that recommendation engine works identically with or without product catalog

---

## Phase 4: Web Interface
**Goal:** Consumer-facing web app with layered disclosure UX

- [ ] Next.js app setup
- [ ] Conversational symptom input (chat-style)
- [ ] Intake form (age, meds, allergies, conditions, pregnancy)
- [ ] Triage question flow (one at a time, yes/no)
- [ ] Recommendation display with layered disclosure:
  - Layer 1: Top recommendation (ingredient + brand examples)
  - Layer 2: Expand for dosing, warnings, mechanism
  - Layer 3: All alternatives, store-brand equivalents, savings
- [ ] Red flag / referral display (prominent, clear)
- [ ] "When to see a doctor" always visible
- [ ] Mobile-responsive design
- [ ] Accessibility (WCAG 2.1 AA)

---

## Phase 5: Safety Hardening
**Goal:** Adversarial testing, edge cases, production readiness

- [ ] Adversarial prompt testing (user tries to extract clinical advice outside DB)
- [ ] Multi-condition scenarios (user has symptoms matching 2+ conditions)
- [ ] Polypharmacy edge cases (5+ current medications)
- [ ] Boundary testing (exact age cutoffs, dose limits)
- [ ] LLM hallucination detection (verify every output field traces to DB)
- [ ] Rate limiting and abuse prevention
- [ ] Disclaimer and liability language
- [ ] Logging and audit trail for recommendations
- [ ] Load testing
