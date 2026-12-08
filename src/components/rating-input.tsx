"use client";

import { useState } from "react";
import { StarIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRating } from "./stars";

/**
 * Interactive 5-star rating with half-star precision.
 * Each star is split into a left (½) and right (full) hit area. Value is in half-stars (1–10).
 */
export function RatingInput({
  value,
  onChange,
  disabled,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center"
        role="radiogroup"
        aria-label="Rating"
        onMouseLeave={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = shown >= star * 2 ? "full" : shown === star * 2 - 1 ? "half" : "none";
          return (
            <span key={star} className="relative size-8 px-px">
              <StarIcon
                aria-hidden
                strokeWidth={1.25}
                className={cn(
                  "size-8 transition-colors",
                  fill === "full" ? "fill-star text-star" : "text-foreground/25",
                  hover != null && fill === "full" && "fill-brand text-brand",
                )}
              />
              {fill === "half" && (
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                  <StarIcon
                    aria-hidden
                    strokeWidth={1.25}
                    className={cn("size-8", hover != null ? "fill-brand text-brand" : "fill-star text-star")}
                  />
                </span>
              )}
              {[star * 2 - 1, star * 2].map((v, i) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={value === v}
                  aria-label={`${formatRating(v)} star${v === 2 ? "" : "s"}`}
                  disabled={disabled}
                  className={cn(
                    "absolute inset-y-0 w-1/2 rounded-sm focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed",
                    i === 0 ? "left-0" : "right-0",
                  )}
                  onMouseEnter={() => setHover(v)}
                  onFocus={() => setHover(v)}
                  onBlur={() => setHover(null)}
                  // Clicking your current rating clears it, as on most film diaries.
                  onClick={() => onChange(value === v ? null : v)}
                />
              ))}
            </span>
          );
        })}
      </div>
      {value != null && !disabled && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded-sm p-1 text-muted-foreground hover:text-foreground"
          aria-label="Remove rating"
        >
          <XIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
