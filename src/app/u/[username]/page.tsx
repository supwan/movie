import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Poster, PosterGrid, PosterImage } from "@/components/poster";
import { RatingHistogram } from "@/components/rating-histogram";
import { ReviewItem } from "@/components/review-item";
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
    { label: "Liked", value: stats.likes, href: `${base}?tab=likes` },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16">
      <header className="grid gap-10 border-b pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="flex items-center gap-6">
          <UserAvatar name={profile.name} image={profile.image} className="size-20 text-3xl sm:size-24" />
          <div className="min-w-0">
            <p className="eyebrow">
              @{profile.displayUsername ?? profile.username} · Since {profile.createdAt.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}
            </p>
            <h1 className="mt-2 font-display text-4xl leading-none tracking-[-0.045em] sm:text-6xl">{profile.name}</h1>
          </div>
        </div>
        <dl className="grid grid-cols-4 gap-8 sm:gap-12">
          {statItems.map((s) => (
            <div key={s.label}>
              <dd className="font-display text-3xl leading-none tabular-nums sm:text-4xl">
                {s.href ? (
                  <Link href={s.href} className="transition-colors hover:text-brand">
                    {s.value}
                  </Link>
                ) : (
                  s.value
                )}
              </dd>
              <dt className="eyebrow mt-2">{s.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      <nav className="scrollbar-none -mx-6 flex gap-8 overflow-x-auto border-b px-6 sm:mx-0 sm:px-0" aria-label="Profile sections">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.id === "films" ? base : `${base}?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b py-4 text-sm transition-colors hover:text-foreground",
              tab === t.id ? "border-foreground text-foreground" : "border-transparent text-muted-foreground",
            )}
          >
            {t.label}
            {t.id === "watchlist" && stats.watchlist > 0 && (
              <span className="ml-1.5 tabular-nums text-[11px] text-muted-foreground">{stats.watchlist}</span>
            )}
          </Link>
        ))}
      </nav>

      <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {tab === "films" && <FilmsTab userId={profile.id} sort={sort} base={base} isMe={isMe} />}
          {tab === "likes" && <FilmsTab userId={profile.id} sort={sort} base={`${base}?tab=likes`} likedOnly isMe={isMe} />}
          {tab === "reviews" && <ReviewsTab userId={profile.id} isMe={isMe} />}
          {tab === "watchlist" && <WatchlistTab userId={profile.id} isMe={isMe} />}
        </div>
        <aside className="grid content-start gap-10">
          <RatingHistogram
            label="Ratings"
            histogram={stats.histogram}
            average={stats.average}
            count={stats.histogram.reduce((a, b) => a + b, 0)}
          />
        </aside>
      </div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="max-w-md py-6 text-lg leading-snug text-muted-foreground">{children}</p>;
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
            <Link href="/search" className="text-foreground underline-offset-4 hover:underline">Find one you&apos;ve watched</Link>.
          </>
        ) : "No films logged yet."}
      </Empty>
    );
  }
  const sep = base.includes("?") ? "&" : "?";
  return (
    <>
      <div className="mb-8 flex items-center justify-end gap-4 text-sm">
        <span className="eyebrow">Sort</span>
        {SORTS.map((s) => (
          <Link
            key={s.id}
            href={s.id === "recent" ? base : `${base}${sep}sort=${s.id}`}
            aria-current={sort === s.id ? "true" : undefined}
            className={cn(
              "transition-colors hover:text-foreground",
              sort === s.id ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>
      <PosterGrid className="sm:grid-cols-4 md:grid-cols-5">
        {films.map((f) => (
          <Poster key={f.id} film={f.film} rating={f.rating} liked={f.liked} />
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
            <Link href={`/film/${r.film.id}`} className="w-16 shrink-0 transition-opacity hover:opacity-85 sm:w-24">
              <PosterImage film={r.film} size="w185" />
            </Link>
          }
          heading={
            <Link href={`/film/${r.film.id}`} className="mb-2 flex items-baseline gap-2 hover:text-brand">
              <span className="font-display text-2xl leading-tight">{r.film.title}</span>
              <span className="tabular-nums text-xs text-muted-foreground">{yearOf(r.film.releaseDate)}</span>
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
        <Poster key={i.film.id} film={i.film} showTitle />
      ))}
    </PosterGrid>
  );
}
