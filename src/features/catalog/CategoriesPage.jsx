
import { Link } from "react-router";
import {
  ArrowRight,
  Monitor,
  Shirt,
  House,
  Sparkles,
  ShoppingBasket,
  Dumbbell,
  Gamepad2,
  BookOpen,
} from "lucide-react";

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=80",
    icon: Monitor,
  },
  {
    name: "Fashion",
    slug: "fashion",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=700&q=80",
    icon: Shirt,
  },
  {
    name: "Home & Living",
    slug: "home-living",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80",
    icon: House,
  },
  {
    name: "Beauty",
    slug: "beauty",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=80",
    icon: Sparkles,
  },
  {
    name: "Groceries",
    slug: "groceries",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80",
    icon: ShoppingBasket,
  },
  {
    name: "Sports",
    slug: "sports",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=700&q=80",
    icon: Dumbbell,
  },
  {
    name: "Toys & Games",
    slug: "toys-games",
    image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=700&q=80",
    icon: Gamepad2,
  },
  {
    name: "Books & Stationery",
    slug: "books-stationery",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=80",
    icon: BookOpen,
  },
];

export default function CategoriesPage() {
  return (
    <section className="min-h-screen bg-[#F5F7FB] px-3 py-6 pb-24 sm:px-6 sm:py-10 sm:pb-10 md:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="mb-6 sm:mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#155EEF] sm:text-sm">
            Explore UNIQUECO
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-4xl">
            Shop by Category
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Find everything you need, all in one place.
          </p>
        </div>

        {/* Category image cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:rounded-2xl"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EAF1FF]">
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/55 via-transparent to-transparent" />

                  <span className="absolute bottom-2 left-2 flex size-8 items-center justify-center rounded-full bg-white/95 text-[#155EEF] shadow-sm sm:bottom-3 sm:left-3 sm:size-10">
                    <Icon className="size-4 sm:size-5" />
                  </span>
                </div>

                {/* Category name */}
                <div className="flex min-h-[64px] items-center justify-between gap-2 p-3 sm:min-h-[76px] sm:p-4">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold leading-snug text-[#0B1F3A] sm:text-base">
                      {category.name}
                    </h2>

                    <p className="mt-1 text-[11px] text-slate-500 sm:text-sm">
                      Explore products
                    </p>
                  </div>

                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#155EEF] transition group-hover:bg-[#155EEF] group-hover:text-white sm:size-8">
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
