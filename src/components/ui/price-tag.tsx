import React from "react";
import { formatINR, cn } from "@/lib/utils";

interface PriceTagProps {
  amount: number;
  period?: string; // e.g. "night", "person", "trip"
  originalAmount?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function PriceTag({
  amount,
  period = "night",
  originalAmount,
  className,
  size = "md",
}: PriceTagProps) {
  const sizeClasses = {
    sm: "text-base font-semibold",
    md: "text-xl font-bold",
    lg: "text-2xl sm:text-3xl font-extrabold",
  };

  return (
    <div className={cn("inline-flex items-baseline gap-1.5", className)}>
      <span className={cn("text-amber-800 tracking-tight", sizeClasses[size])}>
        {formatINR(amount)}
      </span>
      {originalAmount && (
        <span className="text-xs text-stone-400 line-through">
          {formatINR(originalAmount)}
        </span>
      )}
      {period && (
        <span className="text-xs text-stone-500 font-medium">/{period}</span>
      )}
    </div>
  );
}
