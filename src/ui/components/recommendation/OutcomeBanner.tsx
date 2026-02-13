import { cn } from "@/lib/cn";

interface OutcomeBannerProps {
  outcome: "recommend" | "refer" | "emergency";
  conditionName: string;
}

const config = {
  recommend: {
    bg: "bg-success-50 border-success-200 dark:bg-success-900/20 dark:border-success-700",
    text: "text-success-800 dark:text-success-200",
    icon: "\u2713",
    title: "Self-Treatment Recommended",
    description: "OTC medications may be appropriate for this condition.",
  },
  refer: {
    bg: "bg-warning-50 border-warning-200 dark:bg-warning-900/20 dark:border-warning-700",
    text: "text-warning-800 dark:text-warning-200",
    icon: "!",
    title: "Professional Referral Recommended",
    description: "This patient should consult a healthcare provider.",
  },
  emergency: {
    bg: "bg-danger-50 border-danger-200 dark:bg-danger-900/20 dark:border-danger-700",
    text: "text-danger-800 dark:text-danger-200",
    icon: "\u26A0",
    title: "Seek Immediate Medical Attention",
    description: "This patient may need emergency care.",
  },
};

export function OutcomeBanner({ outcome, conditionName }: OutcomeBannerProps) {
  const c = config[outcome];
  return (
    <div className={cn("rounded-xl border-2 p-5", c.bg)} role="alert">
      <div className="flex items-start gap-3">
        <span className={cn("text-2xl flex-shrink-0", c.text)} aria-hidden="true">{c.icon}</span>
        <div>
          <h3 className={cn("text-lg font-bold", c.text)}>{c.title}</h3>
          <p className={cn("text-sm mt-1", c.text)}>{c.description}</p>
          <p className={cn("text-sm mt-1 font-medium", c.text)}>Condition: {conditionName}</p>
        </div>
      </div>
    </div>
  );
}
