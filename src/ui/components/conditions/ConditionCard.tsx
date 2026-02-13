"use client";

import { cn } from "@/lib/cn";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { ConditionMatch } from "@/hooks/useWizardState";

interface ConditionCardProps {
  match: ConditionMatch;
  selected: boolean;
  onSelect: () => void;
}

function confidenceLabel(confidence: number): { text: string; variant: "success" | "warning" | "danger" } {
  if (confidence >= 0.7) return { text: "High", variant: "success" };
  if (confidence >= 0.4) return { text: "Medium", variant: "warning" };
  return { text: "Low", variant: "danger" };
}

export function ConditionCard({ match, selected, onSelect }: ConditionCardProps) {
  const conf = confidenceLabel(match.confidence);
  const pct = Math.round(match.confidence * 100);

  return (
    <Card
      variant={selected ? "outlined" : "default"}
      className={cn(
        "cursor-pointer transition-all hover:shadow-md",
        selected && "ring-2 ring-brand-500 border-brand-500 dark:ring-brand-400 dark:border-brand-400"
      )}
    >
      <CardBody>
        <button
          type="button"
          onClick={onSelect}
          className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
          aria-pressed={selected}
          role="radio"
          aria-checked={selected}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{match.conditionName}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{match.category}</p>
            </div>
            <Badge variant={conf.variant}>{conf.text} ({pct}%)</Badge>
          </div>
          {/* Confidence bar */}
          <div className="mt-3">
            <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  conf.variant === "success" && "bg-success-500",
                  conf.variant === "warning" && "bg-warning-500",
                  conf.variant === "danger" && "bg-danger-500"
                )}
                style={{ width: `${pct}%` }}
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${pct}% confidence`}
              />
            </div>
          </div>
          {match.matchedTerms.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {match.matchedTerms.slice(0, 5).map((term) => (
                <span
                  key={term}
                  className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded"
                >
                  {term}
                </span>
              ))}
            </div>
          )}
        </button>
      </CardBody>
    </Card>
  );
}
