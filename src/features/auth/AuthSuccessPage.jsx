
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { account } from "@/lib/appwrite";

export default function AuthSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState(
    "Completing Google sign-in..."
  );

  useEffect(() => {
    let cancelled = false;

    async function completeGoogleSignIn() {
      const userId = searchParams.get("userId");
      const secret = searchParams.get("secret");

      if (!userId || !secret) {
        setMessage(
          "Google sign-in could not be completed. Please try again."
        );
        return;
      }

      try {
        await account.createSession({ userId, secret });

        if (!cancelled) {
          navigate("/dashboard", { replace: true });
        }
      } catch (error) {
        console.error("Google sign-in error:", error);

        if (!cancelled) {
          setMessage(
            "We couldn't complete your sign-in. Please try again."
          );
        }
      }
    }

    completeGoogleSignIn();

    return () => {
      cancelled = true;
    };
  }, [navigate, searchParams]);

  const failed =
    message.includes("could not be completed") ||
    message.includes("couldn't complete");

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border bg-background p-8 text-center shadow-sm">
        <h1 className="text-xl font-semibold">
          Google sign-in
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          {message}
        </p>

        {failed && (
          <button
            type="button"
            onClick={() =>
              navigate("/signin", { replace: true })
            }
            className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
          >
            Return to sign in
          </button>
        )}
      </div>
    </main>
  );
}
