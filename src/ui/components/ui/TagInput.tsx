"use client";

import { useState, useRef, useId, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

interface TagInputProps {
  label?: string;
  placeholder?: string;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  error?: string;
  className?: string;
}

export function TagInput({ label, placeholder = "Type and press Enter", tags, onTagsChange, error, className }: TagInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const addTag = (value: string) => {
    const trimmed = value.trim();
    if (trimmed && !tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      onTagsChange([...tags, trimmed]);
    }
    setInput("");
  };

  const removeTag = (index: number) => {
    onTagsChange(tags.filter((_, i) => i !== index));
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && input === "" && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex flex-wrap gap-1.5 rounded-lg border border-gray-300 px-3 py-2 min-h-[42px] cursor-text",
          "focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20",
          "dark:border-gray-600 dark:bg-gray-800",
          error && "border-danger-500"
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag, i) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md bg-brand-100 dark:bg-brand-800/40 px-2 py-0.5 text-xs font-medium text-brand-800 dark:text-brand-200"
          >
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(i);
              }}
              className="hover:text-brand-600 dark:hover:text-brand-100 ml-0.5"
              aria-label={`Remove ${tag}`}
            >
              &times;
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (input.trim()) addTag(input); }}
          placeholder={tags.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-gray-900 dark:text-gray-100 outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger-600 dark:text-danger-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
