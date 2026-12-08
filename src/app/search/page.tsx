import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Poster, PosterGrid } from "@/components/poster";
import { TmdbSetupNotice } from "@/components/tmdb-setup-notice";
import { getCurrentUser } from "@/lib/auth";
import { getUserRatingsFor } from "@/lib/queries";
import { getTrending, searchMovies, TmdbNotConfiguredError } from "@/lib/tmdb";

export const metadata: Metadata = { title: "Films" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));

  let results;
  try {
    results = q
      ? await searchMovies(q, page)
      : { results: await getTrending(), totalPages: 1, totalResults: 0 };
  } catch (err) {
    if (err instanceof TmdbNotConfiguredError) return <TmdbSetupNotice className="mx-auto my-24 max-w-xl px-6" />;
    throw err;
  }

  const user = await getCurrentUser();
  const mine = user ? await getUserRatingsFor(user.id, results.results.map((m) => m.id)) : null;
  const pageHref = (p: number) => `/search?q=${encodeURIComponent(q)}&page=${p}`;

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16">
      <form action="/search" role="search" className="group border-b pb-3 transition-colors focus-within:border-foreground/40">
        <label htmlFor="search-q" className="eyebrow">
          Search films
        </label>
        <div className="mt-2 flex items-center gap-4">
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Title of a film you've seen…"
            className="min-w-0 flex-1 bg-transparent font-display text-4xl outline-none placeholder:text-foreground/25 sm:text-6xl"
            autoFocus={!q}
          />
          <button
            type="submit"
            aria-label="Search"
            className="grid size-11 shrink-0 place-items-center rounded-full border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
          >
            <ArrowRightIcon className="size-4" />
          </button>
        </div>
      </form>

      <div className="mt-12 mb-8 flex items-baseline justify-between">
        <h1 className="font-display text-3xl sm:text-4xl">
          {q ? (
            <>
              Results for <em className="text-brand">{q}</em>
            </>
          ) : (
            "Trending this week"
          )}
        </h1>
        {q && (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {results.totalResults.toLocaleString()} {results.totalResults === 1 ? "film" : "films"}
          </span>
        )}
      </div>

      {results.results.length === 0 ? (
        <p className="font-display text-2xl text-muted-foreground">No films found. Try a different title.</p>
      ) : (
        <PosterGrid>
          {results.results.map((film) => {
            const m = mine?.get(film.id);
            return <Poster key={film.id} film={film} showTitle rating={m?.rating} liked={m?.liked} />;
          })}
        </PosterGrid>
      )}

      {q && results.totalPages > 1 && (
        <nav className="mt-16 flex items-center justify-between border-t pt-6 text-sm" aria-label="Pagination">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="text-muted-foreground hover:text-foreground">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="font-mono text-xs text-muted-foreground">
            {page} / {results.totalPages}
          </span>
          {page < results.totalPages ? (
            <Link href={pageHref(page + 1)} className="text-muted-foreground hover:text-foreground">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
