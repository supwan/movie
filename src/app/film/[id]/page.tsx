import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EyeIcon, HeartIcon } from "lucide-react";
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
  const facts = [year, film.runtime && `${film.runtime} min`, ...film.genres.slice(0, 3)].filter(Boolean);

  return (
    <article>
      <div className="relative -mt-16 h-[46vh] min-h-[340px] overflow-hidden sm:h-[64vh]">
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} alt="" className="absolute inset-0 size-full object-cover object-[50%_25%] opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--background)_100%)] opacity-70" />
      </div>

      <div className="relative mx-auto -mt-48 grid max-w-7xl gap-x-12 gap-y-10 px-6 sm:-mt-64 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)_300px]">
        <div className="mx-auto w-44 md:mx-0 md:w-full">
          <PosterImage film={film} size="w500" className="shadow-[0_30px_60px_-20px_oklch(0_0_0/80%)]" />
        </div>

        <div className="min-w-0 md:pt-40">
          <p className="eyebrow">{facts.join("  ·  ")}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.02] tracking-[-0.045em] text-balance sm:text-6xl">{film.title}</h1>
          {film.director && (
            <p className="mt-4 text-lg text-muted-foreground">
              Directed by <span className="text-foreground">{film.director}</span>
            </p>
          )}
          {film.tagline && <p className="mt-8 text-xl font-medium tracking-tight text-foreground/80">{film.tagline}</p>}
          {film.overview && (
            <p className={cn("max-w-[60ch] text-[17px] leading-8 text-foreground/75", film.tagline ? "mt-3" : "mt-8")}>
              {film.overview}
            </p>
          )}

          {film.cast.length > 0 && (
            <section className="mt-10 grid gap-2 sm:grid-cols-[7rem_1fr]">
              <h2 className="eyebrow pt-1">Starring</h2>
              <p className="text-[15px] leading-7 text-foreground/80">
                {film.cast.map((c, i) => (
                  <span key={c.id} title={c.character || undefined}>
                    {c.name}
                    {i < film.cast.length - 1 && <span className="text-muted-foreground">, </span>}
                  </span>
                ))}
              </p>
            </section>
          )}
        </div>

        <aside className="grid content-start gap-10 md:col-[2/-1] lg:col-[3/4] lg:row-[1/3] lg:pt-40">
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
            <div className="rounded-md border bg-card/70 p-6">
              <p className="font-display text-xl leading-tight">Seen it?</p>
              <p className="mt-1 text-sm text-muted-foreground">Log it, rate it and keep your thoughts.</p>
              <Link
                href={`/sign-in?next=${encodeURIComponent(`/film/${film.id}`)}`}
                className="mt-5 inline-flex w-full justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Sign in to log this film
              </Link>
            </div>
          )}

          <RatingHistogram histogram={stats.histogram} average={stats.average} count={stats.ratings} />

          <dl className="grid grid-cols-2 border-t pt-5">
            <div>
              <dt className="eyebrow flex items-center gap-1.5"><EyeIcon className="size-3" /> Watched</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{stats.watched}</dd>
            </div>
            <div>
              <dt className="eyebrow flex items-center gap-1.5"><HeartIcon className="size-3" /> Liked</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{stats.likes}</dd>
            </div>
          </dl>
        </aside>

        <section className="md:col-[2/-1] lg:col-[2/3]">
          <div className="mb-2 flex items-end justify-between border-b pb-4">
            <h2 className="font-display text-2xl leading-none sm:text-3xl">Reviews</h2>
            <span className="tabular-nums text-xs text-muted-foreground">{reviews.length}</span>
          </div>
          {reviews.length === 0 ? (
            <p className="py-8 text-muted-foreground">No reviews yet. Be the first to write one.</p>
          ) : (
            reviews.map((r) => <ReviewItem key={r.id} {...r} />)
          )}
        </section>
      </div>
    </article>
  );
}
