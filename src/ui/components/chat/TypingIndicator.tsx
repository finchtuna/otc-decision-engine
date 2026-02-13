export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3" aria-label="Assistant is typing">
      <div className="flex items-end gap-1 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-3">
        <span className="typing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-500" />
        <span className="typing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-500 [animation-delay:0.15s]" />
        <span className="typing-dot h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-500 [animation-delay:0.3s]" />
      </div>
    </div>
  );
}
