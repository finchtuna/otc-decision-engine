import { cn } from "@/lib/cn";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  success: "bg-success-50 text-success-700 dark:bg-success-700/20 dark:text-success-500",
  warning: "bg-warning-50 text-warning-700 dark:bg-warning-700/20 dark:text-warning-500",
  danger: "bg-danger-50 text-danger-700 dark:bg-danger-700/20 dark:text-danger-500",
  info: "bg-brand-50 text-brand-700 dark:bg-brand-700/20 dark:text-brand-400",
};

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", variantStyles[variant], className)}>
      {children}
    </span>
  );
}
