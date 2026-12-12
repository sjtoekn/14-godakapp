"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = new FormData(e.currentTarget);
    await fetch("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email") }),
    });
    setBusy(false);
    setSent(true);
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Forgot password</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col gap-3">
              <p>If an account exists for that email, we have sent a reset link. It is valid for 1 hour.</p>
              <Link href="/login" className="text-primary underline">Back to log in</Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="flex flex-col gap-3">
              <Input name="email" type="email" placeholder="Email" required autoComplete="email" />
              <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
              <Link href="/login" className="text-sm text-primary underline">Back to log in</Link>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
