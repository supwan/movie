import type { Metadata } from "next";
import { AuthCard } from "../auth-card";
import { redirectIfSignedIn, safeNext } from "../redirect";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const next = safeNext((await searchParams).next);
  await redirectIfSignedIn(next);
  return (
    <AuthCard
      title="Create your account"
      description="Start a diary of everything you watch."
      footer={{ text: "Already have one?", href: `/sign-in?next=${encodeURIComponent(next)}`, link: "Sign in" }}
    >
      <SignUpForm next={next} />
    </AuthCard>
  );
}
