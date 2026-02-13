"use client";

import { ThemeContext, useThemeProvider } from "@/hooks/useTheme";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeValue = useThemeProvider();

  return (
    <ThemeContext.Provider value={themeValue}>
      <div className="fixed top-3 right-3 z-50">
        <ThemeToggle />
      </div>
      {children}
    </ThemeContext.Provider>
  );
}
