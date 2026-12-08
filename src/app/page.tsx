import Link from "next/link";
import { ArrowRightIcon, HeartIcon } from "lucide-react";
import { Poster, PosterImage, PosterRow } from "@/components/poster";
import { Stars } from "@/components/stars";
import { TmdbSetupNotice } from "@/components/tmdb-setup-notice";
import { UserAvatar } from "@/components/user-avatar";
import { getCurrentUser } from "@/lib/auth";
import { timeAgo } from "@/lib/format";
import { getProfileStats, getRecentActivity, getUserFilms, getUserRatingsFor } from "@/lib/queries";
import { getTrending, TmdbNotConfiguredError, type MovieSummary } from "@/lib/tmdb";
import { backdropUrl, yearOf } from "@/lib/tmdb-urls";

async function loadTrending(): Promise<MovieSummary[] | "not-configured" | "error"> {
  try {
    return await getTrending();
  } catch (err) {
    return err instanceof TmdbNotConfiguredError ? "not-configured" : "error";
  }
}

export default async function Home() {
  const [user, trending, activity] = await Promise.all([
    getCurrentUser(),
    loadTrending(),
    getRecentActivity(10),
  ]);
  const films = Array.isArray(trending) ? trending : [];
  const [myRatings, myRecent, myStats] = user
    ? await Promise.all([
        getUserRatingsFor(user.id, films.slice(0, 12).map((m) => m.id)),
        getUserFilms(user.id).then((r) => r.slice(0, 6)),
        getProfileStats(user.id),
      ])
    : [null, [], null];

  return (
    <>
      {user ? (
        <section className="mx-auto max-w-7xl px-6 pt-16 pb-6">
          <p className="eyebrow">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-6xl">
            Welcome back, <em className="text-brand">{user.name.split(" ")[0]}</em>.
          </h1>
          {myStats && myStats.films > 0 ? (
            <p className="mt-4 text-muted-foreground">
              {myStats.films} {myStats.films === 1 ? "film" : "films"} in your diary, {myStats.thisYear} this year.{" "}
              <Link href={`/u/${user.username}`} className="text-foreground underline-offset-4 hover:underline">
                Open your diary
              </Link>
            </p>
          ) : (
            <p className="mt-4 text-muted-foreground">
              Your diary is empty.{" "}
              <Link href="/search" className="text-foreground underline-offset-4 hover:underline">
                Log the last film you watched
              </Link>
              .
            </p>
          )}
        </section>
      ) : (
        <Hero feature={films[0]} />
      )}

      <div className="mx-auto grid max-w-7xl gap-20 px-6 pt-12">
        {user && myRecent.length > 0 && (
          <section>
            <SectionHeading title="Your recent diary" href={`/u/${user.username}`} link="All your films" />
            <PosterRow>
              {myRecent.map((f) => (
                <Poster key={f.id} film={f.film} rating={f.rating} liked={f.liked} className="w-32 shrink-0 snap-start md:w-auto" />
              ))}
            </PosterRow>
          </section>
        )}

        <section>
          <SectionHeading title="Trending this week" href="/search" link="Browse films" />
          {trending === "not-configured" ? (
            <TmdbSetupNotice />
          ) : trending === "error" ? (
            <p className="text-sm text-muted-foreground">Couldn&apos;t reach TMDB right now.</p>
          ) : (
            <div className="grid gap-y-10">
              <PosterRow>
                {films.slice(0, 6).map((film) => {
                  const mine = myRatings?.get(film.id);
                  return (
                    <Poster key={film.id} film={film} showTitle rating={mine?.rating} liked={mine?.liked} className="w-32 shrink-0 snap-start md:w-auto" />
                  );
                })}
              </PosterRow>
              {films.length > 6 && (
                <PosterRow>
                  {films.slice(6, 12).map((film) => {
                    const mine = myRatings?.get(film.id);
                    return (
                      <Poster key={film.id} film={film} showTitle rating={mine?.rating} liked={mine?.liked} className="w-32 shrink-0 snap-start md:w-auto" />
                    );
                  })}
                </PosterRow>
              )}
            </div>
          )}
        </section>

        <section>
          <SectionHeading title="From the community" />
          {activity.length === 0 ? (
            <p className="text-muted-foreground">
              Nothing logged yet. Find a film you&apos;ve seen and give it a rating.
            </p>
          ) : (
            <div className="grid gap-x-12 md:grid-cols-2">
              {activity.map((a) => (
                <ActivityRow key={a.id} {...a} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Hero({ feature }: { feature?: MovieSummary }) {
  const backdrop = backdropUrl(feature?.backdropPath ?? null);
  return (
    <section className="relative -mt-16 flex min-h-[640px] items-end overflow-hidden sm:h-[86vh]">
      {backdrop && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={backdrop} alt="" className="absolute inset-0 size-full scale-105 object-cover opacity-60" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/30 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-6 pt-32 pb-16 sm:pb-20">
        <p className="eyebrow text-foreground/70">A diary for film</p>
        <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1] tracking-[-0.045em] text-balance sm:text-7xl lg:text-[5.75rem]">
          Every film you&apos;ve seen, <em className="text-brand">remembered.</em>
        </h1>
        <p className="mt-7 max-w-md text-lg leading-relaxed text-foreground/70">
          Log what you watch, rate it in half stars, and keep the thoughts you&apos;d otherwise forget.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-6">
          <Link
            href="/sign-up"
            className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Start your diary
          </Link>
          <Link href="/search" className="group inline-flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground">
            Browse films
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {feature && (
          <Link
            href={`/film/${feature.id}`}
            className="mt-16 inline-flex items-baseline gap-2 text-foreground/60 transition-colors hover:text-foreground sm:absolute sm:right-6 sm:bottom-20 sm:mt-0"
          >
            <span className="eyebrow">Now trending</span>
            <span className="text-sm font-medium">{feature.title}</span>
            {feature.releaseDate && <span className="tabular-nums text-xs">{yearOf(feature.releaseDate)}</span>}
          </Link>
        )}
      </div>
    </section>
  );
}

function SectionHeading({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b pb-4">
      <h2 className="font-display text-2xl leading-none sm:text-3xl">{title}</h2>
      {href && (
        <Link href={href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          {link}
          <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

function ActivityRow({
  film,
  author,
  rating,
  liked,
  excerpt,
  updatedAt,
}: Awaited<ReturnType<typeof getRecentActivity>>[number]) {
  return (
    <article className="flex gap-5 border-b py-6">
      <Link href={`/film/${film.id}`} className="w-16 shrink-0 transition-opacity hover:opacity-85 sm:w-[4.5rem]">
        <PosterImage film={film} size="w185" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <Link href={`/film/${film.id}`} className="truncate text-lg leading-tight font-semibold tracking-tight hover:text-brand">
            {film.title}
          </Link>
          {film.releaseDate && (
            <span className="shrink-0 tabular-nums text-xs text-muted-foreground">{yearOf(film.releaseDate)}</span>
          )}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
          <Link href={`/u/${author.username}`} className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground">
            <UserAvatar name={author.name} image={author.image} size="sm" />
            {author.name}
          </Link>
          <Stars rating={rating} />
          {liked && <HeartIcon className="size-3 fill-like stroke-0" aria-label="Liked" />}
          <span className="tabular-nums text-[11px] text-muted-foreground">{timeAgo(updatedAt)}</span>
        </div>
        {excerpt && (
          <p className="mt-3 line-clamp-2 text-[15px] leading-6 text-foreground/70">{excerpt}</p>
        )}
      </div>
    </article>
  );
}
