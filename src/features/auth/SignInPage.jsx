
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Mail, Phone, ArrowRight } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { account, OAuthProvider } from "@/lib/appwrite";
import { sendPhoneOTP, SignIn, IsAdmin } from "@/lib/auth";
import useAuth from "@/stores/authStore";

export default function SignInPage() {
  const navigate = useNavigate();
  const {fetchCurrentUser} = useAuth();
  const [method, setMethod] = useState("email");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    phone: "",
    password: "",
  });

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (method === "phone" && form.phone.trim()) {
        try {
            setLoading(true)
            const userId = await sendPhoneOTP(form.phone.trim())
            navigate(`/verify-phone?userId=${userId}`)
        } catch (error) {
            console.log(error);
        }finally{
            setLoading(false)
        }
    //   setError(
    //     "Phone verification is not connected yet. Please use email or Google sign-in."
    //   );

      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const result = await SignIn({
        email: form.email.trim(),
        password: form.password,
      });

      if (result.error) {
        setError(result.message || "Unable to sign in. Please try again.");
        return;
      }
      await fetchCurrentUser();
      const isAdmin = await IsAdmin();
      navigate(isAdmin ? "/admin" : "/account", {
        replace: true,
      });
    } catch (err) {
      console.error("Sign-in error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  
async function handleGoogleSignIn() {
  setError("");
  setLoading(true);

  try {
    await account.createOAuth2Session({
      provider: OAuthProvider.Google,
      success: `${window.location.origin}/account?mode=google`,
      failure: `${window.location.origin}/auth/failure`,
    });
  } catch (err) {
    console.error("Google sign-in error:", err);

    setError(
      err?.message ||
        "Google sign-in could not be started. Please try again."
    );

    setLoading(false);
  }
}


  return (
    <AuthLayout subtitle="Customer sign in">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">
        <div className="mb-7">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">
            Welcome back
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sign in to manage your orders and continue shopping.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5Z" />
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.6 3-2.3 5.5-4.8 7.2l7.7 6C43.8 38.1 46.1 31.8 46.1 24.5Z" />
            <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1Z" />
            <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.7-6c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4-13.5-9.5l-7.9 6.1C6.5 42.6 14.6 48 24 48Z" />
          </svg>
          {loading ? "Please wait..." : "Continue with Google"}
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">OR CONTINUE WITH</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMethod("email");
              setError("");
            }}
            className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
              method === "email"
                ? "bg-white text-[#155EEF] shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Mail className="size-4" />
            Email
          </button>

          <button
            type="button"
            onClick={() => {
              setMethod("phone");
              setError("");
            }}
            className={`flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ${
              method === "phone"
                ? "bg-white text-[#155EEF] shadow-sm"
                : "text-slate-500"
            }`}
          >
            <Phone className="size-4" />
            Phone
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {method === "email" ? (
            <>
              <div>
                <label
                  htmlFor="signin-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  required
                  className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="signin-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={updateField}
                    placeholder="Enter your password"
                    required
                    className="h-12 w-full rounded-xl border border-slate-300 px-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                <div className="mt-2 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#155EEF] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="signin-phone"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Phone number
              </label>
              <input
                id="signin-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={updateField}
                placeholder="+234 801 234 5678"
                required
                className="h-12 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
              />
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Phone sign-in requires SMS verification to be configured.
              </p>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-blue-50 p-3 text-sm leading-5 text-[#155EEF]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] text-sm font-bold text-white transition hover:bg-[#104AC5] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Continue"}
            {!loading && <ArrowRight className="size-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          New to UNIQUECO?{" "}
          <Link
            to="/signup"
            className="font-bold text-[#155EEF] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      <p className="mt-5 text-center text-xs leading-5 text-slate-400">
        By continuing, you agree to UNIQUECO's Terms of Service and Privacy Policy.
      </p>
    </AuthLayout>
  );
}
