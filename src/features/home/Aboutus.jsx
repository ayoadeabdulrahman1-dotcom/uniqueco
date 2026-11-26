
import { Link } from "react-router";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Shop with Confidence",
    description: "A simple and reliable shopping experience.",
  },
  {
    icon: BadgeCheck,
    title: "Quality Choices",
    description: "Discover products for everyday needs.",
  },
  {
    icon: Truck,
    title: "Convenient Shopping",
    description: "Browse from the comfort of home.",
  },
  {
    icon: HeartHandshake,
    title: "Customer First",
    description: "Your shopping experience matters to us.",
  },
];

export default function AboutUniqueCo() {
  return (
    <section className="bg-white px-3 py-8 sm:px-6 sm:py-12 md:px-8 md:py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
        {/* Brand introduction */}
        <div className="rounded-2xl bg-[#EAF1FF] p-5 sm:p-8 md:p-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#155EEF] sm:text-sm">
            Get to know us
          </p>

          <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
            Shopping made simpler.
            <span className="text-[#155EEF]"> Life made better.</span>
          </h2>

          <p className="mt-4 text-sm leading-6 text-slate-600 sm:mt-6 sm:text-base sm:leading-7">
            UNIQUECO brings everyday shopping categories together in one
            convenient place. Explore electronics, fashion, home essentials,
            and more while discovering products that suit your needs.
          </p>

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:mt-4 sm:text-base sm:leading-7">
            Our goal is to make online shopping straightforward, convenient,
            and customer-focused.
          </p>

          <Button
            asChild
            className="mt-5 h-10 rounded-lg bg-[#155EEF] text-white hover:bg-[#1048C7] sm:mt-7 sm:h-11"
          >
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
          </Button>
        </div>

        {/* Brand benefits */}
        <div>
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#155EEF] sm:text-sm">
              The UNIQUECO difference
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-[#0B1F3A] sm:text-2xl">
              Shopping with you in mind
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="min-w-0 rounded-xl border border-blue-100 bg-[#F5F8FF] p-3 transition-colors hover:border-blue-300 sm:rounded-2xl sm:p-5"
                >
                  <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-white text-[#155EEF] shadow-sm sm:size-11 sm:rounded-xl">
                    <Icon className="size-5 sm:size-6" />
                  </div>

                  <h4 className="text-xs font-bold leading-5 text-[#0B1F3A] sm:text-base">
                    {benefit.title}
                  </h4>

                  <p className="mt-1 text-[10px] leading-4 text-slate-600 sm:text-sm sm:leading-6">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
