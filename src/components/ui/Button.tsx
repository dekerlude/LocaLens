import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-all duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-offset-primary-light",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white hover:bg-primary-hover shadow-sm hover:shadow-md active:shadow-xs dark:bg-primary dark:hover:bg-primary-hover",
        secondary:
          "bg-gray-100 text-text-primary hover:bg-gray-200 shadow-xs hover:shadow-sm dark:bg-gray-700 dark:text-text-primary dark:hover:bg-gray-600",
        outline:
          "border border-border bg-white text-text-primary hover:bg-gray-50 hover:border-gray-400 dark:border-border dark:bg-transparent dark:text-text-primary dark:hover:bg-gray-800",
        ghost:
          "text-text-primary hover:bg-gray-50 dark:text-text-primary dark:hover:bg-gray-800",
        danger:
          "bg-danger text-white hover:bg-danger-active shadow-sm hover:shadow-md dark:bg-danger dark:hover:bg-red-600",
        success:
          "bg-success text-white hover:bg-success-active shadow-sm hover:shadow-md dark:bg-success dark:hover:bg-green-600",
        "gradient-primary":
          "bg-gradient-primary text-white shadow-md hover:shadow-lg dark:shadow-lg",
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
