/**
 * TypeScript types matching the OTC Clinical Database JSON schema (v1.1.1)
 */

// -- Top-level database structure --

export interface OTCDatabase {
  _metadata: DatabaseMetadata;
  global_safety_rules: GlobalSafetyRules;
  conditions: Condition[];
}

export interface DatabaseMetadata {
  database_name: string;
  version: string;
  source: string;
  last_updated: string;
  purpose: string;
  architecture_note: string;
  total_conditions: number;
  total_categories: number;
  schema_version: string;
  schema?: Record<string, string>;
  audit_corrections_note?: string;
  changelog: string[];
}

// -- Global Safety Rules --

export interface GlobalSafetyRules {
  always_collect_before_recommending: string[];
  universal_red_flags_always_refer: string[];
  big_3_overlap_dangers: Big3OverlapDangers;
  phenylephrine_advisory: PhenylephirineAdvisory;
}

export interface Big3OverlapDangers {
  acetaminophen_stacking: OverlapDanger;
  nsaid_stacking: OverlapDanger;
  diphenhydramine_stacking: OverlapDanger;
}

export interface OverlapDanger {
  danger: string;
  max_daily_dose?: string;
  rule?: string;
  hidden_in: string[];
  action: string;
}

export interface PhenylephirineAdvisory {
  status: string;
  affected_products: string[];
  recommendation: string;
}

// -- Condition --

export interface Condition {
  condition_id: string;
  condition_name: string;
  category: string;
  chapter_reference: string;
  common_search_terms: string[];
  real_world_phrases?: string[];
  treatable_types?: Record<string, string>;
  triage_questions: string[];
  layman_triage_questions?: string[];
  exclusions_for_self_treatment: string[];
  active_ingredients: Ingredient[];
  non_drug_measures: string[];
  overlap_warnings: string[];
  max_self_treatment_duration: string;
  when_to_see_doctor_during_treatment: string[];
  special_populations?: SpecialPopulations;
}

// -- Ingredient --

export interface Ingredient {
  name: string;
  brand_examples?: string[];
  mechanism: string;
  onset_minutes?: number;
  duration_hours?: number | string;
  adult_dose: string;
  adult_max_daily?: string;
  pediatric_dose: string;
  pediatric_min_age: string;
  strengths?: string[];
  risks?: string[];
  contraindications?: string[];
  pregnancy_safety?: string;
  notes?: string;
}

// -- Special Populations --

export interface SpecialPopulations {
  elderly?: string | string[];
  pediatric?: string | string[];
  pregnant?: string | string[];
  breastfeeding?: string | string[];
  [key: string]: string | string[] | undefined;
}
