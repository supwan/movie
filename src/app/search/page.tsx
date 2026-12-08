import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Poster, PosterGrid } from "@/components/poster";
import { TmdbSetupNotice } from "@/components/tmdb-setup-notice";
import { getCurrentUser } from "@/lib/auth";
import { getUserRatingsFor } from "@/lib/queries";
import { getTrending, searchMovies, TmdbNotConfiguredError, yearOf } from "@/lib/tmdb";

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
    if (err instanceof TmdbNotConfiguredError) return <TmdbSetupNotice className="mx-auto my-16 max-w-xl" />;
    throw err;
  }

  const user = await getCurrentUser();
  const mine = user ? await getUserRatingsFor(user.id, results.results.map((m) => m.id)) : null;
  const pageHref = (p: number) => `/search?q=${encodeURIComponent(q)}&page=${p}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <form action="/search" className="mx-auto flex max-w-xl gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Find a film you've watched…"
            aria-label="Search films"
            className="h-10 pl-9"
            autoFocus={!q}
          />
        </div>
        <Button type="submit" size="lg" className="h-10 px-4">
          Search
        </Button>
      </form>

      <h1 className="mt-10 mb-4 border-b pb-1.5 text-xs tracking-wider text-muted-foreground uppercase">
        {q ? `${results.totalResults.toLocaleString()} results for “${q}”` : "Trending this week"}
      </h1>

      {results.results.length === 0 ? (
        <p className="text-sm text-muted-foreground">No films found. Try a different title.</p>
      ) : (
        <PosterGrid>
          {results.results.map((film) => {
            const m = mine?.get(film.id);
            return (
              <Poster
                key={film.id}
                film={film}
                rating={m?.rating}
                liked={m?.liked}
                caption={
                  !m && (
                    <span className="truncate">
                      {film.title} {yearOf(film.releaseDate) && `(${yearOf(film.releaseDate)})`}
                    </span>
                  )
                }
              />
            );
          })}
        </PosterGrid>
      )}

      {q && results.totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2 text-sm" aria-label="Pagination">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Previous
            </Link>
          )}
          <span className="px-2 text-muted-foreground">
            Page {page} of {results.totalPages}
          </span>
          {page < results.totalPages && (
            <Link href={pageHref(page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
