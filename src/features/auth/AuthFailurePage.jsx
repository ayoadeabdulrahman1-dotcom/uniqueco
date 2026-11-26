
import { Link } from "react-router";

export default function AuthFailurePage() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border bg-background p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold">
          Sign-in unsuccessful
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Google sign-in was cancelled or could not be
          completed. Please try again.
        </p>

        <Link
          to="/signin"
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
        >
          Try again
        </Link>
      </div>
    </main>
  );
}
