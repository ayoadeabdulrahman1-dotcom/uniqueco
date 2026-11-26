
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getAllOrders, getProducts } from "@/lib/actions";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Wallet,
  Users,
  Package,
  Download,
  CalendarDays,
  CreditCard,
  ArrowUpRight,
} from "lucide-react";




function formatPrice(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
    notation: value >= 100000000 ? "compact" : "standard",
  }).format(Number(value) || 0);
}

function MetricCard({ title, value, change, icon: Icon, positive = true, caption }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 sm:mt-3 sm:text-2xl">
            {value}
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-blue-50 p-2 sm:p-3">
          <Icon size={21} className="text-[#155EEF]" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
            positive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {change}
        </span>
        <span className="text-xs text-slate-500">{caption}</span>
      </div>
    </div>
  );
}

function RevenueChart({ data }) {
  const maxRevenue = Math.max(...data.map((item) => item.revenue), 1);
  const chartHeight = 180;

  return (
    <div className="mt-6">
      <div className="relative">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
          {[100, 75, 50, 25, 0].map((line) => (
            <div key={line} className="flex items-center gap-3">
              <span className="w-9 text-right text-[10px] text-slate-400">
                {line}%
              </span>
              <div className="flex-1 border-t border-dashed border-slate-100" />
            </div>
          ))}
        </div>

        <div className="relative ml-9 flex items-end justify-around gap-1 sm:ml-12 sm:gap-2">
          {data.map((item) => {
            const height =
              item.revenue === 0
                ? 3
                : Math.max((item.revenue / maxRevenue) * chartHeight, 8);

            return (
              <div
                key={item.day}
                className="group flex min-w-0 flex-1 flex-col items-center justify-end"
              >
                <div className="relative flex h-[180px] w-full items-end justify-center sm:h-[210px]">
                  <div
                    title={`${item.day}: ${formatPrice(item.revenue)}`}
                    className={`w-full max-w-8 rounded-t-md transition-opacity group-hover:opacity-80 sm:max-w-10 sm:rounded-t-lg ${
                      item.revenue === 0 ? "bg-slate-200" : "bg-[#155EEF]"
                    }`}
                    style={{ height: `${height}px` }}
                  />
                </div>
                <span className="mt-2 text-[10px] text-slate-500 sm:mt-3 sm:text-xs">
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#155EEF]" />
          Revenue
        </div>
        <p className="text-sm font-semibold text-slate-900">
          {formatPrice(data.reduce((sum, item) => sum + item.revenue, 0))}
        </p>
      </div>
    </div>
  );
}

function OrdersTrendChart({ data }) {
  const maxOrders = Math.max(...data.map((item) => item.orders), 1);

  return (
    <div className="mt-4 space-y-3 sm:mt-6 sm:space-y-4">
      {data.map((item) => (
        <div key={item.day}>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs sm:gap-3 sm:text-sm">
            <span className="text-slate-600">{item.day}</span>
            <span className="font-semibold text-slate-900">
              {item.orders} orders
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100 sm:h-2.5">
            <div
              className="h-full rounded-full bg-[#155EEF] transition-all"
              style={{ width: `${(item.orders / maxOrders) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("week");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAllTopProducts, setShowAllTopProducts] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const categories = useMemo(() => {
  return [
    ...new Set(
      products
        .map((product) => product.categoryName)
        .filter(
          (category) => category && category !== "Uncategorized"
        )
    ),
  ].sort((a, b) => a.localeCompare(b));
}, [products]);

  useEffect(() => {
    async function loadAnalyticsData() {
      try {
        setLoading(true);

        const [ordersData, productsData] = await Promise.all([
          getAllOrders(),
          getProducts(),
        ]);

        setOrders(ordersData);
        setProducts(productsData);
      } catch (error) {
        console.error("Error loading analytics data:", error);
        toast.error("Unable to load analytics data.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalyticsData();
  }, []);

  const validOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.orderStatus?.toLowerCase() !== "cancelled"
      ),
    [orders]
  );

  const analytics = useMemo(() => {
    const totalRevenue = validOrders.reduce(
      (sum, order) => sum + (Number(order.total) || 0),
      0
    );

    const totalCustomers = new Set(
      orders
        .map((order) =>
          typeof order.customerId === "object"
            ? order.customerId?.$id
            : order.customerId
        )
        .filter(Boolean)
    ).size;

    const productsSold = validOrders.reduce(
      (sum, order) =>
        sum +
        (order.orderDetails || []).reduce(
          (detailSum, detail) =>
            detailSum + (Number(detail.quantity) || 0),
          0
        ),
      0
    );

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalCustomers,
      productsSold,
      totalProducts: products.length,
    };
  }, [orders, products, validOrders]);

  const weeklySales = useMemo(() => {
  const today = new Date();

  // Get Monday of the current week
  const startOfWeek = new Date(today);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return days.map((day, index) => {
    const currentDay = new Date(startOfWeek);
    currentDay.setDate(startOfWeek.getDate() + index);

    const dayOrders = validOrders.filter((order) => {
      const date = new Date(order.date || order.$createdAt);

      return (
        date >= currentDay &&
        date < new Date(currentDay.getTime() + 24 * 60 * 60 * 1000)
      );
    });

    return {
      day,
      revenue: dayOrders.reduce(
        (sum, order) => sum + (Number(order.total) || 0),
        0
      ),
      orders: dayOrders.length,
    };
  });
}, [validOrders]);
  const monthlySales = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const monthOrders = validOrders.filter((order) => {
        const date = new Date(order.$createdAt || order.date);

        return (
          date.getMonth() === index &&
          date.getFullYear() === new Date().getFullYear()
        );
      });

      return {
        day: new Date(2026, index).toLocaleString("en", {
          month: "short",
        }),
        revenue: monthOrders.reduce(
          (sum, order) => sum + (Number(order.total) || 0),
          0
        ),
        orders: monthOrders.length,
      };
    });
  }, [validOrders]);

  const chartData = period === "week" ? weeklySales : monthlySales;

  const topProducts = useMemo(() => {
    const productSales = {};

    validOrders.forEach((order) => {
      (order.orderDetails || []).forEach((detail) => {
        const productId =
  typeof detail.productID === "object"
    ? detail.productID?.$id
    : detail.productID;

        const product = products.find(
          (item) => item.$id === productId || item.id === productId
        );

        const productName =
          product?.name ||
          product?.title ||
          detail.productName ||
          detail.name ||
          "Unknown Product";

        const categoryName =
          product?.categoryName ||
          product?.category?.name ||
          "Uncategorized";

        const quantity = Number(detail.quantity) || 0;
        const price =
          Number(detail.price) ||
          Number(detail.unitPrice) ||
          Number(product?.price) ||
          0;

        const key = productId || productName;

        if (!productSales[key]) {
          productSales[key] = {
            id: key,
            name: productName,
            category: categoryName,
            units: 0,
            revenue: 0,
          };
        }

        productSales[key].units += quantity;
        productSales[key].revenue += quantity * price;
      });
    });

    return Object.values(productSales)
      .sort((a, b) => b.units - a.units)
      .slice(0, 5);
  }, [validOrders, products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return topProducts;
    }

    return topProducts.filter(
      (product) => product.category === selectedCategory
    );
  }, [selectedCategory, topProducts]);

  const displayedTopProducts = showAllTopProducts
  ? filteredProducts
  : filteredProducts.slice(0, 3);

  const categorySales = useMemo(() => {
    const salesByCategory = {};

    validOrders.forEach((order) => {
      (order.orderDetails || []).forEach((detail) => {
        const productId =
  typeof detail.productID === "object"
    ? detail.productID?.$id
    : detail.productID;

        const product = products.find(
          (item) => item.$id === productId || item.id === productId
        );

        const categoryName =
          product?.categoryName ||
          product?.category?.name ||
          "Uncategorized";

        const quantity = Number(detail.quantity) || 0;
        const price =
          Number(detail.price) ||
          Number(detail.unitPrice) ||
          Number(product?.price) ||
          0;

        salesByCategory[categoryName] =
          (salesByCategory[categoryName] || 0) + quantity * price;
      });
    });

    const total = Object.values(salesByCategory).reduce(
      (sum, revenue) => sum + revenue,
      0
    );

    return Object.entries(salesByCategory)
      .map(([name, revenue]) => ({
        name,
        revenue,
        share: total > 0 ? (revenue / total) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [validOrders, products]);

 const recentActivity = useMemo(() => {
  const activity = [];

  validOrders.forEach((order) => {
    const date = new Date(order.$createdAt || order.date);
    const orderId = order.$id;

    activity.push({
      id: `${orderId}-received`,
      type: "order",
      title: "New order received",
      description: `Order #${orderId}`,
      date,
    });

    if (order.paymentStatus?.toLowerCase() === "paid") {
      activity.push({
        id: `${orderId}-paid`,
        type: "payment",
        title: "Payment completed",
        description: `Order #${orderId}`,
        date,
      });
    }

    if (order.orderStatus?.toLowerCase() === "delivered") {
      activity.push({
        id: `${orderId}-delivered`,
        type: "delivery",
        title: "Order delivered",
        description: `Order #${orderId}`,
        date,
      });
    }
  });

  products.forEach((product) => {
    if (Number(product.stock) <= 5) {
      activity.push({
        id: `${product.$id}-stock`,
        type: "stock",
        title: "Low stock alert",
        description: `${product.name || product.title} — ${product.stock} left`,
        date: new Date(product.$updatedAt || product.$createdAt || 0),
      });
    }
  });

  return activity
    .sort((a, b) => b.date - a.date)
    .slice(0, 5)
    .map((item) => ({
      ...item,
      date: item.date.toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    }));
}, [validOrders, products]);

const displayedActivity = showAllActivity
  ? recentActivity
  : recentActivity.slice(0, 3);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading analytics data...
        </p>
      </div>
    );
  }

  function exportReport() {
    const rows = [
      ["Period", "Revenue (NGN)", "Orders"],
      ...chartData.map((item) => [item.day, item.revenue, item.orders]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `uniqueco-analytics-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Understand your store's performance
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Sales, orders and product performance overview.
          </p>
        </div>

        <button
          type="button"
          onClick={exportReport}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto"
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MetricCard
  title="Total revenue"
  value={formatPrice(analytics.totalRevenue)}
  change="—"
  icon={Wallet}
  caption="From recorded orders"
/>

<MetricCard
  title="Total orders"
  value={analytics.totalOrders.toLocaleString()}
  change="—"
  icon={ShoppingCart}
  caption="All recorded orders"
/>

<MetricCard
  title="Customers"
  value={analytics.totalCustomers.toLocaleString()}
  change="—"
  icon={Users}
  caption="Unique customers"
/>

<MetricCard
  title="Products sold"
  value={analytics.productsSold.toLocaleString()}
  change="—"
  icon={Package}
  caption="Units in non-cancelled orders"
/>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:p-6 xl:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Revenue overview</h2>
              <p className="mt-1 text-sm text-slate-500">
                Revenue generated over time
              </p>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setPeriod("week")}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold sm:flex-none ${
                  period === "week"
                    ? "bg-white text-[#155EEF] shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Week
              </button>
              <button
                type="button"
                onClick={() => setPeriod("month")}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold sm:flex-none ${
                  period === "month"
                    ? "bg-white text-[#155EEF] shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Year
              </button>
            </div>
          </div>

          <RevenueChart data={chartData} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Order trends</h2>
            <p className="mt-1 text-sm text-slate-500">
              {period === "week" ? "Orders by weekday" : "Orders by month"}
            </p>
          </div>
          <OrdersTrendChart data={chartData} />
        </section>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 xl:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Top-selling products</h2>
              <p className="mt-1 text-sm text-slate-500">
                Best-performing products based on actual orders
              </p>
            </div>

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              aria-label="Filter top products by category"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-48"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {filteredProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No products in this category.
            </p>
          ) : (
            <>
            <div className="mt-5 space-y-4">
              {displayedTopProducts.map((product, index) => (
                <div
                  key={product.id}
                  className="flex min-w-0 items-start gap-2 rounded-xl border border-slate-100 p-2.5 sm:items-center sm:gap-4 sm:p-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#155EEF] sm:h-10 sm:w-10 sm:rounded-xl sm:text-sm">
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-semibold leading-5 text-slate-900 sm:truncate sm:text-sm">
                      {product.name}
                    </p>
                    <p className="mt-1 break-words text-[10px] leading-4 text-slate-500 sm:text-xs">
                      {product.category} · {product.units} sold
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="break-words text-xs font-bold text-slate-900 sm:text-sm">
                      {formatPrice(product.revenue)}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
            {filteredProducts.length > 3 && (
               <button
                 type="button"
                 onClick={() => setShowAllTopProducts((prev) => !prev)}
                 className="mt-4 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-[#155EEF] transition hover:bg-blue-50"
               >
                 {showAllTopProducts ? "See less" : "See more"}
               </button>
             )}
             </>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Sales by category</h2>
          <p className="mt-1 text-sm text-slate-500">Share of actual sales</p>

          <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-5">
            {categorySales.map((category) => (
              <div key={category.name}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words text-xs text-slate-600 sm:text-sm">
                    {category.name}
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-slate-900 sm:text-sm">
                    {category.share.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 sm:h-2.5">
                  <div
                    className="h-full rounded-full bg-[#155EEF]"
                    style={{ width: `${category.share.toFixed(1)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
            <p className="mt-1 text-sm text-slate-500">
              Example events from the store
            </p>
          </div>
          <CalendarDays size={21} className="text-slate-400" />
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {displayedActivity.map((activity) => (
            <div
              key={`${activity.title}-${activity.description}`}
              className="flex min-w-0 items-start gap-2.5 py-3 sm:gap-3 sm:py-4"
            >
              <div className="mt-0.5 shrink-0 rounded-lg bg-slate-100 p-2 sm:rounded-xl sm:p-2.5">
                {activity.type === "payment" ? (
                  <CreditCard size={17} className="text-emerald-600" />
                ) : activity.type === "stock" ? (
                  <Package size={17} className="text-amber-600" />
                ) : activity.type === "delivery" ? (
                  <ShoppingCart size={17} className="text-violet-600" />
                ) : (
                  <ArrowUpRight size={17} className="text-blue-600" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words text-xs font-semibold leading-5 text-slate-900 sm:text-sm">
                  {activity.title}
                </p>
                <p className="mt-1 break-words text-xs leading-5 text-slate-500 sm:text-sm">
                  {activity.description}
                </p>
              </div>

              <span className="max-w-[105px] shrink-0 text-right text-[10px] leading-4 text-slate-400 sm:max-w-none sm:text-xs">
                {activity.date}
              </span>
            </div>
          ))}
        </div>
                {recentActivity.length > 3 && (
          <button
            type="button"
            onClick={() => setShowAllActivity((prev) => !prev)}
            className="mt-4 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-[#155EEF] transition hover:bg-blue-50"
          >
            {showAllActivity ? "See less" : "See more"}
          </button>
        )}
      </section>
    </div>
  );
}
