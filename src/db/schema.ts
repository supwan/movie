import { relations, sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .notNull();

/** Local copy of TMDB film metadata, cached the first time someone logs a film. */
export const movie = sqliteTable("movie", {
  id: integer("id").primaryKey(), // TMDB id
  title: text("title").notNull(),
  releaseDate: text("release_date"),
  posterPath: text("poster_path"),
  backdropPath: text("backdrop_path"),
  overview: text("overview"),
  runtime: integer("runtime"),
  director: text("director"),
  genres: text("genres"), // comma-separated
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date())
    .notNull(),
});

/**
 * A user's record of having watched a film. One per user per film.
 * `rating` is stored in half-stars: 1 = ½★ … 10 = ★★★★★. Null = watched, not rated.
 */
export const log = sqliteTable(
  "log",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movie.id),
    rating: integer("rating"),
    liked: integer("liked", { mode: "boolean" }).default(false).notNull(),
    review: text("review"),
    watchedOn: text("watched_on"), // YYYY-MM-DD
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [
    uniqueIndex("log_user_movie_uq").on(t.userId, t.movieId),
    index("log_movie_idx").on(t.movieId),
    index("log_updated_idx").on(t.updatedAt),
  ],
);

export const watchlist = sqliteTable(
  "watchlist",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    movieId: integer("movie_id")
      .notNull()
      .references(() => movie.id),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.movieId] })],
);

export const movieRelations = relations(movie, ({ many }) => ({
  logs: many(log),
}));

export const logRelations = relations(log, ({ one }) => ({
  user: one(user, { fields: [log.userId], references: [user.id] }),
  movie: one(movie, { fields: [log.movieId], references: [movie.id] }),
}));

export const watchlistRelations = relations(watchlist, ({ one }) => ({
  user: one(user, { fields: [watchlist.userId], references: [user.id] }),
  movie: one(movie, { fields: [watchlist.movieId], references: [movie.id] }),
}));
