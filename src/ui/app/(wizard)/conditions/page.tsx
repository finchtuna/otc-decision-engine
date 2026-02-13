"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWizardState } from "@/hooks/useWizardState";
import { ConditionList } from "@/components/conditions/ConditionList";

export default function ConditionsPage() {
  const { state } = useWizardState();
  const router = useRouter();

  // Guard: redirect to intake if no intake data
  useEffect(() => {
    if (!state.intake) {
      router.replace("/intake");
    }
  }, [state.intake, router]);

  if (!state.intake) return null;

  return <ConditionList />;
}
