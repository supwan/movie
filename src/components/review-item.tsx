import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { Stars } from "./stars";
import { UserAvatar } from "./user-avatar";

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function ReviewItem({
  author,
  heading,
  rating,
  liked,
  review,
  watchedOn,
  updatedAt,
  aside,
}: {
  author?: { name: string; username: string | null; image: string | null };
  heading?: React.ReactNode;
  rating: number | null;
  liked: boolean;
  review: string | null;
  watchedOn: string | null;
  updatedAt: Date;
  aside?: React.ReactNode;
}) {
  return (
    <article className="flex gap-4 border-b py-5 last:border-b-0">
      {aside}
      {author && <UserAvatar name={author.name} image={author.image} />}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          {heading}
          {author && (
            <span className="text-muted-foreground">
              Review by{" "}
              <Link href={`/u/${author.username}`} className="font-semibold text-foreground hover:text-primary">
                {author.name}
              </Link>
            </span>
          )}
          <Stars rating={rating} />
          {liked && <HeartIcon className="size-3.5 fill-like text-like" aria-label="Liked" />}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {watchedOn ? `Watched ${formatDate(watchedOn)}` : `Logged ${formatDate(updatedAt)}`}
        </p>
        {review && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/90">{review}</p>}
      </div>
    </article>
  );
}
