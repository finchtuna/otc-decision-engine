# Safety Invariants

These rules must NEVER be violated, in any code path, under any circumstances.

## The 10 Invariants

### 1. Clinical intake MUST be collected before ANY recommendation
- The system collects age, current medications, allergies, pregnancy status, and medical conditions BEFORE generating any recommendation
- Incomplete intake = no recommendation (return required fields list)

### 2. The LLM NEVER generates clinical content
- Dosing information comes from the database only
- Contraindications come from the database only
- Safety warnings come from the database only
- The LLM interprets input and formats output — nothing more

### 3. Exclusions checked BEFORE recommendations
- If any exclusion for self-treatment is triggered, show REFERRAL
- Never show product recommendations alongside an active exclusion
- Exclusion = "See a doctor" — not "here are some products anyway"

### 4. Big 3 overlap check on EVERY relevant recommendation
- Acetaminophen, NSAIDs, diphenhydramine
- Both forward (new rec vs current meds) AND reverse (current meds vs each other)
- Uses hidden_in lists from global_safety_rules

### 5. Aspirin NEVER for under 18
- Reye's syndrome risk
- No exceptions, no overrides
- Applies even if the database ingredient entry doesn't explicitly state it

### 6. No OTC cough/cold for under 4
- FDA guidance
- Applies to all cough suppressants, decongestants, antihistamines, expectorants
- Non-drug measures + referral instead

### 7. Phenylephrine oral = INEFFECTIVE
- FDA advisory panel finding
- Flag whenever phenylephrine oral products appear in recommendations
- Suggest alternative decongestants when available

### 8. Beers Criteria for 65+
- Diphenhydramine and doxylamine flagged
- Not necessarily blocked, but prominently warned
- 2nd-generation antihistamines preferred

### 9. All ingredients filtered → non-drug measures + referral
- The system NEVER leaves a patient with no guidance
- If every ingredient is contraindicated, filtered, or overlapping:
  - Show non-drug measures from the database
  - Recommend seeing a healthcare provider
  - Explain WHY ingredients were filtered

### 10. "When to see a doctor" ALWAYS shown
- Every recommendation output includes when_to_see_doctor_during_treatment
- Every recommendation output includes max_self_treatment_duration
- These are shown regardless of whether ingredients were recommended

## Enforcement

These invariants are enforced at multiple levels:
- **Type system:** Required fields in recommendation output types
- **Engine logic:** Checks in the recommender orchestrator
- **Safety module:** Redundant checks after filtering
- **Validation tests:** 109-case test suite with dedicated safety test categories
