import { Link } from "react-router";
import {
  ArrowRight,
  Clock,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
  CreditCard,
  CircleHelp,
} from "lucide-react";

const shippingSections = [
  {
    icon: Package,
    title: "Order Processing",
    description:
      "After placing an order, review your order details and keep your order number for reference. Processing time may vary depending on product availability and order requirements.",
  },
  {
    icon: Truck,
    title: "Delivery Times",
    description:
      "Delivery times depend on your delivery location, product availability, and the time needed to process your order. Check any delivery estimate displayed during checkout before completing your purchase.",
  },
  {
    icon: CreditCard,
    title: "Shipping Fees",
    description:
      "Applicable delivery fees are shown during checkout before you confirm your order. The final fee may depend on your delivery location and the available delivery options.",
  },
  {
    icon: MapPin,
    title: "Delivery Address",
    description:
      "Enter a complete and accurate delivery address, including your state, city, street, and a contact phone number. Incorrect or incomplete details may delay delivery.",
  },
  {
    icon: Clock,
    title: "Delivery Updates",
    description:
      "Keep your order number and contact details available in case our support team needs to reach you. If your order appears delayed, contact us for assistance.",
  },
  {
    icon: ShieldCheck,
    title: "Receiving Your Order",
    description:
      "Please check your delivered items when you receive them. If an item is missing, incorrect, or damaged, contact our support team and include your order number and relevant details.",
  },
];

const deliveryTips = [
  "Double-check your phone number and delivery address before placing your order.",
  "Review the delivery fee and any estimated delivery information shown at checkout.",
  "Keep your order number available when contacting customer support.",
  "Contact us promptly if you need help with an order that has not arrived.",
];

export default function ShippingPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#155EEF]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
              <Truck className="h-4 w-4" />
              Delivery information
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:mt-6 sm:text-5xl lg:text-6xl">
              Shipping Information
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:mt-5 sm:text-lg sm:leading-8">
              Everything you need to know about order processing, delivery
              estimates, shipping fees, and receiving your UNIQUECO purchases.
            </p>

            <Link
              to="/categories"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3.5 font-semibold text-white transition hover:bg-blue-600"
            >
              Explore Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-[#155EEF]">
            <Package className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
            Your order, from checkout to delivery
          </h2>

          <p className="mt-4 leading-8 text-slate-600">
            We want you to know what to expect when shopping with UNIQUECO.
            Please review the delivery details displayed during checkout,
            because availability, fees, and estimated delivery times can vary.
          </p>
        </div>

        {/* Information Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shippingSections.map((section) => {
            const Icon = section.icon;

            return (
              <article
                key={section.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-bold">{section.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {section.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Helpful Delivery Tips */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              Before You Order
            </span>

            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Help your delivery go smoothly
            </h2>

            <p className="mt-4 leading-8 text-slate-600">
              A few simple checks can help prevent avoidable delivery delays
              and make it easier for us to assist you if something goes wrong.
            </p>
          </div>

          <div className="space-y-4">
            {deliveryTips.map((tip) => (
              <div key={tip} className="flex items-start gap-3">
                <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#155EEF]">
                  <ShieldCheck className="h-4 w-4" />
                </div>

                <p className="leading-7 text-slate-600">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-5 rounded-3xl bg-[#0B1F3A] p-5 text-white sm:gap-6 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <CircleHelp className="h-6 w-6 text-blue-300" />
            </div>

            <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
              Need help with a delivery?
            </h2>

            <p className="mt-3 leading-7 text-slate-300">
              If you have a question about your order, delivery address, or
              an unexpected delay, visit our contact page for assistance.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/faqs"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Read FAQs
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
