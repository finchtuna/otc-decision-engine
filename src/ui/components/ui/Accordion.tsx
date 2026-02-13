"use client";

import { useState, useRef, useEffect, useId } from "react";
import { cn } from "@/lib/cn";

interface AccordionProps {
  title: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export function Accordion({ title, children, defaultOpen = false, className }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.style.setProperty("--accordion-height", `${contentRef.current.scrollHeight}px`);
    }
  }, [children]);

  return (
    <div className={cn("border border-gray-200 dark:border-gray-700 rounded-lg", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-content`}
        id={`${id}-trigger`}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
      >
        {title}
        <svg
          className={cn("h-4 w-4 transition-transform duration-200 flex-shrink-0", open && "rotate-180")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        id={`${id}-content`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        ref={contentRef}
        className={cn(
          "overflow-hidden transition-all duration-200",
          open ? "animate-accordion-down" : "h-0 opacity-0"
        )}
      >
        <div className="px-4 pb-3 text-sm text-gray-700 dark:text-gray-300">{children}</div>
      </div>
    </div>
  );
}
