import { Alert } from "@/components/ui/Alert";

interface ReferralBannerProps {
  referral: {
    urgency: string;
    reason: string;
    matchedExclusions: string[];
  };
}

export function ReferralBanner({ referral }: ReferralBannerProps) {
  const variant = referral.urgency === "emergency" ? "danger" : "warning";

  return (
    <Alert variant={variant} title={`${referral.urgency === "emergency" ? "Emergency" : "Routine"} Referral`}>
      <p className="font-medium">{referral.reason}</p>
      {referral.matchedExclusions.length > 0 && (
        <div className="mt-2">
          <p className="font-medium text-xs uppercase tracking-wide opacity-75 mb-1">Exclusions triggered:</p>
          <ul className="list-disc list-inside space-y-0.5">
            {referral.matchedExclusions.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </div>
      )}
    </Alert>
  );
}
