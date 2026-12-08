import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EyeIcon, HeartIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FilmActions } from "@/components/film-actions";
import { PosterImage } from "@/components/poster";
import { RatingHistogram } from "@/components/rating-histogram";
import { ReviewItem } from "@/components/review-item";
import { TmdbSetupNotice } from "@/components/tmdb-setup-notice";
import { getCurrentUser } from "@/lib/auth";
import { getMovieReviews, getMovieStats, getUserLog, isOnWatchlist } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { backdropUrl, getMovieDetails, TmdbNotConfiguredError, yearOf } from "@/lib/tmdb";

function parseId(raw: string) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function loadFilm(raw: string) {
  const id = parseId(raw);
  if (!id) notFound();
  try {
    return await getMovieDetails(id);
  } catch (err) {
    if (err instanceof TmdbNotConfiguredError) return "not-configured" as const;
    throw err;
  }
}

export async function generateMetadata({ params }: PageProps<"/film/[id]">): Promise<Metadata> {
  const film = await loadFilm((await params).id);
  if (!film || film === "not-configured") return {};
  const year = yearOf(film.releaseDate);
  return { title: year ? `${film.title} (${year})` : film.title, description: film.overview ?? undefined };
}

export default async function FilmPage({ params }: PageProps<"/film/[id]">) {
  const film = await loadFilm((await params).id);
  if (film === "not-configured") return <TmdbSetupNotice className="mx-auto my-16 max-w-xl" />;
  if (!film) notFound();

  const user = await getCurrentUser();
  const [stats, reviews, myLog, onWatchlist] = await Promise.all([
    getMovieStats(film.id),
    getMovieReviews(film.id),
    user ? getUserLog(user.id, film.id) : null,
    user ? isOnWatchlist(user.id, film.id) : false,
  ]);

  const backdrop = backdropUrl(film.backdropPath);
  const year = yearOf(film.releaseDate);

  return (
    <div>
      <div className={backdrop ? "relative h-56 overflow-hidden sm:h-96" : "relative h-40 overflow-hidden sm:h-56"}>
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} alt="" className="absolute inset-0 size-full object-cover object-top opacity-60" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/10" />
      </div>

      <div
        className={cn(
          "relative mx-auto grid max-w-6xl gap-8 px-4 pb-16 md:grid-cols-[200px_1fr_260px]",
          backdrop ? "-mt-32 sm:-mt-48" : "-mt-32 sm:-mt-44",
        )}
      >
        <div className="mx-auto w-40 md:w-full">
          <PosterImage film={film} size="w500" className="shadow-2xl" />
          <div className="mt-3 flex justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1" title="Watched by">
              <EyeIcon className="size-3.5" /> {stats.watched}
            </span>
            <span className="flex items-center gap-1" title="Liked by">
              <HeartIcon className="size-3.5" /> {stats.likes}
            </span>
          </div>
        </div>

        <div className="min-w-0 md:pt-24">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {film.title}{" "}
            {year && <span className="text-xl font-normal text-muted-foreground">{year}</span>}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {film.director && (
              <>
                Directed by <span className="text-foreground">{film.director}</span>
              </>
            )}
            {film.runtime && <> · {film.runtime} mins</>}
          </p>
          {film.genres.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {film.genres.map((g) => (
                <Badge key={g} variant="secondary">
                  {g}
                </Badge>
              ))}
            </div>
          )}
          {film.tagline && <p className="mt-5 text-sm tracking-wide text-muted-foreground uppercase">{film.tagline}</p>}
          {film.overview && <p className="mt-2 leading-relaxed text-foreground/85">{film.overview}</p>}

          {film.cast.length > 0 && (
            <section className="mt-8">
              <h2 className="border-b pb-1.5 text-xs tracking-wider text-muted-foreground uppercase">Cast</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {film.cast.map((c) => (
                  <li key={c.id}>
                    <Badge variant="outline" title={c.character || undefined}>
                      {c.name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10">
            <h2 className="border-b pb-1.5 text-xs tracking-wider text-muted-foreground uppercase">
              Reviews {reviews.length > 0 && <span>· {reviews.length}</span>}
            </h2>
            {reviews.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No reviews yet. Be the first.</p>
            ) : (
              reviews.map((r) => <ReviewItem key={r.id} {...r} />)
            )}
          </section>
        </div>

        <aside className="grid content-start gap-6 md:pt-24">
          {user ? (
            <FilmActions
              movieId={film.id}
              title={film.title}
              initial={{
                watched: Boolean(myLog),
                rating: myLog?.rating ?? null,
                liked: myLog?.liked ?? false,
                review: myLog?.review ?? null,
                watchedOn: myLog?.watchedOn ?? null,
                onWatchlist,
              }}
            />
          ) : (
            <div className="rounded-xl border bg-card p-4 text-center text-sm text-muted-foreground">
              <Link
                href={`/sign-in?next=${encodeURIComponent(`/film/${film.id}`)}`}
                className={buttonVariants({ className: "mb-2 w-full" })}
              >
                Sign in to log, rate or review
              </Link>
              Keep track of every film you watch.
            </div>
          )}
          <RatingHistogram histogram={stats.histogram} average={stats.average} count={stats.ratings} />
        </aside>
      </div>
    </div>
  );
}
