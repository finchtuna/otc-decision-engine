# OTC Clinical Database — JSON Schema Documentation

**Version:** 1.1.1
**Conditions:** 32
**File:** `otc_clinical_database.json`

## Top-Level Structure

```json
{
  "_metadata": { ... },
  "global_safety_rules": { ... },
  "conditions": [ ... ]
}
```

## `_metadata`

| Field | Type | Description |
|---|---|---|
| `database_name` | string | Name of the database |
| `version` | string | Semantic version (e.g., "1.1.1") |
| `source` | string | Source/authority for clinical content |
| `last_updated` | string | ISO date of last update |
| `purpose` | string | Description of database purpose |
| `architecture_note` | string | Reminder that this is the single source of truth |
| `changelog` | array | Version history with changes |

## `global_safety_rules`

| Field | Type | Description |
|---|---|---|
| `always_collect_before_recommending` | string[] | Intake fields required before ANY recommendation |
| `universal_red_flags_always_refer` | string[] | Symptoms that ALWAYS trigger "see a doctor" |
| `big_3_overlap_dangers` | object | Acetaminophen, NSAID, and diphenhydramine stacking rules |
| `phenylephrine_advisory` | object | FDA advisory on oral phenylephrine ineffectiveness |

### `big_3_overlap_dangers` (each entry)

| Field | Type | Description |
|---|---|---|
| `danger` | string | Description of the danger |
| `max_daily_dose` | string | (acetaminophen only) Maximum safe daily dose |
| `rule` | string | (NSAID only) The stacking rule |
| `hidden_in` | string[] | Brand-name products that contain this ingredient |
| `action` | string | What to do when overlap detected |

### `phenylephrine_advisory`

| Field | Type | Description |
|---|---|---|
| `status` | string | Current FDA status |
| `affected_products` | string[] | Products containing oral phenylephrine |
| `recommendation` | string | What to recommend instead |

## `conditions[]` — Condition Object

| Field | Type | Required | Description |
|---|---|---|---|
| `condition_id` | string | Yes | Unique ID (e.g., "1.1") |
| `condition_name` | string | Yes | Name of the condition |
| `category` | string | Yes | Category grouping |
| `chapter_reference` | string | Yes | Source chapter reference |
| `common_search_terms` | string[] | Yes | Semi-clinical keywords for matching |
| `real_world_phrases` | string[] | No | Layman phrases (Phase 2 enrichment) |
| `triage_questions` | string[] | Yes | Clinical triage questions |
| `layman_triage_questions` | string[] | No | Plain English triage (Phase 2 enrichment) |
| `exclusions_for_self_treatment` | string[] | Yes | Red flags — triggers referral |
| `active_ingredients` | Ingredient[] | Yes | Recommended active ingredients |
| `non_drug_measures` | string[] | Yes | Non-medication interventions |
| `overlap_warnings` | string[] | Yes | Condition-specific overlap notes |
| `max_self_treatment_duration` | string | Yes | How long to self-treat before seeing doctor |
| `when_to_see_doctor_during_treatment` | string[] | Yes | Warning signs during treatment |
| `special_populations` | object | No | Population-specific notes |

## Ingredient Object

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | Yes | Active ingredient name |
| `brand_examples` | string[] | Yes | Example brand names |
| `mechanism` | string | Yes | How it works |
| `onset_minutes` | number | No | Time to onset |
| `duration_hours` | number | No | Duration of effect |
| `adult_dose` | string | Yes | Adult dosing |
| `adult_max_daily` | string | Yes | Maximum daily dose for adults |
| `pediatric_dose` | string | Yes | Pediatric dosing |
| `pediatric_min_age` | string | Yes | Minimum age for this ingredient |
| `strengths` | string[] | No | Available strengths |
| `risks` | string[] | Yes | Known risks |
| `contraindications` | string[] | Yes | When NOT to use |
| `pregnancy_safety` | string | Yes | Safety classification in pregnancy |
| `notes` | string | No | Additional notes |

## Special Populations Object

| Field | Type | Description |
|---|---|---|
| `elderly` | string or string[] | Notes for patients 65+ |
| `pediatric` | string or string[] | Notes for children |
| `pregnant` | string or string[] | Notes for pregnant patients |
| `breastfeeding` | string or string[] | Notes for breastfeeding patients |
