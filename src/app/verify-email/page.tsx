import { Suspense } from "react";
import { VerifyEmailForm } from "./verify-email-form";

// useSearchParams needs a Suspense boundary (Cache Components is enabled).
export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<p>Loading...</p>}>
        <VerifyEmailForm />
      </Suspense>
    </main>
  );
}
