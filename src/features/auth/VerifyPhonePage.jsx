
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import AuthLayout from "./AuthLayout";
import { Button } from "@/components/ui/button";

export default function VerifyPhonePage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [phone, setPhone] = useState(location.state?.phone || "");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("phone");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    setIsSubmitting(true);

    // Demo mode: no SMS provider is connected.
    await new Promise((resolve) => setTimeout(resolve, 600));

    setStep("code");
    setMessage(
      "Demo mode: no SMS was sent. Real phone verification requires an SMS authentication provider."
    );
    setIsSubmitting(false);
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(code)) {
      setError("Enter a six-digit verification code.");
      return;
    }

    setError(
      "Phone verification is not connected yet. This demo cannot verify a real code."
    );
  };

  return (
    <AuthLayout>
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/signup"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to sign up
        </Link>

        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <ShieldCheck size={27} />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Verify your phone
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Verify your phone number to help secure your UNIQUECO account.
        </p>

        {message && (
          <p
            role="status"
            className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-800"
          >
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm leading-6 text-red-600">
            {error}
          </p>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendCode} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone number
              </label>

              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+234 800 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-blue-600 py-6 text-white hover:bg-blue-700"
            >
              {isSubmitting ? "Please wait..." : "Send verification code"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="verification-code"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Six-digit verification code
              </label>

              <input
                id="verification-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-xl tracking-[0.5em] outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-6 text-white hover:bg-blue-700"
            >
              Verify phone
            </Button>

            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setCode("");
                setMessage("");
                setError("");
              }}
              className="w-full text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              Change phone number
            </button>
          </form>
        )}

        <p className="mt-7 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            to="/signin"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
