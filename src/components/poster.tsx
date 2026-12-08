import Link from "next/link";
import { HeartIcon, AlignLeftIcon } from "lucide-react";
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
        "relative aspect-[2/3] overflow-hidden rounded-md bg-muted ring-1 ring-white/10",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`${film.title} poster`} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 p-3 text-center">
          <span className="line-clamp-4 text-sm font-medium text-foreground/80">{film.title}</span>
          {film.releaseDate && (
            <span className="text-xs text-muted-foreground">{yearOf(film.releaseDate)}</span>
          )}
        </div>
      )}
    </div>
  );
}

export function Poster({
  film,
  rating,
  liked,
  hasReview,
  caption,
  className,
}: {
  film: PosterFilm;
  rating?: number | null;
  liked?: boolean;
  hasReview?: boolean;
  caption?: React.ReactNode;
  className?: string;
}) {
  const year = yearOf(film.releaseDate);
  const showMeta = rating || liked || hasReview || caption;
  return (
    <div className={cn("group min-w-0", className)}>
      <Link
        href={`/film/${film.id}`}
        title={year ? `${film.title} (${year})` : film.title}
        className="block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <PosterImage
          film={film}
          className="transition group-hover:ring-2 group-hover:ring-primary"
        />
      </Link>
      {showMeta && (
        <div className="mt-1.5 flex min-h-4 items-center gap-1.5 text-xs text-muted-foreground">
          {caption}
          <Stars rating={rating} size="xs" />
          {liked && <HeartIcon className="size-3 fill-like text-like" aria-label="Liked" />}
          {hasReview && <AlignLeftIcon className="size-3" aria-label="Has review" />}
        </div>
      )}
    </div>
  );
}

export function PosterGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6", className)}>{children}</div>
  );
}
