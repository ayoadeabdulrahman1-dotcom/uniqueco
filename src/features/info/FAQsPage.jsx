import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  ChevronDown,
  CircleHelp,
  CreditCard,
  Package,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

const faqSections = [
  {
    title: "Orders & Shopping",
    icon: Package,
    questions: [
      {
        question: "How do I place an order?",
        answer:
          "Browse our categories or search for a product, open its details, choose the quantity you want, and add it to your cart. When you're ready, proceed to checkout, enter your delivery details, and select an available payment method.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "Please contact our support team as soon as possible with your order number. Changes or cancellations depend on the current status of your order and whether it has already been processed or shipped.",
      },
      {
        question: "How can I view my orders?",
        answer:
          "Sign in to your UNIQUECO account and visit your Orders page to review available order information. If you need help with a specific order, contact our support team.",
      },
    ],
  },
  {
    title: "Payments",
    icon: CreditCard,
    questions: [
      {
        question: "What payment methods can I use?",
        answer:
          "Available payment methods are displayed during checkout. Cash on Delivery may be available for eligible orders. Online payment options depend on which payment services are currently enabled on UNIQUECO.",
      },
      {
        question: "Is it safe to shop on UNIQUECO?",
        answer:
          "We aim to provide a safe shopping experience. Always check that you are using the official UNIQUECO website, protect your account credentials, and never share your password or one-time verification codes with anyone.",
      },
    ],
  },
  {
    title: "Shipping & Delivery",
    icon: Truck,
    questions: [
      {
        question: "How long does delivery take?",
        answer:
          "Delivery time depends on your delivery location, product availability, and order processing. Check the shipping information provided during checkout and contact our support team if you need an update.",
      },
      {
        question: "How much does delivery cost?",
        answer:
          "Any applicable delivery fee should be displayed during checkout before you place your order. Fees may depend on your location and the delivery options available.",
      },
      {
        question: "Can I change my delivery address?",
        answer:
          "Contact our support team as soon as possible if you need to change your address. An address change may not be possible after your order has been dispatched.",
      },
    ],
  },
  {
    title: "Returns & Refunds",
    icon: RotateCcw,
    questions: [
      {
        question: "Can I return a product?",
        answer:
          "Returns depend on the product, its condition, and the applicable return policy. Please read our Returns & Refunds page before requesting a return.",
      },
      {
        question: "How do I request a refund?",
        answer:
          "Contact our support team with your order number and an explanation of the issue. If your request qualifies under the applicable policy, our team will guide you through the next steps.",
      },
    ],
  },
  {
    title: "Accounts & Security",
    icon: ShieldCheck,
    questions: [
      {
        question: "Do I need an account to shop?",
        answer:
          "Some browsing features may be available without signing in. Creating an account helps you access account-related features such as your profile, wishlist, and order history when those features are available.",
      },
      {
        question: "What should I do if I forget my password?",
        answer:
          "Visit the sign-in page and select the Forgot Password option. Follow the instructions provided to recover access to your account.",
      },
    ],
  },
];

function FAQItem({ question, answer, isOpen, onToggle }) {
  return (
    <div className="border-b border-slate-200 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 py-4 text-left sm:gap-4 sm:py-5"
      >
        <span className="font-semibold text-[#0B1F3A] transition-colors hover:text-[#155EEF]">
          {question}
        </span>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-[#155EEF] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="pb-4 pr-2 text-sm leading-7 text-slate-600 sm:pb-5 sm:pr-6 sm:text-base">
          {answer}
        </div>
      )}
    </div>
  );
}

export default function FAQsPage() {
  const [openQuestions, setOpenQuestions] = useState([]);

  const toggleQuestion = (question) => {
    setOpenQuestions((current) =>
      current.includes(question)
        ? current.filter((item) => item !== question)
        : [...current, question]
    );
  };

  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      {/* Hero */}
      <section className="bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <CircleHelp className="h-7 w-7 text-blue-300" />
            </div>

            <h1 className="mt-5 text-2xl font-bold tracking-tight sm:mt-6 sm:text-5xl">
              Frequently Asked Questions
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:mt-5 sm:text-base sm:leading-8">
              Have a question about shopping with UNIQUECO? Find answers to
              common questions about orders, payments, delivery, returns, and
              your account.
            </p>

            <Link
              to="/"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-6">
          {faqSections.map((section) => {
            const Icon = section.icon;

            return (
              <section
                key={section.title}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 shadow-sm sm:px-7"
              >
                <div className="flex items-center gap-3 border-b border-slate-100 py-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <h2 className="text-lg font-bold sm:text-xl">
                    {section.title}
                  </h2>
                </div>

                <div>
                  {section.questions.map((item) => (
                    <FAQItem
                      key={item.question}
                      question={item.question}
                      answer={item.answer}
                      isOpen={openQuestions.includes(item.question)}
                      onToggle={() => toggleQuestion(item.question)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Contact Support */}
        <div className="mt-10 rounded-2xl bg-blue-50 p-6 text-center sm:p-8">
          <h2 className="text-xl font-bold sm:text-2xl">
            Still have questions?
          </h2>

          <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-600">
            If you need more help, our contact page is the next place to go.
            Send us your question and include your order number when relevant.
          </p>

          <Link
            to="/contact"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
          >
            Contact Us
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
