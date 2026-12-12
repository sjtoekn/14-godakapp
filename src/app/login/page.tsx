import { Suspense } from "react";
import { LoginForm } from "./login-form";

// useSearchParams needs a Suspense boundary (Cache Components is enabled).
export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<p>Loading...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
