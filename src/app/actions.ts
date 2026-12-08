"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { log, watchlist } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ensureMovieCached } from "@/lib/tmdb";

export type ActionResult = { ok: true } | { ok: false; error: string };

export type LogInput = {
  movieId: number;
  rating?: number | null; // half-stars 1..10, null clears
  liked?: boolean;
  review?: string | null;
  watchedOn?: string | null; // YYYY-MM-DD
};

const MAX_REVIEW_LENGTH = 10_000;

function validate(input: LogInput): string | null {
  if (!Number.isInteger(input.movieId) || input.movieId <= 0) return "Invalid film";
  if (input.rating != null && (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 10))
    return "Rating must be between ½ and 5 stars";
  if (input.review != null && input.review.length > MAX_REVIEW_LENGTH) return "Review is too long";
  if (input.watchedOn != null) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.watchedOn) || Number.isNaN(Date.parse(input.watchedOn)))
      return "Invalid watch date";
    if (input.watchedOn > new Date().toISOString().slice(0, 10)) return "Watch date can't be in the future";
  }
  return null;
}

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

function revalidateFilm(movieId: number, username?: string | null) {
  revalidatePath(`/film/${movieId}`);
  revalidatePath("/");
  if (username) revalidatePath(`/u/${username}`);
}

/**
 * Create or update the viewer's log for a film. Only the fields present are changed.
 * Rating, liking or reviewing a film marks it watched, and takes it off the watchlist.
 */
export async function saveLog(input: LogInput): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, error: "Sign in to log films" };
  }

  try {
    await ensureMovieCached(input.movieId);
  } catch {
    return { ok: false, error: "Couldn't load that film from TMDB" };
  }

  const review = input.review === undefined ? undefined : input.review?.trim() || null;
  const fields = {
    ...(input.rating !== undefined && { rating: input.rating }),
    ...(input.liked !== undefined && { liked: input.liked }),
    ...(review !== undefined && { review }),
    ...(input.watchedOn !== undefined && { watchedOn: input.watchedOn }),
  };

  const db = await getDb();
  await db.batch([
    db
      .insert(log)
      .values({ userId: user.id, movieId: input.movieId, ...fields })
      .onConflictDoUpdate({
        target: [log.userId, log.movieId],
        set: { ...fields, updatedAt: new Date() },
      }),
    db
      .delete(watchlist)
      .where(and(eq(watchlist.userId, user.id), eq(watchlist.movieId, input.movieId))),
  ]);

  revalidateFilm(input.movieId, user.username);
  return { ok: true };
}

/** Un-watch a film: removes the rating, like and review. */
export async function deleteLog(movieId: number): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, error: "Sign in to log films" };
  }
  const db = await getDb();
  await db.delete(log).where(and(eq(log.userId, user.id), eq(log.movieId, movieId)));
  revalidateFilm(movieId, user.username);
  return { ok: true };
}

export async function setWatchlist(movieId: number, onWatchlist: boolean): Promise<ActionResult> {
  if (!Number.isInteger(movieId) || movieId <= 0) return { ok: false, error: "Invalid film" };
  let user;
  try {
    user = await requireUser();
  } catch {
    return { ok: false, error: "Sign in to use your watchlist" };
  }

  const db = await getDb();
  if (onWatchlist) {
    try {
      await ensureMovieCached(movieId);
    } catch {
      return { ok: false, error: "Couldn't load that film from TMDB" };
    }
    await db.insert(watchlist).values({ userId: user.id, movieId }).onConflictDoNothing();
  } else {
    await db
      .delete(watchlist)
      .where(and(eq(watchlist.userId, user.id), eq(watchlist.movieId, movieId)));
  }
  revalidateFilm(movieId, user.username);
  return { ok: true };
}
