
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getAllOrders, updateAdminOrder } from "@/lib/actions";
import {
  Search,
  ShoppingCart,
  Eye,
  X,
  Package,
  MapPin,
  Phone,
  CalendarDays,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";


const orderStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const paymentStatuses = ["Paid", "Pending", "Failed", "Refunded"];
function mapAppwriteOrder(order) {
  const customer =
    typeof order.customerId === "object"
      ? order.customerId
      : {};

  const statusLabels = {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };

  const paymentLabels = {
    unpaid: "Pending",
    paid: "Paid",
    failed: "Failed",
    refunded: "Refunded",
  };

  return {
    id: order.$id,
    customer:
      order.deliveryName || customer.fullname || "Unknown customer",
    email: order.deliveryEmail || customer.email || "—",
    phone: order.deliveryMobile || customer.mobile || "—",
    date: order.date || order.$createdAt,
    total: Number(order.total) || 0,
    paymentMethod: order.paymentMethod || "—",
    paymentStatus:
      paymentLabels[String(order.paymentStatus).toLowerCase()] ||
      order.paymentStatus,
    status:
      statusLabels[String(order.orderStatus).toLowerCase()] ||
      order.orderStatus,
    address: [
      order.deliveryAddress,
      order.deliveryCity,
      order.deliveryState,
    ]
      .filter(Boolean)
      .join(", ") || "—",
    items: (order.orderDetails || []).map((item) => ({
      id: item.$id,
      name: item.productName || "Unknown product",
      quantity: Number(item.quantity) || 0,
      price: Number(item.price) || 0,
    })),
  };
}
function formatPrice(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const styles = {
    Pending: "bg-amber-50 text-amber-700",
    Processing: "bg-blue-50 text-blue-700",
    Shipped: "bg-violet-50 text-violet-700",
    Delivered: "bg-emerald-50 text-emerald-700",
    Cancelled: "bg-red-50 text-red-700",
    Paid: "bg-emerald-50 text-emerald-700",
    Failed: "bg-red-50 text-red-700",
    Refunded: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function OrderDetailsModal({ order, onClose, onUpdate }) {
  const [newStatus, setNewStatus] = useState(order.status);
  const [newPaymentStatus, setNewPaymentStatus] = useState(
    order.paymentStatus
  );
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function saveChanges() {
  try {
    setSaving(true);
    setSaved(false);

    await onUpdate(order.id, {
      status: newStatus,
      paymentStatus: newPaymentStatus,
    });

    setSaved(true);
  } catch (error) {
    toast.error(error.message || "Unable to update order.");
  } finally {
    setSaving(false);
  }
}

  const itemCount = order.items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4">
      <div className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-2xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Order details
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {order.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          {saved && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={18} />
              Order status updated for this session.
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="min-w-0 rounded-xl bg-slate-50 p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} /> Order date
              </div>
              <p className="mt-2 font-semibold text-slate-900">
                {formatDate(order.date)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl bg-slate-50 p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Package size={16} /> Items
              </div>
              <p className="mt-2 font-semibold text-slate-900">
                {itemCount} item{itemCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <section>
            <h3 className="font-semibold text-slate-900">Customer information</h3>
            <div className="mt-3 space-y-3 rounded-xl border border-slate-200 p-3.5 sm:p-4">
              <p className="font-semibold text-slate-900">{order.customer}</p>
              <p className="break-all text-sm text-slate-600">{order.email}</p>
              <p className="flex items-start gap-2 text-sm text-slate-600">
                <Phone size={16} className="mt-0.5 shrink-0" />
                {order.phone}
              </p>
              <p className="flex items-start gap-2 text-sm text-slate-600">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                {order.address}
              </p>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900">Products ordered</h3>
            <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 px-3.5 sm:px-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 py-4">
                <span className="font-semibold text-slate-900">Order total</span>
                <span className="text-lg font-bold text-[#155EEF]">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-semibold text-slate-900">Payment information</h3>
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-nowrap sm:p-4">
              <CreditCard size={20} className="text-slate-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {order.paymentMethod}
                </p>
                <p className="mt-1 text-xs text-slate-500">Payment status</p>
              </div>
              <div className="ml-auto">
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 p-3.5 sm:p-4">
            <h3 className="font-semibold text-slate-900">Update order</h3>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Order status
              </label>
              <select
                value={newStatus}
                onChange={(event) => {
                  setNewStatus(event.target.value);
                  setSaved(false);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Payment status
              </label>
              <select
                value={newPaymentStatus}
                onChange={(event) => {
                  setNewPaymentStatus(event.target.value);
                  setSaved(false);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
              >
                {paymentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={saveChanges}
              disabled={saving}
              className="w-full rounded-xl bg-[#155EEF] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving changes..." : "Save order changes"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
  async function fetchOrders() {
    try {
      setLoading(true);

      const response = await getAllOrders();

      setOrders(response.map(mapAppwriteOrder));
    } catch (error) {
      console.error("Error loading admin orders:", error);
      toast.error("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  fetchOrders();
}, []);
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [order.id, order.customer, order.email, order.phone]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "all" || order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalRevenue = orders
    .filter(
      (order) =>
        order.paymentStatus === "Paid" && order.status !== "Cancelled"
    )
    .reduce((total, order) => total + order.total, 0);

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  async function updateOrder(orderId, changes) {
  const paymentStatusValues = {
    Pending: "unpaid",
    Paid: "paid",
    Failed: "failed",
    Refunded: "refunded",
  };

  try {
    await updateAdminOrder(orderId, {
      orderStatus: changes.status.toLowerCase(),
      paymentStatus: paymentStatusValues[changes.paymentStatus],
    });

    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, ...changes } : order
      )
    );

    setSelectedOrder((current) =>
      current?.id === orderId ? { ...current, ...changes } : current
    );

    toast.success("Order updated successfully.");
  } catch (error) {
    console.error("Failed to update order:", error);
    throw error;
  }
}

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <p className="text-sm text-slate-500">
          Review and manage customer purchases
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Orders
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total orders</p>
            <ShoppingCart className="text-blue-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{orders.length}</p>
          <p className="mt-1 text-xs text-slate-500">Orders</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Paid order revenue</p>
            <CreditCard className="text-emerald-600" size={21} />
          </div>
          <p className="mt-3 break-words text-xl font-bold text-slate-900 sm:text-2xl">
            {formatPrice(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Paid, non-cancelled order</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending orders</p>
            <Clock3 className="text-amber-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{pendingCount}</p>
          <p className="mt-1 text-xs text-slate-500">Awaiting processing</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Delivered orders</p>
            <Truck className="text-violet-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">{deliveredCount}</p>
          <p className="mt-1 text-xs text-slate-500">Marked as delivered</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order ID, customer, email or phone..."
              aria-label="Search orders"
             className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by order status"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white lg:w-48"
          >
            <option value="all">All order statuses</option>
            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(event) => setPaymentFilter(event.target.value)}
            aria-label="Filter by payment status"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white lg:w-48"
          >
            <option value="all">All payment statuses</option>
            {paymentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-900">{filteredOrders.length}</span>{" "}
            of {orders.length} orders
          </p>

          {(search || statusFilter !== "all" || paymentFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setPaymentFilter("all");
              }}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
           <div className="py-16 text-center">
             <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
             <p className="mt-3 text-sm text-slate-500">
               Loading orders...
             </p>
           </div>
         ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">No orders found</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try another search or filter.
            </p>
          </div>
        ) : (
          <>
           
{/* Mobile order cards */}
<div className="mt-4 space-y-3 md:hidden">
  {filteredOrders.map((order) => (
    <article
      key={order.id}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Order ID
          </p>
          <p className="mt-1 break-all text-sm font-bold text-slate-900">
            {order.id}
          </p>
          <p className="mt-2 truncate text-sm font-semibold text-slate-700">
            {order.customer}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {formatDate(order.date)}
          </p>
        </div>

        <StatusBadge status={order.status} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-500">Order total</p>
          <p className="mt-1 break-words text-base font-bold text-slate-900">
            {formatPrice(order.total)}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-slate-500">Payment</p>
          <div className="mt-1">
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSelectedOrder(order)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
      >
        <Eye size={16} />
        View order details
      </button>
    </article>
  ))}
</div>


            {/* Desktop orders table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="border-y border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-4 font-semibold">Order</th>
                    <th className="px-3 py-4 font-semibold">Customer</th>
                    <th className="px-3 py-4 font-semibold">Date</th>
                    <th className="px-3 py-4 font-semibold">Total</th>
                    <th className="px-3 py-4 font-semibold">Payment</th>
                    <th className="px-3 py-4 font-semibold">Status</th>
                    <th className="px-3 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-4 text-sm font-semibold text-slate-900">
                        {order.id}
                      </td>
                      <td className="px-3 py-4">
                        <p className="text-sm font-semibold text-slate-900">
                          {order.customer}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{order.email}</p>
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600">
                        {formatDate(order.date)}
                      </td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-3 py-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-3 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-3 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={15} /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={updateOrder}
        />
      )}
    </div>
  );
}
