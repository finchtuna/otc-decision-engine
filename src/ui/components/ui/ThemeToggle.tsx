"use client";

import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const next = () => {
    const order = ["light", "dark", "system"] as const;
    const idx = order.indexOf(theme);
    setTheme(order[(idx + 1) % 3]);
  };

  const label =
    theme === "light" ? "Light mode" : theme === "dark" ? "Dark mode" : "System theme";
  const icon = theme === "light" ? "\u2600" : theme === "dark" ? "\u263E" : "\u25D0";

  return (
    <button
      type="button"
      onClick={next}
      aria-label={`${label}. Click to cycle theme.`}
      title={label}
      className={cn(
        "inline-flex items-center justify-center w-9 h-9 rounded-lg text-lg",
        "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800",
        "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
        className
      )}
    >
      {icon}
    </button>
  );
}
