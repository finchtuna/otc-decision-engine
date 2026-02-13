# OTC Decision Engine — Project Instructions

## Architecture Rule (NON-NEGOTIABLE)

**Database = Single Source of Truth. LLM = Translator Only.**

The clinical database (`src/db/otc_clinical_database.json`) is the ONLY source of clinical content.
The LLM layer (Claude API) does exactly three things:
1. Interprets user's natural language symptoms into searchable terms
2. Maps those terms to conditions in the database
3. Formats database-sourced responses conversationally

The LLM **NEVER**:
- Generates dosing information
- Invents contraindications or safety warnings
- Embellishes or supplements clinical facts
- Recommends ingredients not in the database
- Skips exclusion checks

## Tech Stack

- **Language:** TypeScript (strict mode — type safety for clinical data is non-negotiable)
- **Runtime:** Node.js
- **Framework:** Next.js (Phase 4 — web interface)
- **AI:** Anthropic Claude API (symptom interpretation ONLY)
- **Database:** JSON (32 conditions, read-only, locked clinical data)
- **Testing:** Vitest
- **Package Manager:** npm

## File Structure

```
src/db/          — Clinical database (LOCKED) + product catalog (updatable)
src/engine/      — Core decision engine (matcher, intake, triage, filter, overlap, recommender, safety)
src/api/         — Claude API integration (constrained prompts — match only, no clinical generation)
src/ui/          — Web interface (Phase 4)
src/types/       — TypeScript type definitions matching JSON schema
tests/validation/ — Clinical validation tests (109 cases from POC)
tests/unit/      — Unit tests for engine modules
docs/            — Architecture docs, safety invariants, specs
data/            — Human-readable test suite reference
```

## Development Workflow

- **Git-per-task:** One branch per feature/fix, descriptive commit messages
- **Test before merge:** All validation tests must pass before merging to main
- **Database changes:** Clinical database is version-locked. Any schema changes require version bump and changelog entry in `_metadata`
- **Product catalog:** `product_catalog.json` is separate from clinical data and can be updated independently

## Safety Invariants (NEVER violate)

1. Clinical intake collected BEFORE any recommendation
2. LLM never generates dosing/contraindication/safety info
3. Exclusions checked BEFORE recommendations — triggered exclusion = REFERRAL, not products
4. Big 3 overlap check runs on EVERY recommendation involving acetaminophen, NSAIDs, or diphenhydramine
5. Aspirin NEVER recommended for patients under 18 (Reye's syndrome)
6. No OTC cough/cold meds for children under 4 (FDA guidance)
7. Phenylephrine oral products flagged as INEFFECTIVE
8. Elderly (65+) flagged for Beers Criteria concerns with diphenhydramine/doxylamine
9. If ALL ingredients filtered out → recommend non-drug measures + referral (never leave patient with nothing)
10. "When to see a doctor" criteria shown on EVERY recommendation

## Key Engine Logic

**Ingredient filtering priority order:**
1. Age restrictions (pediatric_min_age)
2. Pregnancy/breastfeeding contraindications
3. Drug allergies
4. Medical condition contraindications
5. Current medication overlaps (Big 3)

**Exclusion checking priority order:**
1. Universal red flags → referral regardless of condition
2. Age-based condition exclusions (infant <3mo fever = EMERGENCY)
3. Pregnancy/breastfeeding exclusions
4. Elderly exclusions (Beers Criteria)
5. Immunocompromised exclusions
6. Duration-based exclusions

**Overlap detection is BIDIRECTIONAL:**
- Forward: Is the ingredient I'm recommending hidden in patient's current meds?
- Reverse: Are patient's current meds already stacking dangerously?

## Running Tests

```bash
npx vitest run                    # All tests
npx vitest run tests/validation   # Validation suite only
npx vitest run tests/unit         # Unit tests only
```
