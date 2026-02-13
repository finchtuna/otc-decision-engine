import { Card, CardBody } from "@/components/ui/Card";

interface WhenToSeeDoctorProps {
  items: string[];
  maxDuration: string;
}

export function WhenToSeeDoctor({ items, maxDuration }: WhenToSeeDoctorProps) {
  return (
    <Card variant="outlined" className="border-warning-300 dark:border-warning-700">
      <CardBody>
        <h3 className="text-sm font-semibold text-warning-800 dark:text-warning-300 uppercase tracking-wide mb-2">
          When to See a Doctor
        </h3>
        <ul className="space-y-1.5 mb-3">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
              <span className="text-warning-500 mt-0.5 flex-shrink-0" aria-hidden="true">&bull;</span>
              {item}
            </li>
          ))}
        </ul>
        <div className="pt-2 border-t border-warning-200 dark:border-warning-800">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
            Maximum self-treatment duration: <span className="text-warning-700 dark:text-warning-400">{maxDuration}</span>
          </p>
        </div>
      </CardBody>
    </Card>
  );
}
