import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm sm:flex">
          <Link href="/search" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            Films
          </Link>
          {user?.username && (
            <Link
              href={`/u/${user.username}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              My films
            </Link>
          )}
        </nav>
        <form action="/search" className="relative ml-auto w-full max-w-56">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" type="search" placeholder="Search films" aria-label="Search films" className="pl-8" />
        </form>
        {user?.username ? (
          <UserMenu user={{ name: user.name, username: user.username, image: user.image }} />
        ) : (
          <div className="flex shrink-0 items-center gap-1">
            <Link href="/sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
              Create account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
