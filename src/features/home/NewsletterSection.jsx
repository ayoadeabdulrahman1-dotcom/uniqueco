import { useState } from "react";
import { Mail, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToNewsletter } from "@/lib/actions";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  
async function handleSubmit(event) {
  event.preventDefault();

  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail) {
    setMessage("Please enter your email address.");
    setIsSubscribed(false);
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(trimmedEmail)) {
    setMessage("Please enter a valid email address.");
    setIsSubscribed(false);
    return;
  }

  try {
  setIsSubmitting(true);

  await subscribeToNewsletter(trimmedEmail);

  setMessage("Thanks for subscribing to UNIQUECO updates!");
  setIsSubscribed(true);
  setEmail("");
} catch (error) {
  setMessage(error.message || "Subscription failed. Please try again.");
  setIsSubscribed(false);
} finally {
  setIsSubmitting(false);
}
}


  return (
    <section className="bg-[#F5F7FB] px-3 py-6 sm:px-6 sm:py-16 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#155EEF] px-4 py-6 text-white sm:rounded-3xl sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        <div className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full border border-white/15 sm:size-64" />
        <div className="pointer-events-none absolute -bottom-28 right-10 size-56 rounded-full border border-white/15 sm:size-72" />

        <div className="relative grid items-center gap-4 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Text */}
          <div className="min-w-0">
            <div className="mb-4 hidden size-12 items-center justify-center rounded-xl bg-white/15 sm:flex">
              <Mail className="size-6" />
            </div>

            <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-blue-100 sm:mb-2 sm:text-sm">
              Stay in the loop
            </p>

            <h2 className="max-w-xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl md:text-4xl lg:text-5xl">
              Good finds.
              <span className="block text-blue-100">Great updates.</span>
            </h2>

            <p className="mt-2 max-w-lg text-xs leading-5 text-blue-50 sm:mt-5 sm:text-base sm:leading-7">
              Get the latest product highlights, new arrivals, shopping
              inspiration, and special offers from UNIQUECO.
            </p>

            <div className="mt-5 hidden items-center gap-2 text-sm font-medium text-blue-100 lg:flex">
              <CheckCircle2 className="size-4 shrink-0" />
              Useful updates, delivered to your inbox
            </div>
          </div>

          {/* Form: plain on mobile, white card on desktop */}
          <div className="min-w-0 lg:rounded-2xl lg:border lg:border-white/60 lg:bg-white lg:p-7 lg:text-[#17243B] lg:shadow-xl">
            <h3 className="hidden text-xl font-bold lg:block">
              Join our newsletter
            </h3>

            <p className="mt-1.5 hidden text-sm leading-6 text-slate-500 lg:block">
              Be among the first to hear about what's new.
            </p>

            <form onSubmit={handleSubmit} className="lg:mt-6">
              <label
                htmlFor="newsletter-email"
                className="sr-only text-sm font-semibold text-[#0B1F3A] lg:not-sr-only lg:mb-2 lg:block"
              >
                Email address
              </label>

              <div className="flex gap-2 lg:flex-col lg:gap-4">
                <Input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                    setIsSubscribed(false);
                  }}
                  autoComplete="email"
                  aria-describedby="newsletter-message"
                  className="h-11 min-w-0 flex-1 rounded-lg border-0 bg-white px-3 text-sm text-[#17243B] placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-white lg:border lg:border-slate-200 lg:focus-visible:ring-[#155EEF]"
                />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 shrink-0 rounded-lg bg-[#0B1F3A] px-4 text-sm font-semibold text-white hover:bg-[#08162A] lg:w-full lg:bg-[#155EEF] lg:hover:bg-[#1048C7]"
                >
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                  <ArrowRight className="ml-1.5 hidden size-4 lg:block" />
                </Button>
              </div>

              {message && (
                <div
                  id="newsletter-message"
                  role="status"
                  aria-live="polite"
                  className={`mt-3 flex items-start gap-2 text-sm font-medium ${
                    isSubscribed
                      ? "text-green-300 lg:text-green-600"
                      : "text-red-200 lg:text-destructive"
                  }`}
                >
                  {isSubscribed && (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  )}
                  <span>{message}</span>
                </div>
              )}

              <p className="mt-3 text-[11px] leading-4 text-blue-100 lg:mt-4 lg:text-center lg:text-xs lg:leading-5 lg:text-slate-500">
                By subscribing, you agree to receive updates from UNIQUECO.
                You can unsubscribe at any time.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}