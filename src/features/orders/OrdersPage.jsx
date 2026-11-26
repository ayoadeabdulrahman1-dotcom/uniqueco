import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import {
  ArrowRight,
  ClipboardList,
  Package,
  ShoppingBag,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCustomerOrders } from "@/lib/actions";
import useAuth from "@/stores/authStore";

function formatPrice(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status) {
  switch (String(status || "Processing").toLowerCase()) {
    case "delivered":
      return {
        label: "Delivered",
        className: "bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
      };

    case "shipped":
      return {
        label: "Shipped",
        className: "bg-blue-50 text-blue-700",
        icon: Truck,
      };

    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-red-50 text-red-700",
        icon: XCircle,
      };

    case "pending":
      return {
        label: "Pending",
        className: "bg-amber-50 text-amber-700",
        icon: Clock3,
      };

    default:
      return {
        label: "Processing",
        className: "bg-indigo-50 text-indigo-700",
        icon: Package,
      };
  }
}

export default function OrdersPage() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (authLoading) return;

      if (!isAuthenticated || !user?.$id) {
        setOrders([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const customerOrders = await getCustomerOrders(user.$id);

        if (!cancelled) {
          setOrders(customerOrders);
        }
      } catch (error) {
        console.error("Unable to load orders:", error);
        if (!cancelled) {
          toast.error("Unable to load your orders.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [user?.$id, isAuthenticated, authLoading]);

  const filteredOrders = orders.filter((order) => {
  const status = String(order.orderStatus || "").toLowerCase();

  if (activeFilter === "all") return true;
  if (activeFilter === "cancelled") return status === "cancelled";
  if (activeFilter === "delivered") return status === "delivered";

  return true;
});
  return (
    <main className="min-h-screen bg-[#F5F7FB] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#155EEF]">
              Your UNIQUECO account
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#0B1F3A] sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
              Track your purchases and review your order history.
            </p>
          </div>

          <Button
            asChild
            className="bg-[#155EEF] hover:bg-[#124dcc]"
          >
            <Link to="/categories">
              Continue shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Order summary */}
        <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]">
                <ClipboardList className="h-6 w-6" />
              </div>

              <div>
                <p className="text-sm text-slate-500">Total orders</p>
                <p className="text-2xl font-bold text-[#0B1F3A]">
                  {orders.length}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock3 className="h-6 w-6" />
              </div>

              <div>
                <p className="text-sm text-slate-500">In progress</p>
                <p className="text-2xl font-bold text-[#0B1F3A]">
                  {
                    orders.filter((order) =>
                      ["processing", "pending", "shipped"].includes(
                        String(order.orderStatus || "Processing").toLowerCase()
                      )
                    ).length
                  }
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>

              <div>
                <p className="text-sm text-slate-500">Delivered</p>
                <p className="text-2xl font-bold text-[#0B1F3A]">
                  {
                    orders.filter(
                      (order) =>
                        String(order.orderStatus).toLowerCase() === "delivered"
                    ).length
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Order filters */}
<div className="mb-6 -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:px-0">
  <Button
    variant={activeFilter === "all" ? "default" : "outline"}
    onClick={() => setActiveFilter("all")}
    className={`shrink-0 whitespace-nowrap ${
      activeFilter === "all"
        ? "bg-[#155EEF] hover:bg-[#124dcc]"
        : "border-slate-200"
    }`}
  >
    All Orders ({orders.length})
  </Button>

  <Button
    variant={activeFilter === "cancelled" ? "default" : "outline"}
    onClick={() => setActiveFilter("cancelled")}
    className={`shrink-0 whitespace-nowrap ${
      activeFilter === "cancelled"
        ? "bg-red-600 hover:bg-red-700"
        : "border-slate-200"
    }`}
  >
    Cancelled ({orders.filter(
      (order) =>
        String(order.orderStatus).toLowerCase() === "cancelled"
    ).length})
  </Button>

  <Button
    variant={activeFilter === "delivered" ? "default" : "outline"}
    onClick={() => setActiveFilter("delivered")}
    className={`shrink-0 whitespace-nowrap ${
      activeFilter === "delivered"
        ? "bg-emerald-600 hover:bg-emerald-700"
        : "border-slate-200"
    }`}
  >
    Delivered ({orders.filter(
      (order) =>
        String(order.orderStatus).toLowerCase() === "delivered"
    ).length})
  </Button>
</div>

        {/* Orders list */}
        {isLoading ? (
  <Card className="border-slate-200 shadow-sm">
    <CardContent className="py-16 text-center text-slate-500">
      Loading your orders...
    </CardContent>
  </Card>
) : filteredOrders.length === 0 ? (
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="flex flex-col items-center px-6 py-16 text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-[#155EEF]">
                <ShoppingBag className="h-9 w-9" />
              </div>

              <h2 className="text-xl font-bold text-[#0B1F3A]">
                No orders yet
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                You haven't placed any orders yet. Once you complete
                checkout, your saved orders will appear here.
              </p>

              <Button
                asChild
                className="mt-6 bg-[#155EEF] hover:bg-[#124dcc]"
              >
                <Link to="/categories">
                  Explore categories
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order, index) => {
              const status = getStatusStyle(order.orderStatus);
              const StatusIcon = status.icon;
              const orderId = order.$id;

              const items = Array.isArray(order.orderDetails)
  ? order.orderDetails
  : [];

              const itemCount = items.reduce(
                (total, item) => total + (Number(item.quantity) || 1),
                0
              );

              return (
                <Card
                  key={String(orderId)}
                  className="overflow-hidden border-slate-200 shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardContent className="p-0">
                    {/* Order header */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                      <div className="flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-8">
                        <div>
                          <p className="text-xs text-slate-500">
                            Order number
                          </p>
                          <p className="mt-1 break-all text-sm font-bold text-[#0B1F3A] sm:text-base">
                            {String(orderId)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">Order date</p>
                          <p className="mt-1 font-medium text-slate-700">
                            {formatDate(order.createdAt || order.date)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">Items</p>
                          <p className="mt-1 font-medium text-slate-700">
                            {itemCount}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                      >
                        <StatusIcon className="h-4 w-4" />
                        {status.label}
                      </div>
                    </div>

                    {/* Order details */}
                    <div className="flex flex-col justify-between gap-4 bg-white p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-500">
                          Payment method
                        </p>

                        <p className="mt-1 font-medium capitalize text-slate-700">
                          {String(
                            order.paymentMethod || order.payment || "Not specified"
                          ).replaceAll("-", " ")}
                        </p>

                        {items.length > 0 && (
                          <div className="mt-3 space-y-1">
                            {items.slice(0, 2).map((item, itemIndex) => (
                              <p
                                key={item.id || item.productId || itemIndex}
                                className="truncate text-sm text-slate-500"
                              >
                                {item.productName || item.name || "Product"} ×{" "}
                                {Number(item.quantity) || 1}
                              </p>
                            ))}

                            {items.length > 2 && (
                              <p className="text-xs text-slate-400">
                                +{items.length - 2} more product(s)
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-6">
                        <div>
                          <p className="text-xs text-slate-500">
                            Order total
                          </p>
                          <p className="mt-1 text-lg font-bold text-[#155EEF] sm:text-xl">
                            {formatPrice(
                              order.total ?? order.totalAmount ?? order.amount
                            )}
                          </p>
                        </div>

                        <Button
                          asChild
                          variant="outline"
                          className="shrink-0 border-slate-200"
                        >
                          <Link
                            to={`/orders/${encodeURIComponent(String(orderId))}`}
                          >
                            Details
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        
      </div>
    </main>
  );
}
