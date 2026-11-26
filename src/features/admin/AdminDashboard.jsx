import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { getAllOrders, getProducts } from "@/lib/actions";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";

const statusStyles = {
  Delivered: "bg-emerald-50 text-emerald-700",
  Shipped: "bg-indigo-50 text-indigo-700",
  Processing: "bg-blue-50 text-blue-700",
  Pending: "bg-amber-50 text-amber-700",
  Cancelled: "bg-rose-50 text-rose-700",
};

const currency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdminDashboard() {
  const currentDate = new Date().toLocaleDateString("en-NG", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});
 const [orders, setOrders] = useState([]);
const [products, setProducts] = useState([]);
const [dataLoading, setDataLoading] = useState(true);
const [dataError, setDataError] = useState("");

useEffect(() => {
  async function loadDashboardData() {
    try {
      setDataLoading(true);
      setDataError("");

      const [ordersData, productsData] = await Promise.all([
        getAllOrders(),
        getProducts(),
      ]);

      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (error) {
      console.error("Dashboard data error:", error);
      setDataError("Unable to load dashboard data.");
    } finally {
      setDataLoading(false);
    }
  }

  loadDashboardData();
}, []);
  const [period, setPeriod] = useState("7 days");
  const [orderSearch, setOrderSearch] = useState("");
  
const salesData = useMemo(() => {
  const days = Number.parseInt(period, 10);
  const today = new Date();

  const currentStart = new Date(today);
  currentStart.setHours(0, 0, 0, 0);
  currentStart.setDate(currentStart.getDate() - (days - 1));

  const previousStart = new Date(currentStart);
  previousStart.setDate(previousStart.getDate() - days);

  const getOrderDate = (order) =>
    new Date(order.date || order.$createdAt);

  const isValidOrder = (order) =>
    order.orderStatus?.toLowerCase() !== "cancelled" &&
    order.orderStatus?.toLowerCase() !== "canceled";

  const currentOrders = orders.filter((order) => {
    const orderDate = getOrderDate(order);

    return (
      !Number.isNaN(orderDate.getTime()) &&
      orderDate >= currentStart &&
      orderDate <= today &&
      isValidOrder(order)
    );
  });

  const previousOrders = orders.filter((order) => {
    const orderDate = getOrderDate(order);

    return (
      !Number.isNaN(orderDate.getTime()) &&
      orderDate >= previousStart &&
      orderDate < currentStart &&
      isValidOrder(order)
    );
  });

  const buckets = Array.from({ length: 7 }, (_, index) => {
    const startDay = Math.floor((index * days) / 7);
    const endDay = Math.floor(((index + 1) * days) / 7);

    const bucketDate = new Date(currentStart);
    bucketDate.setDate(bucketDate.getDate() + startDay);

    return {
      day:
        days === 7
          ? bucketDate.toLocaleDateString("en-US", {
              weekday: "short",
            })
          : `Days ${startDay + 1}-${endDay}`,
      current: 0,
      previous: 0,
    };
  });

  function getBucketIndex(orderDate, startDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const date = new Date(orderDate);
    date.setHours(0, 0, 0, 0);

    const elapsedDays = Math.round(
      (date.getTime() - start.getTime()) / 86400000
    );

    return Math.min(
      6,
      Math.max(0, Math.floor((elapsedDays / days) * 7))
    );
  }

  currentOrders.forEach((order) => {
    const index = getBucketIndex(getOrderDate(order), currentStart);
    buckets[index].current += Number(order.total || 0);
  });

  previousOrders.forEach((order) => {
    const index = getBucketIndex(getOrderDate(order), previousStart);
    buckets[index].previous += Number(order.total || 0);
  });

  const maxValue = Math.max(
    1,
    ...buckets.map((bucket) =>
      Math.max(bucket.current, bucket.previous)
    )
  );

  return buckets.map((bucket) => ({
    ...bucket,
    currentAmount: bucket.current,
    previousAmount: bucket.previous,
    current: (bucket.current / maxValue) * 100,
    previous: (bucket.previous / maxValue) * 100,
  }));
}, [orders, period]);

  const validOrders = orders.filter(
  (order) => order.orderStatus?.toLowerCase() !== "cancelled"
);

const totalRevenue = validOrders.reduce(
  (sum, order) => sum + Number(order.total || 0),
  0
);

const totalOrders = orders.length;

const totalCustomers = new Set(
  orders
    .map((order) => order.customerId?.$id || order.customerId)
    .filter(Boolean)
).size;

const totalProducts = products.length;

const stats = [
  {
    title: "Total Revenue",
    value: currency(totalRevenue),
    icon: CircleDollarSign,
    change: "Live data",
    positive: true,
    color: "bg-blue-50 text-blue-600",
    description: "From non-cancelled orders",
  },
  {
    title: "Total Orders",
    value: totalOrders.toLocaleString(),
    icon: ShoppingCart,
    change: "Live data",
    positive: true,
    color: "bg-emerald-50 text-emerald-600",
    description: "All orders",
  },
  {
    title: "Total Customers",
    value: totalCustomers.toLocaleString(),
    icon: Users,
    change: "Live data",
    positive: true,
    color: "bg-amber-50 text-amber-600",
    description: "Customers with orders",
  },
  {
    title: "Products",
    value: totalProducts.toLocaleString(),
    icon: Package,
    change: "Live data",
    positive: true,
    color: "bg-purple-50 text-purple-600",
    description: "Products in store",
  },
];

  const filteredOrders = useMemo(() => {
  const mappedOrders = orders.map((order) => {
    const customer =
      typeof order.customerId === "object" && order.customerId !== null
        ? order.customerId
        : {};

    const customerName =
      customer.fullname ||
      customer.name ||
      customer.fullName ||
      [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
      customer.email ||
      "Customer";

    const orderDetails = Array.isArray(order.orderDetails)
      ? order.orderDetails
      : order.orderDetails
        ? [order.orderDetails]
        : [];

    const productNames = orderDetails
      .map((item) => item.productName)
      .filter(Boolean);

    const productName =
      productNames.length > 0
        ? productNames.join(", ")
        : "No product details";

    const status = order.orderStatus
      ? order.orderStatus.charAt(0).toUpperCase() +
        order.orderStatus.slice(1).toLowerCase()
      : "Pending";

    const dateValue = order.date || order.$createdAt;

    const date = dateValue
      ? new Date(dateValue).toLocaleDateString("en-NG", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "N/A";

    const initials = customerName
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return {
      id: order.$id,
      customer: customerName,
      product: productName,
      amount: Number(order.total || 0),
      status,
      date,
      initials: initials || "CU",
    };
  });

  const searchTerm = orderSearch.toLowerCase().trim();

  if (!searchTerm) return mappedOrders;

  return mappedOrders.filter(
    (order) =>
      order.id?.toLowerCase().includes(searchTerm) ||
      order.customer.toLowerCase().includes(searchTerm) ||
      order.product.toLowerCase().includes(searchTerm) ||
      order.status.toLowerCase().includes(searchTerm),
  );
}, [orders, orderSearch]);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Welcome section */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="text-sm font-medium text-[#155EEF]">
            {currentDate}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
            Welcome to UNIQUECO
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-base">
            Here's an overview of your store's activity.
          </p>
        </div>

      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const ChangeIcon = stat.positive ? ArrowUpRight : ArrowDownRight;

          return (
            <article
              key={stat.title}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:shadow-md sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={20} />
                </span>
              </div>

              <p className="mt-4 break-words text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
                {stat.value}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span
                  className={`inline-flex items-center gap-0.5 font-semibold ${
                    stat.positive ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  <ChangeIcon size={14} />
                  {stat.change}
                </span>

                <span className="text-slate-400">
                  {stat.description}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      {/* Chart and quick summary */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div>
              <h3 className="font-bold text-[#0B1F3A]">Sales overview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Revenue comparison with the previous period
              </p>
            </div>

            <label className="flex min-h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 transition">
              <CalendarDays size={16} />
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="max-w-[115px] bg-transparent outline-none"
              >
                <option>7 days</option>
                <option>30 days</option>
                <option>90 days</option>
              </select>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#155EEF]" />
              This period
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              Previous period
            </span>
          </div>

          <div className="mt-5 grid grid-cols-[28px_minmax(0,1fr)] gap-1.5 sm:grid-cols-[32px_minmax(0,1fr)] sm:gap-2">
            <div className="flex h-[210px] flex-col justify-between pb-5 text-[9px] sm:text-[10px] text-slate-400">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            <div className="relative min-w-0">
              <div className="pointer-events-none absolute inset-0 flex h-[185px] flex-col justify-between">
                {[0, 1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="border-t border-dashed border-slate-200"
                  />
                ))}
              </div>

              <div className="relative flex h-[210px] items-end justify-between gap-1 sm:gap-3">

                {salesData.map((day) => (
                  <div
                    key={day.day}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="flex h-[185px] w-full items-end justify-center gap-1 sm:gap-2">
                      <div
                        title={`Previous period: ${currency(day.previousAmount)}`}
                        className="w-1/3 max-w-5 rounded-t-md bg-slate-300 transition hover:bg-slate-400"
                        style={{ height: `${day.previous}%` }}
                      />
                      <div
                        title={`This period: ${currency(day.currentAmount)}`}
                        className="w-1/3 max-w-5 rounded-t-md bg-[#155EEF] transition hover:bg-blue-700"
                        style={{ height: `${day.current}%` }}
                      />
                    </div>

                    <span className="mt-3 text-[9px] text-slate-500 sm:text-xs">
                      {day.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="font-bold text-[#0B1F3A]">Order summary</h3>
             <p className="mt-1 text-sm text-slate-500">
               Overview of your actual order statuses
             </p>

          <div className="mt-6 space-y-5">
           {[
  { label: "Delivered", color: "bg-emerald-500" },
{ label: "Shipped", color: "bg-indigo-500" },
{ label: "Processing", color: "bg-blue-500" },
{ label: "Pending", color: "bg-amber-500" },
{ label: "Cancelled", color: "bg-rose-500" },
].map((item) => {
  const count = orders.filter(
  (order) =>
    (order.orderStatus || "pending").toLowerCase() ===
    item.label.toLowerCase()
).length;

  const width =
    totalOrders > 0 ? `${(count / totalOrders) * 100}%` : "0%";

  return (
    <div key={item.label}>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">{item.label}</span>
        <span className="font-semibold text-[#0B1F3A]">
          {count}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${item.color}`}
          style={{ width }}
        />
      </div>
    </div>
  );
})}
          </div>

          <Link
            to="/admin/orders"
            className="mt-7 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#155EEF] transition hover:bg-blue-50"
          >
            View all orders
            <ArrowRight size={17} />
          </Link>
        </article>
      </section>

      {/* Recent orders */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h3 className="font-bold text-[#0B1F3A]">Recent orders</h3>
            <p className="mt-1 text-sm text-slate-500">
              Latest orders from your store
            </p>
          </div>

          <label className="block w-full sm:max-w-xs">
            <span className="sr-only">Search orders</span>
            <input
              value={orderSearch}
              onChange={(event) => setOrderSearch(event.target.value)}
              placeholder="Search orders..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#155EEF] focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </label>
        </div>

        {/* Mobile-friendly order cards */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredOrders.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              No matching orders found.
            </p>
          ) : (
            filteredOrders.map((order) => (
              <article key={order.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#155EEF]">{order.id}</p>
                    <p className="mt-1 text-xs text-slate-400">{order.date}</p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium text-[#0B1F3A]">
                    {order.customer}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {order.product}
                  </p>
                </div>

                <p className="font-bold text-[#0B1F3A]">
                  {currency(order.amount)}
                </p>
              </article>
            ))
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Order</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date</th>
              </tr>
            </thead>

            
            <tbody className="divide-y divide-slate-100">
              {dataLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Loading orders...
                  </td>
                </tr>
              ) : dataError ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-red-500"
                  >
                    {dataError}
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 font-semibold text-[#155EEF]">
                      {order.id}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#155EEF]">
                          {order.initials}
                        </span>
                        <span className="font-medium text-[#0B1F3A]">
                          {order.customer}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {order.product}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-[#0B1F3A]">
                      {currency(order.amount)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {order.date}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        <div className="border-t border-slate-100 p-4 text-center">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#155EEF] hover:text-blue-800"
          >
            View all orders
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <p className="pb-2 text-center text-xs text-slate-400">
        UNIQUECO Admin Dashboard
      </p>
    </div>
  );
}