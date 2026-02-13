"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWizardState } from "@/hooks/useWizardState";
import { RecommendationDisplay } from "@/components/recommendation/RecommendationDisplay";

export default function RecommendationPage() {
  const { state } = useWizardState();
  const router = useRouter();

  useEffect(() => {
    if (!state.recommendation) {
      router.replace("/intake");
    }
  }, [state.recommendation, router]);

  if (!state.recommendation) return null;

  return <RecommendationDisplay />;
}
