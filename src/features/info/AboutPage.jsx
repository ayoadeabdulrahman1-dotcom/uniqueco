import { Link } from "react-router";
import {
  ArrowRight,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Users,
  Target,
  Eye,
} from "lucide-react";

const values = [
  {
    icon: ShoppingBag,
    title: "Quality & Variety",
    description:
      "Explore a wide selection of products across technology, fashion, home essentials, beauty, sports, and more.",
  },
  {
    icon: Heart,
    title: "Customer First",
    description:
      "We aim to make every shopping experience simple, convenient, and enjoyable, from browsing to delivery.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "We believe customers deserve clear product information, transparent policies, and dependable support.",
  },
  {
    icon: Sparkles,
    title: "Everyday Convenience",
    description:
      "Discover products for your everyday needs in one convenient online shopping destination.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1F3A]">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#155EEF]/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-[#155EEF]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
              <Sparkles className="h-4 w-4" />
              Get to know us
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:mt-6 sm:text-5xl lg:text-6xl">
              Shopping made
              <span className="block text-blue-300">
                simple for everyone.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:mt-6 sm:text-lg sm:leading-8">
              Welcome to UNIQUECO, your everyday shopping destination.
              Discover products across technology, fashion, home essentials,
              beauty, sports, and more, all in one convenient place.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/categories"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-6 py-3.5 font-semibold text-white transition hover:bg-blue-600"
              >
                Explore Categories
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              Our Story
            </span>

            <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
              One destination for your everyday needs
            </h2>

            <div className="mt-6 space-y-4 text-base leading-8 text-slate-600">
              <p>
                UNIQUECO is an online shopping destination designed to make
                discovering everyday products easier and more convenient.
              </p>

              <p>
                From electronics and fashion to home and living essentials,
                beauty products, sports equipment, and more, our goal is to
                bring a variety of shopping choices together in one place.
              </p>

              <p>
                We want you to spend less time searching across different
                stores and more time finding products that suit your needs,
                preferences, and budget.
              </p>
            </div>

            <Link
              to="/categories"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-[#155EEF] hover:gap-3"
            >
              Find your next favorite product
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-gradient-to-br from-blue-100 via-white to-blue-200 p-6 sm:p-10">
              <div className="rounded-2xl bg-white p-6 shadow-xl shadow-blue-900/5 sm:p-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#155EEF]">
                  <ShoppingBag className="h-7 w-7" />
                </div>

                <h3 className="mt-6 text-2xl font-bold">
                  Welcome to UNIQUECO
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  Your everyday shopping destination, bringing different
                  product categories together for a more convenient shopping
                  experience.
                </p>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  {[
                    "Electronics",
                    "Fashion",
                    "Home & Living",
                    "Beauty",
                    "Sports",
                    "And more",
                  ].map((category) => (
                    <div
                      key={category}
                      className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-sm font-medium text-slate-700"
                    >
                      {category}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -right-2 hidden rounded-2xl bg-[#155EEF] p-4 text-white shadow-lg sm:block sm:-right-4">
              <Sparkles className="h-6 w-6" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-8 lg:py-20">
          <article className="rounded-2xl border border-slate-100 bg-[#F5F7FB] p-5 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#155EEF]">
              <Target className="h-6 w-6" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">Our Mission</h2>

            <p className="mt-4 leading-8 text-slate-600">
              To make everyday online shopping more convenient by bringing
              diverse products together in an accessible, easy-to-use
              shopping experience.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-100 bg-[#F5F7FB] p-5 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#155EEF]">
              <Eye className="h-6 w-6" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">Our Vision</h2>

            <p className="mt-4 leading-8 text-slate-600">
              To become a trusted shopping destination where customers can
              discover useful products, shop confidently, and enjoy a
              convenient experience.
            </p>
          </article>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#155EEF]">
            What Matters to Us
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            The values behind UNIQUECO
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            We want every part of your shopping journey to reflect what
            matters most: convenience, choice, and customer confidence.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <article
                key={value.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-lg font-bold">{value.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {value.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Customer Experience */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-6 rounded-3xl bg-[#0B1F3A] p-5 text-white sm:gap-8 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Users className="h-6 w-6" />
              </div>

              <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
                Your shopping journey matters
              </h2>

              <p className="mt-4 max-w-2xl leading-8 text-slate-300">
                Whether you're searching for something practical or exploring
                something new, UNIQUECO is designed to help you discover
                products with ease. We're building an experience focused on
                making shopping clearer and more convenient.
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
        </div>
      </section>
    </main>
  );
}
