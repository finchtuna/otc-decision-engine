import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/Alert";

interface SafetyFlag {
  type: string;
  ingredientName?: string;
  message: string;
}

interface SafetyFlagsProps {
  flags: SafetyFlag[];
}

function flagVariant(type: string): "danger" | "warning" {
  if (type === "reyes_syndrome" || type === "fda_cough_cold_ban") return "danger";
  if (type === "beers_criteria") return "warning";
  if (type === "phenylephrine_ineffective") return "warning";
  return "warning";
}

function flagLabel(type: string): string {
  switch (type) {
    case "phenylephrine_ineffective": return "Phenylephrine Advisory";
    case "reyes_syndrome": return "Reye's Syndrome Risk";
    case "fda_cough_cold_ban": return "FDA Cough/Cold Warning";
    case "beers_criteria": return "Beers Criteria";
    default: return "Safety Alert";
  }
}

export function SafetyFlags({ flags }: SafetyFlagsProps) {
  if (flags.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide">
        Safety Alerts
      </h3>
      {flags.map((flag, i) => (
        <Alert key={i} variant={flagVariant(flag.type)} title={flagLabel(flag.type)}>
          {flag.ingredientName && (
            <span className="font-medium">{flag.ingredientName}: </span>
          )}
          {flag.message}
        </Alert>
      ))}
    </div>
  );
}
