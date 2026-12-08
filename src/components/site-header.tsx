import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "./logo";
import { HeaderSearch } from "./header-search";
import { NavLink } from "./nav-link";
import { UserMenu } from "./user-menu";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/55">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-6">
        <Logo />
        <nav className="hidden items-center gap-6 sm:flex">
          <NavLink href="/search">Films</NavLink>
          {user?.username && <NavLink href={`/u/${user.username}`}>Diary</NavLink>}
          {user?.username && <NavLink href={`/u/${user.username}?tab=watchlist`}>Watchlist</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-5">
          <HeaderSearch />
          {user?.username ? (
            <UserMenu user={{ name: user.name, username: user.username, image: user.image }} />
          ) : (
            <div className="flex shrink-0 items-center gap-5 text-sm">
              <Link href="/sign-in" className="text-muted-foreground transition-colors hover:text-foreground">
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-primary px-4 py-1.5 font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Join
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
