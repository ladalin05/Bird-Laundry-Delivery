import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Button } from "./Button.vue"

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:ring-primary-ring",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive-hover focus-visible:ring-destructive-ring",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-primary-ring",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover focus-visible:ring-secondary-ring",
        ghost: "hover:bg-accent hover:text-accent-foreground focus-visible:ring-primary-ring",
        "ghost-destructive": "text-destructive hover:bg-destructive-ring focus-visible:ring-destructive-ring",
        link: "text-primary underline-offset-4 hover:underline focus-visible:ring-primary-ring",
        "link-primary": "text-primary hover:text-primary-hover p-0 h-auto focus-visible:ring-primary-ring",
        orange: "bg-misti-orange text-white hover:bg-misti-orange-hover focus-visible:ring-misti-orange-ring",
        green: "bg-misti-green text-white hover:bg-misti-green-hover focus-visible:ring-misti-green-ring",
        gold: "bg-misti-gold text-white hover:bg-misti-gold-hover focus-visible:ring-misti-gold-ring",
        purple: "bg-misti-purple text-white hover:bg-misti-purple-hover focus-visible:ring-misti-purple-ring",
        tel: "bg-misti-tel text-white hover:bg-misti-tel-hover focus-visible:ring-misti-tel-ring",
      },
      size: {
        "default": "h-10 px-4 py-2",
        "sm": "h-9 rounded-md px-3",
        "lg": "h-11 rounded-md px-8",
        "icon": "h-10 w-10",
        "icon-sm": "size-9",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
