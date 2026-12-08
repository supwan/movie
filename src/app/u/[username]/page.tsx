import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Poster, PosterGrid, PosterImage } from "@/components/poster";
import { RatingHistogram } from "@/components/rating-histogram";
import { formatDate, ReviewItem } from "@/components/review-item";
import { UserAvatar } from "@/components/user-avatar";
import { getCurrentUser } from "@/lib/auth";
import {
  getProfileStats,
  getUserByUsername,
  getUserFilms,
  getUserReviews,
  getUserWatchlist,
  type FilmSort,
} from "@/lib/queries";
import { yearOf } from "@/lib/tmdb-urls";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "films", label: "Films" },
  { id: "reviews", label: "Reviews" },
  { id: "likes", label: "Likes" },
  { id: "watchlist", label: "Watchlist" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const SORTS: { id: FilmSort; label: string }[] = [
  { id: "recent", label: "Recently watched" },
  { id: "rating", label: "Highest rated" },
  { id: "title", label: "Title" },
];

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const profile = await getUserByUsername((await params).username);
  return profile ? { title: `${profile.name} (@${profile.displayUsername ?? profile.username})` } : {};
}

export default async function ProfilePage({ params, searchParams }: PageProps<"/u/[username]">) {
  const [{ username }, sp] = await Promise.all([params, searchParams]);
  const profile = await getUserByUsername(username);
  if (!profile) notFound();

  const tab: Tab = TABS.some((t) => t.id === first(sp.tab)) ? (first(sp.tab) as Tab) : "films";
  const sort: FilmSort = SORTS.some((s) => s.id === first(sp.sort)) ? (first(sp.sort) as FilmSort) : "recent";

  const [viewer, stats] = await Promise.all([getCurrentUser(), getProfileStats(profile.id)]);
  const isMe = viewer?.id === profile.id;
  const base = `/u/${profile.username}`;

  const statItems = [
    { label: "Films", value: stats.films, href: base },
    { label: "This year", value: stats.thisYear },
    { label: "Reviews", value: stats.reviews, href: `${base}?tab=reviews` },
    { label: "Watchlist", value: stats.watchlist, href: `${base}?tab=watchlist` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="flex flex-wrap items-center gap-6">
        <UserAvatar name={profile.name} image={profile.image} className="size-20 text-xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          <p className="text-sm text-muted-foreground">
            @{profile.displayUsername ?? profile.username} · Member since {formatDate(profile.createdAt)}
          </p>
        </div>
        <dl className="flex divide-x">
          {statItems.map((s) => (
            <div key={s.label} className="px-4 text-center first:pl-0 last:pr-0">
              <dd className="text-xl font-semibold tabular-nums">
                {s.href ? <Link href={s.href} className="hover:text-primary">{s.value}</Link> : s.value}
              </dd>
              <dt className="text-xs tracking-wider text-muted-foreground uppercase">{s.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <nav className="mt-8 flex gap-1 border-b" aria-label="Profile sections">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "films" ? base : `${base}?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground",
              tab === t.id ? "border-primary text-foreground" : "border-transparent",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-[1fr_240px]">
        <div className="min-w-0">
          {tab === "films" && <FilmsTab userId={profile.id} sort={sort} base={base} isMe={isMe} />}
          {tab === "likes" && <FilmsTab userId={profile.id} sort={sort} base={`${base}?tab=likes`} likedOnly isMe={isMe} />}
          {tab === "reviews" && <ReviewsTab userId={profile.id} isMe={isMe} />}
          {tab === "watchlist" && <WatchlistTab userId={profile.id} isMe={isMe} />}
        </div>
        <aside className="grid content-start gap-6">
          <RatingHistogram histogram={stats.histogram} average={stats.average} count={stats.histogram.reduce((a, b) => a + b, 0)} />
        </aside>
      </div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{children}</p>;
}

async function FilmsTab({
  userId,
  sort,
  base,
  likedOnly = false,
  isMe,
}: {
  userId: string;
  sort: FilmSort;
  base: string;
  likedOnly?: boolean;
  isMe: boolean;
}) {
  const films = await getUserFilms(userId, { sort, likedOnly });
  if (films.length === 0) {
    return (
      <Empty>
        {likedOnly ? "No liked films yet." : isMe ? (
          <>
            You haven&apos;t logged any films yet.{" "}
            <Link href="/search" className="text-primary underline-offset-4 hover:underline">Find one you&apos;ve watched</Link>.
          </>
        ) : "No films logged yet."}
      </Empty>
    );
  }
  const sep = base.includes("?") ? "&" : "?";
  return (
    <>
      <div className="mb-4 flex items-center justify-end gap-1 text-xs">
        <span className="mr-1 text-muted-foreground">Sort by</span>
        {SORTS.map((s) => (
          <Link
            key={s.id}
            href={s.id === "recent" ? base : `${base}${sep}sort=${s.id}`}
            aria-current={sort === s.id ? "true" : undefined}
            className={cn(
              "rounded-md px-2 py-1 text-muted-foreground hover:text-foreground",
              sort === s.id && "bg-muted text-foreground",
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>
      <PosterGrid className="sm:grid-cols-4 md:grid-cols-5">
        {films.map((f) => (
          <Poster key={f.id} film={f.film} rating={f.rating} liked={f.liked} hasReview={f.hasReview} />
        ))}
      </PosterGrid>
    </>
  );
}

async function ReviewsTab({ userId, isMe }: { userId: string; isMe: boolean }) {
  const reviews = await getUserReviews(userId);
  if (reviews.length === 0) return <Empty>{isMe ? "You haven't written any reviews yet." : "No reviews yet."}</Empty>;
  return (
    <div>
      {reviews.map((r) => (
        <ReviewItem
          key={r.id}
          {...r}
          aside={
            <Link href={`/film/${r.film.id}`} className="w-16 shrink-0 sm:w-20">
              <PosterImage film={r.film} size="w185" />
            </Link>
          }
          heading={
            <Link href={`/film/${r.film.id}`} className="text-base font-semibold hover:text-primary">
              {r.film.title}{" "}
              <span className="font-normal text-muted-foreground">{yearOf(r.film.releaseDate)}</span>
            </Link>
          }
        />
      ))}
    </div>
  );
}

async function WatchlistTab({ userId, isMe }: { userId: string; isMe: boolean }) {
  const items = await getUserWatchlist(userId);
  if (items.length === 0)
    return <Empty>{isMe ? "Your watchlist is empty. Add films you want to see from any film page." : "Watchlist is empty."}</Empty>;
  return (
    <PosterGrid className="sm:grid-cols-4 md:grid-cols-5">
      {items.map((i) => (
        <Poster key={i.film.id} film={i.film} />
      ))}
    </PosterGrid>
  );
}
