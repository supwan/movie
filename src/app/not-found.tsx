import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Nothing playing here</h1>
      <p className="text-muted-foreground">We couldn&apos;t find that page, film or member.</p>
      <Link href="/" className={buttonVariants({ variant: "secondary" })}>
        Back home
      </Link>
    </div>
  );
}
