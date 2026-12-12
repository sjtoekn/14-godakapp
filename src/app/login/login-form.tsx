"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginForm() {
  const router = useRouter();
  const registered = useSearchParams().get("registered") === "1";
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setUnverified(false);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    setBusy(false);
    if (res?.code === "email_not_verified") {
      setUnverified(true);
      setError("Please verify your email address before logging in.");
      return;
    }
    if (!res || res.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push("/account");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Log in</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          {registered && (
            <p className="text-sm text-muted-foreground">
              Account created. Check your email for a verification link, then log in.
            </p>
          )}
          <Input name="email" type="email" placeholder="Email" required autoComplete="email" />
          <Input name="password" type="password" placeholder="Password" required autoComplete="current-password" />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {unverified && (
            <Link href="/verify-email" className="text-sm text-primary underline">
              Send a new verification link
            </Link>
          )}
          <Button type="submit" disabled={busy}>{busy ? "Logging in..." : "Log in"}</Button>
          <Link href="/forgot-password" className="text-sm text-primary underline">Forgot password?</Link>
          <p className="text-sm text-muted-foreground">
            No account yet? <Link href="/register" className="text-primary underline">Register</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
