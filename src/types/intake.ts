/**
 * Patient intake types — collected before ANY recommendation
 */

export interface PatientIntake {
  age: PatientAge;
  currentMedications: string[];
  allergies: string[];
  pregnancyStatus: PregnancyStatus;
  breastfeeding: boolean;
  medicalConditions: string[];
  symptomDescription: string;
  symptomDuration?: string;
}

export interface PatientAge {
  value: number;
  unit: AgeUnit;
  /** Normalized age in years for comparison */
  inYears: number;
  /** Normalized age in months for pediatric comparisons */
  inMonths: number;
  bracket: AgeBracket;
}

export type AgeUnit = "days" | "weeks" | "months" | "years";

export type AgeBracket =
  | "neonate"       // <1 month
  | "infant"        // 1-11 months
  | "toddler"       // 1-3 years
  | "child"         // 4-11 years
  | "adolescent"    // 12-17 years
  | "adult"         // 18-64 years
  | "elderly";      // 65+ years

export type PregnancyStatus = "pregnant" | "not_pregnant" | "unknown";

/**
 * Triage answer — structured yes/no to eliminate ambiguity
 * (addresses Correction #5)
 */
export interface TriageAnswer {
  questionIndex: number;
  question: string;
  answer: boolean; // true = yes, false = no
}

export interface TriageResult {
  answers: TriageAnswer[];
  outcome: TriageOutcome;
  referralReason?: string;
  matchedExclusions: string[];
}

export type TriageOutcome = "proceed" | "refer" | "emergency";
