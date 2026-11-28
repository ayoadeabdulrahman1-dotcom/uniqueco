import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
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

        // Clear any stale session before creating the new one
        try {
          await account.deleteSession("current");
        } catch (e) {}

        try {
          localStorage.removeItem("cookieFallback");
        } catch (e) {}

        await account.createSession({ userId, secret });

        // Create the customer profile the first time someone signs in with Google
        try {
          const acc = await account.get();

          try {
            await databases.getDocument(databaseId, profileTblId, acc.$id);
          } catch (profileError) {
            if (profileError.code === 404) {
              await databases.createDocument(
                databaseId,
                profileTblId,
                acc.$id,
                {
                  fullname: acc.name || acc.email.split("@")[0],
                  email: acc.email,
                  mobile: "234",
                  role: "customer",
                },
              );
            } else {
              console.error("Profile check failed:", profileError);
            }
          }
        } catch (profileError) {
          // A profile problem should never block the login itself
          console.error("Unable to create profile:", profileError);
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