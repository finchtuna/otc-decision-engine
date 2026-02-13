"use client";

import { Button } from "@/components/ui/Button";

interface ChatHeaderProps {
  onNewChat: () => void;
}

export function ChatHeader({ onNewChat }: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm px-4 py-3 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
          Rx
        </div>
        <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          OTC Advisor
        </h1>
      </div>
      <Button variant="ghost" size="sm" onClick={onNewChat}>
        New Chat
      </Button>
    </header>
  );
}
