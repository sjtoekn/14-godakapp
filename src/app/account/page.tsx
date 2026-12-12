import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { SignOutButton } from "./sign-out-button";

async function AccountDetails() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <div className="flex flex-col gap-3">
      <p>Signed in as <strong>{session.user.email}</strong></p>
      <p className="text-sm text-muted-foreground">Roles: {session.user.roles.join(", ") || "none"}</p>
      <SignOutButton />
    </div>
  );
}

// Suspense is required because reading the session is dynamic (Cache Components is enabled).
export default function AccountPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-4">
      <h1 className="text-2xl font-semibold">My account</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}
