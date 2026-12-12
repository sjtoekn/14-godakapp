"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: (form.get("name") as string) || undefined,
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    setBusy(false);
    if (res.status === 201) {
      router.push("/login?registered=1");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (data.error === "email_taken") setError("This email is already registered.");
    else if (data.error === "validation") setError(data.issues?.[0]?.message ?? "Please check your details.");
    else setError("Something went wrong. Please try again.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create your account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            <Input name="name" placeholder="Name (optional)" autoComplete="name" />
            <Input name="email" type="email" placeholder="Email" required autoComplete="email" />
            <Input name="password" type="password" placeholder="Password (min 10 characters)" required minLength={10} autoComplete="new-password" />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? "Creating..." : "Register"}</Button>
            <p className="text-sm text-muted-foreground">
              Already have an account? <Link href="/login" className="text-primary underline">Log in</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
