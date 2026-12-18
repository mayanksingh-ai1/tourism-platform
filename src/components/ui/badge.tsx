import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-amber-100 text-amber-900 border border-amber-200",
        secondary:
          "bg-sky-100 text-sky-900 border border-sky-200",
        emerald:
          "bg-emerald-100 text-emerald-900 border border-emerald-200",
        dest:
          "bg-stone-900 text-amber-200 border border-amber-500/30",
        heritage:
          "bg-gradient-to-r from-amber-800 to-amber-950 text-amber-100 border border-amber-600/40 shadow-xs",
        outline:
          "border border-stone-300 text-stone-700 bg-white",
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

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
