import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-all duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-text-primary hover:bg-primary-hover shadow-sm hover:shadow-md active:shadow-xs",
        secondary:
          "bg-secondary text-text-primary hover:bg-tertiary shadow-xs hover:shadow-sm",
        outline:
          "border border-border bg-primary text-text-primary hover:bg-secondary hover:border-primary-hover",
        ghost:
          "text-text-primary hover:bg-secondary/50",
        danger:
          "bg-danger text-text-primary hover:bg-danger-active shadow-sm hover:shadow-md",
        success:
          "bg-success text-text-primary hover:bg-success-active shadow-sm hover:shadow-md",
        "gradient-primary":
          "bg-gradient-primary text-text-primary shadow-md hover:shadow-lg",
      },
      size: {
        xs: "h-8 px-3 text-xs",
        sm: "h-9 px-3.5 text-xs font-medium",
        md: "h-10 px-4 text-sm font-medium",
        lg: "h-11 px-5 text-base font-medium",
        xl: "h-12 px-6 text-base font-medium",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <motion.button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...(props as any)}
    />
  )
)
Button.displayName = "Button"

export { Button, buttonVariants }
