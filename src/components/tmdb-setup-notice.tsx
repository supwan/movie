import { cn } from "@/lib/utils";

export function TmdbSetupNotice({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-dashed p-6 text-sm text-muted-foreground", className)}>
      <p className="font-medium text-foreground">Film data isn&apos;t connected yet</p>
      <p className="mt-1">
        Reelog gets film information from TMDB. Create a free API key at{" "}
        <a href="https://www.themoviedb.org/settings/api" className="underline underline-offset-2">
          themoviedb.org/settings/api
        </a>{" "}
        and set it as <code className="rounded bg-muted px-1 py-0.5 text-xs">TMDB_API_KEY</code> in{" "}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">.dev.vars</code> (locally) or with{" "}
        <code className="rounded bg-muted px-1 py-0.5 text-xs">wrangler secret put TMDB_API_KEY</code>.
      </p>
    </div>
  );
}
