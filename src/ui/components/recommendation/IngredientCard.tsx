"use client";

import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";

interface Ingredient {
  name: string;
  mechanism: string;
  adult_dose: string;
  adult_max_daily?: string;
  pediatric_dose: string;
  pediatric_min_age: string;
  brand_examples?: string[];
  onset_minutes?: number;
  duration_hours?: number | string;
  strengths?: string[];
  risks?: string[];
  contraindications?: string[];
  pregnancy_safety?: string;
  notes?: string;
}

interface ProductMatch {
  brandName: string;
  activeIngredients: string[];
  storeBrandEquivalent?: string;
  estimatedSavings?: string;
}

interface IngredientCardProps {
  ingredient: Ingredient;
  products?: ProductMatch[];
}

export function IngredientCard({ ingredient, products }: IngredientCardProps) {
  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">{ingredient.name}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{ingredient.mechanism}</p>
          </div>
          {ingredient.brand_examples && ingredient.brand_examples.length > 0 && (
            <Badge variant="info">{ingredient.brand_examples[0]}</Badge>
          )}
        </div>

        {/* Quick dosing info */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Adult dose</span>
            <p className="text-gray-900 dark:text-gray-100">{ingredient.adult_dose}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Pediatric dose</span>
            <p className="text-gray-900 dark:text-gray-100">{ingredient.pediatric_dose}</p>
          </div>
          {ingredient.onset_minutes && (
            <div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Onset</span>
              <p className="text-gray-900 dark:text-gray-100">{ingredient.onset_minutes} min</p>
            </div>
          )}
          {ingredient.duration_hours && (
            <div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Duration</span>
              <p className="text-gray-900 dark:text-gray-100">{ingredient.duration_hours} hr</p>
            </div>
          )}
        </div>

        {/* Expandable details */}
        <Accordion title={<span className="text-xs text-gray-500">More details</span>}>
          <div className="space-y-3 pt-1">
            {ingredient.adult_max_daily && (
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase">Max daily (adult)</span>
                <p>{ingredient.adult_max_daily}</p>
              </div>
            )}
            {ingredient.pediatric_min_age && (
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase">Minimum age</span>
                <p>{ingredient.pediatric_min_age}</p>
              </div>
            )}
            {ingredient.risks && ingredient.risks.length > 0 && (
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase">Risks</span>
                <ul className="list-disc list-inside mt-1 space-y-0.5">
                  {ingredient.risks.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
            {ingredient.contraindications && ingredient.contraindications.length > 0 && (
              <div>
                <span className="text-xs font-medium text-danger-500 uppercase">Contraindications</span>
                <ul className="list-disc list-inside mt-1 space-y-0.5">
                  {ingredient.contraindications.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            )}
            {ingredient.pregnancy_safety && (
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase">Pregnancy</span>
                <p>{ingredient.pregnancy_safety}</p>
              </div>
            )}
            {ingredient.notes && (
              <div>
                <span className="text-xs font-medium text-gray-500 uppercase">Notes</span>
                <p>{ingredient.notes}</p>
              </div>
            )}
          </div>
        </Accordion>

        {/* Product matches */}
        {products && products.length > 0 && (
          <div className="border-t border-gray-100 dark:border-gray-700 pt-3">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Products</span>
            <div className="mt-1 space-y-1.5">
              {products.map((p, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-gray-900 dark:text-gray-100">{p.brandName}</span>
                  {p.storeBrandEquivalent && (
                    <span className="text-xs text-success-600 dark:text-success-400">
                      Store brand: {p.storeBrandEquivalent}
                      {p.estimatedSavings && ` (save ${p.estimatedSavings})`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
