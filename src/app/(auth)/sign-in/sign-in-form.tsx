"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function SignInForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const login = String(form.get("login")).trim();
    const password = String(form.get("password"));
    setPending(true);
    setError(null);

    const { error } = login.includes("@")
      ? await authClient.signIn.email({ email: login, password })
      : await authClient.signIn.username({ username: login, password });

    if (error) {
      setError(error.message ?? "Couldn't sign in");
      setPending(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-1.5">
        <Label htmlFor="login" className="eyebrow">Username or email</Label>
        <Input className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]" id="login" name="login" autoComplete="username" required autoFocus />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="password" className="eyebrow">Password</Label>
        <Input className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="mt-2 h-11 rounded-full text-[15px]">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
