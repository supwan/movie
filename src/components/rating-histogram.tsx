import { StarIcon } from "lucide-react";
import { formatRating } from "./stars";

/** Ten half-star buckets, ½★ on the left to ★★★★★ on the right. */
export function RatingHistogram({
  histogram,
  average,
  count,
}: {
  histogram: number[];
  average: number | null;
  count: number;
}) {
  const max = Math.max(1, ...histogram);
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between border-b pb-1.5 text-xs tracking-wider text-muted-foreground uppercase">
        <span>Ratings</span>
        <span>{count} {count === 1 ? "rating" : "ratings"}</span>
      </div>
      <div className="flex items-end gap-3">
        <StarIcon className="mb-0.5 size-3 shrink-0 fill-star text-star" aria-hidden />
        <div className="flex h-14 flex-1 items-end gap-0.5" aria-hidden>
          {histogram.map((n, i) => (
            <div
              key={i}
              title={`${n} × ${formatRating(i + 1)}★`}
              className="flex-1 rounded-t-sm bg-muted-foreground/35 transition-colors hover:bg-primary"
              style={{ height: `${Math.max(n ? 8 : 2, (n / max) * 100)}%` }}
            />
          ))}
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xl leading-none font-semibold tabular-nums">
            {average != null ? (average / 2).toFixed(1) : "–"}
          </span>
          <span className="mt-1 flex gap-px text-star" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <StarIcon key={i} className="size-2 fill-current" />
            ))}
          </span>
        </div>
      </div>
      <p className="sr-only">
        Average rating {average != null ? (average / 2).toFixed(1) : "none"} out of 5 from {count} ratings.
      </p>
    </div>
  );
}
