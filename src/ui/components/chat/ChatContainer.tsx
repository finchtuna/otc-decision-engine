"use client";

import { useEffect, useRef } from "react";
import { useChat } from "@/hooks/useChat";
import { ChatHeader } from "./ChatHeader";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { IntakeQuickReplies } from "./IntakeQuickReplies";
import { TypingIndicator } from "./TypingIndicator";
import { Alert } from "@/components/ui/Alert";

export function ChatContainer() {
  const {
    messages,
    sessionState,
    isStreaming,
    error,
    sendMessage,
    reset,
    selectCondition,
  } = useChat();

  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages or streaming
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  return (
    <div className="flex flex-col h-screen chat-bg">
      <ChatHeader onNewChat={reset} />

      <main
        id="main-content"
        className="flex-1 overflow-y-auto"
      >
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 animate-fade-in">
              <div className="h-16 w-16 rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
                <span className="text-3xl text-brand-600 dark:text-brand-400">Rx</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  How can I help you today?
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md">
                  I&apos;ll ask a few quick questions first, then help you find the right OTC option.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {[
                  "I have a headache",
                  "My allergies are acting up",
                  "I have a sore throat and cough",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    className="rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              content={msg.content}
              metadata={msg.metadata}
              onSelectCondition={selectCondition}
            />
          ))}

          {isStreaming &&
            messages.length > 0 &&
            messages[messages.length - 1]?.content === "" && (
              <TypingIndicator />
            )}

          {error && (
            <Alert variant="danger" title="Error">
              {error}
            </Alert>
          )}

          <div ref={bottomRef} />
        </div>
      </main>

      <IntakeQuickReplies
        sessionState={sessionState}
        onSend={sendMessage}
        disabled={isStreaming}
      />
      <ChatInput
        onSend={sendMessage}
        disabled={isStreaming}
        placeholder={
          messages.length === 0
            ? "Describe your symptoms..."
            : "Type your response..."
        }
      />
    </div>
  );
}
