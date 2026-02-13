import { Card, CardBody } from "@/components/ui/Card";

interface NonDrugMeasuresProps {
  measures: string[];
}

export function NonDrugMeasures({ measures }: NonDrugMeasuresProps) {
  if (measures.length === 0) return null;

  return (
    <Card>
      <CardBody>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 uppercase tracking-wide mb-2">
          Non-Drug Measures
        </h3>
        <ul className="space-y-1.5">
          {measures.map((m, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="text-brand-500 mt-0.5 flex-shrink-0" aria-hidden="true">&bull;</span>
              {m}
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}
