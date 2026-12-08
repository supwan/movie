import "server-only";
import { eq } from "drizzle-orm";
import { getDb, getEnv } from "@/db";
import { movie } from "@/db/schema";

export { posterUrl, backdropUrl, yearOf } from "./tmdb-urls";

export type MovieSummary = {
  id: number;
  title: string;
  releaseDate: string | null;
  posterPath: string | null;
  backdropPath: string | null;
};

export type MovieDetails = MovieSummary & {
  overview: string | null;
  tagline: string | null;
  runtime: number | null;
  director: string | null;
  genres: string[];
  cast: { id: number; name: string; character: string }[];
};

export class TmdbNotConfiguredError extends Error {
  constructor() {
    super("TMDB_API_KEY is not set");
  }
}

async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const env = (await getEnv()) as CloudflareEnv & { TMDB_API_BASE?: string };
  const key = env.TMDB_API_KEY;
  if (!key) throw new TmdbNotConfiguredError();

  const url = new URL(`${env.TMDB_API_BASE ?? "https://api.themoviedb.org/3"}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  // TMDB issues two kinds of credentials: a v4 "read access token" (a JWT) and a v3 api_key.
  const headers: HeadersInit = { accept: "application/json" };
  if (key.startsWith("eyJ")) headers.authorization = `Bearer ${key}`;
  else url.searchParams.set("api_key", key);

  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`TMDB ${path} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

type RawListMovie = {
  id: number;
  title: string;
  release_date?: string;
  poster_path: string | null;
  backdrop_path?: string | null;
};

const toSummary = (m: RawListMovie): MovieSummary => ({
  id: m.id,
  title: m.title,
  releaseDate: m.release_date || null,
  posterPath: m.poster_path,
  backdropPath: m.backdrop_path ?? null,
});

export async function getTrending(): Promise<MovieSummary[]> {
  const data = await tmdb<{ results: RawListMovie[] }>("/trending/movie/week");
  return data.results.map(toSummary);
}

export async function searchMovies(query: string, page = 1) {
  const data = await tmdb<{ results: RawListMovie[]; total_pages: number; total_results: number }>(
    "/search/movie",
    { query, page: String(page), include_adult: "false" },
  );
  return {
    results: data.results.map(toSummary),
    totalPages: data.total_pages,
    totalResults: data.total_results,
  };
}

type RawDetails = RawListMovie & {
  overview: string | null;
  tagline: string | null;
  runtime: number | null;
  genres: { id: number; name: string }[];
  credits?: {
    cast: { id: number; name: string; character: string; order: number }[];
    crew: { id: number; name: string; job: string }[];
  };
};

export async function getMovieDetails(id: number): Promise<MovieDetails | null> {
  let raw: RawDetails;
  try {
    raw = await tmdb<RawDetails>(`/movie/${id}`, { append_to_response: "credits" });
  } catch (err) {
    // Fall back to the local copy so pages still render if TMDB is unreachable.
    const cached = await getCachedMovie(id);
    if (cached) {
      return {
        ...cached,
        tagline: null,
        genres: cached.genres ? cached.genres.split(",") : [],
        cast: [],
      };
    }
    if (err instanceof Error && err.message.endsWith(": 404")) return null;
    throw err;
  }

  const details: MovieDetails = {
    ...toSummary(raw),
    overview: raw.overview || null,
    tagline: raw.tagline || null,
    runtime: raw.runtime || null,
    director: raw.credits?.crew.find((c) => c.job === "Director")?.name ?? null,
    genres: raw.genres.map((g) => g.name),
    cast: (raw.credits?.cast ?? [])
      .sort((a, b) => a.order - b.order)
      .slice(0, 12)
      .map(({ id, name, character }) => ({ id, name, character })),
  };
  return details;
}

async function getCachedMovie(id: number) {
  const db = await getDb();
  return db.query.movie.findFirst({ where: eq(movie.id, id) });
}

/** Make sure a film exists in D1 before something references it. */
export async function ensureMovieCached(id: number) {
  const existing = await getCachedMovie(id);
  if (existing) return existing;

  const details = await getMovieDetails(id);
  if (!details) throw new Error("Film not found");

  const row = {
    id: details.id,
    title: details.title,
    releaseDate: details.releaseDate,
    posterPath: details.posterPath,
    backdropPath: details.backdropPath,
    overview: details.overview,
    runtime: details.runtime,
    director: details.director,
    genres: details.genres.join(","),
  };
  const db = await getDb();
  await db.insert(movie).values(row).onConflictDoUpdate({ target: movie.id, set: row });
  return row;
}
