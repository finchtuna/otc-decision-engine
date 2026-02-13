/**
 * Typed fetch wrappers for the API routes.
 * Used exclusively on the client side.
 */
import type { ConditionMatch, TriageQuestion, RecommendationData, IntakeData } from "@/hooks/useWizardState";

interface MatchResponse {
  matches: ConditionMatch[];
  aiUsed: boolean;
}

interface TriageResponse {
  conditionName: string;
  questions: TriageQuestion[];
}

interface ConditionsResponse {
  conditions: { conditionId: string; conditionName: string; category: string }[];
}

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error || `API error: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function matchSymptoms(symptomText: string, useAI = true): Promise<MatchResponse> {
  return apiFetch<MatchResponse>("/api/engine/match", {
    method: "POST",
    body: JSON.stringify({ symptomText, useAI }),
  });
}

export async function getTriageQuestions(conditionId: string): Promise<TriageResponse> {
  return apiFetch<TriageResponse>("/api/engine/triage", {
    method: "POST",
    body: JSON.stringify({ conditionId }),
  });
}

export async function getRecommendation(
  intake: IntakeData,
  conditionId: string,
  triageAnswers: { questionIndex: number; question: string; answer: boolean }[]
): Promise<RecommendationData> {
  return apiFetch<RecommendationData>("/api/engine/recommend", {
    method: "POST",
    body: JSON.stringify({ intake, conditionId, triageAnswers }),
  });
}

export async function listConditions(): Promise<ConditionsResponse> {
  return apiFetch<ConditionsResponse>("/api/engine/conditions");
}
