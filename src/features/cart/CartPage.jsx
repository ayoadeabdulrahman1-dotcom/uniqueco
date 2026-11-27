
import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  ShieldCheck,
  Truck,
  PackageCheck,
} from "lucide-react";

import { useCart } from "@/features/context/CartContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getProducts } from "@/lib/actions";
import { GetProfile } from "@/lib/auth";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

export default function CartPage() {
  const [latestStock, setLatestStock] = useState({});
  const [isCheckingStock, setIsCheckingStock] = useState(true);
  const {
    cartItems,
    cartCount,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // Delivery will be calculated during checkout.
  const total = subtotal;
    useEffect(() => {
    let isActive = true;

    async function checkStock() {
      try {
        const products = await getProducts();

        if (!isActive) return;

        const stockMap = {};

        products.forEach((product) => {
          stockMap[product.id] = Number(product.stock) || 0;
        });

        setLatestStock(stockMap);
      } catch (error) {
        console.error("Unable to refresh cart stock:", error);
        toast.error("Unable to refresh product availability.");
      } finally {
        if (isActive) {
          setIsCheckingStock(false);
        }
      }
    }

    checkStock();

    return () => {
      isActive = false;
    };
  }, []);

  function handleRemove(item) {
    removeFromCart(item.id);

    toast.success("Product removed", {
      description: `${item.name} has been removed from your cart.`,
    });
  }

  function handleQuantityChange(item, nextQuantity) {
    if (nextQuantity < 1) return;

    const stock = Number(item.stock);

    if (Number.isFinite(stock) && nextQuantity > stock) {
      toast.error("Stock limit reached", {
        description: `Only ${stock} unit(s) of ${item.name} are available.`,
      });
      return;
    }

    updateQuantity(item.id, nextQuantity);
  }

  function handleClearCart() {
    clearCart();

    toast.success("Cart cleared", {
      description: "All products have been removed from your cart.",
    });
  }
  async function handleProceedToCheckout() {
  try {
    const user = await GetProfile();

    if (!user) {
      toast.info("Please sign in to continue to checkout.");
      window.location.href = "/signin";
      return;
    }

    window.location.href = "/checkout";
  } catch (error) {
    toast.error("Unable to verify your account. Please try again.");
  }
}


  return (
    <main className="min-h-screen bg-[#F5F7FB] text-[#0B1F3A]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-sm text-slate-500"
        >
          <Link to="/" className="hover:text-[#155EEF]">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#0B1F3A]">
            Shopping Cart
          </span>
        </nav>

        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#155EEF]">
              Your UNIQUECO order
            </p>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
              Review your products and quantities before checkout.
            </p>
          </div>

          {cartItems.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClearCart}
              className="rounded-xl border-red-200 bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="mr-2 size-4" />
              Clear cart
            </Button>
          )}
        </div>

        {/* Empty cart */}
        {cartItems.length === 0 ? (
          <section className="rounded-3xl border border-slate-200 bg-white px-5 py-16 text-center shadow-sm sm:py-24">
            <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-blue-50 text-[#155EEF]">
              <ShoppingBag className="size-10" />
            </div>

            <h2 className="mt-6 text-2xl font-extrabold">
              Your cart is empty
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              You haven't added any products yet. Explore UNIQUECO and
              discover something you love.
            </p>

            <Button
              asChild
              className="mt-7 h-12 rounded-xl bg-[#155EEF] px-6 font-bold text-white hover:bg-[#104AC5]"
            >
              <Link to="/">
                <ShoppingCart  className="!block !h-4 !w-4 shrink-0" aria-hidden="true" />
                <span className="inline-block whitespace-nowrap">Start shopping</span>
              </Link>
            </Button>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
            {/* Cart products */}
            <section className="min-w-0 space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4">
                <div>
                  <h2 className="font-bold">Your items</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Manage products and quantities
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-[#155EEF]">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </span>
              </div>

              {cartItems.map((item) => {
                const stock = latestStock[item.id];
                const hasStock = !isCheckingStock && Number(stock) > 0;
                const isUnavailable = !isCheckingStock && (!hasStock || item.quantity > stock);

                const canIncrease =
                  hasStock && item.quantity < stock;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                  >
                    <div className="flex gap-3 sm:gap-5">
                      {/* Product image */}
                      <Link
                        to={`/product/${item.slug}`}
                        aria-label={`View ${item.name}`}
                        className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50 sm:size-32"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-contain p-2"
                        />
                      </Link>

                      {/* Product information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.slug}`}
                              className="line-clamp-2 font-bold leading-5 transition hover:text-[#155EEF] sm:text-lg sm:leading-6"
                            >
                              {item.name}
                            </Link>

                            <p className="mt-1 text-xs capitalize text-slate-500 sm:text-sm">
                              {item.category?.replaceAll("-", " ")}
                            </p>
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.name} from cart`}
                            onClick={() => handleRemove(item)}
                            className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        <p className="mt-3 font-extrabold text-[#155EEF] sm:text-lg">
                          {formatPrice(item.price)}
                        </p>
                        {!isCheckingStock && (
                          <div className="mt-2">
                            {isUnavailable ? (
                              <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                                Out of Stock
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                {stock} available
                              </span>
                            )}
                          </div>
                        )}
                        {isUnavailable && (
                          <p className="mt-2 text-xs font-medium text-red-600">
                            This product is no longer available in your requested quantity.
                            Please remove it from your cart.
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                          {/* Quantity controls */}
                          <div>
                            <p className="mb-1.5 text-xs text-slate-500">
                              Quantity
                            </p>

                            <div className="flex h-10 items-center overflow-hidden rounded-lg border border-slate-200">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                disabled={item.quantity <= 1}
                                onClick={() =>
                                  handleQuantityChange(
                                    item,
                                    item.quantity - 1
                                  )
                                }
                                className="grid h-full w-9 place-items-center transition hover:bg-blue-50 hover:text-[#155EEF] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus className="size-4" />
                              </button>

                              <span
                                aria-live="polite"
                                className="min-w-9 text-center text-sm font-bold"
                              >
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                disabled={!canIncrease}
                                onClick={() =>
                                  handleQuantityChange(
                                    item,
                                    item.quantity + 1
                                  )
                                }
                                className="grid h-full w-9 place-items-center transition hover:bg-blue-50 hover:text-[#155EEF] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="size-4" />
                              </button>
                            </div>
                          </div>

                          {/* Line total */}
                          <div className="text-right">
                            <p className="text-xs text-slate-500">
                              Item total
                            </p>
                            <p className="mt-1 font-extrabold">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>

                     {!isCheckingStock && !isUnavailable && stock > item.quantity && (
                       <p className="mt-3 text-xs text-slate-500">
                         {stock - item.quantity} more available
                       </p>
                     )}
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Delivery information */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <Truck className="mt-0.5 size-5 shrink-0 text-[#155EEF]" />

                <div>
                  <p className="text-sm font-bold">
                    Delivery information
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    Your delivery address and available delivery options
                    will be collected during checkout. Delivery charges
                    are not included in the current total.
                  </p>
                </div>
              </div>

              {/* Continue shopping */}
              <Link
                to="/"
                className="inline-flex items-center gap-2 py-3 text-sm font-semibold text-[#155EEF] transition hover:gap-3"
              >
                <ArrowLeft className="size-4" />
                Continue shopping
              </Link>
            </section>

            {/* Order summary */}
            <aside className="lg:sticky lg:top-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <h2 className="text-xl font-extrabold">
                  Order Summary
                </h2>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">
                      Products ({cartCount})
                    </span>
                    <span className="font-semibold">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">Delivery</span>
                    <span className="font-medium text-slate-600">
                      At checkout
                    </span>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-bold">Subtotal</span>
                      <span className="text-xl font-extrabold text-[#155EEF]">
                        {formatPrice(total)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Final order total may change when delivery charges
                      are calculated.
                    </p>
                  </div>
                </div>

                <Button
                   type="button"
                   onClick={handleProceedToCheckout}
                   className="mt-6 h-12 w-full rounded-xl bg-[#155EEF] font-bold text-white hover:bg-[#104AC5]"
                 >
                   <span>Proceed to Checkout</span>
                   <ArrowRight className="ml-2 size-4" />
                 </Button>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="size-4 text-emerald-600" />
                  Secure shopping experience
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                  <PackageCheck className="mt-0.5 size-4 shrink-0 text-slate-500" />
                  <p className="text-xs leading-5 text-slate-500">
                    Review your quantities and products before placing
                    your order.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
