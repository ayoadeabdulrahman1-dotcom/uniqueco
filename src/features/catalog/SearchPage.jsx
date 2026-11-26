
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Search, ShoppingCart, Star, X, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import products from "@/data/products";
import { useCart } from "@/features/context/CartContext";
import useWishlistStore from "@/stores/wishlistStore";

import WishlistButton from "@/components/shared/WishlistButton";
import { Button } from "@/components/ui/button";

const categories = [
  { label: "All categories", value: "all" },
  { label: "Electronics", value: "electronics" },
  { label: "Fashion", value: "fashion" },
  { label: "Home & Living", value: "home-living" },
  { label: "Beauty & Personal Care", value: "beauty" },
  { label: "Groceries & Food", value: "groceries" },
  { label: "Sports & Outdoors", value: "sports" },
  { label: "Toys & Games", value: "toys-games" },
  { label: "Books & Stationery", value: "books-stationery" },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  // Connect to the shared wishlist store.
  const wishlistCount = useWishlistStore(
    (state) => state.wishlistItems.length
  );

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState(150000);
  const [minRating, setMinRating] = useState("0");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  // Keep the search input synchronized with Navbar searches.
  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  function handleSearch(event) {
    event.preventDefault();

    const trimmedQuery = query.trim();

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (trimmedQuery) {
        next.set("q", trimmedQuery);
      } else {
        next.delete("q");
      }

      return next;
    });
  }

  function clearSearch() {
    setQuery("");

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete("q");
      return next;
    });
  }

  function resetFilters() {
    setCategory("all");
    setMaxPrice(150000);
    setMinRating("0");
    setInStockOnly(false);
    setSortBy("featured");
  }

  function resetEverything() {
    setQuery("");
    setCategory("all");
    setMaxPrice(150000);
    setMinRating("0");
    setInStockOnly(false);
    setSortBy("featured");
    setSearchParams({});
  }

  const activeQuery = searchParams.get("q") || "";

  const filteredProducts = useMemo(() => {
    const normalizedQuery = activeQuery.trim().toLowerCase();

    let result = products.filter((product) => {
      const searchableText = [
        product.name,
        product.slug,
        product.category,
        product.badge,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedQuery || searchableText.includes(normalizedQuery);

      const matchesCategory =
        category === "all" || product.category === category;

      const matchesPrice = product.price <= maxPrice;

      const matchesRating =
        (product.rating ?? 0) >= Number(minRating);

      const matchesStock =
        !inStockOnly || (product.stock ?? 0) > 0;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPrice &&
        matchesRating &&
        matchesStock
      );
    });

    result = [...result];

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (sortBy === "reviews") {
      result.sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0));
    }

    return result;
  }, [
    activeQuery,
    category,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
  ]);

  function handleAddToCart(product) {
    if (product.stock !== undefined && product.stock <= 0) {
      toast.error("Product unavailable", {
        description: "This product is currently out of stock.",
      });
      return;
    }

    addToCart(product, 1);

    toast.success("Added to cart", {
      description: `${product.name} added to your cart.`,
    });
  }

  return (
    <main className="min-h-screen bg-[#F5F7FB]">
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-5 text-sm text-slate-500">
          <Link to="/" className="transition hover:text-[#155EEF]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-[#0B1F3A]">Search</span>
        </nav>

        {/* Page heading */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
              <Search className="size-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                Search products
              </h1>
              <p className="mt-1 text-sm text-slate-500 sm:text-base">
                Find something you love at UNIQUECO.
              </p>
            </div>
          </div>
        </section>

        {/* Search form */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="mb-6 flex gap-2"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search headphones, sneakers, skincare..."
              aria-label="Search all products"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm outline-none transition focus:border-[#155EEF] focus:ring-2 focus:ring-blue-100"
            />

            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <Button
            type="submit"
            className="h-11 rounded-xl bg-[#155EEF] px-4 hover:bg-blue-700 sm:px-6"
          >
            Search
          </Button>
        </form>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2 font-semibold text-[#0B1F3A]">
            <SlidersHorizontal className="size-4 text-[#155EEF]" />
            Filter and sort products
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div>
              <label
                htmlFor="search-category"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Category
              </label>

              <select
                id="search-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#155EEF] sm:px-3"
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="search-price"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Maximum price
              </label>

              <select
                id="search-price"
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#155EEF] sm:px-3"
              >
                <option value={150000}>Any price</option>
                <option value={10000}>Up to ₦10,000</option>
                <option value={25000}>Up to ₦25,000</option>
                <option value={50000}>Up to ₦50,000</option>
                <option value={100000}>Up to ₦100,000</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="search-rating"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Minimum rating
              </label>

              <select
                id="search-rating"
                value={minRating}
                onChange={(event) => setMinRating(event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#155EEF] sm:px-3"
              >
                <option value="0">Any rating</option>
                <option value="3">3 stars & up</option>
                <option value="4">4 stars & up</option>
                <option value="4.5">4.5 stars & up</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="search-sort"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Sort by
              </label>

              <select
                id="search-sort"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-[#155EEF] sm:px-3"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="rating">Highest rated</option>
                <option value="reviews">Most reviewed</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <label
              htmlFor="in-stock"
              className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"
            >
              <input
                id="in-stock"
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => setInStockOnly(event.target.checked)}
                className="size-4 accent-[#155EEF]"
              />
              In-stock products only
            </label>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetFilters}
            >
              Reset filters
            </Button>
          </div>
        </section>

        {/* Results summary */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#0B1F3A]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "product" : "products"} found
            </h2>

            {activeQuery && (
              <p className="mt-1 break-words text-sm text-slate-500">
                Results for &quot;{activeQuery}&quot;
              </p>
            )}
          </div>

          {wishlistCount > 0 && (
            <Link
              to="/wishlist"
              className="text-sm font-medium text-[#155EEF] hover:underline"
            >
              Wishlist ({wishlistCount})
            </Link>
          )}
        </div>

        {/* Empty results */}
        {filteredProducts.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-14">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-50 text-[#155EEF]">
              <Search className="size-8" />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-[#0B1F3A]">
              No products found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Try another search term or adjust your filters to discover
              more products.
            </p>

            <Button
              type="button"
              className="mt-5 bg-[#155EEF] hover:bg-blue-700"
              onClick={resetEverything}
            >
              Show all products
            </Button>
          </section>
        ) : (
          /* Product grid */
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => {
              const discount =
                product.oldPrice > product.price
                  ? Math.round(
                      ((product.oldPrice - product.price) /
                        product.oldPrice) *
                        100
                    )
                  : 0;

              const outOfStock =
                product.stock !== undefined && product.stock <= 0;

              return (
                <article
                  key={product.id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg sm:rounded-2xl"
                >
                  {/* Product image and wishlist button */}
                  <div className="relative aspect-square overflow-hidden bg-slate-100">
                    <Link
                      to={`/product/${product.slug}`}
                      className="absolute inset-0 block"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <WishlistButton
                      product={product}
                      className="absolute right-2 top-2 z-10 size-9 shadow-sm sm:right-3 sm:top-3 sm:size-10"
                    />

                    {discount > 0 && (
                      <span className="pointer-events-none absolute left-2 top-2 z-[1] rounded-md bg-rose-500 px-2 py-1 text-[10px] font-semibold text-white sm:text-xs">
                        -{discount}%
                      </span>
                    )}

                    {outOfStock && (
                      <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-black/40">
                        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-800">
                          Out of stock
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product details */}
                  <div className="flex flex-1 flex-col gap-2 p-2.5 sm:p-4">
                    <p className="line-clamp-1 text-[10px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
                      {categories.find(
                        (item) => item.value === product.category
                      )?.label || product.category}
                    </p>

                    <Link
                      to={`/product/${product.slug}`}
                      className="line-clamp-2 min-h-10 text-sm font-medium text-slate-800 hover:text-[#155EEF] sm:min-h-12 sm:text-base"
                    >
                      {product.name}
                    </Link>

                    {product.rating != null && (
                      <div className="flex items-center gap-1 text-xs sm:text-sm">
                        <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium text-slate-700">
                          {product.rating}
                        </span>

                        {product.reviews != null && (
                          <span className="text-slate-400">
                            ({product.reviews})
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-1">
                      <p className="text-sm font-bold text-[#0B1F3A] sm:text-base">
                        {formatPrice(product.price)}
                      </p>

                      {discount > 0 && (
                        <p className="text-xs text-slate-400 line-through">
                          {formatPrice(product.oldPrice)}
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      disabled={outOfStock}
                      className="mt-1 w-full bg-[#155EEF] hover:bg-blue-700"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCart className="mr-2 size-4" />
                      {outOfStock ? "Out of stock" : "Add to cart"}
                    </Button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
