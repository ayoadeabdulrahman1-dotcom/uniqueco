import { Link, useSearchParams } from "react-router";

export default function AuthFailurePage() {
  const [searchParams] = useSearchParams();

  let reason = "";

  try {
    const rawError = searchParams.get("error");
    const parsed = rawError ? JSON.parse(rawError) : null;
    reason = parsed?.message || "";
  } catch {
    reason = "";
  }

  const emailAlreadyUsed = /already exists/i.test(reason);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border bg-background p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold">
          {emailAlreadyUsed ? "Account already exists" : "Sign-in unsuccessful"}
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          {emailAlreadyUsed
            ? "This email already has a UNIQUECO account that was created with a password. Please sign in with your email and password instead."
            : "Google sign-in was cancelled or could not be completed. Please try again."}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            to="/signin"
            className="inline-flex justify-center rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
          >
            {emailAlreadyUsed ? "Sign in with email" : "Try again"}
          </Link>

          {emailAlreadyUsed && (
            <Link
              to="/forgot-password"
              className="inline-flex justify-center rounded-lg border px-5 py-2.5 text-sm font-medium"
            >
              Forgot password?
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}