
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";

import { getProducts } from "@/lib/actions";
import { useAppwriteAction } from "@/hooks/use-appwrte";
import { useCart } from "@/features/context/CartContext";
import WishlistButton from "@/components/shared/WishlistButton";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  Star,
  ShoppingCart,
  SlidersHorizontal,
  Search,
  X,
} from "lucide-react";

const categoryNames = {
  electronics: "Electronics",
  fashion: "Fashion",
  "home-living": "Home & Living",
  beauty: "Beauty & Personal Care",
  groceries: "Groceries & Food",
  sports: "Sports & Outdoors",
  "toys-games": "Toys & Games",
  "books-stationery": "Books & Stationery",
};

const DEFAULT_MAX_PRICE = 10000000;

const createSlug = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

function FilterPanel({
  maxPrice,
  setMaxPrice,
  minRating,
  setMinRating,
  inStockOnly,
  setInStockOnly,
}) {
  return (
    <>
      <div className="border-b pb-6">
        <h3 className="mb-4 font-medium">Maximum price</h3>

        <Slider
  min={5000}
  max={DEFAULT_MAX_PRICE}
  step={100000}
  value={maxPrice}
  onValueChange={setMaxPrice}
/>

        <p className="mt-3 text-sm text-muted-foreground">
          Up to {formatPrice(maxPrice[0])}
        </p>
      </div>

      <div className="border-b py-6">
        <h3 className="mb-3 font-medium">Customer rating</h3>

        {[4, 3, 2, 1].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() =>
              setMinRating(minRating === rating ? 0 : rating)
            }
            className={`mb-2 flex w-full items-center gap-2 rounded-md p-2 text-sm ${
              minRating === rating
                ? "bg-accent"
                : "hover:bg-muted"
            }`}
          >
            <span>{rating}+</span>

            <Star className="size-4 fill-yellow-400 text-yellow-400" />

            <span className="text-muted-foreground">
              and above
            </span>
          </button>
        ))}
      </div>

      <div className="pt-6">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <Checkbox
            checked={inStockOnly}
            onCheckedChange={(checked) =>
              setInStockOnly(checked === true)
            }
          />
          In-stock products only
        </label>
      </div>
    </>
  );
}

function QuickChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

export default function CategoryPage() {
  const { slug } = useParams();
  const {
  loading,
  error,
  result: Products,
  retry,
} = useAppwriteAction(getProducts);

  const { addToCart } = useCart();
  

  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState([DEFAULT_MAX_PRICE]);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const categoryName = categoryNames[slug];

  function handleAddToCart(product) {
    if (!product || Number(product.stock) <= 0) {
      toast.error("Product unavailable", {
        description: "This product is currently out of stock.",
      });
      return;
    }

    addToCart(product, 1);

    toast.success("Added to cart!", {
      description: `${product.name} added to your cart.`,
    });
  }

  function resetFilters() {
    setMaxPrice([DEFAULT_MAX_PRICE]);
    setMinRating(0);
    setInStockOnly(false);
  }

  function clearSearch() {
    setSearchQuery("");
  }

  const activeFilterCount =
    (maxPrice[0] < DEFAULT_MAX_PRICE ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const categoryProducts = useMemo(() => {
  if (!Array.isArray(Products)) return [];

  let result = Products.map((product) => ({
    ...product,
    id: product.$id || product.id,
    slug: product.slug || createSlug(product.name),
    image: product.thumbnail || product.image || "",
    price: Number(product.price) || 0,
    oldPrice: Number(
      product.oldPrice ?? product.originalPrice ?? 0
    ),
    stock: Number(product.stock) || 0,
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || 0,
    category: product.categoryName || product.category || "",
  }));

  
  result = result.filter(
  (product) =>
    product.categoryName?.trim().toLowerCase() ===
    categoryName?.trim().toLowerCase()
);


  const query = searchQuery.trim().toLowerCase();

  if (query) {
    result = result.filter((product) =>
      `${product.name} ${product.slug} ${product.category} ${
        product.badge ?? ""
      }`.toLowerCase().includes(query)
    );
  }

  result = result.filter(
    (product) =>
      product.price <= maxPrice[0] &&
      product.rating >= minRating &&
      (!inStockOnly || product.stock > 0)
  );

  if (sortBy === "price-low") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-high") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    result.sort((a, b) => b.rating - a.rating);
  }

  return result;
}, [
  Products,
  categoryName,
  searchQuery,
  sortBy,
  maxPrice,
  minRating,
  inStockOnly,
]);

  if (!categoryName) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h1 className="text-3xl font-bold">
          Category not found
        </h1>

        <Button asChild className="mt-6">
          <Link to="/">Return to Home</Link>
        </Button>
      </main>
    );
  }

  const filterProps = {
    maxPrice,
    setMaxPrice,
    minRating,
    setMinRating,
    inStockOnly,
    setInStockOnly,
  };

  return (
    <main className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 hidden text-sm text-muted-foreground sm:block">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        {" / "}
        <span>Categories</span>
        {" / "}
        <span className="text-foreground">{categoryName}</span>
      </nav>

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:mb-8 sm:gap-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-4xl">
            {categoryName}
          </h1>

          <p className="mt-2 hidden text-muted-foreground sm:block">
            Discover products selected for you.
          </p>

          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {categoryProducts.length} products found
          </p>
        </div>

        {/* Product search */}
        <form
          onSubmit={(event) => event.preventDefault()}
          role="search"
          className="relative w-full sm:max-w-xl"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={`Search in ${categoryName}...`}
            aria-label={`Search products in ${categoryName}`}
            className="h-11 bg-card pl-10 pr-10"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </form>

        {/* Filters and sorting */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                className="h-10 flex-1 bg-card sm:flex-none lg:hidden"
              >
                <SlidersHorizontal className="mr-2 size-4" />
                Filters

                {activeFilterCount > 0 && (
                  <span className="ml-2 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </SheetTrigger>

            <SheetContent
              side="bottom"
              className="max-h-[85vh] overflow-y-auto rounded-t-2xl px-4 pb-4"
            >
              <SheetHeader className="px-0">
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>

              <FilterPanel {...filterProps} />

              <SheetFooter className="mt-4 flex-row gap-2 px-0">
                <Button
                  variant="outline"
                  className="h-11 flex-1"
                  onClick={resetFilters}
                >
                  Reset
                </Button>

                <SheetClose asChild>
                  <Button className="h-11 flex-1">
                    Show {categoryProducts.length} products
                  </Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-10 flex-1 bg-card sm:w-[190px] sm:flex-none">
              <SelectValue placeholder="Sort products" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>

              <SelectItem value="price-low">
                Price: Low to High
              </SelectItem>

              <SelectItem value="price-high">
                Price: High to Low
              </SelectItem>

              <SelectItem value="rating">
                Highest Rated
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mobile quick filters */}
      <div className="-mx-3 mt-3 flex gap-2 overflow-x-auto px-3 pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <QuickChip
          active={inStockOnly}
          onClick={() => setInStockOnly(!inStockOnly)}
        >
          In stock
        </QuickChip>

        <QuickChip
          active={minRating === 4}
          onClick={() => setMinRating(minRating === 4 ? 0 : 4)}
        >
          4★ & up
        </QuickChip>

        <QuickChip
          active={maxPrice[0] === 50000}
          onClick={() =>
            setMaxPrice(
              maxPrice[0] === 50000
                ? [DEFAULT_MAX_PRICE]
                : [50000]
            )
          }
        >
          Under {formatPrice(50000)}
        </QuickChip>

        {(activeFilterCount > 0 || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              resetFilters();
              clearSearch();
            }}
            className="shrink-0 px-2 text-xs font-medium text-primary"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-8 sm:mt-0 lg:grid-cols-[240px_1fr]">
        {/* Desktop filters */}
        <aside className="hidden h-fit rounded-xl border bg-card p-5 lg:block">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters</h2>

            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
            >
              Reset
            </Button>
          </div>

          <FilterPanel {...filterProps} />
        </aside>

        {/* Products */}
        <section>
           {loading ? (
             <div className="py-16 text-center text-muted-foreground">
               Loading products...
             </div>
           ) : error ? (
             <div className="py-16 text-center">
               <p className="text-destructive">
                 Failed to load products.
               </p>
               <Button onClick={retry} className="mt-4">
                 Try again
               </Button>
             </div>
           ) : categoryProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card p-8 text-center sm:p-12">
              <Search className="mx-auto size-8 text-muted-foreground" />

              <h2 className="mt-3 text-xl font-semibold">
                No products found
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Try another search term or change your filters.
              </p>

              <Button
                variant="outline"
                className="mt-5"
                onClick={() => {
                  resetFilters();
                  clearSearch();
                }}
              >
                Clear search and filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {categoryProducts.map((product) => {
                const discount =
                  product.oldPrice > product.price
                    ? Math.round(
                        ((product.oldPrice - product.price) /
                          product.oldPrice) *
                          100
                      )
                    : 0;

                const outOfStock = Number(product.stock) <= 0;
                const lowStock =
                  Number(product.stock) > 0 &&
                  Number(product.stock) <= 10;

                return (
                  <article
                    key={product.id}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-lg sm:rounded-xl"
                  >
                    {/* Product image, discount and wishlist */}
                    <div className="relative aspect-square overflow-hidden bg-muted">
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
                        <Badge className="pointer-events-none absolute left-2 top-2 z-[1] rounded-md bg-destructive px-1.5 py-0.5 text-[10px] text-white sm:left-3 sm:top-3 sm:text-xs">
                          -{discount}%
                        </Badge>
                      )}

                      {outOfStock && (
                        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-white/60 text-xs font-semibold text-foreground">
                          Out of stock
                        </div>
                      )}
                    </div>

                    {/* Product information */}
                    <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:gap-3 sm:p-4">
                      <p className="hidden text-xs font-medium uppercase tracking-wide text-muted-foreground sm:block">
                        {categoryName}
                      </p>

                      <Link
                        to={`/product/${product.slug}`}
                        className="line-clamp-2 min-h-[2.5rem] text-[13px] font-medium leading-snug hover:text-primary sm:min-h-12 sm:text-base sm:font-semibold"
                      >
                        {product.name}
                      </Link>

                      <div className="flex items-center gap-1 text-[11px] sm:gap-2 sm:text-sm">
                        <Star className="size-3 fill-yellow-400 text-yellow-400 sm:size-4" />

                        <span className="font-medium">
                          {product.rating}
                        </span>

                        <span className="text-muted-foreground">
                          ({product.reviews})
                        </span>
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                          <span className="text-base font-bold sm:text-lg">
                            {formatPrice(product.price)}
                          </span>

                          {discount > 0 && (
                            <span className="text-[11px] text-muted-foreground line-through sm:text-sm">
                              {formatPrice(product.oldPrice)}
                            </span>
                          )}
                        </div>

                        {/* Mobile quick-add button */}
                        <Button
                          type="button"
                          size="icon"
                          aria-label={`Add ${product.name} to cart`}
                          disabled={outOfStock}
                          className="size-9 shrink-0 rounded-full"
                          onClick={() => handleAddToCart(product)}
                        >
                          <ShoppingCart className="size-4" />
                        </Button>
                      </div>

                      {lowStock && (
                        <p className="text-[11px] font-medium text-orange-600 sm:hidden">
                          Only {product.stock} left
                        </p>
                      )}

                      <p
                        className={`hidden text-sm sm:block ${
                          outOfStock
                            ? "text-destructive"
                            : "text-green-600"
                        }`}
                      >
                        {outOfStock
                          ? "Out of stock"
                          : `${product.stock} in stock`}
                      </p>

                      {/* Desktop Add to Cart button */}
                      <Button
                        type="button"
                        className="hidden w-full sm:inline-flex"
                        disabled={outOfStock}
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart className="mr-2 size-4" />
                        Add to Cart
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
