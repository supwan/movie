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
      title="Welcome back"
      description="Sign in to log and rate films."
      footer={{ text: "New here?", href: `/sign-up?next=${encodeURIComponent(next)}`, link: "Create an account" }}
    >
      <SignInForm next={next} />
    </AuthCard>
  );
}
