import { formatRating } from "./stars";

/** Ten half-star buckets, ½★ on the left to ★★★★★ on the right. */
export function RatingHistogram({
  histogram,
  average,
  count,
  label = "Ratings",
}: {
  histogram: number[];
  average: number | null;
  count: number;
  label?: string;
}) {
  const max = Math.max(1, ...histogram);
  return (
    <section className="grid gap-4">
      <div className="flex items-baseline justify-between">
        <h2 className="eyebrow">{label}</h2>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {count.toLocaleString()} {count === 1 ? "rating" : "ratings"}
        </span>
      </div>
      <div className="flex items-end gap-5">
        <div className="grid flex-1 gap-1.5">
          <div className="flex h-16 items-end gap-[3px]" aria-hidden>
            {histogram.map((n, i) => (
              <div
                key={i}
                title={`${n} × ${formatRating(i + 1)}★`}
                className="flex-1 rounded-[1px] bg-foreground/20 transition-colors hover:bg-star"
                style={{ height: `${n ? Math.max(6, (n / max) * 100) : 2}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between font-mono text-[10px] text-muted-foreground" aria-hidden>
            <span>½</span>
            <span>★★★★★</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-5xl leading-none tabular-nums">
            {average != null ? (average / 2).toFixed(1) : "—"}
          </div>
          <div className="mt-1 font-mono text-[10px] text-muted-foreground">of 5</div>
        </div>
      </div>
      <p className="sr-only">
        Average rating {average != null ? (average / 2).toFixed(1) : "none"} out of 5 from {count} ratings.
      </p>
    </section>
  );
}
