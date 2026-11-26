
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
    name: "Books",
    slug: "books-stationery",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=700&q=80",
    icon: BookOpen,
  },
];

export default function ShopByCategory() {
  return (
    <section className="bg-[#F5F7FB] px-3 py-7 sm:px-6 sm:py-10 md:px-8 md:py-14">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-5 flex items-end justify-between gap-3 sm:mb-7">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#155EEF] sm:text-sm">
              Explore UNIQUECO
            </p>

            <h2 className="text-xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
              Shop by Category
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Find your next favourite.
            </p>
          </div>

          <Link
            to="/category/electronics"
            className="mb-1 flex shrink-0 items-center gap-1 text-xs font-semibold text-[#155EEF] hover:underline sm:text-sm"
          >
            Explore all
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {/* Mobile: horizontally scrollable category tiles */}
        <div className="-mx-3 overflow-x-auto px-3 pb-3 sm:hidden">
          <div className="flex w-max gap-3">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <Link
                  key={category.slug}
                  to={`/category/${category.slug}`}
                  className="group flex w-[100px] flex-col items-center gap-2 rounded-xl border border-blue-100 bg-white p-2.5 text-center shadow-sm transition hover:border-blue-300"
                >
                  <div className="size-[76px] overflow-hidden rounded-full bg-[#EAF1FF]">
                    <img
                      src={category.image}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <span className="line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-[#0B1F3A]">
                    {category.name}
                  </span>

                  <Icon className="size-4 text-[#155EEF]" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Tablet and desktop: category image grid */}
        <div className="hidden grid-cols-2 gap-4 sm:grid md:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/category/${category.slug}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-[5/3] overflow-hidden bg-[#EAF1FF]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex items-center justify-between gap-2 p-4">
                <div className="flex min-w-0 items-center gap-2">
                  <category.icon className="size-5 shrink-0 text-[#155EEF]" />
                  <h3 className="truncate text-sm font-bold text-[#0B1F3A] sm:text-base">
                    {category.name}
                  </h3>
                </div>

                <ArrowRight className="size-4 shrink-0 text-[#155EEF] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
