import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="group flex items-baseline gap-1.5" aria-label="Reelog home">
      <span className="text-xl leading-none font-semibold tracking-[-0.04em]">Reelog</span>
      <span aria-hidden className="size-1.5 rounded-full bg-brand transition-transform group-hover:scale-125" />
    </Link>
  );
}
