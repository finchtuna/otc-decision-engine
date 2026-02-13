"use client";

import { useRouter } from "next/navigation";
import { useWizardState } from "@/hooks/useWizardState";
import { getRecommendation } from "@/lib/api-client";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card, CardBody } from "@/components/ui/Card";

export function TriageFlow() {
  const { state, dispatch } = useWizardState();
  const router = useRouter();

  const { triageQuestions, triageAnswers, intake, selectedConditionId } = state;
  const currentIndex = triageAnswers.length;
  const total = triageQuestions.length;
  const currentQuestion = triageQuestions[currentIndex];
  const isComplete = currentIndex >= total;

  const handleAnswer = async (answer: boolean) => {
    if (!currentQuestion) return;

    dispatch({
      type: "ANSWER_TRIAGE",
      payload: {
        questionIndex: currentQuestion.index,
        question: currentQuestion.question,
        answer,
      },
    });

    // If this was the last question, fetch recommendation
    if (currentIndex + 1 >= total) {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const allAnswers = [
          ...triageAnswers,
          { questionIndex: currentQuestion.index, question: currentQuestion.question, answer },
        ];
        const result = await getRecommendation(intake!, selectedConditionId!, allAnswers);
        dispatch({ type: "SET_RECOMMENDATION", payload: result as NonNullable<typeof state.recommendation> });
        router.push("/recommendation");
      } catch (err) {
        dispatch({ type: "SET_ERROR", payload: err instanceof Error ? err.message : "Failed to generate recommendation" });
      }
    }
  };

  if (isComplete && !state.loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">Generating recommendation...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Triage Questions</h2>

      {state.error && (
        <Alert variant="danger" title="Error">{state.error}</Alert>
      )}

      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>Question {currentIndex + 1} of {total}</span>
          <span>{Math.round(((currentIndex) / total) * 100)}% complete</span>
        </div>
        <div className="h-2 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 rounded-full transition-all duration-300"
            style={{ width: `${(currentIndex / total) * 100}%` }}
            role="progressbar"
            aria-valuenow={currentIndex}
            aria-valuemin={0}
            aria-valuemax={total}
          />
        </div>
      </div>

      {/* Previous answers summary */}
      {triageAnswers.length > 0 && (
        <div className="space-y-1">
          {triageAnswers.map((a, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span className={a.answer ? "text-danger-500" : "text-success-500"}>
                {a.answer ? "Yes" : "No"}
              </span>
              <span className="truncate">{a.question}</span>
            </div>
          ))}
        </div>
      )}

      {/* Current question */}
      {currentQuestion && !state.loading && (
        <Card variant="elevated" className="animate-slide-in">
          <CardBody className="space-y-4">
            <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
              {currentQuestion.question}
            </p>
            <div className="flex gap-3">
              <Button
                variant="danger"
                size="lg"
                onClick={() => handleAnswer(true)}
                className="flex-1 min-h-[48px]"
              >
                Yes
              </Button>
              <Button
                variant="success"
                size="lg"
                onClick={() => handleAnswer(false)}
                className="flex-1 min-h-[48px]"
              >
                No
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {state.loading && (
        <div className="text-center py-8" role="status" aria-live="polite">
          <div className="inline-flex items-center gap-2 text-brand-600 dark:text-brand-400">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating recommendation...
          </div>
        </div>
      )}

      {/* Back button */}
      {!state.loading && (
        <Button
          variant="secondary"
          onClick={() => {
            dispatch({ type: "GO_TO_STEP", payload: "conditions" });
            router.push("/conditions");
          }}
        >
          Back to conditions
        </Button>
      )}
    </div>
  );
}
