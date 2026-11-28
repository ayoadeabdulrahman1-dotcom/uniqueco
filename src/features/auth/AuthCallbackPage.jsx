import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  account,
  databases,
  databaseId,
  profileTblId,
} from "@/lib/appwrite";
import { IsAdmin } from "@/lib/auth";
import useAuth from "@/stores/authStore";

export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { fetchCurrentUser } = useAuth();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    async function finish() {
      try {
        const params = new URLSearchParams(window.location.search);
        const userId = params.get("userId");
        const secret = params.get("secret");

        if (!userId || !secret) throw new Error("Missing login details.");

        // Which button started this? Default to the stricter "signin".
        let mode = "signin";
        try {
          mode = sessionStorage.getItem("google-auth-mode") || "signin";
          sessionStorage.removeItem("google-auth-mode");
        } catch {}

        // Clear any stale session before creating the new one
        try {
          await account.deleteSession("current");
        } catch (e) {}

        try {
          localStorage.removeItem("cookieFallback");
        } catch (e) {}

        await account.createSession({ userId, secret });

        const acc = await account.get();

        // Does this person already have a UNIQUECO profile?
        let hasProfile = true;
        try {
          await databases.getDocument(databaseId, profileTblId, acc.$id);
        } catch (profileError) {
          if (profileError.code === 404) {
            hasProfile = false;
          } else {
            throw profileError;
          }
        }

        if (!hasProfile) {
          if (mode === "signin") {
            // No account yet: log out and send them to sign up
            try {
              await account.deleteSession("current");
            } catch (e) {}

            toast.error(
              "No account found for this Google email. Please sign up first.",
            );
            navigate("/signup", { replace: true });
            return;
          }

          // Sign up: create the customer profile
          await databases.createDocument(databaseId, profileTblId, acc.$id, {
            fullname: acc.name || acc.email.split("@")[0],
            email: acc.email,
            mobile: "234",
            role: "customer",
          });
        }

        await fetchCurrentUser();

        const isAdmin = await IsAdmin();
        navigate(isAdmin ? "/admin" : "/account", { replace: true });
      } catch (err) {
        console.error("Google callback error:", err);
        navigate("/auth/failure", { replace: true });
      }
    }

    finish();
  }, []);

  return <p className="p-8 text-center">Signing you in...</p>;
}