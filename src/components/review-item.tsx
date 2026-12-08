import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { formatDate } from "@/lib/format";
import { Stars } from "./stars";
import { UserAvatar } from "./user-avatar";

export { formatDate };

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
    <article className="flex gap-5 border-b py-8 first:pt-2 last:border-b-0">
      {aside}
      {author && <UserAvatar name={author.name} image={author.image} className="mt-0.5" />}
      <div className="min-w-0 flex-1">
        {heading}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {author && (
            <Link href={`/u/${author.username}`} className="text-sm font-medium hover:text-brand">
              {author.name}
            </Link>
          )}
          <Stars rating={rating} />
          {liked && <HeartIcon className="size-3 fill-like stroke-0" aria-label="Liked" />}
          <span className="tabular-nums text-[11px] text-muted-foreground">
            {watchedOn ? `Watched ${formatDate(watchedOn)}` : `Logged ${formatDate(updatedAt)}`}
          </span>
        </div>
        {review && (
          <p className="mt-3 max-w-[62ch] text-[15px] leading-7 whitespace-pre-line text-foreground/85">{review}</p>
        )}
      </div>
    </article>
  );
}
