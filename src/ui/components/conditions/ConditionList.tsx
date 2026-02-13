"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useWizardState, type ConditionMatch } from "@/hooks/useWizardState";
import { getTriageQuestions, listConditions } from "@/lib/api-client";
import { ConditionCard } from "./ConditionCard";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SkeletonCard } from "@/components/ui/Skeleton";

export function ConditionList() {
  const { state, dispatch } = useWizardState();
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(state.selectedConditionId);
  const [browseConditions, setBrowseConditions] = useState<ConditionMatch[]>([]);
  const [loadingBrowse, setLoadingBrowse] = useState(false);

  const matches = state.conditionMatches;
  const hasMatches = matches.length > 0;

  const loadAllConditions = useCallback(async () => {
    setLoadingBrowse(true);
    try {
      const result = await listConditions();
      setBrowseConditions(
        result.conditions.map((c) => ({
          conditionId: c.conditionId,
          conditionName: c.conditionName,
          confidence: 0,
          category: c.category,
          matchedTerms: [],
        }))
      );
    } catch {
      // Ignore
    }
    setLoadingBrowse(false);
  }, []);

  const handleContinue = async () => {
    if (!selected) return;
    dispatch({ type: "SELECT_CONDITION", payload: selected });
    dispatch({ type: "SET_LOADING", payload: true });

    try {
      const result = await getTriageQuestions(selected);
      dispatch({ type: "SET_TRIAGE_QUESTIONS", payload: result.questions });
      router.push("/triage");
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err instanceof Error ? err.message : "Failed to load triage" });
    }
  };

  const displayMatches = hasMatches ? matches : browseConditions;

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {hasMatches ? "Matching Conditions" : "Browse Conditions"}
        </h2>
        {state.aiUsed && (
          <span className="text-xs text-brand-600 dark:text-brand-400 font-medium">AI-enhanced</span>
        )}
      </div>

      {state.error && (
        <Alert variant="danger" title="Error">{state.error}</Alert>
      )}

      {hasMatches && (
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Select the condition that best matches the patient&apos;s symptoms.
        </p>
      )}

      {!hasMatches && browseConditions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No conditions matched the symptoms. You can browse all available conditions.
          </p>
          <Button variant="secondary" onClick={loadAllConditions} loading={loadingBrowse}>
            Browse all conditions
          </Button>
        </div>
      )}

      {loadingBrowse && (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      <div className="space-y-3" role="radiogroup" aria-label="Condition selection">
        {displayMatches.map((m) => (
          <ConditionCard
            key={m.conditionId}
            match={m}
            selected={selected === m.conditionId}
            onSelect={() => setSelected(m.conditionId)}
          />
        ))}
      </div>

      {displayMatches.length > 0 && (
        <div className="flex gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={() => {
              dispatch({ type: "GO_TO_STEP", payload: "intake" });
              router.push("/intake");
            }}
          >
            Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!selected}
            loading={state.loading}
            className="flex-1"
          >
            Continue with selected condition
          </Button>
        </div>
      )}
    </div>
  );
}
