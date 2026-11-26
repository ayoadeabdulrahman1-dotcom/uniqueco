
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getAllOrders } from "@/lib/actions";
import {
  Search,
  Users,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  Wallet,
  Eye,
  X,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";
function mapOrdersToCustomers(orders) {
  const customerMap = new Map();

  orders.forEach((order) => {
    const profile =
      typeof order.customerId === "object" && order.customerId !== null
        ? order.customerId
        : {};

    const customerId =
      profile.$id ||
      (typeof order.customerId === "string" ? order.customerId : null) ||
      order.deliveryEmail ||
      order.$id;

    if (!customerMap.has(customerId)) {
      customerMap.set(customerId, {
        id: customerId,
        name: order.deliveryName || profile.fullname || "Unknown customer",
        email: order.deliveryEmail || profile.email || "—",
        phone: order.deliveryMobile || profile.mobile || "—",
        location: [
          order.deliveryAddress,
          order.deliveryCity,
          order.deliveryState,
        ]
          .filter(Boolean)
          .join(", ") || "—",
        joined: order.date || order.$createdAt,
        orders: 0,
        spent: 0,
        status: "Active",
        orderHistory: [],
      });
    }

    const customer = customerMap.get(customerId);

    customer.orders += 1;
    customer.spent += Number(order.total) || 0;

    const orderDate = order.date || order.$createdAt;

    if (
      orderDate &&
      (!customer.joined || new Date(orderDate) < new Date(customer.joined))
    ) {
      customer.joined = orderDate;
    }

    customer.orderHistory.push({
      id: order.$id,
      date: orderDate,
      total: Number(order.total) || 0,
      status: order.orderStatus || "pending",
      paymentStatus: order.paymentStatus || "unpaid",
    });
  });

  return Array.from(customerMap.values());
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

function CustomerStatus({ status }) {
  const active = status === "Active";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function CustomerAvatar({ name, size = "normal" }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-[#155EEF] ${
        size === "large" ? "h-16 w-16 text-lg" : "h-11 w-11 text-sm"
      }`}
      aria-label={name}
    >
      {initials}
    </div>
  );
}

function CustomerDetails({ customer, onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4">
      <div className="max-h-[88dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 sm:py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Customer profile
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {customer.id}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          <div className="flex flex-row items-center gap-3 rounded-2xl bg-slate-50 p-4 text-left sm:gap-4 sm:p-6">
            <CustomerAvatar name={customer.name} size="large" />
            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold text-slate-900">
                {customer.name}
              </h3>
              <p className="mt-1 break-all text-sm text-slate-500">
                {customer.email}
              </p>
              <div className="mt-2">
                <CustomerStatus status={customer.status} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Total orders</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {customer.orders}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Total spending</p>
              <p className="mt-2 break-words text-xl font-bold text-slate-900">
                {formatPrice(customer.spent)}
              </p>
            </div>
          </div>

          <section>
            <h3 className="font-semibold text-slate-900">
              Contact information
            </h3>
            <div className="mt-3 space-y-3 rounded-xl border border-slate-200 p-3.5 sm:space-y-4 sm:p-4">
              <div className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Email address</p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-800">
                    {customer.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Phone number</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {customer.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {customer.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div>
                  <p className="text-xs text-slate-500">Customer since</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(customer.joined)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
  <h3 className="font-semibold text-slate-900">
    Order History
  </h3>

  {customer.orderHistory.length === 0 ? (
    <p className="mt-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-500">
      No order history found.
    </p>
  ) : (
    <div className="mt-3 space-y-2.5">
      {customer.orderHistory.map((order) => (
        <div
          key={order.id}
          className="rounded-xl border border-slate-200 p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">
                Order ID
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-slate-900">
                #{order.id}
              </p>
            </div>

            <p className="text-sm font-bold text-slate-900">
              {formatPrice(order.total)}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3">
            <div>
              <p className="text-xs text-slate-500">
                Order date
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {formatDate(order.date)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Order status
              </p>
              <p className="mt-1 text-sm font-medium capitalize text-slate-700">
                {order.status}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Payment status
              </p>
              <p className="mt-1 text-sm font-medium capitalize text-slate-700">
                {order.paymentStatus}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )}
</section>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close profile
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
const [loading, setLoading] = useState(true);
useEffect(() => {
  async function fetchCustomers() {
    try {
      setLoading(true);

      const orders = await getAllOrders();

      const customerData = mapOrdersToCustomers(orders);

      setCustomers(customerData);
    } catch (error) {
      console.error("Error loading customers:", error);
      toast.error("Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }

  fetchCustomers();
}, []);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
  const query = search.trim().toLowerCase();

  return customers.filter((customer) => {
    return (
      !query ||
      [
        customer.id,
        customer.name,
        customer.email,
        customer.phone,
        customer.location,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  });
}, [customers, search]);

  const activeCount = customers.filter(
    (customer) => customer.status === "Active"
  ).length;

  const totalOrders = customers.reduce(
    (total, customer) => total + customer.orders,
    0
  );

  const totalSpending = customers.reduce(
    (total, customer) => total + customer.spent,
    0
  );

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <p className="text-sm text-slate-500">
          View and understand your customer base
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Customers
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total customers</p>
            <Users size={21} className="text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {customers.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Customers who have placed orders</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Active customers</p>
            <UserRound size={21} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Customers with recorded orders</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Customer orders</p>
            <ShoppingBag size={21} className="text-violet-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalOrders}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across all customers</p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total spending</p>
            <Wallet size={21} className="text-amber-600" />
          </div>
          <p className="mt-3 break-words text-xl font-bold text-slate-900 sm:text-2xl">
            {formatPrice(totalSpending)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total recorded order value</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email, phone or location..."
              aria-label="Search customers"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

        
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {filteredCustomers.length}
            </span>{" "}
            of {customers.length} customers
          </p>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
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
                Loading customers...
              </p>
            </div>
          ) : filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No customers found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search or filter.
            </p>
          </div>
        ) : (
          <>
            
{/* Mobile customer cards */}
<div className="mt-4 space-y-3 md:hidden">
  {filteredCustomers.map((customer) => (
    <article
      key={customer.id}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex min-w-0 items-center gap-3">
        <CustomerAvatar name={customer.name} />

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-bold text-slate-900">
            {customer.name}
          </h3>
          <p className="mt-1 truncate text-[11px] text-slate-500">
            {customer.email}
          </p>
          <div className="mt-2">
            <CustomerStatus status={customer.status} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCustomer(customer)}
          aria-label={`View ${customer.name}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition hover:bg-blue-100"
        >
          <Eye size={17} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-2 text-slate-500">
            <ShoppingBag size={15} />
            <p className="text-xs">Total orders</p>
          </div>
          <p className="mt-2 text-lg font-bold text-slate-900">
            {customer.orders}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-2 text-slate-500">
            <Wallet size={15} />
            <p className="text-xs">Total spending</p>
          </div>
          <p className="mt-2 break-words text-sm font-bold text-slate-900">
            {formatPrice(customer.spent)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSelectedCustomer(customer)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        View customer details
        <ArrowUpRight size={16} />
      </button>
    </article>
  ))}
</div>


            {/* Desktop customer table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[800px] text-left">
                <thead>
                  <tr className="border-y border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-4 font-semibold">Customer</th>
                    <th className="px-3 py-4 font-semibold">Location</th>
                    <th className="px-3 py-4 font-semibold">Orders</th>
                    <th className="px-3 py-4 font-semibold">Total spending</th>
                    <th className="px-3 py-4 font-semibold">Status</th>
                    <th className="px-3 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <CustomerAvatar name={customer.name} />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                              {customer.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {customer.email}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {customer.phone}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-sm text-slate-600">
                        {customer.location}
                      </td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-900">
                        {customer.orders}
                      </td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-900">
                        {formatPrice(customer.spent)}
                      </td>
                      <td className="px-3 py-4">
                        <CustomerStatus status={customer.status} />
                      </td>
                      <td className="px-3 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          aria-label={`View ${customer.name}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          View <ArrowUpRight size={15} />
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

      {selectedCustomer && (
        <CustomerDetails
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}
    </div>
  );
}
