import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Poster, PosterGrid } from "@/components/poster";
import { TmdbSetupNotice } from "@/components/tmdb-setup-notice";
import { getCurrentUser } from "@/lib/auth";
import { getRecentActivity, getUserRatingsFor } from "@/lib/queries";
import { getTrending, TmdbNotConfiguredError, type MovieSummary } from "@/lib/tmdb";

async function loadTrending(): Promise<MovieSummary[] | "not-configured" | "error"> {
  try {
    return (await getTrending()).slice(0, 12);
  } catch (err) {
    return err instanceof TmdbNotConfiguredError ? "not-configured" : "error";
  }
}

export default async function Home() {
  const [user, trending, activity] = await Promise.all([
    getCurrentUser(),
    loadTrending(),
    getRecentActivity(12),
  ]);
  const myRatings =
    user && Array.isArray(trending) ? await getUserRatingsFor(user.id, trending.map((m) => m.id)) : null;

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10">
      {user ? (
        <h1 className="text-center text-2xl font-semibold text-balance">
          Welcome back, <span className="text-primary">{user.name}</span>. Here&apos;s what&apos;s been watched.
        </h1>
      ) : (
        <section className="grid justify-items-center gap-5 py-10 text-center">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Track films you&apos;ve watched. Rate the ones you loved.
          </h1>
          <p className="max-w-lg text-muted-foreground">
            Keep a diary of everything you watch, give it a star rating, and write down what you thought.
          </p>
          <Link href="/sign-up" className={buttonVariants({ size: "lg", className: "px-5" })}>
            Get started — it&apos;s free
          </Link>
        </section>
      )}

      <section>
        <SectionHeading title="Popular this week" href="/search" link="Browse films" />
        {trending === "not-configured" ? (
          <TmdbSetupNotice />
        ) : trending === "error" ? (
          <p className="text-sm text-muted-foreground">Couldn&apos;t reach TMDB right now.</p>
        ) : (
          <PosterGrid>
            {trending.map((film) => {
              const mine = myRatings?.get(film.id);
              return <Poster key={film.id} film={film} rating={mine?.rating} liked={mine?.liked} />;
            })}
          </PosterGrid>
        )}
      </section>

      <section>
        <SectionHeading title="Recently logged" />
        {activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing logged yet. Find a film you&apos;ve seen and give it a rating.
          </p>
        ) : (
          <PosterGrid>
            {activity.map((a) => (
              <Poster
                key={a.id}
                film={a.film}
                rating={a.rating}
                liked={a.liked}
                hasReview={a.hasReview}
                caption={
                  <Link
                    href={`/u/${a.author.username}`}
                    className="max-w-20 truncate font-medium text-foreground/80 hover:text-primary"
                  >
                    {a.author.name}
                  </Link>
                }
              />
            ))}
          </PosterGrid>
        )}
      </section>
    </div>
  );
}

function SectionHeading({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between border-b pb-1.5">
      <h2 className="text-xs tracking-wider text-muted-foreground uppercase">{title}</h2>
      {href && (
        <Link href={href} className="text-xs text-muted-foreground hover:text-foreground">
          {link}
        </Link>
      )}
    </div>
  );
}
