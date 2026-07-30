import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full font-sans font-bold uppercase tracking-[0.25em] transition-all duration-400 ease-premium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:-translate-y-[2px] active:translate-y-0",
  {
    variants: {
      variant: {
        default:
          "bg-forest text-cream hover:bg-forest/90 shadow-sm hover:shadow-md",
        secondary:
          "bg-sage text-forest hover:bg-sage/85 border border-forest/10 hover:shadow-sm",
        outline:
          "border-2 border-forest bg-transparent text-forest hover:bg-olive/45",
        ghost:
          "text-forest hover:bg-[#ccd5ae]/20",
        danger:
          "bg-danger text-white hover:bg-danger/90 hover:shadow-sm",
        success:
          "bg-forest text-cream hover:bg-forest/90 hover:shadow-sm",
      },
      size: {
        xs: "h-8 px-4 text-[10px]",
        sm: "h-10 px-5 text-xs",
        md: "h-12 px-6 text-xs",
        lg: "h-14 px-8 text-sm",
        xl: "h-16 px-10 text-sm",
        icon: "h-12 w-12 p-0",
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
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
)
Button.displayName = "Button"

export { Button, buttonVariants }
