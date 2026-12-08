import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="group flex items-baseline gap-1.5" aria-label="Reelog home">
      <span className="font-display text-[1.65rem] leading-none italic">Reelog</span>
      <span aria-hidden className="size-1.5 translate-y-[-0.1rem] rounded-full bg-brand transition-transform group-hover:scale-125" />
    </Link>
  );
}
