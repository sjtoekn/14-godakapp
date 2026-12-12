"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Status = "idle" | "busy" | "done" | "error";

export function VerifyEmailForm() {
  const token = useSearchParams().get("token");
  const [status, setStatus] = useState<Status>("idle");
  const [resent, setResent] = useState(false);

  // Verification happens on a button click (not on page load) so that email
  // scanners that pre-open links cannot use up the one-time token.
  async function verify() {
    setStatus("busy");
    const res = await fetch("/api/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    setStatus(res.ok ? "done" : "error");
  }

  async function resend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await fetch("/api/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email") }),
    });
    setResent(true);
  }

  const showResend = !token || status === "error";

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {status === "done" ? (
          <>
            <p>Your email address is verified.</p>
            <Link href="/login" className="text-primary underline">Go to log in</Link>
          </>
        ) : (
          <>
            {token && status !== "error" && (
              <>
                <p className="text-sm text-muted-foreground">Press the button to confirm your email address.</p>
                <Button onClick={verify} disabled={status === "busy"}>
                  {status === "busy" ? "Verifying..." : "Verify my email"}
                </Button>
              </>
            )}
            {status === "error" && (
              <p role="alert" className="text-sm text-destructive">
                This link is invalid or has expired.
              </p>
            )}
            {showResend && (
              <form onSubmit={resend} className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">Enter your email to get a new verification link.</p>
                <Input name="email" type="email" placeholder="Email" required autoComplete="email" />
                <Button type="submit" variant="outline">Send new link</Button>
                {resent && (
                  <p className="text-sm text-muted-foreground">
                    If that account needs verification, a new link has been sent.
                  </p>
                )}
              </form>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
