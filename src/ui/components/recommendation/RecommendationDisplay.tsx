"use client";

import { useRouter } from "next/navigation";
import { useWizardState, type RecommendationData } from "@/hooks/useWizardState";
import { OutcomeBanner } from "./OutcomeBanner";
import { ReferralBanner } from "./ReferralBanner";
import { IngredientCard } from "./IngredientCard";
import { SafetyFlags } from "./SafetyFlags";
import { OverlapWarnings } from "./OverlapWarnings";
import { FilteredIngredients } from "./FilteredIngredients";
import { NonDrugMeasures } from "./NonDrugMeasures";
import { WhenToSeeDoctor } from "./WhenToSeeDoctor";
import { Button } from "@/components/ui/Button";

/* eslint-disable @typescript-eslint/no-explicit-any */

export function RecommendationDisplay() {
  const { state, dispatch } = useWizardState();
  const router = useRouter();
  const rec = state.recommendation;

  if (!rec) return null;

  const handleStartOver = () => {
    dispatch({ type: "RESET" });
    try { localStorage.removeItem("otc-wizard-state"); } catch { /* ignore */ }
    router.push("/intake");
  };

  // Cast the loosely-typed arrays to expected shapes
  const ingredients = rec.recommendedIngredients as any[];
  const filtered = rec.filteredIngredients as any[];
  const overlaps = rec.overlapWarnings as any[];
  const flags = rec.safetyFlags as any[];
  const referral = rec.referral as any;

  return (
    <div className="space-y-6 animate-slide-up">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Recommendation</h2>

      <OutcomeBanner outcome={rec.outcome} conditionName={rec.conditionName} />

      {referral && (
        <ReferralBanner referral={referral} />
      )}

      <SafetyFlags flags={flags} />

      <OverlapWarnings warnings={overlaps} />

      {ingredients.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide">
            Recommended Ingredients
          </h3>
          {ingredients.map((ri: any, i: number) => (
            <IngredientCard
              key={i}
              ingredient={ri.ingredient}
              products={ri.products}
            />
          ))}
        </div>
      )}

      <FilteredIngredients items={filtered} />

      <NonDrugMeasures measures={rec.nonDrugMeasures} />

      <WhenToSeeDoctor items={rec.whenToSeeDoctor} maxDuration={rec.maxSelfTreatmentDuration} />

      <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button variant="secondary" onClick={() => { router.push("/triage"); dispatch({ type: "GO_TO_STEP", payload: "triage" }); }}>
          Back
        </Button>
        <Button variant="primary" onClick={handleStartOver} className="flex-1">
          New consultation
        </Button>
      </div>
    </div>
  );
}
