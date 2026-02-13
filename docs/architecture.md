# Architecture — Database-First Design

## Core Principle

**The clinical database is the SINGLE SOURCE OF TRUTH.**

The LLM (Claude API) serves exactly two roles:
1. **Input interpreter:** Translates user's natural language symptoms into normalized terms for database matching
2. **Output formatter:** Presents database-sourced recommendations in conversational English

The LLM NEVER generates, invents, supplements, or embellishes clinical content.

## Data Flow

```
User Input (natural language)
    │
    ▼
┌─────────────────┐
│  Claude API      │  ← Interprets symptoms into search terms
│  (matcher only)  │     CONSTRAINED: no clinical generation
└────────┬────────┘
         │ normalized terms
         ▼
┌─────────────────┐
│  Symptom Matcher │  ← Matches terms against database conditions
│  (engine)        │     Uses common_search_terms + real_world_phrases
└────────┬────────┘
         │ matched condition
         ▼
┌─────────────────┐
│  Intake          │  ← Validates patient info is complete
│  Validation      │     REQUIRED before any recommendation
└────────┬────────┘
         │ validated intake
         ▼
┌─────────────────┐
│  Triage +        │  ← Structured yes/no questions FROM database
│  Exclusion Check │     Priority-ordered exclusion evaluation
└────────┬────────┘
         │ triage passed (or REFER)
         ▼
┌─────────────────┐
│  Ingredient      │  ← Filters by age, pregnancy, allergies,
│  Filter          │     conditions, overlaps
└────────┬────────┘
         │ safe ingredients (or ALL FILTERED → refer)
         ▼
┌─────────────────┐
│  Overlap +       │  ← Bidirectional Big 3 check
│  Safety Check    │     Global safety rules (phenylephrine, etc.)
└────────┬────────┘
         │ final recommendation
         ▼
┌─────────────────┐
│  Claude API      │  ← Formats recommendation conversationally
│  (formatter)     │     CONSTRAINED: no additions/modifications
└────────┬────────┘
         │
         ▼
    User Output (conversational recommendation)
```

## Why Database-First?

1. **Auditability:** Every recommendation traces to a specific database entry
2. **Safety:** The LLM cannot hallucinate dosing, contraindications, or warnings
3. **Updatability:** Clinical content updates go in the database, not in prompts
4. **Testability:** Deterministic engine logic is fully unit-testable
5. **Liability:** Clear separation between AI interpretation and clinical content

## Database vs. Product Catalog

| | Clinical Database | Product Catalog |
|---|---|---|
| File | `otc_clinical_database.json` | `product_catalog.json` |
| Content | Conditions, ingredients, dosing, safety | Brand names, prices, store equivalents |
| Updates | Version-locked, changelog required | Freely updatable |
| Affects decisions? | YES — all clinical logic | NO — display only |
