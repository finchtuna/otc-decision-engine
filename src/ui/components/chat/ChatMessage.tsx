"use client";

import { cn } from "@/lib/cn";
import { RecommendationCard } from "./RecommendationCard";
import { ConditionChips } from "./ConditionChips";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  metadata?: {
    recommendation?: Record<string, unknown>;
    conditionMatches?: Array<{
      conditionId: string;
      conditionName: string;
      confidence: number;
      category: string;
    }>;
  };
  onSelectCondition?: (conditionId: string) => void;
}

export function ChatMessage({
  role,
  content,
  metadata,
  onSelectCondition,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex w-full chat-bubble-in",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-brand-500 text-white"
            : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100"
        )}
      >
        {/* Message text with basic paragraph support */}
        {content && (
          <div className="whitespace-pre-wrap">
            {content}
          </div>
        )}

        {/* Condition chips */}
        {metadata?.conditionMatches &&
          metadata.conditionMatches.length > 0 &&
          onSelectCondition && (
            <ConditionChips
              conditions={metadata.conditionMatches}
              onSelect={onSelectCondition}
            />
          )}

        {/* Recommendation card */}
        {metadata?.recommendation && (
          <RecommendationCard recommendation={metadata.recommendation} />
        )}
      </div>
    </div>
  );
}
