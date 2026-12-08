import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-32">
      <p className="eyebrow">404 · Reel missing</p>
      <h1 className="mt-4 max-w-3xl font-display text-5xl leading-[1] tracking-[-0.045em] sm:text-7xl">
        Nothing is <em className="text-brand">playing</em> here.
      </h1>
      <p className="mt-6 max-w-md text-muted-foreground">We couldn&apos;t find that page, film or member.</p>
      <Link href="/" className="mt-10 inline-block text-sm underline-offset-4 hover:underline">
        ← Back to the lobby
      </Link>
    </div>
  );
}
