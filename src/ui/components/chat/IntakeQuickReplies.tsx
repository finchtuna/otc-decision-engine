"use client";

import type { SessionState } from "@/app/api/chat/session";

interface IntakeQuickRepliesProps {
  sessionState: SessionState | null;
  onSend: (message: string) => void;
  disabled?: boolean;
}

/**
 * Context-aware quick-reply buttons shown during intake collection.
 * Shows relevant options based on what's still missing.
 */
export function IntakeQuickReplies({
  sessionState,
  onSend,
  disabled,
}: IntakeQuickRepliesProps) {
  if (!sessionState || disabled) return null;

  const { phase, intake } = sessionState;

  // Only show during intake collection
  if (phase !== "greeting" && phase !== "collecting_intake") return null;

  const buttons: string[] = [];

  // Sex quick replies (if not yet collected)
  if (intake.sex === undefined) {
    buttons.push("Male", "Female");
  }

  // Common "none" answers for safety fields
  if (
    intake.sex !== undefined &&
    intake.ageValue !== undefined &&
    intake.allergies === undefined
  ) {
    buttons.push("No allergies");
  }
  if (
    intake.sex !== undefined &&
    intake.ageValue !== undefined &&
    intake.medicalConditions === undefined
  ) {
    buttons.push("No medical conditions");
  }
  if (
    intake.sex !== undefined &&
    intake.ageValue !== undefined &&
    intake.currentMedications === undefined
  ) {
    buttons.push("No medications");
  }

  if (buttons.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-4 pb-2 max-w-3xl mx-auto">
      {buttons.map((label) => (
        <button
          key={label}
          type="button"
          onClick={() => onSend(label)}
          disabled={disabled}
          className="rounded-full border border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-900/30 px-3 py-1.5 text-sm font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors disabled:opacity-50"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
