import { Link } from "react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Clock,
  Package,
  ShieldCheck,
  Wallet,
} from "lucide-react";

const returnSteps = [
  {
    number: "01",
    title: "Contact our support team",
    description:
      "Visit our Contact Us page and provide your order number, the product you want to return, and a clear explanation of the issue.",
  },
  {
    number: "02",
    title: "Wait for return instructions",
    description:
      "Our team can review your request and explain the applicable return requirements before you send any item back.",
  },
  {
    number: "03",
    title: "Prepare the product",
    description:
      "Keep the product, accessories, packaging, and any included documentation together where possible. Follow the instructions provided by our support team.",
  },
  {
    number: "04",
    title: "Receive an update",
    description:
      "After your request has been reviewed, our team will explain the next steps and provide an update on any eligible refund or replacement.",
  },
];

const importantNotes = [
  "Contact us as soon as possible if you receive an incorrect, damaged, or defective item.",
  "Keep your order confirmation and order number for reference.",
  "Product condition, packaging, product type, and the circumstances of the request may affect eligibility.",
  "Do not send a product back before confirming the return instructions with our support team.",
];

export default function ReturnsPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#155EEF]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
              <ArrowLeftRight className="h-4 w-4" />
              Customer care
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
              Returns & Refunds
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:mt-5 sm:text-lg sm:leading-8">
              Need help with a purchase? Find out how to contact us about a
              return, a damaged item, or a possible refund.
            </p>

            <Link
              to="/contact"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3.5 font-semibold text-white transition hover:bg-blue-600"
            >
              Request Return Assistance
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-[#155EEF]">
            <ShieldCheck className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
            We're here to help
          </h2>

          <p className="mt-4 leading-8 text-slate-600">
            If something isn't right with your order, contact our support
            team with the details. We'll help you understand the next steps
            based on the product and the applicable return policy.
          </p>
        </div>

        {/* Information cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
              <Package className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-lg font-bold">Return Requests</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Tell us which product you want to return, your order number,
              and why you are requesting a return.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-lg font-bold">Damaged or Incorrect Items</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Contact us promptly if your item arrives damaged, defective,
              or different from what you ordered. Include photos if possible.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
              <Wallet className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-lg font-bold">Refund Requests</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Refund eligibility and the processing method depend on the
              circumstances of the order and the original payment method.
            </p>
          </article>
        </div>
      </section>

      {/* Process */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              The Process
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              How to request a return
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Follow these general steps to help us review your request.
            </p>
          </div>

          <div className="mx-auto mt-10 grid max-w-4xl gap-5 sm:grid-cols-2">
            {returnSteps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-[#F5F7FB] p-5 sm:p-6"
              >
                <span className="text-sm font-bold tracking-wider text-[#155EEF]">
                  STEP {step.number}
                </span>
                <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Important notes */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              Before You Request a Return
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight">
              Important information
            </h2>
            <p className="mt-4 leading-8 text-slate-600">
              Preparing the right information helps our team understand your
              issue and guide you through the appropriate process.
            </p>
          </div>

          <div className="space-y-4">
            {importantNotes.map((note) => (
              <div key={note} className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-[#155EEF]" />
                <p className="leading-7 text-slate-600">{note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 rounded-3xl bg-[#0B1F3A] p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <CircleHelp className="h-6 w-6 text-blue-300" />
              </div>
              <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
                Have a question about your order?
              </h2>
              <p className="mt-3 leading-7 text-slate-300">
                Contact our support team for help with return requests,
                damaged products, and refund enquiries.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
              >
                Contact Us
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/faqs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                Read FAQs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
