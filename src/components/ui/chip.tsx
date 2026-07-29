"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-fast hover:shadow-sm dark:hover:shadow-md",
  {
    variants: {
      variant: {
        default:
          "border border-primary bg-primary/10 text-primary dark:bg-primary/20",
        secondary:
          "border border-gray-300 bg-gray-50 text-text-primary dark:border-gray-600 dark:bg-gray-800",
        success:
          "border border-success bg-success/10 text-success dark:bg-success/20",
        warning:
          "border border-warning bg-warning/10 text-warning dark:bg-warning/20",
        danger:
          "border border-danger bg-danger/10 text-danger dark:bg-danger/20",
        outline:
          "border border-border bg-transparent text-text-secondary dark:border-border",
      },
      size: {
        sm: "text-xs px-2.5 py-1",
        md: "text-sm px-3 py-1.5",
        lg: "text-base px-4 py-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chipVariants> {
  onRemove?: () => void;
  removable?: boolean;
  icon?: React.ReactNode;
}

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  (
    { className, variant, size, onRemove, removable = false, icon, children, ...props },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(chipVariants({ variant, size }), className)}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="flex-1">{children}</span>
      {removable && (
        <button
          onClick={onRemove}
          className="ml-1 flex-shrink-0 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/10"
          aria-label="Remove"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
);
Chip.displayName = "Chip";

export { Chip, chipVariants };
