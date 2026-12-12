"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = form.get("password") as string;
    if (password !== form.get("confirm")) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    setBusy(false);
    if (res.ok) {
      setDone(true);
      return;
    }
    const data = await res.json().catch(() => null);
    setError(
      data?.error === "validation"
        ? (data.issues?.[0]?.message ?? "Invalid password.")
        : "This link is invalid or has expired. Request a new one.",
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Set a new password</CardTitle>
      </CardHeader>
      <CardContent>
        {done ? (
          <div className="flex flex-col gap-3">
            <p>Your password has been changed.</p>
            <Link href="/login" className="text-primary underline">Go to log in</Link>
          </div>
        ) : !token ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-destructive">This link is missing its token.</p>
            <Link href="/forgot-password" className="text-primary underline">Request a new link</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <Input name="password" type="password" placeholder="New password (min 10 characters)" required minLength={10} autoComplete="new-password" />
            <Input name="confirm" type="password" placeholder="Confirm new password" required minLength={10} autoComplete="new-password" />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Change password"}</Button>
            <Link href="/forgot-password" className="text-sm text-primary underline">Request a new link</Link>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
