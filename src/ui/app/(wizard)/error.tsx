"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function WizardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Wizard error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <Alert variant="danger" title="Something went wrong">
        <p>An unexpected error occurred in the consultation flow.</p>
        {error.message && (
          <p className="mt-1 font-mono text-xs opacity-75">{error.message}</p>
        )}
      </Alert>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => (window.location.href = "/intake")}>
          Start over
        </Button>
        <Button variant="primary" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
