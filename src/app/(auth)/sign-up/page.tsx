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
      eyebrow="Create an account"
      title={<>Start your <em className="text-brand">diary.</em></>}
      description="Free, private by default, and yours to keep."
      footer={{ text: "Already have one?", href: `/sign-in?next=${encodeURIComponent(next)}`, link: "Sign in" }}
    >
      <SignUpForm next={next} />
    </AuthCard>
  );
}
