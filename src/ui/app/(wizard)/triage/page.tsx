"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWizardState } from "@/hooks/useWizardState";
import { TriageFlow } from "@/components/triage/TriageFlow";

export default function TriagePage() {
  const { state } = useWizardState();
  const router = useRouter();

  useEffect(() => {
    if (!state.selectedConditionId) {
      router.replace("/intake");
    }
  }, [state.selectedConditionId, router]);

  if (!state.selectedConditionId) return null;

  return <TriageFlow />;
}
