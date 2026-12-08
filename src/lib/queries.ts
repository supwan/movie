import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { log, movie, user, watchlist } from "@/db/schema";

const filmColumns = {
  id: movie.id,
  title: movie.title,
  releaseDate: movie.releaseDate,
  posterPath: movie.posterPath,
};

const authorColumns = {
  id: user.id,
  name: user.name,
  username: user.username,
  image: user.image,
};

export async function getRecentActivity(limit = 12) {
  const db = await getDb();
  return db
    .select({
      id: log.id,
      rating: log.rating,
      liked: log.liked,
      hasReview: sql<boolean>`${log.review} is not null and ${log.review} != ''`.mapWith(Boolean),
      updatedAt: log.updatedAt,
      film: filmColumns,
      author: authorColumns,
    })
    .from(log)
    .innerJoin(movie, eq(log.movieId, movie.id))
    .innerJoin(user, eq(log.userId, user.id))
    .orderBy(desc(log.updatedAt))
    .limit(limit);
}

export async function getUserLog(userId: string, movieId: number) {
  const db = await getDb();
  return (
    (await db.query.log.findFirst({
      where: and(eq(log.userId, userId), eq(log.movieId, movieId)),
    })) ?? null
  );
}

export async function isOnWatchlist(userId: string, movieId: number) {
  const db = await getDb();
  const row = await db.query.watchlist.findFirst({
    where: and(eq(watchlist.userId, userId), eq(watchlist.movieId, movieId)),
  });
  return Boolean(row);
}

/** Ratings histogram (10 half-star buckets), average and counts for a film. */
export async function getMovieStats(movieId: number) {
  const db = await getDb();
  const [totals] = await db
    .select({
      watched: sql<number>`count(*)`,
      likes: sql<number>`coalesce(sum(${log.liked}), 0)`,
      ratings: sql<number>`count(${log.rating})`,
      average: sql<number | null>`avg(${log.rating})`,
    })
    .from(log)
    .where(eq(log.movieId, movieId));

  const buckets = await db
    .select({ rating: log.rating, count: sql<number>`count(*)` })
    .from(log)
    .where(and(eq(log.movieId, movieId), isNotNull(log.rating)))
    .groupBy(log.rating);

  return { ...totals, histogram: toHistogram(buckets) };
}

function toHistogram(rows: { rating: number | null; count: number }[]) {
  const histogram = Array<number>(10).fill(0);
  for (const r of rows) if (r.rating) histogram[r.rating - 1] = r.count;
  return histogram;
}

export async function getMovieReviews(movieId: number, limit = 20) {
  const db = await getDb();
  return db
    .select({
      id: log.id,
      rating: log.rating,
      liked: log.liked,
      review: log.review,
      watchedOn: log.watchedOn,
      updatedAt: log.updatedAt,
      author: authorColumns,
    })
    .from(log)
    .innerJoin(user, eq(log.userId, user.id))
    .where(and(eq(log.movieId, movieId), isNotNull(log.review), ne(log.review, "")))
    .orderBy(desc(log.updatedAt))
    .limit(limit);
}

export async function getUserByUsername(username: string) {
  const db = await getDb();
  return (
    (await db.query.user.findFirst({
      where: eq(user.username, username.toLowerCase()),
      columns: { id: true, name: true, username: true, displayUsername: true, image: true, createdAt: true },
    })) ?? null
  );
}

export async function getProfileStats(userId: string) {
  const db = await getDb();
  const year = String(new Date().getUTCFullYear());
  const [totals] = await db
    .select({
      films: sql<number>`count(*)`,
      thisYear: sql<number>`coalesce(sum(case when substr(coalesce(${log.watchedOn}, strftime('%Y', ${log.createdAt} / 1000, 'unixepoch')), 1, 4) = ${year} then 1 else 0 end), 0)`,
      reviews: sql<number>`coalesce(sum(case when ${log.review} is not null and ${log.review} != '' then 1 else 0 end), 0)`,
      likes: sql<number>`coalesce(sum(${log.liked}), 0)`,
      average: sql<number | null>`avg(${log.rating})`,
    })
    .from(log)
    .where(eq(log.userId, userId));

  const [{ count: watchlistCount }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(watchlist)
    .where(eq(watchlist.userId, userId));

  const buckets = await db
    .select({ rating: log.rating, count: sql<number>`count(*)` })
    .from(log)
    .where(and(eq(log.userId, userId), isNotNull(log.rating)))
    .groupBy(log.rating);

  return { ...totals, watchlist: watchlistCount, histogram: toHistogram(buckets) };
}

export type FilmSort = "recent" | "rating" | "title";

export async function getUserFilms(
  userId: string,
  { sort = "recent", likedOnly = false }: { sort?: FilmSort; likedOnly?: boolean } = {},
) {
  const db = await getDb();
  const order =
    sort === "rating"
      ? [sql`${log.rating} is null`, desc(log.rating), desc(log.updatedAt)]
      : sort === "title"
        ? [asc(movie.title)]
        : [desc(sql`coalesce(${log.watchedOn}, '')`), desc(log.updatedAt)];

  return db
    .select({
      id: log.id,
      rating: log.rating,
      liked: log.liked,
      hasReview: sql<boolean>`${log.review} is not null and ${log.review} != ''`.mapWith(Boolean),
      watchedOn: log.watchedOn,
      film: filmColumns,
    })
    .from(log)
    .innerJoin(movie, eq(log.movieId, movie.id))
    .where(likedOnly ? and(eq(log.userId, userId), eq(log.liked, true)) : eq(log.userId, userId))
    .orderBy(...order);
}

export async function getUserReviews(userId: string) {
  const db = await getDb();
  return db
    .select({
      id: log.id,
      rating: log.rating,
      liked: log.liked,
      review: log.review,
      watchedOn: log.watchedOn,
      updatedAt: log.updatedAt,
      film: filmColumns,
    })
    .from(log)
    .innerJoin(movie, eq(log.movieId, movie.id))
    .where(and(eq(log.userId, userId), isNotNull(log.review), ne(log.review, "")))
    .orderBy(desc(log.updatedAt));
}

export async function getUserWatchlist(userId: string) {
  const db = await getDb();
  return db
    .select({ film: filmColumns, addedAt: watchlist.createdAt })
    .from(watchlist)
    .innerJoin(movie, eq(watchlist.movieId, movie.id))
    .where(eq(watchlist.userId, userId))
    .orderBy(desc(watchlist.createdAt));
}

/** The viewer's ratings for a set of films, for badges on search / browse grids. */
export async function getUserRatingsFor(userId: string, movieIds: number[]) {
  if (movieIds.length === 0) return new Map<number, { rating: number | null; liked: boolean }>();
  const db = await getDb();
  const rows = await db
    .select({ movieId: log.movieId, rating: log.rating, liked: log.liked })
    .from(log)
    .where(and(eq(log.userId, userId), inArray(log.movieId, movieIds)));
  return new Map(rows.map((r) => [r.movieId, { rating: r.rating, liked: r.liked }]));
}
