"use client";

import { useState, useTransition } from "react";
import { EyeIcon, HeartIcon, ClockIcon, PencilLineIcon } from "lucide-react";
import { toast } from "sonner";
import { deleteLog, saveLog, setWatchlist, type ActionResult, type LogInput } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { RatingInput } from "./rating-input";

export type FilmActionsState = {
  watched: boolean;
  rating: number | null;
  liked: boolean;
  review: string | null;
  watchedOn: string | null;
  onWatchlist: boolean;
};

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

export function FilmActions({
  movieId,
  title,
  initial,
}: {
  movieId: number;
  title: string;
  initial: FilmActionsState;
}) {
  const [state, setState] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  /** Apply an optimistic change, run the action, roll back on failure. */
  function run(next: FilmActionsState, action: () => Promise<ActionResult>, success?: string) {
    const prev = state;
    setState(next);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setState(prev);
        toast.error(result.error);
      } else if (success) {
        toast.success(success);
      }
    });
  }

  function save(patch: Omit<LogInput, "movieId">, success?: string) {
    run(
      { ...state, ...patch, watched: true, onWatchlist: false } as FilmActionsState,
      () => saveLog({ movieId, ...patch }),
      success,
    );
  }

  function toggleWatched() {
    if (state.watched) {
      if (state.review && !confirm("Remove this film from your diary? Your rating and review will be deleted.")) return;
      run(
        { ...state, watched: false, rating: null, liked: false, review: null, watchedOn: null },
        () => deleteLog(movieId),
      );
    } else {
      save({});
    }
  }

  return (
    <div className="overflow-hidden rounded-md border bg-card/70">
      <div className="grid grid-cols-3 divide-x">
        <ToggleAction
          active={state.watched}
          onClick={toggleWatched}
          icon={<EyeIcon strokeWidth={1.5} className={cn("size-5", state.watched && "text-brand")} />}
          label={state.watched ? "Watched" : "Watch"}
        />
        <ToggleAction
          active={state.liked}
          onClick={() => save({ liked: !state.liked })}
          icon={<HeartIcon strokeWidth={1.5} className={cn("size-5", state.liked && "fill-like text-like")} />}
          label={state.liked ? "Liked" : "Like"}
        />
        <ToggleAction
          active={state.onWatchlist}
          onClick={() =>
            run({ ...state, onWatchlist: !state.onWatchlist }, () => setWatchlist(movieId, !state.onWatchlist))
          }
          icon={<ClockIcon strokeWidth={1.5} className={cn("size-5", state.onWatchlist && "text-brand")} />}
          label="Watchlist"
          disabled={state.watched && !state.onWatchlist}
          title={state.watched && !state.onWatchlist ? "You've already watched this" : undefined}
        />
      </div>

      <div className="grid justify-items-center gap-2 border-t px-4 py-5">
        <span className="eyebrow">{state.rating ? "Your rating" : "Rate"}</span>
        <RatingInput value={state.rating} onChange={(rating) => save({ rating })} />
      </div>

      <div className="border-t">
        {editing ? (
          <ReviewForm
            title={title}
            initial={state}
            pending={pending}
            onCancel={() => setEditing(false)}
            onSave={(review, watchedOn) => {
              save({ review, watchedOn }, "Saved to your diary");
              setEditing(false);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex w-full items-center justify-center gap-2 px-4 py-3.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <PencilLineIcon className="size-3.5" />
            {state.review ? "Edit your review" : state.watched ? "Add a review or date" : "Review or log…"}
          </button>
        )}
      </div>
    </div>
  );
}

function ToggleAction({
  active,
  icon,
  label,
  ...props
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
} & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className="flex flex-col items-center gap-1.5 py-4 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
      {...props}
    >
      {icon}
      <span className={cn(active && "text-foreground")}>{label}</span>
    </button>
  );
}

function ReviewForm({
  title,
  initial,
  pending,
  onSave,
  onCancel,
}: {
  title: string;
  initial: FilmActionsState;
  pending: boolean;
  onSave: (review: string | null, watchedOn: string | null) => void;
  onCancel: () => void;
}) {
  const [review, setReview] = useState(initial.review ?? "");
  const [watchedOn, setWatchedOn] = useState(initial.watchedOn ?? (initial.watched ? "" : today()));

  return (
    <form
      className="grid gap-4 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(review.trim() || null, watchedOn || null);
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="watched-on" className="eyebrow">Watched on</Label>
        <Input
          id="watched-on"
          type="date"
          value={watchedOn}
          max={today()}
          onChange={(e) => setWatchedOn(e.target.value)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="review" className="eyebrow">Review</Label>
        <Textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder={`What did you think of ${title}?`}
          rows={7}
          className="text-[15px] leading-6"
          maxLength={10000}
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          Save
        </Button>
      </div>
    </form>
  );
}
