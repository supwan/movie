import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-2">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">A diary for everything you watch.</p>
        </div>
        <p className="eyebrow max-w-md sm:text-right">
          Film data &amp; images from{" "}
          <a href="https://www.themoviedb.org" className="text-foreground/80 underline-offset-4 hover:underline">
            TMDB
          </a>
          . Not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
