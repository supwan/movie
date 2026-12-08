import Link from "next/link";
import { PosterImage } from "@/components/poster";
import { getTrending, type MovieSummary } from "@/lib/tmdb";

async function loadPosters(): Promise<MovieSummary[]> {
  try {
    return (await getTrending()).filter((m) => m.posterPath).slice(0, 9);
  } catch {
    return [];
  }
}

export async function AuthCard({
  eyebrow,
  title,
  description,
  footer,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  footer: { text: string; href: string; link: string };
  children: React.ReactNode;
}) {
  const posters = await loadPosters();
  return (
    <div className="mx-auto grid max-w-7xl gap-16 px-6 py-16 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,420px)_1fr] lg:items-center lg:py-10">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-[-0.045em] sm:text-5xl">{title}</h1>
        <p className="mt-4 text-muted-foreground">{description}</p>
        <div className="mt-10">{children}</div>
        <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">
          {footer.text}{" "}
          <Link href={footer.href} className="text-foreground underline-offset-4 hover:underline">
            {footer.link}
          </Link>
        </p>
      </div>

      {posters.length >= 6 && (
        <div aria-hidden className="relative hidden h-[640px] overflow-hidden lg:block">
          <div className="absolute -inset-x-6 -top-24 grid -rotate-[4deg] grid-cols-3 gap-5 opacity-75">
            {[0, 1, 2].map((col) => (
              <div key={col} className={col === 1 ? "-mt-24 grid gap-5" : "grid gap-5"}>
                {posters.filter((_, i) => i % 3 === col).map((film) => (
                  <PosterImage key={film.id} film={film} />
                ))}
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>
      )}
    </div>
  );
}
