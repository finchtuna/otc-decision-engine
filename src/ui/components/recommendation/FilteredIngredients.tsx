import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";

interface FilteredIngredient {
  ingredientName: string;
  reason: string;
  details: string;
}

interface FilteredIngredientsProps {
  items: FilteredIngredient[];
}

function reasonLabel(reason: string): string {
  switch (reason) {
    case "age_restriction": return "Age";
    case "pregnancy": return "Pregnancy";
    case "breastfeeding": return "Breastfeeding";
    case "allergy": return "Allergy";
    case "medical_condition": return "Condition";
    case "medication_overlap": return "Overlap";
    case "beers_criteria": return "Beers";
    default: return reason;
  }
}

export function FilteredIngredients({ items }: FilteredIngredientsProps) {
  if (items.length === 0) return null;

  return (
    <Accordion
      title={
        <span className="flex items-center gap-2">
          Excluded ingredients
          <Badge variant="default">{items.length}</Badge>
        </span>
      }
    >
      <div className="space-y-2 pt-1">
        {items.map((item, i) => (
          <div key={i} className="flex items-start justify-between gap-2 py-1">
            <div>
              <span className="font-medium text-gray-900 dark:text-gray-100">{item.ingredientName}</span>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.details}</p>
            </div>
            <Badge variant="danger">{reasonLabel(item.reason)}</Badge>
          </div>
        ))}
      </div>
    </Accordion>
  );
}
