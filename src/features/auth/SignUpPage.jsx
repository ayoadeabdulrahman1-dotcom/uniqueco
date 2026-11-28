
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, UserRound, Mail, Phone } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { SignUp } from "@/lib/auth";
import { account, OAuthProvider } from "@/lib/appwrite";
import { toast } from "sonner";

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    terms: false,
  });

  function updateField(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (!form.terms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const { message, error: signupError } = await SignUp({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.phone,
      });

      if (signupError) {
        setError(message || "Unable to create your account.");
        toast.error(message || "Unable to create your account.");
        return;
      }

      toast.success(message || "Account created successfully.");
      navigate("/signin");
    } catch (err) {
      console.error("Sign-up error:", err);
      setError("Something went wrong. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  
async function handleGoogleSignUp() {
  setError("");
  setLoading(true);

  try {
    sessionStorage.setItem("google-auth-mode", "signup");
    // Clear any existing session so Google can't attach to the logged-in user
    try {
      await account.deleteSession("current");
    } catch (e) {
      // No active session, that's fine
    }

    account.createOAuth2Token({
      provider: OAuthProvider.Google,
      success: `${window.location.origin}/auth/callback`,
      failure: `${window.location.origin}/auth/failure`,
    });
  } catch (err) {
    console.error("Google sign-up error:", err);

    setError(
      err?.message ||
        "Google sign-up could not be started. Please try again."
    );

    setLoading(false);
  }
}


  return (
    <AuthLayout subtitle="Create your account">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B1F3A]">
            Create account
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Join UNIQUECO for a simpler shopping experience.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5Z" />
            <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.6 3-2.3 5.5-4.8 7.2l7.7 6C43.8 38.1 46.1 31.8 46.1 24.5Z" />
            <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1Z" />
            <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.7-6c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4-13.5-9.5l-7.9 6.1C6.5 42.6 14.6 48 24 48Z" />
          </svg>
          {loading ? "Please wait..." : "Sign up with Google"}
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">OR USE YOUR DETAILS</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-name" className="mb-2 block text-sm font-semibold text-slate-700">
              Full name
            </label>
            <div className="relative">
              <UserRound className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={updateField}
                placeholder="Enter your full name"
                required
                className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-2 block text-sm font-semibold text-slate-700">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={updateField}
                placeholder="you@example.com"
                required
                className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-phone" className="mb-2 block text-sm font-semibold text-slate-700">
              Phone number
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="signup-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={updateField}
                placeholder="+234 801 234 5678"
                required
                className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-2 block text-sm font-semibold text-slate-700">
              Create password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={form.password}
                onChange={updateField}
                placeholder="At least 8 characters"
                minLength={8}
                required
                className="h-12 w-full rounded-xl border border-slate-300 px-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:ring-4 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Use at least 8 characters. Never reuse a password you use elsewhere.
            </p>
          </div>

          <label className="flex items-start gap-3 text-sm leading-5 text-slate-600">
            <input
              name="terms"
              type="checkbox"
              checked={form.terms}
              onChange={updateField}
              className="mt-1 size-4 accent-[#155EEF]"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-semibold text-[#155EEF] hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy-policy" className="font-semibold text-[#155EEF] hover:underline">
                Privacy Policy
              </Link>.
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-blue-50 p-3 text-sm leading-5 text-[#155EEF]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-xl bg-[#155EEF] text-sm font-bold text-white transition hover:bg-[#104AC5] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/signin" className="font-bold text-[#155EEF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
