import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  score: number; // e.g. 4.8 or 5
  reviewCount?: number;
  showText?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function RatingStars({
  score,
  reviewCount,
  showText = true,
  className,
  size = "md",
}: RatingStarsProps) {
  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const textSizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base",
  };

  const fullStars = Math.floor(score);

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <div className="flex items-center text-amber-500">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              iconSizes[size],
              star <= fullStars
                ? "fill-amber-400 text-amber-400"
                : star - 0.5 <= score
                ? "fill-amber-300/50 text-amber-400"
                : "text-stone-300"
            )}
          />
        ))}
      </div>
      {showText && (
        <span className={cn("font-semibold text-stone-900", textSizes[size])}>
          {score.toFixed(1)}
          {reviewCount !== undefined && (
            <span className="font-normal text-stone-500 ml-1">
              ({reviewCount})
            </span>
          )}
        </span>
      )}
    </div>
  );
}
