import { Alert } from "@/components/ui/Alert";

interface OverlapWarning {
  type: string;
  direction: string;
  involvedMedications: string[];
  message: string;
  severity: "warning" | "danger";
}

interface OverlapWarningsProps {
  warnings: OverlapWarning[];
}

export function OverlapWarnings({ warnings }: OverlapWarningsProps) {
  if (warnings.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide">
        Medication Overlap Warnings
      </h3>
      {warnings.map((warning, i) => (
        <Alert
          key={i}
          variant={warning.severity === "danger" ? "danger" : "warning"}
          title={`${warning.type.charAt(0).toUpperCase() + warning.type.slice(1).replace(/_/g, " ")} overlap`}
        >
          <p>{warning.message}</p>
          {warning.involvedMedications.length > 0 && (
            <p className="mt-1 text-xs font-medium opacity-80">
              Involved: {warning.involvedMedications.join(", ")}
            </p>
          )}
        </Alert>
      ))}
    </div>
  );
}
