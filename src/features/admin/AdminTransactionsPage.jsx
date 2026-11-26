
import { useEffect, useMemo, useState } from "react";
import { getAllTransactions } from "@/lib/actions";
import {
  Search,
  ReceiptText,
  Wallet,
  CheckCircle2,
  Clock3,
  XCircle,
  Download,
  Eye,
  X,
} from "lucide-react";



const currency = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  })}`;

const inputClass =
  "min-h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-100";



function StatusBadge({ status }) {
  const styles = {
    Successful: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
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

function SummaryCard({ title, value, description, icon: Icon }) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-xs leading-5 text-slate-500 sm:text-sm">{title}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 sm:h-10 sm:w-10 sm:rounded-xl">
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
      </div>
      <p className="mt-3 break-words text-xl font-bold leading-tight text-slate-950 sm:mt-4 sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  
  useEffect(() => {
  async function loadTransactions() {
    try {
      setIsLoading(true);
      setLoadError("");

      const response = await getAllTransactions();

      const formattedTransactions = response.map((item) => {
        const order =
          typeof item.orderID === "object" ? item.orderID : null;

        const customer =
          typeof item.customerID === "object" ? item.customerID : null;

        return {
          id: item.$id,
          orderId: order?.$id || item.orderID || "—",
          customer:
            order?.deliveryName ||
            customer?.name ||
            customer?.fullname ||
            customer?.email ||
            "—",
          email:
            order?.deliveryEmail ||
            customer?.email ||
            "—",
          amount: item.transaction,
          method: item.method,
          status: item.status,
          date: item.date,
          reference: item.reference,
          source: "Appwrite",
        };
      });

      setTransactions(formattedTransactions);
    } catch (error) {
      console.error("Unable to load transactions:", error);
      setLoadError(error.message || "Unable to load transactions.");
    } finally {
      setIsLoading(false);
    }
  }

  loadTransactions();
}, []);

useEffect(() => {
  if (!selected) return;

  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  return () => {
    document.body.style.overflow = previousOverflow;
  };
}, [selected]);

  const filteredTransactions = useMemo(() => {
    const term = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch = [
        transaction.id,
        transaction.orderId,
        transaction.customer,
        transaction.email,
        transaction.reference,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));

      const matchesStatus =
        statusFilter === "All" || transaction.status === statusFilter;

      const matchesMethod =
        methodFilter === "All" || transaction.method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [transactions, search, statusFilter, methodFilter]);

  const successful = transactions.filter(
    (transaction) => transaction.status === "Successful"
  );

  const pending = transactions.filter(
    (transaction) => transaction.status === "Pending"
  );

  const failed = transactions.filter(
    (transaction) => transaction.status === "Failed"
  );

  const successfulAmount = successful.reduce(
    (total, transaction) => total + Number(transaction.amount || 0),
    0
  );

  function exportCSV() {
    const columns = [
      "Transaction ID",
      "Order ID",
      "Customer",
      "Email",
      "Amount",
      "Payment Method",
      "Status",
      "Date",
      "Reference",
      "Source",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.id,
      transaction.orderId,
      transaction.customer,
      transaction.email,
      transaction.amount,
      transaction.method,
      transaction.status,
      transaction.date,
      transaction.reference,
      transaction.source || "Appwrite",
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [columns, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "uniqueco-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  

  return (
    <div className="min-w-0 space-y-6 pb-8">
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Admin / Transactions</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Transactions
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Review payment records and monitor transaction statuses.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 sm:w-auto"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>


      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <SummaryCard
          title="Successful payments"
          value={successful.length}
          description="Transactions marked successful"
          icon={CheckCircle2}
        />
        <SummaryCard
          title="Successful amount"
          value={currency(successfulAmount)}
          description="Sum of successful payments"
          icon={Wallet}
        />
        <SummaryCard
          title="Pending payments"
          value={pending.length}
          description="Awaiting payment confirmation"
          icon={Clock3}
        />
        <SummaryCard
          title="Failed payments"
          value={failed.length}
          description="Transactions marked failed"
          icon={XCircle}
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <ReceiptText className="h-4 w-4 shrink-0 text-blue-600 sm:h-5 sm:w-5" />
            <h2 className="min-w-0 text-sm font-semibold text-slate-900 sm:text-base">
              All transactions
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {filteredTransactions.length}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-[minmax(0,1fr)_180px_200px]">
            <div className="relative col-span-2 min-w-0 md:col-span-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className={`${inputClass} pl-9`}
                placeholder="Search ID, order, customer, reference..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search transactions"
              />
            </div>

            <select
              className={inputClass}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by transaction status"
            >
              <option value="All">All statuses</option>
              <option value="Successful">Successful</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>

            <select
              className={inputClass}
              value={methodFilter}
              onChange={(event) => setMethodFilter(event.target.value)}
              aria-label="Filter by payment method"
            >
              <option value="All">All payment methods</option>
              <option value="Paystack">Paystack</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
            </select>
          </div>
        </div>

        {isLoading ? (
            <div className="px-4 py-12 text-center text-sm text-slate-500 sm:px-5 sm:py-16">
              Loading transactions from Appwrite...
            </div>
          ) : loadError ? (
            <div className="px-4 py-12 text-center sm:px-5 sm:py-16">
              <p className="font-medium text-red-600">
                Failed to load transactions
              </p>
              <p className="mt-2 text-sm text-slate-500">{loadError}</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
          <div className="px-4 py-12 text-center sm:px-5 sm:py-16">
            <ReceiptText className="mx-auto h-8 w-8 text-slate-300 sm:h-10 sm:w-10" />
            <h3 className="mt-3 font-semibold text-slate-900">
              No transactions found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Transaction</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                    <th className="px-5 py-3 font-medium">Method</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 text-right font-medium">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {transaction.id}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {transaction.orderId}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {transaction.customer}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {transaction.email}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {currency(transaction.amount)}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {transaction.method}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={transaction.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {new Date(transaction.date).toLocaleString("en-NG", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(transaction)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          aria-label={`View ${transaction.id}`}
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 p-3 sm:gap-4 sm:p-4 md:hidden">
              {filteredTransactions.map((transaction) => (
                <article
                  key={transaction.id}
                  className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-2 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between">
                    <div className="min-w-0">
                      <p className="break-all font-semibold text-slate-900">
                        {transaction.id}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Order: {transaction.orderId}
                      </p>
                    </div>
                    <StatusBadge status={transaction.status} />
                  </div>

                  <div className="mt-4 flex min-w-0 flex-col gap-3 rounded-xl bg-slate-50 p-3 min-[400px]:flex-row min-[400px]:items-center min-[400px]:justify-between sm:p-4">
                    <div className="min-w-0">
                      <p className="min-w-0 break-words text-sm font-medium leading-5 text-slate-800">
                        {transaction.customer}
                      </p>
                      <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                        {transaction.method}
                      </p>
                    </div>
                    <p className="shrink-0 text-lg font-bold tracking-tight text-blue-700 sm:text-xl">
                      {currency(transaction.amount)}
                    </p>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-500 sm:text-sm">
                    {new Date(transaction.date).toLocaleString("en-NG", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelected(transaction)}
                    className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:mt-4"
                  >
                    <Eye size={16} />
                    View transaction
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      
{selected && (
  <div
    className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) setSelected(null);
    }}
  >
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="transaction-dialog-title"
      className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
    >
      {/* Fixed header */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 bg-white p-4 sm:p-6">
        <div className="min-w-0">
          <h2
            id="transaction-dialog-title"
            className="text-xl font-bold text-slate-900"
          >
            Transaction details
          </h2>
          <p className="mt-1 break-all text-sm text-slate-500">
            {selected.id}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelected(null)}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100"
          aria-label="Close transaction details"
        >
          <X size={20} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Transaction amount</p>
          <p className="mt-1 break-words text-2xl font-bold text-slate-900 sm:text-3xl">
            {currency(selected.amount)}
          </p>
          <div className="mt-3">
            <StatusBadge status={selected.status} />
          </div>
        </div>

        <dl className="mt-5 divide-y divide-slate-100">
          {[
            ["Order ID", selected.orderId],
            ["Customer", selected.customer],
            ["Email", selected.email],
            ["Payment method", selected.method],
            ["Payment reference", selected.reference],
            [
              "Date",
              new Date(selected.date).toLocaleString("en-NG", {
                dateStyle: "medium",
                timeStyle: "short",
              }),
            ],
            ["Record source", selected.source || "Appwrite"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex min-w-0 flex-col gap-1.5 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            >
              <dt className="text-sm text-slate-500">{label}</dt>
              <dd className="min-w-0 break-all text-sm font-medium leading-5 text-slate-900 sm:max-w-[60%] sm:text-right">
                {value || "—"}
              </dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => setSelected(null)}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Close details
        </button>
      </div>
    </section>
  </div>
)}

    </div>
  );
}
