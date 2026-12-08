import { StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only star rating. `rating` is in half-stars (1–10). */
export function Stars({
  rating,
  className,
  size = "sm",
}: {
  rating: number | null | undefined;
  className?: string;
  size?: "xs" | "sm" | "md";
}) {
  if (!rating) return null;
  const full = Math.floor(rating / 2);
  const half = rating % 2 === 1;
  const iconSize = size === "xs" ? "size-2.5" : size === "sm" ? "size-3" : "size-4";
  return (
    <span
      className={cn("inline-flex items-center text-star", className)}
      aria-label={`${formatRating(rating)} out of 5 stars`}
      role="img"
    >
      {Array.from({ length: full }, (_, i) => (
        <StarIcon key={i} className={cn(iconSize, "fill-current stroke-0")} aria-hidden />
      ))}
      {half && (
        <span className={cn("relative inline-block overflow-hidden", iconSize)} aria-hidden>
          <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
            <StarIcon className={cn(iconSize, "fill-current stroke-0")} />
          </span>
        </span>
      )}
    </span>
  );
}

export function formatRating(halfStars: number) {
  const stars = halfStars / 2;
  return Number.isInteger(stars) ? String(stars) : stars.toFixed(1);
}
