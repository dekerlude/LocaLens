"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary",
  {
    variants: {
      variant: {
        default:
          "border border-primary bg-primary/10 text-primary hover:bg-primary/20 dark:bg-primary/20 dark:hover:bg-primary/30",
        secondary:
          "border border-gray-300 bg-gray-50 text-text-primary hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-text-primary dark:hover:bg-gray-700",
        success:
          "border border-success bg-success/10 text-success hover:bg-success/20 dark:bg-success/20 dark:hover:bg-success/30",
        warning:
          "border border-warning bg-warning/10 text-warning hover:bg-warning/20 dark:bg-warning/20 dark:hover:bg-warning/30",
        danger:
          "border border-danger bg-danger/10 text-danger hover:bg-danger/20 dark:bg-danger/20 dark:hover:bg-danger/30",
        info: "border border-info bg-info/10 text-info hover:bg-info/20 dark:bg-info/20 dark:hover:bg-info/30",
        outline:
          "border border-border bg-transparent text-text-secondary hover:bg-gray-50 dark:border-border dark:hover:bg-gray-800",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
