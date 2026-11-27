
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { createOrder, getStoreSettings, createTransaction, getProducts } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/features/context/CartContext";
import useAuth from "@/stores/authStore";
import Paystack from "@paystack/inline-js";
import { functions, paystackVerificationFunctionId } from "@/lib/appwrite";

const initialForm = {
  fullname: "",
  mobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  deliveryNote: "",
};

const states = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

function formatPrice(amount, currencySymbol = "₦") {
  const formatted = new Intl.NumberFormat("en-NG", {
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

  return `${currencySymbol}${formatted}`;
}



export default function CheckoutPage() {
  const navigate = useNavigate();
  const {user, loading, isAuthenticated} = useAuth();

  const {
    cartItems,
    cartCount,
    subtotal,
    clearCart,
  } = useCart();

  const [form, setForm] = useState(initialForm);
  const [paymentMethod, setPaymentMethod] = useState("cash-on-delivery");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [settings, setSettings] = useState({
  currency: "NGN",
  currencySymbol: "₦",
  shippingFee: "1000",
  enableFreeDelivery: false,
  freeShippingThreshold: "50000",
  deliveryEstimate: "3–5 business days",
  enableCashOnDelivery: true,
  enablePaystack: true,
  enableTax: false,
  taxRate: "7.5",
});

const [settingsLoading, setSettingsLoading] = useState(true);

useEffect(() => {
  if (settingsLoading) return;

  if (!settings.enableCashOnDelivery && settings.enablePaystack) {
    setPaymentMethod("paystack");
  } else if (
    settings.enableCashOnDelivery &&
    !settings.enablePaystack
  ) {
    setPaymentMethod("cash-on-delivery");
  }
}, [settingsLoading, settings.enableCashOnDelivery, settings.enablePaystack]);
useEffect(() => {
  let cancelled = false;

  async function loadCheckoutSettings() {
    try {
      const savedSettings = await getStoreSettings();

      if (!cancelled && savedSettings) {
        setSettings((current) => ({
          ...current,
          ...savedSettings,
        }));
      }
    } catch (error) {
      console.error("Failed to load checkout settings:", error);
      toast.error("Unable to load store settings. Using defaults.");
    } finally {
      if (!cancelled) {
        setSettingsLoading(false);
      }
    }
  }

  loadCheckoutSettings();

  return () => {
    cancelled = true;
  };
}, []);

  useEffect(()=>{
    if(!isAuthenticated && !loading){
        toast.error("Login or Signup to continue");
        navigate("/signin");
    }else if(user){
        const {email, mobile, address, fullname, city, state, deliveryNote} = user;
        setForm({email, mobile, address, fullname, city, state, deliveryNote});
        console.log(user, loading, );
        
    }
  }, [isAuthenticated, user, loading])

  // Prevent checkout from rendering before authentication is confirmed
   if (loading || (!isAuthenticated && !user)) {
     return null;
   }


const shippingFee = Number(settings.shippingFee) || 0;

const deliveryFee = subtotal > 0
  ? settings.enableFreeDelivery
    ? 0
    : shippingFee
  : 0;

const taxRate = Number(settings.taxRate) || 0;

const taxAmount = settings.enableTax
  ? (subtotal * taxRate) / 100
  : 0;

const total = subtotal + deliveryFee + taxAmount;

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
  event.preventDefault();

  if (cartItems.length === 0) {
    toast.error("Your cart is empty.");
    return;
  }

  if (
    !form.fullname.trim() ||
    !form.mobile.trim() ||
    !form.address.trim() ||
    !form.city.trim() ||
    !form.state
  ) {
    toast.error("Please complete all required delivery fields.");
    return;
  }

  if (!/^[0-9+\s()-]{7,20}$/.test(form.mobile.trim())) {
    toast.error("Please enter a valid phone number.");
    return;
  }

  if (
    form.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  ) {
    toast.error("Please enter a valid email address.");
    return;
  }

  if (
    paymentMethod === "cash-on-delivery" &&
    !settings.enableCashOnDelivery
  ) {
    toast.error("Cash on delivery is currently unavailable.");
    return;
  }

  if (paymentMethod === "paystack" && !settings.enablePaystack) {
    toast.error("Paystack is currently unavailable.");
    return;
  }

  // if (paymentMethod === "bank-transfer") {
  //   toast.info("Bank transfer is coming soon.");
  //   return;
  // }

  if (!user?.$id) {
    toast.error("Please sign in again before placing your order.");
    return;
  }

  if (paymentMethod === "paystack") {
    if (!form.email.trim()) {
      toast.error("Please enter your email address for Paystack.");
      return;
    }

    const publicKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;

    if (!publicKey) {
      toast.error("Paystack public key is missing. Check your .env file.");
      return;
    }
  }

  setIsSubmitting(true);

try {
  const latestProducts = await getProducts();

  const productMap = new Map(
    latestProducts.map((product) => [product.id, product])
  );

  const unavailableItems = cartItems.filter((item) => {
    const latestProduct = productMap.get(item.id);

    return (
      !latestProduct ||
      Number(latestProduct.stock ?? 0) < Number(item.quantity || 1)
    );
  });

  if (unavailableItems.length > 0) {
    const productNames = unavailableItems
      .map((item) => item.name)
      .join(", ");

    toast.error("Some products are unavailable or out of stock.", {
      description: productNames,
    });

    setIsSubmitting(false);
    return;
  }
} catch (error) {
  console.error("Stock validation error:", error);
  toast.error("Unable to verify product availability. Please try again.");
  setIsSubmitting(false);
  return;
}

  const saveOrder = async (
  method,
  transactionReference = "",
  finalize = true
) => {
    const order = await createOrder({
      customerId: user.$id,
      taxAmount,

      items: cartItems.map((item) => ({
        id: item.id,
        productId: item.id,
        name: item.name,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
      })),

      subtotal,
      deliveryFee,
      total,
      paymentMethod: method,

      deliveryAddress: {
        fullname: form.fullname.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state,
        deliveryNote: (form.deliveryNote || "").trim(),
      },
    });

    const completed = {
      id: order.$id,
      orderNumber: order.$id,
      status: order.orderStatus,
      paymentMethod:
        method === "paystack" ? "Paystack" : "Cash on delivery",
      paymentStatus: order.paymentStatus,
      paymentReference: transactionReference,
      total,
    };

if (finalize) {
  clearCart();
  setCompletedOrder(completed);
}

return order;
  };

  // PAYSTACK PAYMENT
  if (paymentMethod === "paystack") {
    try {
      const paystack = new Paystack();

      paystack.newTransaction({
        key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
        email: form.email.trim(),
        amount: Math.round(total * 100),
        currency: "NGN",
        firstName: form.fullname.trim().split(/\s+/)[0],
        phone: form.mobile.trim(),

        onSuccess: async (transaction) => {
  try {
    // Save the order first, but don't finalize it yet.
    const order = await saveOrder(
      "paystack",
      transaction.reference,
      false
    );

    // Ask Appwrite to verify the transaction with Paystack.
    const execution = await functions.createExecution({
      functionId: paystackVerificationFunctionId,
      body: JSON.stringify({
        orderId: order.$id,
        reference: transaction.reference,
      }),
      async: false,
    });

    const result = JSON.parse(execution.responseBody || "{}");

    if (execution.responseStatusCode !== 200 || !result.success) {
      throw new Error(
        result.message || "Paystack payment verification failed."
      );
    }
    // Save the verified transaction in Appwrite.
await createTransaction({
  orderId: order.$id,
  customerId: user.$id,
  amount: total,
  method: "Paystack",
  reference: transaction.reference,
  status: "Successful",
});

    // Finalize the order only after successful verification.
    clearCart();

    setCompletedOrder({
      id: order.$id,
      orderNumber: order.$id,
      status: order.orderStatus,
      paymentMethod: "Paystack",
      paymentStatus: "paid",
      paymentReference: transaction.reference,
      total,
    });

    toast.success("Payment verified successfully. Your order is confirmed.");
  } catch (error) {
    console.error("Paystack verification error:", error);

    toast.error(
      error.message || "Unable to verify your payment. Please contact support."
    );
  } finally {
    setIsSubmitting(false);
  }
},

        onCancel: () => {
          setIsSubmitting(false);
          toast.info("Payment was cancelled.");
        },

        onError: (error) => {
          setIsSubmitting(false);
          console.error("Paystack error:", error);
          toast.error(error.message || "Unable to start Paystack payment.");
        },
      });
    } catch (error) {
      console.error("Paystack initialization error:", error);
      toast.error(error.message || "Unable to open Paystack.");
      setIsSubmitting(false);
    }

    return;
  }

  
// CASH ON DELIVERY
try {
  const order = await saveOrder("cash-on-delivery", "", false);

  await createTransaction({
    orderId: order.$id,
    customerId: user.$id,
    amount: total,
    method: "Cash on Delivery",
    reference: `COD-${order.$id}`,
    status: "Pending",
  });

  clearCart();

  setCompletedOrder({
    id: order.$id,
    orderNumber: order.$id,
    status: order.orderStatus,
    paymentMethod: "Cash on Delivery",
    paymentStatus: order.paymentStatus,
    paymentReference: "",
    total,
  });

  toast.success("Your order was saved successfully!");
} catch (error) {
  console.error("Unable to save order or transaction:", error);
  toast.error(error.message || "Unable to place your order.");
} finally {
  setIsSubmitting(false);
}
}


  // Order confirmation
  if (completedOrder) {
    return (
      <main className="min-h-screen bg-[#F5F7FB] px-4 py-12">
        <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#155EEF]">
            UNIQUECO checkout
          </p>

          <h1 className="mt-2 text-center text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
            Order placed successfully!
          </h1>

          <p className="mt-3 text-center text-sm leading-6 text-slate-500">
            Your order has been saved successfully. You can view your order details in your account.
          </p>

          <div className="mt-7 space-y-4 rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">Order number</span>
              <span className="font-bold text-[#0B1F3A]">
                {completedOrder.id}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">Payment method</span>
              <span className="text-right text-sm font-semibold text-slate-700">
                {completedOrder.paymentMethod}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-slate-500">Order status</span>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {completedOrder.status}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="font-semibold text-[#0B1F3A]">
                Order total
              </span>
              <span className="text-xl font-bold text-[#155EEF]">
                {formatPrice(completedOrder.total, settings.currencySymbol)}
              </span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              onClick={() => navigate("/orders")}
              className="bg-[#155EEF] hover:bg-[#124dcc]"
            >
              View my orders
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button asChild variant="outline">
              <Link to="/categories">Continue shopping</Link>
            </Button>
          </div>
        </section>
      </main>
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FB] px-4 py-12">
        <section className="max-w-md text-center">
          <ShoppingBag className="mx-auto h-14 w-14 text-slate-300" />

          <h1 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
            Your cart is empty
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Add products to your cart before proceeding to checkout.
          </p>

          <Button asChild className="mt-6 bg-[#155EEF] hover:bg-[#124dcc]">
            <Link to="/categories">Explore products</Link>
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/cart"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#155EEF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to cart
        </Link>

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#155EEF]">
            Almost yours
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add your delivery details and review your order.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid items-start gap-6 lg:grid-cols-[1fr_380px]"
        >
          {/* Delivery and payment form */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                  <Truck className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    Delivery information
                  </h2>
                  <p className="text-sm text-slate-500">
                    Where should we deliver your order?
                    <p className="mt-1 text-xs text-blue-600">
                      Estimated delivery: {settings.deliveryEstimate}
                    </p>
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="fullname"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Full name *
                  </label>
                  <Input
                    id="fullname"
                    name="fullname"
                    value={form.fullname}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="mobile"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Phone number *
                  </label>
                  <Input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="08012345678"
                    autoComplete="tel"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email address
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Street address *
                  </label>
                  <Input
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House number, street, or landmark"
                    autoComplete="street-address"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    City *
                  </label>
                  <Input
                    id="city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Your city"
                    autoComplete="address-level2"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="state"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    State *
                  </label>
                  <select
                    id="state"
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    autoComplete="address-level1"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-[#155EEF] focus-visible:ring-2 focus-visible:ring-[#155EEF]/20"
                  >
                    <option value="">Select your state</option>
                    {states.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="deliveryNote"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Delivery note (optional)
                  </label>
                  <textarea
                    id="deliveryNote"
                    name="deliveryNote"
                    value={form.deliveryNote}
                    onChange={handleChange}
                    placeholder="Nearby landmark or additional instructions"
                    rows={3}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-[#155EEF] focus-visible:ring-2 focus-visible:ring-[#155EEF]/20"
                  />
                </div>
              </div>
            </section>

            {/* Payment options */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Payment method
              </h2>


              <div className="mt-5 space-y-3">
                {settings.enableCashOnDelivery && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#155EEF]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash-on-delivery"
                    checked={paymentMethod === "cash-on-delivery"}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="mt-1 accent-[#155EEF]"
                  />
                  <span>
                    <span className="block font-semibold text-[#0B1F3A]">
                      Cash on delivery
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">
                      Pay when your order arrives.
                    </span>
                  </span>
                </label>
                 )}
                

                {/* <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#155EEF]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank-transfer"
                    checked={paymentMethod === "bank-transfer"}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="mt-1 accent-[#155EEF]"
                  />
                  <span>
                    <span className="block font-semibold text-[#0B1F3A]">
                      Bank transfer
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">
                      Payment processing is not connected.
                    </span>
                  </span>
                </label> */}

              {settings.enablePaystack && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#155EEF]">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paystack"
                    checked={paymentMethod === "paystack"}
                    onChange={(event) => setPaymentMethod(event.target.value)}
                    className="mt-1 accent-[#155EEF]"
                  />
                  <span>
                    <span className="block font-semibold text-[#0B1F3A]">
                      Paystack
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">
                      A payment provider must be integrated first.
                    </span>
                  </span>
                </label>
               )}
                
              </div>
            </section>
          </div>

          {/* Order summary */}
          <aside className="lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Order summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {cartCount} item(s) in your cart
              </p>

              <div className="mt-5 max-h-72 space-y-4 overflow-y-auto">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-[#0B1F3A]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Quantity: {item.quantity}
                      </p>
                      <p className="mt-1 font-semibold text-[#155EEF]">
                        {formatPrice(
                          (Number(item.price) || 0) *
                            (Number(item.quantity) || 1),
                          settings.currencySymbol
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-[#0B1F3A]">
                    {formatPrice(subtotal, settings.currencySymbol)}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-500">Delivery</span>
                  <span className="font-medium text-[#0B1F3A]">
                    {deliveryFee === 0
                      ? "Free"
                      : formatPrice(deliveryFee, settings.currencySymbol)}
                  </span>
                </div>
                {settings.enableTax && (
                   <div className="flex justify-between gap-4 text-sm">
                     <span className="text-slate-500">
                       Tax ({taxRate}%)
                     </span>
                     <span className="font-medium text-[#0B1F3A]">
                       {formatPrice(taxAmount, settings.currencySymbol)}
                     </span>
                   </div>
                 )}

                <div className="flex justify-between gap-4 border-t border-slate-100 pt-4">
                  <span className="font-bold text-[#0B1F3A]">Total</span>
                  <span className="text-xl font-bold text-[#155EEF]">
                    {formatPrice(total, settings.currencySymbol)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={
                  isSubmitting ||
                  settingsLoading ||
                  (!settings.enableCashOnDelivery && !settings.enablePaystack)
                }
                className="mt-6 h-12 w-full bg-[#155EEF] font-semibold hover:bg-[#124dcc]"
              >
                {isSubmitting ? "Saving order..." : "Place order"}
                {!isSubmitting && <ArrowRight className="ml-2 h-4 w-4" />}
              </Button>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-xs leading-5 text-slate-500">                
                  Payments are processed securely, and orders are submitted for delivery. 
                  Your order details will be saved for processing and fulfillment.
                </p>
              </div>
            </section>
          </aside>
        </form>
      </div>
    </main>
  );
}
