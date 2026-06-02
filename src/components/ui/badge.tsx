import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border",
  {
    variants: {
      variant: {
        default:     "bg-primary/15 text-primary border-primary/25",
        secondary:   "bg-secondary text-secondary-foreground border-border/50",
        destructive: "bg-destructive/15 text-red-400 border-destructive/25",
        outline:     "text-foreground border-border/60",
        alta:        "bg-green-500/12 text-green-400 border-green-500/25",
        media:       "bg-yellow-500/12 text-yellow-400 border-yellow-500/25",
        baja:        "bg-orange-500/12 text-orange-400 border-orange-500/25",
        nula:        "bg-red-500/12 text-red-400 border-red-500/25",
        valida:      "bg-green-500/12 text-green-400 border-green-500/25",
        observada:   "bg-yellow-500/12 text-yellow-400 border-yellow-500/25",
        novalida:    "bg-red-500/12 text-red-400 border-red-500/25",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
