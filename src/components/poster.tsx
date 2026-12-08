import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { posterUrl, yearOf } from "@/lib/tmdb-urls";
import { Stars } from "./stars";

export type PosterFilm = {
  id: number;
  title: string;
  releaseDate: string | null;
  posterPath: string | null;
};

export function PosterImage({
  film,
  className,
  size = "w342",
}: {
  film: PosterFilm;
  className?: string;
  size?: "w185" | "w342" | "w500";
}) {
  const src = posterUrl(film.posterPath, size);
  return (
    <div
      className={cn(
        "relative aspect-[2/3] overflow-hidden rounded-[3px] bg-muted shadow-[0_1px_0_0_oklch(1_0_0/6%)_inset,0_10px_30px_-12px_oklch(0_0_0/70%)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-white/8 after:ring-inset",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`${film.title} poster`} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full flex-col justify-end gap-1 p-3">
          <span className="text-base leading-tight font-medium text-foreground/85">{film.title}</span>
          {film.releaseDate && <span className="eyebrow">{yearOf(film.releaseDate)}</span>}
        </div>
      )}
    </div>
  );
}

export function Poster({
  film,
  rating,
  liked,
  showTitle,
  meta,
  className,
}: {
  film: PosterFilm;
  rating?: number | null;
  liked?: boolean;
  /** Print title and year under the poster. */
  showTitle?: boolean;
  /** Extra line under the poster, e.g. who logged it. */
  meta?: React.ReactNode;
  className?: string;
}) {
  const year = yearOf(film.releaseDate);
  const hasBadges = Boolean(rating || liked);
  return (
    <div className={cn("group min-w-0", className)}>
      <Link
        href={`/film/${film.id}`}
        title={year ? `${film.title} (${year})` : film.title}
        className="block rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <PosterImage
          film={film}
          className="transition duration-300 ease-out group-hover:-translate-y-1 group-hover:after:ring-white/25"
        />
      </Link>
      {showTitle && (
        <div className="mt-2.5 min-w-0">
          <Link href={`/film/${film.id}`} className="line-clamp-1 text-sm leading-snug hover:text-brand">
            {film.title}
          </Link>
          {year && <span className="tabular-nums text-xs text-muted-foreground">{year}</span>}
        </div>
      )}
      {(hasBadges || meta) && (
        <div className="mt-2 flex min-h-3 items-center gap-1.5 text-xs text-muted-foreground">
          <Stars rating={rating} size="xs" />
          {liked && <HeartIcon className="size-2.5 fill-like stroke-0" aria-label="Liked" />}
          {meta}
        </div>
      )}
    </div>
  );
}

export function PosterGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:grid-cols-6", className)}>{children}</div>
  );
}

/** Horizontally scrolling poster strip that bleeds to the right edge on small screens. */
export function PosterRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="scrollbar-none -mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:px-0">
      {children}
    </div>
  );
}
