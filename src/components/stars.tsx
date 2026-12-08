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
  const iconSize = size === "xs" ? "size-3" : size === "sm" ? "size-3.5" : "size-5";
  return (
    <span
      className={cn("inline-flex items-center gap-px text-star", className)}
      aria-label={`${formatRating(rating)} out of 5 stars`}
      role="img"
    >
      {Array.from({ length: full }, (_, i) => (
        <StarIcon key={i} className={cn(iconSize, "fill-current")} aria-hidden />
      ))}
      {half && <HalfStar className={iconSize} />}
    </span>
  );
}

function HalfStar({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-block overflow-hidden", className)} aria-hidden>
      <StarIcon className={cn(className, "absolute inset-0 opacity-25")} />
      <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
        <StarIcon className={cn(className, "fill-current")} />
      </span>
    </span>
  );
}

export function formatRating(halfStars: number) {
  const stars = halfStars / 2;
  return Number.isInteger(stars) ? String(stars) : stars.toFixed(1);
}
