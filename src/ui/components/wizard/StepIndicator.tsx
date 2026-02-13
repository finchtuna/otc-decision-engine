"use client";

import { cn } from "@/lib/cn";
import type { WizardStep } from "@/hooks/useWizardState";

const steps: { key: WizardStep; label: string; number: number }[] = [
  { key: "intake", label: "Patient Info", number: 1 },
  { key: "conditions", label: "Conditions", number: 2 },
  { key: "triage", label: "Triage", number: 3 },
  { key: "recommendation", label: "Result", number: 4 },
];

const stepOrder: Record<WizardStep, number> = { intake: 0, conditions: 1, triage: 2, recommendation: 3 };

interface StepIndicatorProps {
  currentStep: WizardStep;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = stepOrder[currentStep];

  return (
    <nav aria-label="Progress" className="mb-8">
      <ol className="flex items-center justify-between gap-2">
        {steps.map((step, i) => {
          const isComplete = i < currentIndex;
          const isCurrent = i === currentIndex;
          return (
            <li key={step.key} className="flex-1">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    isComplete && "bg-brand-600 text-white dark:bg-brand-500",
                    isCurrent && "bg-brand-100 text-brand-700 ring-2 ring-brand-600 dark:bg-brand-900 dark:text-brand-300 dark:ring-brand-400",
                    !isComplete && !isCurrent && "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500"
                  )}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isComplete ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs font-medium hidden sm:block",
                    isCurrent ? "text-brand-700 dark:text-brand-300" : "text-gray-500 dark:text-gray-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="sr-only" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      {/* Connector bar */}
      <div className="mt-3 flex gap-1">
        {steps.map((step, i) => (
          <div
            key={step.key}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i < currentIndex ? "bg-brand-600 dark:bg-brand-500" : i === currentIndex ? "bg-brand-200 dark:bg-brand-800" : "bg-gray-200 dark:bg-gray-700"
            )}
          />
        ))}
      </div>
    </nav>
  );
}
