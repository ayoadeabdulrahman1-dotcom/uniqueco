import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { account } from "@/lib/appwrite";
import { IsAdmin } from "@/lib/auth";
import useAuth from "@/stores/authStore";

export default function AuthCallback() {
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

        // Clear any stale session before creating the new one
          try {
            await account.deleteSession("current");
          } catch (e) {}

          try {          
          localStorage.removeItem("cookieFallback");
          } catch (e) {}

        await account.createSession({ userId, secret });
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