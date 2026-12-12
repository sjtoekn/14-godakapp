import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";

// useSearchParams needs a Suspense boundary (Cache Components is enabled).
export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<p>Loading...</p>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
