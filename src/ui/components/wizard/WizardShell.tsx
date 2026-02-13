"use client";

import { useEffect, useRef } from "react";
import { WizardContext, useWizardReducer } from "@/hooks/useWizardState";
import { StepIndicator } from "./StepIndicator";

const stepLabels = {
  intake: "Patient Information",
  conditions: "Condition Selection",
  triage: "Triage Questions",
  recommendation: "Recommendation",
};

export function WizardShell({ children }: { children: React.ReactNode }) {
  const { state, dispatch, reset } = useWizardReducer();
  const mainRef = useRef<HTMLElement>(null);
  const announceRef = useRef<HTMLDivElement>(null);
  const prevStep = useRef(state.currentStep);

  // Focus management: move focus to main content on step change
  useEffect(() => {
    if (prevStep.current !== state.currentStep) {
      prevStep.current = state.currentStep;
      // Announce step change to screen readers
      if (announceRef.current) {
        announceRef.current.textContent = `Step changed to: ${stepLabels[state.currentStep]}`;
      }
      // Move focus to main content area
      mainRef.current?.focus();
    }
  }, [state.currentStep]);

  return (
    <WizardContext.Provider value={{ state, dispatch }}>
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Screen reader announcements */}
        <div
          ref={announceRef}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />

        <div className="flex items-center justify-between mb-2">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            OTC Recommendation
          </h1>
          {state.currentStep !== "intake" && (
            <button
              type="button"
              onClick={reset}
              className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              Start over
            </button>
          )}
        </div>
        <StepIndicator currentStep={state.currentStep} />
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="animate-fade-in outline-none"
          aria-label={stepLabels[state.currentStep]}
        >
          {children}
        </main>
      </div>
    </WizardContext.Provider>
  );
}
