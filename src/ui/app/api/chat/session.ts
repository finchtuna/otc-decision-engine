/**
 * Chat session state — tracks conversation phase and accumulated structured data.
 * Passed as opaque JSON between client and server on each turn.
 */

export type SessionPhase =
  | "greeting"
  | "collecting_intake"
  | "exploring_symptoms"
  | "matching"
  | "confirming"
  | "triaging"
  | "recommendation";

export interface IntakeFields {
  ageValue?: number;
  ageUnit?: "days" | "weeks" | "months" | "years";
  sex?: "male" | "female";
  symptomDescription?: string;
  symptomDuration?: string;
  currentMedications?: string[];
  allergies?: string[];
  pregnancyStatus?: "pregnant" | "not_pregnant" | "unknown";
  breastfeeding?: boolean;
  medicalConditions?: string[];
}

export interface ConditionMatchResult {
  conditionId: string;
  conditionName: string;
  confidence: number;
  category: string;
  matchedTerms: string[];
}

export interface TriageAnswerEntry {
  questionIndex: number;
  question: string;
  answer: boolean;
}

export interface SessionState {
  phase: SessionPhase;
  intake: IntakeFields;
  conditionMatches?: ConditionMatchResult[];
  selectedConditionId?: string;
  selectedConditionName?: string;
  triageQuestions?: { index: number; question: string }[];
  triageAnswers: TriageAnswerEntry[];
  currentTriageIndex: number;
  recommendation?: Record<string, unknown>;
}

export function createInitialSession(): SessionState {
  return {
    phase: "greeting",
    intake: {},
    triageAnswers: [],
    currentTriageIndex: 0,
  };
}

export function isIntakeComplete(intake: IntakeFields): boolean {
  return (
    intake.ageValue !== undefined &&
    intake.ageUnit !== undefined &&
    intake.sex !== undefined &&
    typeof intake.symptomDescription === "string" &&
    intake.symptomDescription.trim().length > 0 &&
    intake.currentMedications !== undefined &&
    intake.allergies !== undefined &&
    intake.pregnancyStatus !== undefined &&
    intake.breastfeeding !== undefined &&
    intake.medicalConditions !== undefined
  );
}

export function getMissingIntakeFields(intake: IntakeFields): string[] {
  const missing: string[] = [];
  if (intake.ageValue === undefined || intake.ageUnit === undefined) missing.push("age");
  if (intake.sex === undefined) missing.push("sex");
  if (
    intake.symptomDescription === undefined ||
    intake.symptomDescription.trim().length === 0
  ) {
    missing.push("symptoms");
  }
  if (intake.currentMedications === undefined) missing.push("current medications");
  if (intake.allergies === undefined) missing.push("allergies");
  if (intake.pregnancyStatus === undefined) missing.push("pregnancy status");
  if (intake.breastfeeding === undefined) missing.push("breastfeeding status");
  if (intake.medicalConditions === undefined) missing.push("medical conditions");
  return missing;
}

export function getCollectedIntakeSummary(intake: IntakeFields): string[] {
  const collected: string[] = [];
  if (intake.ageValue !== undefined && intake.ageUnit !== undefined)
    collected.push(`age: ${intake.ageValue} ${intake.ageUnit}`);
  if (intake.sex !== undefined) collected.push(`sex: ${intake.sex}`);
  if (
    intake.symptomDescription !== undefined &&
    intake.symptomDescription.trim().length > 0
  )
    collected.push(`symptoms: ${intake.symptomDescription}`);
  if (intake.symptomDuration !== undefined)
    collected.push(`symptom duration: ${intake.symptomDuration}`);
  if (intake.currentMedications !== undefined)
    collected.push(`current medications: ${intake.currentMedications.length === 0 ? "none" : intake.currentMedications.join(", ")}`);
  if (intake.allergies !== undefined)
    collected.push(`allergies: ${intake.allergies.length === 0 ? "none" : intake.allergies.join(", ")}`);
  if (intake.pregnancyStatus !== undefined)
    collected.push(`pregnancy status: ${intake.pregnancyStatus}`);
  if (intake.breastfeeding !== undefined)
    collected.push(`breastfeeding: ${intake.breastfeeding ? "yes" : "no"}`);
  if (intake.medicalConditions !== undefined)
    collected.push(`medical conditions: ${intake.medicalConditions.length === 0 ? "none" : intake.medicalConditions.join(", ")}`);
  return collected;
}
