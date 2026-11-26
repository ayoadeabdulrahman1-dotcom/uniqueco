
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  PackageCheck,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import { getProducts } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/context/CartContext";
import WishlistButton from "@/components/shared/WishlistButton";
import ProductReviews from "@/features/catalog/ProductReviews";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);

const descriptions = {
  "wireless-bluetooth-headphones":
    "Enjoy your favourite music, podcasts, and calls with these wireless Bluetooth headphones. A practical choice for everyday listening, travel, and entertainment.",

  "smart-watch-series-9":
    "A modern smartwatch for everyday use. Its stylish design makes it suitable for work, exercise, and casual outings.",

  "wireless-gaming-controller":
    "Enjoy a more comfortable gaming experience with this wireless controller, designed for gaming sessions at home.",

  "portable-bluetooth-speaker":
    "Take your music with you using this portable Bluetooth speaker. Suitable for everyday entertainment at home or outdoors.",

  "mens-casual-sneakers":
    "Versatile casual sneakers designed to complement everyday outfits. Pair them with jeans, trousers, or relaxed weekend wear.",
};

export default function ProductDetailsPage() {
  const { slug } = useParams();
const {
  addToCart,
  cartItems,
  updateQuantity,
  removeFromCart,
} = useCart();

const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

const [quantity, setQuantity] = useState(1);
const [addedToCart, setAddedToCart] = useState(false);

const [reloadKey, setReloadKey] = useState(0);

// Fetch products from Appwrite
useEffect(() => {
  let isMounted = true;

  async function fetchProducts() {
    try {
      setLoading(true);
      setError("");

      const result = await getProducts();

      if (isMounted) {
        setProducts(result);
      }
    } catch (err) {
      console.error("Error fetching products:", err);

      if (isMounted) {
        setError(err.message || "Unable to load products.");
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  }

  fetchProducts();

  return () => {
    isMounted = false;
  };
}, [reloadKey]);

// Find the product using its slug
const product = products.find((item) => item.slug === slug);
const cartItem = cartItems.find(
  (item) => item.id === product?.id
);

console.log("Product ID:", product?.id);
console.log("Cart item:", cartItem);
console.log("Cart item details:", cartItems[0]);
console.log("Cart item ID:", cartItems[0]?.id);
console.log("Cart item $id:", cartItems[0]?.$id);

useEffect(() => {
  setQuantity(cartItem?.quantity ?? 1);
  setAddedToCart(Boolean(cartItem));
}, [slug, cartItem?.quantity]);

  if (loading) {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#F5F7FB] px-4">
      <div className="text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#155EEF]" />

        <p className="mt-4 text-sm font-medium text-slate-600">
          Loading product details...
        </p>
      </div>
    </main>
  );
}

if (error) {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#F5F7FB] px-4 py-16">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-[#0B1F3A]">
          Unable to load product
        </h1>

        <p className="mt-2 text-sm text-slate-500">{error}</p>

        <Button
          onClick={() => setReloadKey((current) => current + 1)}
          className="mt-6 bg-[#155EEF]"
        >
          Try again
        </Button>
      </div>
    </main>
  );
}

if (!product) {
  return (
    <main className="grid min-h-[60vh] place-items-center bg-[#F5F7FB] px-4 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-white text-[#155EEF] shadow-sm">
          <ShoppingBag className="size-8" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
          Product not found
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          We couldn't find this product. It may have been moved or removed.
        </p>

        <Button asChild className="mt-6 bg-[#155EEF]">
          <Link to="/">Return to homepage</Link>
        </Button>
      </div>
    </main>
  );
}

  const outOfStock = Number(product.stock) <= 0;

  const discount =
    product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : 0;

  const description =
  product.description ||
  descriptions[product.slug] ||
  `${product.name} is available at UNIQUECO for your everyday needs.`;

  console.log("Adding product:", product.name);
console.log("Adding product ID:", product.id);
console.log("Current cart:", cartItems);
  function handleAddToCart() {
  if (outOfStock) {
    toast.error("This product is out of stock.");
    return;
  }

  if (cartItem) {
    updateQuantity(product.id, quantity);
    toast.success("Cart quantity updated.");
    return;
  }

  addToCart(
    { ...product, image: product.thumbnail || product.image },
    quantity
  );

  console.log("Adding product:", product.name, product.id);
  toast.success("Added to cart!", {
    description: `${quantity} × ${product.name} added to your cart.`,
  });
}

  return (
    <main className="min-h-screen bg-[#F5F7FB] pb-44 text-[#0B1F3A] lg:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:mb-9 sm:text-sm"
        >
          <Link to="/" className="transition hover:text-[#155EEF]">
            Home
          </Link>

          <ChevronRight className="size-3.5" />

          <Link
            to="/categories"
            className="capitalize transition hover:text-[#155EEF]"
          >
            {product.categoryName || "Uncategorized"}
          </Link>

          <ChevronRight className="size-3.5" />

          <span className="max-w-[180px] truncate font-medium text-slate-800 sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        {/* Back navigation */}
        <Link
          to="/categories"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#155EEF] transition hover:gap-3"
        >
          <ArrowLeft className="size-4" />
          Back to products
        </Link>

        {/* Main product layout */}
        <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10 xl:gap-14">
          {/* Product image */}
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:rounded-3xl sm:p-5 lg:p-8">
              <div className="relative grid min-h-[280px] place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 via-white to-blue-50 sm:min-h-[420px] lg:min-h-[540px]">
                <img
                   src={product.thumbnail || product.image}
                  alt={product.name}
                  className="h-full max-h-[540px] min-h-[280px] w-full object-contain p-4 transition duration-500 hover:scale-105 sm:min-h-[420px] sm:p-8 lg:min-h-[500px] lg:p-10"
                />

                {discount > 0 && (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm sm:left-5 sm:top-5 sm:px-4 sm:text-sm">
                    Save {discount}%
                  </span>
                )}

                {product.badge && (
                  <span className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#155EEF] shadow-sm backdrop-blur sm:bottom-5 sm:left-5">
                    {product.badge}
                  </span>
                )}

                {/* Main image wishlist heart */}
                <WishlistButton
                  product={product}
                  className="absolute right-3 top-3 z-10 size-10 border border-slate-200 shadow-sm sm:right-5 sm:top-5 sm:size-12"
                />
              </div>
            </div>
                        {/* Product description */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold sm:text-lg">
                About this product
              </h2>

              <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                {description}
              </p>
            </div>

            {/* Shopping benefits */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 sm:flex-col sm:items-start sm:p-4">
                <Truck className="size-5 shrink-0 text-[#155EEF]" />
                <div>
                  <p className="text-xs font-bold sm:text-sm">
                    Delivery options
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Check at checkout
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 sm:flex-col sm:items-start sm:p-4">
                <ShieldCheck className="size-5 shrink-0 text-[#155EEF]" />
                <div>
                  <p className="text-xs font-bold sm:text-sm">
                    Secure shopping
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Shop with confidence
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3 sm:flex-col sm:items-start sm:p-4">
                <RotateCcw className="size-5 shrink-0 text-[#155EEF]" />
                <div>
                  <p className="text-xs font-bold sm:text-sm">
                    Return policy
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Terms apply
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Product information */}
          <div className="min-w-0 lg:sticky lg:top-6">
            {/* Category and stock */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold capitalize tracking-wide text-[#155EEF]">
                {product.categoryName || "Uncategorized"}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  outOfStock ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {outOfStock ? (
                  <span className="size-2 rounded-full bg-red-500" />
                ) : (
                  <Check className="size-4" />
                )}

                {outOfStock
                  ? "Out of stock"
                  : product.stock <= 5
                    ? `Only ${product.stock} left`
                    : "In stock"}
              </span>
            </div>

            {/* Title and reviews */}
            <h1 className="mt-4 break-words text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:mt-5 lg:text-4xl xl:text-[42px]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <div className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-800">
                  {product.rating}
                </span>
              </div>

              <span className="text-slate-500">
                {product.reviews} customer reviews
              </span>
            </div>

            {/* Price */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Price
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                  {formatPrice(product.price)}
                </span>

                {discount > 0 && (
                  <span className="rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-600">
                    -{discount}%
                  </span>
                )}
              </div>

              {discount > 0 && (
                <p className="mt-2 text-sm text-slate-500">
                  Previous price{" "}
                  <span className="font-medium line-through">
                    {formatPrice(product.oldPrice)}
                  </span>
                </p>
              )}

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500 sm:text-sm">
                <PackageCheck className="size-4 shrink-0 text-[#155EEF]" />
                Product availability:{" "}
                {outOfStock
                  ? "Currently unavailable"
                  : `${product.stock} in stock`}
              </div>
            </div>


            {/* Purchase card */}
            <div className="fixed inset-x-0 bottom-0 z-50 mt-0 rounded-t-2xl border border-slate-200 bg-white p-3 shadow-[0_-4px_20px_rgba(15,23,42,0.10)] sm:p-4 lg:static lg:mt-6 lg:rounded-2xl lg:p-5 lg:shadow-sm">
              
<div className="flex items-center gap-2 sm:gap-3">
  {cartItem ? (
    <div className="flex h-11 flex-1 items-center justify-between rounded-xl border border-slate-200 bg-white px-3">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => {
          if (cartItem.quantity <= 1) {
            removeFromCart(product.id);
            setQuantity(1);
            toast.success("Product removed from cart.");
          } else {
            const nextQuantity = cartItem.quantity - 1;
            updateQuantity(product.id, nextQuantity);
            setQuantity(nextQuantity);
          }
        }}
        className="grid size-8 place-items-center text-slate-600 hover:text-[#155EEF]"
      >
        <Minus className="size-4" />
      </button>

      <span className="text-sm font-bold text-slate-900">
        {cartItem.quantity}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={cartItem.quantity >= product.stock}
        onClick={() => {
          const nextQuantity = cartItem.quantity + 1;
          updateQuantity(product.id, nextQuantity);
          setQuantity(nextQuantity);
        }}
        className="grid size-8 place-items-center text-slate-600 hover:text-[#155EEF] disabled:opacity-40"
      >
        <Plus className="size-4" />
      </button>
    </div>
  ) : (
    <Button
      type="button"
      disabled={outOfStock}
      onClick={() => {
        addToCart(
          { ...product, image: product.thumbnail || product.image },
          1
        );
        setQuantity(1);
        toast.success("Added to cart!", {
          description: `${product.name} added to your cart.`,
        });
      }}
      className="h-11 flex-1 rounded-xl bg-[#155EEF] text-sm font-bold text-white hover:bg-[#104AC5]"
    >
      <ShoppingCart className="mr-2 size-4" />
      Add to Cart
    </Button>
  )}

  <WishlistButton
    product={product}
    className="h-11 w-11 shrink-0 rounded-xl border border-slate-200"
  />
</div>

{/* Desktop subtotal */}
<div className="mt-4 hidden items-center justify-between border-t border-slate-100 pt-4 lg:flex">
  <span className="text-sm text-slate-500">Subtotal</span>
  <span className="text-lg font-extrabold">
    {formatPrice(product.price * quantity)}
  </span>
</div>

<p className="mt-4 hidden text-center text-xs leading-5 text-slate-500 lg:block">
  Your order total may change when delivery charges are applied.
</p>

            </div>

            {/* Store reassurance */}
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#155EEF]" />

              <div>
                <p className="text-sm font-bold">Shopping at UNIQUECO</p>

                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Review product details, delivery availability, and applicable
                  store policies before completing your purchase.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Return link */}
        <div className="mt-8 border-t border-slate-200 pt-6 sm:mt-12">
          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#155EEF] transition hover:gap-3"
          >
            <ArrowLeft className="size-4" />
            Continue browsing this category
          </Link>
        </div>
        {/* Product reviews and ratings */}
        <ProductReviews product={product} />
      </div>
    </main>
  );
}
