"use client";

import { OutcomeBanner } from "@/components/recommendation/OutcomeBanner";
import { SafetyFlags } from "@/components/recommendation/SafetyFlags";
import { OverlapWarnings } from "@/components/recommendation/OverlapWarnings";
import { IngredientCard } from "@/components/recommendation/IngredientCard";
import { NonDrugMeasures } from "@/components/recommendation/NonDrugMeasures";
import { WhenToSeeDoctor } from "@/components/recommendation/WhenToSeeDoctor";
import { ReferralBanner } from "@/components/recommendation/ReferralBanner";
import { FilteredIngredients } from "@/components/recommendation/FilteredIngredients";
import { Accordion } from "@/components/ui/Accordion";

interface RecommendationCardProps {
  recommendation: Record<string, unknown>;
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const rec = recommendation;

  const outcome = rec.outcome as "recommend" | "refer" | "emergency";
  const conditionName = rec.conditionName as string;
  const recommendedIngredients = (rec.recommendedIngredients ?? []) as Array<{
    ingredient: Record<string, unknown>;
    products?: Array<Record<string, unknown>>;
  }>;
  const filteredIngredients = (rec.filteredIngredients ?? []) as Array<{
    ingredientName: string;
    reason: string;
    details: string;
  }>;
  const overlapWarnings = (rec.overlapWarnings ?? []) as Array<{
    type: string;
    direction: string;
    involvedMedications: string[];
    message: string;
    severity: "warning" | "danger";
  }>;
  const safetyFlags = (rec.safetyFlags ?? []) as Array<{
    type: string;
    ingredientName?: string;
    message: string;
  }>;
  const nonDrugMeasures = (rec.nonDrugMeasures ?? []) as string[];
  const whenToSeeDoctor = (rec.whenToSeeDoctor ?? []) as string[];
  const maxDuration = (rec.maxSelfTreatmentDuration ?? "") as string;
  const referral = rec.referral as
    | { urgency: string; reason: string; matchedExclusions: string[] }
    | undefined;

  return (
    <div className="mt-3 space-y-3 max-w-full">
      <OutcomeBanner outcome={outcome} conditionName={conditionName} />

      {referral && <ReferralBanner referral={referral} />}

      {safetyFlags.length > 0 && <SafetyFlags flags={safetyFlags} />}

      {overlapWarnings.length > 0 && (
        <OverlapWarnings warnings={overlapWarnings} />
      )}

      {recommendedIngredients.length > 0 && (
        <Accordion
          title={
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              Recommended Ingredients ({recommendedIngredients.length})
            </span>
          }
          defaultOpen
        >
          <div className="space-y-3 pt-1">
            {recommendedIngredients.map((ri, i) => (
              <IngredientCard
                key={i}
                ingredient={ri.ingredient as unknown as Parameters<typeof IngredientCard>[0]["ingredient"]}
                products={ri.products as unknown as Parameters<typeof IngredientCard>[0]["products"]}
              />
            ))}
          </div>
        </Accordion>
      )}

      {filteredIngredients.length > 0 && (
        <FilteredIngredients items={filteredIngredients} />
      )}

      {nonDrugMeasures.length > 0 && (
        <NonDrugMeasures measures={nonDrugMeasures} />
      )}

      {whenToSeeDoctor.length > 0 && (
        <WhenToSeeDoctor items={whenToSeeDoctor} maxDuration={maxDuration} />
      )}
    </div>
  );
}
