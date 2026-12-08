import { SearchIcon } from "lucide-react";

export function HeaderSearch() {
  return (
    <form action="/search" role="search" className="group relative hidden md:block">
      <SearchIcon className="pointer-events-none absolute top-1/2 left-0 size-3.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-foreground" />
      <input
        name="q"
        type="search"
        placeholder="Search films"
        aria-label="Search films"
        className="h-8 w-40 border-b border-transparent bg-transparent pl-6 text-sm outline-none placeholder:text-muted-foreground transition-[width,border-color] focus:w-60 focus:border-foreground/30"
      />
    </form>
  );
}
