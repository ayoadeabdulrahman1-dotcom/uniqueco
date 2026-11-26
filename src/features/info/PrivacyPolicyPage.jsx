import { Link } from "react-router";
import {
  ArrowRight,
  Bell,
  Cookie,
  Database,
  Eye,
  FileText,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const sections = [
  {
    id: "information",
    icon: Database,
    title: "1. Information We May Collect",
    paragraphs: [
      "Depending on the features you use, UNIQUECO may collect information you provide, such as your name, email address, phone number, delivery address, account details, and messages sent to customer support.",
      "When you place an order, information about the products ordered, delivery details, order status, and payment status may be processed to help manage your purchase.",
      "Technical information, such as browser details and basic usage data, may also be collected where necessary for website operation, security, and improvement.",
    ],
  },
  {
    id: "usage",
    icon: Eye,
    title: "2. How We Use Your Information",
    paragraphs: [
      "We may use relevant information to create and manage accounts, process orders, coordinate delivery, provide customer support, maintain wishlists, and respond to enquiries.",
      "Information may also be used to protect the website, investigate suspected misuse, resolve disputes, and improve the shopping experience.",
      "We will seek any consent required by applicable law before using personal information for purposes that require consent, such as certain marketing communications.",
    ],
  },
  {
    id: "payments",
    icon: ShieldCheck,
    title: "3. Payments and Transactions",
    paragraphs: [
      "When online payments are enabled, payment processing may be handled by a third-party payment provider. That provider may process transaction information under its own privacy and security practices.",
      "UNIQUECO should not store complete payment card details unless a lawful, appropriately secured payment arrangement specifically requires it. Payment credentials should be handled by the relevant payment provider.",
      "Order records may contain transaction references and payment statuses needed to manage purchases and resolve payment enquiries.",
    ],
  },
  {
    id: "sharing",
    icon: UserRound,
    title: "4. When Information May Be Shared",
    paragraphs: [
      "Information may be shared with service providers when necessary to operate UNIQUECO, such as hosting providers, authentication services, payment processors, delivery partners, and customer support tools.",
      "Only information reasonably needed for the relevant service should be shared. Service providers may process information according to their contractual obligations and applicable laws.",
      "Information may also be disclosed where required by law or where reasonably necessary to protect users, the business, or the security of the website.",
    ],
  },
  {
    id: "security",
    icon: LockKeyhole,
    title: "5. Data Security and Retention",
    paragraphs: [
      "We aim to use reasonable technical and organisational safeguards to protect personal information against unauthorised access, loss, misuse, or disclosure.",
      "No online service can guarantee absolute security. Customers should protect their passwords, avoid sharing verification codes, and contact us if they suspect unauthorised account activity.",
      "Information should be retained only for as long as reasonably necessary for the purposes described in this policy, including legitimate business needs and applicable legal requirements.",
    ],
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "6. Cookies and Local Storage",
    paragraphs: [
      "UNIQUECO may use browser storage or similar technologies to support website functionality, such as remembering cart items, wishlist selections, and certain preferences.",
      "These technologies may store information on your device. Clearing your browser storage may remove locally saved shopping information.",
      "If analytics, advertising, or other optional tracking technologies are introduced, their use should be explained and any required consent obtained.",
    ],
  },
  {
    id: "rights",
    icon: FileText,
    title: "7. Your Privacy Choices and Rights",
    paragraphs: [
      "Depending on applicable law, you may have rights to request access to, correction of, deletion of, or restrictions on the use of your personal information. You may also have the right to object to certain processing or withdraw consent where processing relies on consent.",
      "You can contact UNIQUECO to ask a privacy question or make a request. We may need to verify your identity before acting on a request.",
      "Some information may need to be retained where required by law or necessary to resolve a legitimate dispute.",
    ],
  },
  {
    id: "third-parties",
    icon: ShieldCheck,
    title: "8. Third-Party Services and Links",
    paragraphs: [
      "Our website may link to or use third-party services. Those services may have their own privacy policies and data-handling practices.",
      "We encourage you to review the relevant provider's privacy information before using its services. UNIQUECO cannot independently guarantee the privacy practices of external websites.",
    ],
  },
  {
    id: "children",
    icon: UserRound,
    title: "9. Children's Privacy",
    paragraphs: [
      "UNIQUECO is intended for people who can lawfully use an online shopping service. If you believe a child has provided personal information inappropriately, contact us so the matter can be reviewed.",
    ],
  },
  {
    id: "changes",
    icon: Bell,
    title: "10. Changes to This Policy",
    paragraphs: [
      "We may update this Privacy Policy when our services, data practices, or legal obligations change. The updated version will be published on this page with a revised effective date.",
      "Please review this page periodically to stay informed about how information is handled.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#155EEF]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
              <ShieldCheck className="h-4 w-4" />
              Your privacy matters
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
              Privacy Policy
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:mt-5 sm:text-lg sm:leading-8">
              Learn what personal information UNIQUECO may collect, how it
              may be used, and the choices you may have regarding your data.
            </p>

            <p className="mt-5 text-sm text-slate-400">
              Effective date: October 21, 2026
            </p>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-7">
          <div className="flex items-start gap-2 sm:gap-3">
            <LockKeyhole className="mt-1 h-6 w-6 shrink-0 text-[#155EEF]" />
            <div>
              <h2 className="text-lg font-bold">About this policy</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                This page is a starter privacy policy for UNIQUECO. The
                information below describes general intended practices and
                must be checked against the website's actual data collection,
                Appwrite configuration, payment integrations, and applicable
                privacy laws before the website launches.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Policy Content */}
      <section className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="space-y-4 sm:space-y-5">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold sm:text-xl">
                      {section.title}
                    </h2>

                    <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
                      {section.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Privacy contact */}
        <div className="mt-8 rounded-3xl bg-[#0B1F3A] p-5 text-white sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
            <Mail className="h-6 w-6 text-blue-300" />
          </div>

          <h2 className="mt-5 text-2xl font-bold">
            Questions about your privacy?
          </h2>

          <p className="mt-3 max-w-2xl leading-7 text-slate-300">
            Contact UNIQUECO if you have questions about this policy or want
            to make a privacy-related request.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
