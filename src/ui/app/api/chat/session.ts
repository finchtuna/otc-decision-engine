/**
 * Chat session state — tracks conversation phase and accumulated structured data.
 * Passed as opaque JSON between client and server on each turn.
 */

export type SessionPhase =
  | "greeting"
  | "collecting_intake"
  | "matching"
  | "confirming"
  | "triaging"
  | "recommendation";

export interface IntakeFields {
  ageValue?: number;
  ageUnit?: "days" | "weeks" | "months" | "years";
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
  if (intake.symptomDescription === undefined) missing.push("symptoms");
  if (intake.currentMedications === undefined) missing.push("current medications");
  if (intake.allergies === undefined) missing.push("allergies");
  if (intake.pregnancyStatus === undefined) missing.push("pregnancy status");
  if (intake.breastfeeding === undefined) missing.push("breastfeeding status");
  if (intake.medicalConditions === undefined) missing.push("medical conditions");
  return missing;
}
