"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Something went wrong</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        An unexpected error occurred. Please try again.
      </p>
      {error.message && (
        <p className="mt-2 font-mono text-xs text-gray-400">{error.message}</p>
      )}
      <div className="mt-6 flex gap-3">
        <Button variant="secondary" onClick={() => (window.location.href = "/")}>
          Go home
        </Button>
        <Button variant="primary" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
