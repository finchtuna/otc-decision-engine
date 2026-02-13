import { cn } from "@/lib/cn";

type AlertVariant = "info" | "success" | "warning" | "danger";

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
  role?: string;
}

const styles: Record<AlertVariant, { container: string; icon: string }> = {
  info: {
    container: "bg-brand-50 border-brand-200 text-brand-900 dark:bg-brand-900/20 dark:border-brand-700 dark:text-brand-200",
    icon: "text-brand-500",
  },
  success: {
    container: "bg-success-50 border-success-200 text-success-900 dark:bg-success-900/20 dark:border-success-700 dark:text-success-200",
    icon: "text-success-500",
  },
  warning: {
    container: "bg-warning-50 border-warning-200 text-warning-900 dark:bg-warning-900/20 dark:border-warning-700 dark:text-warning-200",
    icon: "text-warning-500",
  },
  danger: {
    container: "bg-danger-50 border-danger-200 text-danger-900 dark:bg-danger-900/20 dark:border-danger-700 dark:text-danger-200",
    icon: "text-danger-500",
  },
};

const icons: Record<AlertVariant, string> = {
  info: "i",
  success: "\u2713",
  warning: "!",
  danger: "\u2717",
};

export function Alert({ variant = "info", title, children, className, role: roleProp }: AlertProps) {
  const s = styles[variant];
  return (
    <div
      role={roleProp ?? (variant === "danger" || variant === "warning" ? "alert" : "status")}
      className={cn("flex gap-3 rounded-lg border p-4", s.container, className)}
    >
      <span className={cn("flex-shrink-0 mt-0.5 font-bold text-lg leading-none", s.icon)} aria-hidden="true">
        {icons[variant]}
      </span>
      <div className="min-w-0">
        {title && <p className="font-semibold mb-1">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}
