
import { Link } from "react-router";
import { ArrowRight, ShoppingBag, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Herosection() {
  return (
    <section className="overflow-hidden bg-[#EAF1FF]">
      <div className="mx-auto grid max-w-7xl grid-cols-[1.08fr_0.92fr] items-center gap-3 px-3 py-6 sm:gap-6 sm:px-6 sm:py-10 md:grid-cols-2 md:gap-10 md:px-8 lg:py-16">
        {/* Hero content */}
        <div className="relative z-10 min-w-0">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white/80 px-2 py-1 text-[8px] font-semibold text-[#155EEF] sm:mb-4 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm">
            <ShoppingBag className="size-3 shrink-0 sm:size-4" />
            <span>WELCOME TO UNIQUECO</span>
          </div>

          <h1 className="text-[20px] font-extrabold leading-tight tracking-tight text-[#0B1F3A] sm:text-3xl md:text-5xl lg:text-6xl">
            Everything You Love.
            <span className="mt-1 block text-[#155EEF]">
              All in One Place.
            </span>
          </h1>

          <p className="mt-2 hidden text-sm leading-7 text-slate-600 sm:mt-4 sm:block sm:text-base md:mt-6">
            Discover electronics, fashion, home essentials, and more.
            Find your favourites and enjoy a simpler way to shop.
          </p>

          {/* Shopping actions */}
          <div className="mt-4 flex flex-col gap-2 min-[400px]:flex-row sm:mt-8 sm:gap-3">
            <Button
              asChild
              size="lg"
              className="h-auto min-h-9 rounded-lg bg-[#155EEF] px-2 py-2 text-[10px] text-white hover:bg-[#1048C7] sm:h-11 sm:px-5 sm:text-sm"
            >
             <Link
               to="/categories"
               className="inline-flex !flex-row !flex-nowrap items-center justify-center gap-1.5  px-3 py-2 text-xs font-semibold text-white sm:text-sm"
             >
               <span className="inline-block whitespace-nowrap">Start Shopping</span>
               <ArrowRight
                 className="!block !h-4 !w-4 shrink-0"
                 aria-hidden="true"
               />
             </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-auto min-h-9 rounded-lg border-blue-200 bg-white px-2 py-2 text-[10px] text-[#1048C7] hover:bg-blue-50 sm:h-11 sm:px-5 sm:text-sm"
            >
              <Link to="/category/fashion">Explore fashion</Link>
            </Button>
          </div>

          {/* Trust points */}
          <div className="mt-4 flex flex-col gap-2 text-[9px] font-medium text-slate-600 min-[400px]:flex-row min-[400px]:flex-wrap sm:mt-7 sm:gap-x-5 sm:gap-y-3 sm:text-sm">
            <span className="flex items-center gap-1 sm:gap-2">
              <ShieldCheck className="size-3 shrink-0 text-[#155EEF] sm:size-4" />
              Shop with confidence
            </span>

            <span className="flex items-center gap-1 sm:gap-2">
              <Truck className="size-3 shrink-0 text-[#155EEF] sm:size-4" />
              Convenient shopping
            </span>
          </div>
        </div>

        {/* Hero image */}
        <div className="relative min-w-0">
          <div className="absolute -right-3 -top-3 size-12 rounded-full bg-blue-200/70 blur-xl sm:size-36" />

          <div className="relative overflow-hidden rounded-xl border border-white bg-white p-1.5 shadow-xl shadow-blue-900/10 sm:rounded-3xl sm:p-3">
            <img
              src="https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1000&q=85"
              alt="Shopping bags and a selection of retail products"
              className="aspect-[3/4] w-full rounded-lg object-cover sm:aspect-[4/3] sm:rounded-2xl"
            />
          </div>

          <div className="absolute -bottom-2 left-1 right-1 rounded-lg border border-blue-100 bg-white px-2 py-2 shadow-lg sm:bottom-3 sm:left-0 sm:right-auto sm:rounded-xl sm:px-4 sm:py-3">
            <p className="text-[9px] font-semibold leading-tight text-[#0B1F3A] sm:text-sm">
              Your everyday shopping destination
            </p>
            <p className="mt-1 hidden text-xs text-slate-500 sm:block">
              Discover something you love
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
