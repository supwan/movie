import { cn } from "@/lib/utils";

export function TmdbSetupNotice({ className }: { className?: string }) {
  return (
    <div className={cn("border-l-2 border-brand py-1 pl-5", className)}>
      <p className="font-display text-xl">Film data isn&apos;t connected yet.</p>
      <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
        Reelog reads films from TMDB. Create a free key at{" "}
        <a href="https://www.themoviedb.org/settings/api" className="text-foreground underline underline-offset-4">
          themoviedb.org/settings/api
        </a>{" "}
        and set it as <code className="tabular-nums text-xs text-foreground">TMDB_API_KEY</code> in{" "}
        <code className="tabular-nums text-xs text-foreground">.dev.vars</code>, or with{" "}
        <code className="tabular-nums text-xs text-foreground">wrangler secret put TMDB_API_KEY</code> in production.
      </p>
    </div>
  );
}
