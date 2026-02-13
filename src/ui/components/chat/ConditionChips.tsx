"use client";

interface ConditionMatch {
  conditionId: string;
  conditionName: string;
  confidence: number;
  category: string;
}

interface ConditionChipsProps {
  conditions: ConditionMatch[];
  onSelect: (conditionId: string) => void;
}

export function ConditionChips({ conditions, onSelect }: ConditionChipsProps) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {conditions.map((c) => (
        <button
          key={c.conditionId}
          type="button"
          onClick={() => onSelect(c.conditionId)}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 dark:border-brand-700 bg-brand-50 dark:bg-brand-900/30 px-3 py-1.5 text-sm font-medium text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {c.conditionName}
          <span className="text-xs text-brand-500 dark:text-brand-400">
            {Math.round(c.confidence * 100)}%
          </span>
        </button>
      ))}
    </div>
  );
}
