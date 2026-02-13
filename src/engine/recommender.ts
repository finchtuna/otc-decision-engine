/**
 * Recommender Orchestrator
 *
 * Orchestrates the full recommendation flow:
 * intake → match → triage → filter → overlap → safety → recommend
 *
 * This is the main entry point for the decision engine.
 */

import type { OTCDatabase } from "../types/database";
import type { PatientIntake, TriageAnswer } from "../types/intake";
import type { Recommendation } from "../types/recommendation";
import { validateIntake } from "./intake";
import { matchSymptoms } from "./matcher";
import { getTriageQuestions, evaluateTriage } from "./triage";
import { filterIngredients } from "./filter";
import { detectOverlaps } from "./overlap";
import { checkSafetyRules } from "./safety";

/**
 * Run the complete recommendation pipeline.
 *
 * Steps:
 * 1. Validate intake is complete (Safety Invariant #1)
 * 2. Match symptoms to condition
 * 3. Run triage questions + exclusion checks
 * 4. If exclusion triggered → return referral (Safety Invariant #3)
 * 5. Filter ingredients by patient profile
 * 6. Run bidirectional overlap detection (Correction #3)
 * 7. Run global safety checks (Correction #4)
 * 8. If all ingredients filtered → non-drug measures + referral (Safety Invariant #9)
 * 9. Build recommendation with "when to see doctor" (Safety Invariant #10)
 */
export async function generateRecommendation(
  intake: PatientIntake,
  triageAnswers: TriageAnswer[],
  conditionId: string,
  database: OTCDatabase
): Promise<Recommendation> {
  // TODO: Implement full orchestration pipeline
  throw new Error("Not implemented");
}

/**
 * Step-based flow for interactive use.
 * Returns what the caller should do next.
 */
export type EngineStep =
  | { step: "collect_intake"; requiredFields: string[] }
  | { step: "match_condition"; matches: Awaited<ReturnType<typeof matchSymptoms>> }
  | { step: "triage"; questions: string[] }
  | { step: "recommendation"; result: Recommendation };

export async function getNextStep(
  database: OTCDatabase,
  intake?: Partial<PatientIntake>,
  conditionId?: string,
  triageAnswers?: TriageAnswer[]
): Promise<EngineStep> {
  // TODO: Determine which step of the flow we're on and return next action
  throw new Error("Not implemented");
}
