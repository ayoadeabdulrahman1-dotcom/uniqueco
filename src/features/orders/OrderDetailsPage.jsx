
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getCustomerOrders,cancelCustomerOrder } from "@/lib/actions";
import useAuth from "@/stores/authStore";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
function formatPrice(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function getStatus(status) {
  const normalized = String(status || "Processing").toLowerCase();

  if (normalized === "delivered") {
    return {
      label: "Delivered",
      description: "Your order has been delivered.",
      icon: CheckCircle2,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    };
  }

  if (normalized === "shipped") {
    return {
      label: "Shipped",
      description: "Your order is marked as shipped.",
      icon: Truck,
      color: "text-blue-600",
      background: "bg-blue-50",
    };
  }

  if (normalized === "cancelled") {
    return {
      label: "Cancelled",
      description: "This order has been cancelled.",
      icon: XCircle,
      color: "text-red-600",
      background: "bg-red-50",
    };
  }

  if (normalized === "pending") {
    return {
      label: "Pending",
      description: "Your order is awaiting processing.",
      icon: Clock3,
      color: "text-amber-600",
      background: "bg-amber-50",
    };
  }

  return {
    label: "Processing",
    description: "Your order is being processed.",
    icon: Package,
    color: "text-indigo-600",
    background: "bg-indigo-50",
  };
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
const navigate = useNavigate();

const { user, loading: authLoading, isAuthenticated } = useAuth();

const [order, setOrder] = useState(null);
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  let cancelled = false;

  async function loadOrder() {
    if (authLoading) return;

    if (!isAuthenticated || !user?.$id) {
      setOrder(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const customerOrders = await getCustomerOrders(user.$id);

      const foundOrder = customerOrders.find(
        (item) => String(item.$id) === String(orderId)
      );

      if (!cancelled) {
        setOrder(foundOrder || null);
      }
    } catch (error) {
      console.error("Unable to load order details:", error);

      if (!cancelled) {
        toast.error("Unable to load order details.");
      }
    } finally {
      if (!cancelled) {
        setIsLoading(false);
      }
    }
  }

  loadOrder();

  return () => {
    cancelled = true;
  };
}, [orderId, user?.$id, isAuthenticated, authLoading]);

  async function handleCancelOrder() {
  if (!order || !user?.$id) return;

  const confirmed = window.confirm(
    "Are you sure you want to cancel this order?"
  );

  if (!confirmed) return;

  try {
    const updatedOrder = await cancelCustomerOrder(
      order.$id,
      user.$id
    );

    setOrder(updatedOrder);

    toast.success("Order cancelled successfully.");
  } catch (error) {
    console.error("Unable to cancel order:", error);
    toast.error(error.message || "Could not cancel this order.");
  }
}
  if (isLoading) {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F7FB]">
      <p className="text-slate-500">Loading order details...</p>
    </main>
  );
}
  if (!order) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F7FB] px-4 py-12">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#155EEF]">
            <ShoppingBag className="h-8 w-8" />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
            Order not found
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We couldn't find this order. Please check the order number or return to your orders.
          </p>

          <Button asChild className="mt-6 bg-[#155EEF] hover:bg-[#124dcc]">
            <Link to="/orders">Back to my orders</Link>
          </Button>
        </div>
      </main>
    );
  }

  const status = getStatus(order.orderStatus);
  const StatusIcon = status.icon;

  const items = Array.isArray(order.orderDetails)
  ? order.orderDetails
  : [];

  const address = {
  fullName: order.deliveryName,
  phone: order.deliveryMobile,
  email: order.deliveryEmail,
  address: order.deliveryAddress,
  city: order.deliveryCity,
  state: order.deliveryState,
  deliveryNote: order.deliveryNote,
};
  const paymentMethod = String(
    order.paymentMethod || order.payment || "Not specified"
  ).replaceAll("-", " ");

  const subtotal = Number(
    order.subtotal ??
      items.reduce(
        (sum, item) =>
          sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
        0
      )
  );

  const deliveryFee = Number(order.deliveryFee) || 0;
  const total = Number(order.total ?? order.totalAmount ?? order.amount) || 0;
  const normalizedStatus = String(order.orderStatus || "pending").toLowerCase();

  const canCancel = ["processing", "pending"].includes(normalizedStatus);

  const progressSteps = [
    {
      label: "Order placed",
      description: "We've received your order.",
      completed: true,
      icon: CheckCircle2,
    },
    {
      label: "Processing",
      description: "The order is awaiting fulfillment.",
      completed: ["processing", "shipped", "delivered"].includes(
        normalizedStatus
      ),
      icon: Package,
    },
    {
      label: "Shipped",
      description: "The order is marked as shipped.",
      completed: ["shipped", "delivered"].includes(normalizedStatus),
      icon: Truck,
    },
    {
      label: "Delivered",
      description: "The order is marked as delivered.",
      completed: normalizedStatus === "delivered",
      icon: CheckCircle2,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#155EEF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my orders
        </Link>

        {/* Heading */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-center sm:gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              UNIQUECO order details
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
              Order details
            </h1>

            <p className="mt-2 break-all text-xs text-slate-500 sm:text-sm">
              Order #{String(order.$id)}
            </p>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${status.background} ${status.color}`}
          >
            <StatusIcon className="h-4 w-4" />
            {status.label}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[1fr_340px]">
          {/* Main column */}
          <div className="space-y-6">
            {/* Order information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Order information
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-slate-500">Order number</p>
                  <p className="mt-1 break-all font-semibold text-[#0B1F3A]">
                    {String(order.$id)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Date placed</p>
                  <p className="mt-1 font-medium text-[#0B1F3A]">
                    {formatDate(order.createdAt || order.date)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Payment method</p>
                  <p className="mt-1 font-medium capitalize text-[#0B1F3A]">
                    {paymentMethod}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Payment status</p>
                  <p className="mt-1 font-medium text-[#0B1F3A]">
                    {order.paymentStatus || "Pending"}
                  </p>
                </div>
              </div>
            </section>

            {/* Purchased products */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Items ordered
                </h2>

                <span className="text-sm text-slate-500">
                  {items.reduce(
                    (sum, item) => sum + (Number(item.quantity) || 1),
                    0
                  )}{" "}
                  item(s)
                </span>
              </div>

              {items.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">
                  No product details were saved with this order.
                </p>
              ) : (
                <div className="mt-5 divide-y divide-slate-100">
                  {items.map((item, index) => (
                    <div
                      key={item.id || item.productId || index}
                      className="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-20">
                        {item.productID?.thumbnail ? (
                          <img
                            src={item.productID.thumbnail}
                            alt={item.productName || "Product"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-400">
                            <Package className="h-7 w-7" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 font-semibold text-[#0B1F3A]">
                          {item.productName || item.name || item.title || "Product"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                          Quantity: {Number(item.quantity) || 1}
                        </p>

                        <p className="mt-2 font-bold text-[#155EEF]">
                          {formatPrice(
                            (Number(item.price) || 0) *
                              (Number(item.quantity) || 1)
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Delivery address */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                  <MapPin className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    Delivery address
                  </h2>
                  <p className="text-sm text-slate-500">
                    Delivery information provided at checkout
                  </p>
                </div>
              </div>

              {typeof address === "string" ? (
                <p className="mt-5 text-sm leading-6 text-slate-600">
                  {address}
                </p>
              ) : (
                <div className="mt-5 space-y-2 text-sm leading-6 text-slate-600">
                  <p className="font-semibold text-[#0B1F3A]">
                    {address.fullName || address.name || "Name not provided"}
                  </p>

                  {address.phone && <p>{address.phone}</p>}
                  {address.email && <p>{address.email}</p>}

                  <p>
                    {[address.address, address.city, address.state]
                      .filter(Boolean)
                      .join(", ") || "No delivery address was saved."}
                  </p>

                  {address.deliveryNote && (
                    <p className="rounded-lg bg-slate-50 p-3">
                      <span className="font-semibold">Delivery note: </span>
                      {address.deliveryNote}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Order progress */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Order progress
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {status.description}
              </p>

              {normalizedStatus === "cancelled" ? (
                <div className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">Order cancelled</p>
                    <p className="mt-1 text-sm">
                      This order has been cancelled. If a payment was made, any applicable refund will be handled according to the store's refund policy.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  {progressSteps.map((step, index) => {
                    const StepIcon = step.icon;

                    return (
                      <div key={step.label} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                              step.completed
                                ? "bg-blue-50 text-[#155EEF]"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            <StepIcon className="h-5 w-5" />
                          </div>

                          {index < progressSteps.length - 1 && (
                            <div
                              className={`mt-2 min-h-6 w-0.5 flex-1 ${
                                step.completed ? "bg-blue-200" : "bg-slate-200"
                              }`}
                            />
                          )}
                        </div>

                        <div className="pb-2">
                          <p
                            className={`font-semibold ${
                              step.completed
                                ? "text-[#0B1F3A]"
                                : "text-slate-400"
                            }`}
                          >
                            {step.label}
                          </p>

                          <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Summary sidebar */}
          <aside className="space-y-4 sm:space-y-5 lg:sticky lg:top-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Payment summary
              </h2>

              <div className="mt-5 space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-[#0B1F3A]">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Delivery fee</span>
                  <span className="font-medium text-[#0B1F3A]">
                    {deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex justify-between gap-3">
                    <span className="font-bold text-[#0B1F3A]">Total</span>
                    <span className="text-xl font-bold text-[#155EEF]">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
              </div>

              {canCancel && (
                 <Button
                   type="button"
                   variant="outline"
                   onClick={handleCancelOrder}
                   className="mt-6 w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                 >
                   <XCircle className="mr-2 h-4 w-4" />
                   Cancel Order
                 </Button>
               )}

              <Button
                asChild
                className="mt-3 w-full bg-[#155EEF] hover:bg-[#124dcc]"
              >
                <Link to="/categories">
                  Continue shopping
                </Link>
              </Button>

              <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />  
                <p className="text-xs leading-5 text-slate-500">
                  Order information is retrieved from your account. Status updates reflect the latest order status available to us.
                </p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
