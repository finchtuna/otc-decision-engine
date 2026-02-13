"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { SessionState } from "@/app/api/chat/session";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  metadata?: {
    sessionState?: SessionState;
    recommendation?: Record<string, unknown>;
    conditionMatches?: Array<{
      conditionId: string;
      conditionName: string;
      confidence: number;
      category: string;
    }>;
  };
}

const STORAGE_KEY = "otc-chat-state";
const SESSION_MAX_AGE_MS = 30 * 60 * 1000; // 30 minutes

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadFromStorage(): { messages: ChatMessage[]; sessionState: SessionState | null } {
  if (typeof window === "undefined") return { messages: [], sessionState: null };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      // Auto-expire stale sessions
      if (
        typeof data.savedAt !== "number" ||
        Date.now() - data.savedAt > SESSION_MAX_AGE_MS
      ) {
        localStorage.removeItem(STORAGE_KEY);
        return { messages: [], sessionState: null };
      }
      return { messages: data.messages ?? [], sessionState: data.sessionState ?? null };
    }
  } catch {
    // ignore
  }
  return { messages: [], sessionState: null };
}

function saveToStorage(messages: ChatMessage[], sessionState: SessionState | null) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, sessionState, savedAt: Date.now() }));
  } catch {
    // ignore
  }
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionState, setSessionState] = useState<SessionState | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const saved = loadFromStorage();
    if (saved.messages.length > 0) {
      setMessages(saved.messages);
      setSessionState(saved.sessionState);
    }
  }, []);

  // Persist on change
  useEffect(() => {
    if (initializedRef.current) {
      saveToStorage(messages, sessionState);
    }
  }, [messages, sessionState]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (isStreaming || !content.trim()) return;

      setError(null);
      setIsStreaming(true);

      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: content.trim(),
      };

      const newMessages = [...messages, userMessage];
      setMessages(newMessages);

      // Prepare assistant placeholder
      const assistantId = generateId();
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);

      const abortController = new AbortController();
      abortRef.current = abortController;

      try {
        // Send only role+content (not id/metadata) to API
        const apiMessages = newMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: apiMessages,
            sessionState,
          }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        let finalMetadata: ChatMessage["metadata"] | undefined;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const data = JSON.parse(line);
              if (data.type === "token") {
                fullText += data.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: fullText } : m
                  )
                );
              } else if (data.type === "metadata") {
                finalMetadata = data.data;
                if (data.data?.sessionState) {
                  setSessionState(data.data.sessionState);
                }
              } else if (data.type === "error") {
                setError(data.message);
              }
            } catch {
              // Skip malformed lines
            }
          }
        }

        // Finalize assistant message with metadata
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: fullText, metadata: finalMetadata }
              : m
          )
        );
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const msg = err instanceof Error ? err.message : "Something went wrong";
        setError(msg);
        // Remove empty assistant message on error
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content));
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, sessionState, isStreaming]
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setSessionState(null);
    setIsStreaming(false);
    setError(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const selectCondition = useCallback(
    (conditionId: string) => {
      // Build a natural "selection" message as if user typed it
      const condition = messages
        .flatMap((m) => m.metadata?.conditionMatches ?? [])
        .find((c) => c.conditionId === conditionId);
      const text = condition
        ? `Yes, that's it - ${condition.conditionName}`
        : `I'll go with that one`;
      sendMessage(text);
    },
    [messages, sendMessage]
  );

  return {
    messages,
    sessionState,
    isStreaming,
    error,
    sendMessage,
    reset,
    selectCondition,
  };
}

