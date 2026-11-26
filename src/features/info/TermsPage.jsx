import { Link } from "react-router";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileText,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";

const sections = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    icon: CheckCircle2,
    content: [
      "By accessing or using UNIQUECO, you agree to these Terms & Conditions and any policies referenced on this page.",
      "If you do not agree with these terms, please do not use our website or place an order.",
    ],
  },
  {
    id: "account",
    title: "2. Customer Accounts",
    icon: UserRound,
    content: [
      "You are responsible for providing accurate information when creating an account or placing an order.",
      "Keep your login credentials private and notify us if you believe your account has been accessed without permission.",
      "We may restrict or suspend access when necessary to protect customers, our store, or our services, subject to applicable law.",
    ],
  },
  {
    id: "products",
    title: "3. Products, Prices and Availability",
    icon: ShoppingBag,
    content: [
      "We aim to display accurate product descriptions, images, prices, and stock information. However, colours and appearance may vary depending on your screen.",
      "Product availability and prices may change. Changes will not automatically alter an order that we have already accepted, except where permitted by law.",
      "If a product listing contains a significant error or an item becomes unavailable, we will contact you where reasonably possible to discuss the next steps.",
    ],
  },
  {
    id: "orders",
    title: "4. Orders and Order Confirmation",
    icon: Package,
    content: [
      "Submitting an order is a request to purchase the selected products. An order confirmation message does not necessarily mean that the order has been dispatched.",
      "We may need to review, decline, or cancel an order in situations such as suspected fraud, incorrect pricing, stock problems, or delivery limitations.",
      "If payment has already been collected for an order that we cancel, we will address any applicable refund in accordance with our refund policy and applicable law.",
    ],
  },
  {
    id: "payments",
    title: "5. Payments",
    icon: CreditCard,
    content: [
      "UNIQUECO may offer payment methods displayed during checkout, including online payments and Cash on Delivery where available.",
      "Online payments may be processed through a third-party payment provider. Their own terms and privacy practices may also apply.",
      "For Cash on Delivery orders, payment is due according to the instructions provided when the order is delivered.",
      "Do not send your card PIN, password, or other confidential payment credentials to anyone claiming to represent UNIQUECO.",
    ],
  },
  {
    id: "delivery",
    title: "6. Shipping and Delivery",
    icon: Package,
    content: [
      "Delivery options, fees, and estimated delivery times will be shown or communicated where available.",
      "Delivery estimates are not guaranteed unless explicitly stated. Delays may occur because of courier operations, weather, public holidays, or other circumstances outside our reasonable control.",
      "Please provide a complete and accurate delivery address and contact number to help us deliver your order successfully.",
      "Read our Shipping Policy for additional delivery information.",
    ],
    link: {
      label: "Read Shipping Policy",
      to: "/shipping",
    },
  },
  {
    id: "returns",
    title: "7. Returns, Exchanges and Refunds",
    icon: ShieldCheck,
    content: [
      "Return eligibility, exchange arrangements, and refunds are subject to our Returns & Refunds Policy and applicable consumer-protection laws.",
      "Please review the return conditions and contact our support team before sending an item back.",
      "Nothing in these terms is intended to remove any consumer rights that cannot legally be excluded.",
    ],
    link: {
      label: "Read Returns Policy",
      to: "/returns",
    },
  },
  {
    id: "conduct",
    title: "8. Acceptable Use",
    icon: ShieldCheck,
    content: [
      "You agree not to use our website for unlawful activities, fraudulent orders, unauthorised access, or attempts to disrupt the website or its services.",
      "You must not knowingly submit false information, interfere with other customers' use of the store, or misuse our content.",
    ],
  },
  {
    id: "intellectual-property",
    title: "9. Intellectual Property",
    icon: FileText,
    content: [
      "Unless otherwise stated, the UNIQUECO name, branding, website design, text, and original content are owned by or used with permission by their respective rights holders.",
      "You may browse the website and use it for personal shopping. You must not reproduce, distribute, or commercially exploit protected content without the required permission.",
    ],
  },
  {
    id: "liability",
    title: "10. Liability and Website Availability",
    icon: ShieldCheck,
    content: [
      "We work to keep UNIQUECO available and accurate, but we cannot promise that the website will always be uninterrupted, error-free, or free from every security risk.",
      "To the extent permitted by applicable law, UNIQUECO is not responsible for indirect losses arising from your use of the website. This does not exclude liability that cannot legally be excluded.",
    ],
  },
  {
    id: "privacy",
    title: "11. Privacy",
    icon: UserRound,
    content: [
      "Our Privacy Policy explains how personal information may be collected, used, and protected when you use UNIQUECO.",
      "By using the website, you acknowledge that you have had the opportunity to review that policy.",
    ],
    link: {
      label: "Read Privacy Policy",
      to: "/privacy-policy",
    },
  },
  {
    id: "changes",
    title: "12. Changes to These Terms",
    icon: FileText,
    content: [
      "We may update these terms as our store, services, or legal requirements change.",
      "The updated version will be published on this page with a revised effective date where appropriate. Your continued use of the website after an update is subject to applicable law.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] pb-16">
      {/* Hero */}
      <section className="bg-[#0B1F3A] px-4 py-12 text-white sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-white/75 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <FileText size={29} />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-300">
            Legal Information
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:mt-5 sm:text-lg">
            Please read these terms carefully to understand the conditions
            that apply when you browse UNIQUECO, create an account, or place
            an order.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span className="rounded-full border border-white/20 px-3 py-1.5">
              UNIQUECO
            </span>
            <span>Effective date: October 21, 2026</span>
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        {/* Contents navigation */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-4 text-base font-bold text-[#0B1F3A]">
            On this page
          </h2>

          <nav
             aria-label="Terms sections"
             className="max-h-64 space-y-1 overflow-y-auto lg:max-h-none lg:overflow-visible"
           >
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-[#155EEF]"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Terms sections */}
        <div className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-1 shrink-0 text-[#155EEF]"
                size={22}
              />
              <div>
                <h2 className="font-bold text-[#0B1F3A]">
                  Important information
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  These terms are a starting template for UNIQUECO. Before
                  launching the store, make sure they accurately reflect your
                  actual business operations, payment arrangements, delivery
                  practices, and customer policies.
                </p>
              </div>
            </div>
          </section>

          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-7"
              >
                <div className="mb-4 flex items-start gap-2 sm:gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                    <Icon size={20} />
                  </div>

                  <h2 className="pt-2 text-lg font-bold text-[#0B1F3A] sm:text-xl">
                    {section.title}
                  </h2>
                </div>

                <div className="space-y-3 pl-0 text-sm leading-7 text-slate-600 sm:pl-[52px] sm:text-base">
                  {section.content.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}

                  {section.link && (
                    <Link
                      to={section.link.to}
                      className="inline-flex items-center gap-2 pt-1 font-semibold text-[#155EEF] transition hover:text-blue-800"
                    >
                      {section.link.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </section>
            );
          })}

          {/* Contact support */}
          <section className="rounded-2xl bg-[#0B1F3A] p-5 text-white sm:p-8">
            <h2 className="text-xl font-bold sm:text-2xl">
              Have questions about these terms?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
              If you need clarification about an order or these conditions,
              contact the UNIQUECO support team.
            </p>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] transition hover:bg-slate-100"
            >
              Contact Us
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}