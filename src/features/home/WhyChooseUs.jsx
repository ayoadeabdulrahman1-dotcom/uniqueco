import {
  ShieldCheck,
  Wallet,
  ShoppingCart,
  Headset,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router";

const features = [
  {
    icon: Wallet,
    title: "Great Value",
    description: "Find products for your budget.",
  },
  {
    icon: ShoppingCart,
    title: "Easy Shopping",
    description: "Discover products with ease.",
  },
  {
    icon: ShieldCheck,
    title: "Shop with Confidence",
    description: "A shopping experience you can trust.",
  },
  {
    icon: Headset,
    title: "Here to Help",
    description: "Support when you need assistance.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-white px-3 py-8 sm:px-6 sm:py-12 md:px-8 md:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Compact marketplace heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2">
              <BadgeCheck className="size-5 text-[#155EEF]" />
              <p className="text-xs font-bold uppercase tracking-wider text-[#155EEF] sm:text-sm">
                The UNIQUECO difference
              </p>
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
              Why shop with us?
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Shopping made simpler for you.
            </p>
          </div>
           
<Link
  to="/about"
  className="inline-flex !flex-row !flex-nowrap items-center justify-center gap-1.5 rounded-lg bg-[#155EEF] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:text-sm"
>
  <span className="inline-block whitespace-nowrap">Learn more</span>
  <ArrowRight
    className="!block !h-4 !w-4 shrink-0"
    aria-hidden="true"
  />
</Link>

        </div>

        {/* Benefits grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex min-w-0 items-start gap-2 rounded-xl border border-blue-100 bg-[#F5F8FF] p-3 transition-colors hover:border-blue-300 sm:gap-3 sm:rounded-2xl sm:p-5"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#155EEF] shadow-sm sm:size-12 sm:rounded-xl">
                  <Icon className="size-5 sm:size-6" strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xs font-bold leading-5 text-[#0B1F3A] sm:text-base">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-600 sm:text-sm sm:leading-6">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
