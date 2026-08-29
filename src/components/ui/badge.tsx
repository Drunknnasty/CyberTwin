import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider transition-colors",
  {
    variants: {
      variant: {
        default: "border-neon/30 bg-neon/10 text-neon",
        outline: "border-wire text-muted-foreground",
        low: "border-signal-low/30 bg-signal-low/10 text-signal-low",
        medium: "border-signal-medium/30 bg-signal-medium/10 text-signal-medium",
        high: "border-signal-high/30 bg-signal-high/10 text-signal-high",
        critical: "border-signal-critical/30 bg-signal-critical/10 text-signal-critical",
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
