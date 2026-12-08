import type { Metadata } from "next";
import { AuthCard } from "../auth-card";
import { redirectIfSignedIn, safeNext } from "../redirect";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const next = safeNext((await searchParams).next);
  await redirectIfSignedIn(next);
  return (
    <AuthCard
      eyebrow="Sign in"
      title={<>Welcome <em className="text-brand">back.</em></>}
      description="Pick up where you left off."
      footer={{ text: "New here?", href: `/sign-up?next=${encodeURIComponent(next)}`, link: "Create an account" }}
    >
      <SignInForm next={next} />
    </AuthCard>
  );
}
