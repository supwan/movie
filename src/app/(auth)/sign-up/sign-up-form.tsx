"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export function SignUpForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);

    const { error } = await authClient.signUp.email({
      name: String(form.get("name")).trim(),
      username: String(form.get("username")).trim(),
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });

    if (error) {
      setError(error.message ?? "Couldn't create your account");
      setPending(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-1.5">
        <Label htmlFor="name" className="eyebrow">Name</Label>
        <Input className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]" id="name" name="name" autoComplete="name" required autoFocus />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="username" className="eyebrow">Username</Label>
        <Input
          className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]"
          id="username"
          name="username"
          autoComplete="username"
          required
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9_.]+"
          title="Letters, numbers, underscores and dots"
        />
        <p className="tabular-nums text-[11px] text-muted-foreground">/u/<span className="text-foreground/70">username</span></p>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="email" className="eyebrow">Email</Label>
        <Input className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="password" className="eyebrow">Password</Label>
        <Input className="h-11 rounded-md bg-card/60 px-3.5 text-[15px]" id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="mt-2 h-11 rounded-full text-[15px]">
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
