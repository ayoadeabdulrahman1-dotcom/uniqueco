
import { Link } from "react-router";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import products from "@/data/products";
import useWishlistStore from "@/stores/wishlistStore";
import { useCart } from "@/features/context/CartContext";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

export default function WishlistPage() {
  const wishlistItems = useWishlistStore(
    (state) => state.wishlistItems
  );
  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist
  );
  const clearWishlist = useWishlistStore(
    (state) => state.clearWishlist
  );

  const { addToCart } = useCart();

  // Match saved products against the current product catalogue.
  const savedProducts = wishlistItems
    .map((item) =>
      products.find((product) => product.id === item.id) || item
    )
    .filter(Boolean);

  const handleRemove = (product) => {
    removeFromWishlist(product.id);
    toast.success(`${product.name} removed from your wishlist`);
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    toast.success(`${product.name} added to your cart`);
  };

  const handleMoveAllToCart = () => {
    if (savedProducts.length === 0) return;

    savedProducts.forEach((product) => {
      addToCart(product, 1);
    });

    clearWishlist();
    toast.success("All wishlist products added to your cart");
  };

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="transition hover:text-[#155EEF]">
            Home
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-900">Wishlist</span>
        </nav>

        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-[#155EEF]">
                <Heart className="h-6 w-6" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
                  My Wishlist
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Keep track of the products you love.
                </p>
              </div>
            </div>
          </div>

          {savedProducts.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600">
                {savedProducts.length}{" "}
                {savedProducts.length === 1 ? "item" : "items"}
              </span>

              <Button
                onClick={handleMoveAllToCart}
                className="bg-[#155EEF] hover:bg-blue-700"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add All to Cart
              </Button>
            </div>
          )}
        </div>

        {/* Empty wishlist */}
        {savedProducts.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="flex flex-col items-center px-5 py-16 text-center sm:py-20">
              <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50">
                <Heart className="h-11 w-11 text-[#155EEF]" />
              </div>

              <h2 className="text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                Your wishlist is empty
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
                You haven't saved any products yet. Explore UNIQUECO and
                add your favourite products here so you can find them
                easily later.
              </p>

              <Button
                asChild
                className="mt-7 bg-[#155EEF] hover:bg-blue-700"
              >
        <Link
            to="/categories"
            className="inline-flex !flex-row !flex-nowrap items-center justify-center gap-1.5  px-3 py-2 text-xs font-semibold text-white sm:text-sm"
        >
            <span className="inline-block whitespace-nowrap">Explore Products</span>
            <ArrowRight
            className="!block !h-4 !w-4 shrink-0"
            aria-hidden="true"
            />
        </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Product grid */}
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {savedProducts.map((product) => (
                <Card
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white py-0 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Product image */}
                  <div className="relative overflow-hidden bg-slate-50">
                    <Link to={`/product/${product.slug}`}>
                      <div className="flex aspect-square items-center justify-center overflow-hidden p-4 sm:p-6">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    </Link>

                    {product.badge && (
                      <Badge className="absolute left-2 top-2 max-w-[75%] truncate border-0 bg-[#155EEF] text-white sm:left-3 sm:top-3">
                        {product.badge}
                      </Badge>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemove(product)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove from wishlist"
                      className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm transition hover:bg-rose-50 sm:right-3 sm:top-3"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <CardContent className="p-3 sm:p-4">
                    <Link
                      to={`/product/${product.slug}`}
                      className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#0B1F3A] transition hover:text-[#155EEF] sm:text-base"
                    >
                      {product.name}
                    </Link>

                    {typeof product.rating === "number" && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-slate-700">
                          {product.rating.toFixed(1)}
                        </span>
                        {typeof product.reviews === "number" && (
                          <span>({product.reviews})</span>
                        )}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-base font-bold text-[#155EEF] sm:text-lg">
                        {formatPrice(product.price)}
                      </span>

                      {product.oldPrice > product.price && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    <Button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="mt-4 w-full bg-[#155EEF] text-xs hover:bg-blue-700 sm:text-sm"
                    >
                      <ShoppingCart className="mr-2 h-4 w-4 shrink-0" />
                      Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Bottom actions */}
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="font-semibold text-[#0B1F3A]">
                  Found something you love?
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Continue shopping or move your saved items to your cart.
                </p>
              </div>

              <Button asChild variant="outline">
                <Link to="/categories">
                  Continue Shopping
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
