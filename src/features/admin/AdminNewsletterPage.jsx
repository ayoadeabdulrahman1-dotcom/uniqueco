
import { useCallback, useEffect, useRef, useState } from "react";
import {
  RefreshCw,
  Mail,
  Users,
  CalendarDays,
  AlertCircle,
  Send,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getNewsletterSubscribers,
  sendNewsletter,
} from "@/lib/actions";

export default function AdminNewsletterPage() {
  const messageTimer = useRef(null);
  const [subscribers, setSubscribers] = useState([]);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const [error, setError] = useState("");
  const [sendError, setSendError] = useState("");
  const [sendResult, setSendResult] = useState(null);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const activeSubscribers = subscribers.filter(
  (subscriber) => subscriber.status === "active",
    );

    const unsubscribedSubscribers = subscribers.filter(
  (subscriber) => subscriber.status === "unsubscribed",
);

const subscriptionRate =
  total > 0
    ? Math.round((activeSubscribers.length / total) * 100)
    : 0;
    const filteredSubscribers = subscribers.filter((subscriber) => {
  const matchesSearch = subscriber.email
    .toLowerCase()
    .includes(searchQuery.trim().toLowerCase());

  const matchesStatus =
    statusFilter === "all" || subscriber.status === statusFilter;

  return matchesSearch && matchesStatus;
   });

   

  const loadSubscribers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getNewsletterSubscribers();

      setSubscribers(response.subscribers || []);
      setTotal(response.total || 0);
    } catch (err) {
      console.error("Newsletter loading error:", err);
      setError(
        err.message || "Unable to load newsletter subscribers.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscribers();
  }, [loadSubscribers]);

  const handleSendNewsletter = async (event) => {
    event.preventDefault();

    if (!subject.trim() || !message.trim()) {
      setSendError("Please enter both an email subject and message.");
      return;
    }

    if (activeSubscribers.length === 0) {
      setSendError("There are no active subscribers to email.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to send this newsletter to ${activeSubscribers.length} active subscriber(s)?`,
    );

    if (!confirmed) return;

    try {
      setIsSending(true);
      setSendError("");
      setSendResult(null);

      const response = await sendNewsletter({
        subject: subject.trim(),
        textContent: message.trim(),
      });

      setSendResult(response);
        if (messageTimer.current) {
          clearTimeout(messageTimer.current);
        }
        messageTimer.current = setTimeout(() => {
          setSendResult(null);
        }, 5000);
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error("Newsletter sending error:", err);
      setSendError(
        err.message || "Unable to send newsletter.",
      );
    } finally {
      setIsSending(false);
    }
  };
   useEffect(() => {
       return () => {
       if (messageTimer.current) {
           clearTimeout(messageTimer.current);
       }
       };
   }, []);
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B1F3A] sm:text-2xl">
            Newsletter Subscribers
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage subscribers and send UNIQUECO updates.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={loadSubscribers}
          disabled={isLoading}
          className="w-full gap-2 sm:w-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              isLoading ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
            <div>
              <p className="text-sm text-slate-500">
                Total Subscribers
              </p>
              <p className="mt-2 text-3xl font-bold text-[#0B1F3A]">
                {isLoading ? "..." : total}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 sm:p-3">
              <Users className="h-4 w-4 shrink-0 sm:h-5 sm:w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
            <div>
              <p className="text-sm text-slate-500">
                Active Subscribers
              </p>
              <p className="mt-2 text-3xl font-bold text-[#0B1F3A]">
                {isLoading ? "..." : activeSubscribers.length}
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3">
              <Mail className="h-4 w-4 shrink-0 sm:h-5 sm:w-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
  <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
    <div>
      <p className="text-sm text-slate-500">
        Unsubscribed Subscribers
      </p>
      <p className="mt-2 text-3xl font-bold text-[#0B1F3A]">
        {isLoading ? "..." : unsubscribedSubscribers.length}
      </p>
    </div>

    <div className="rounded-xl bg-red-50 p-3">
      <Users className="h-6 w-4 shrink-0 sm:h-5 sm:w-5 text-red-600" />
    </div>
  </CardContent>
</Card>

<Card>
  <CardContent className="flex items-center justify-between gap-2 p-3 sm:p-5">
    <div>
      <p className="text-sm text-slate-500">
        Subscription Rate
      </p>
      <p className="mt-2 text-3xl font-bold text-[#0B1F3A]">
        {isLoading ? "..." : `${subscriptionRate}%`}
      </p>
    </div>

    <div className="rounded-xl bg-purple-50 p-3">
      <Mail className="h-6 w-4 shrink-0 sm:h-5 sm:w-5 text-purple-600" />
    </div>
  </CardContent>
</Card>
      </div>

      {/* Newsletter composer */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-lg text-[#0B1F3A]">
            <Send className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
            Compose Newsletter
          </CardTitle>
          <p className="text-sm text-slate-500">
            Send an email update to all active subscribers.
          </p>
        </CardHeader>

        <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
          <form onSubmit={handleSendNewsletter} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="newsletter-subject"
                className="text-sm font-medium text-slate-700"
              >
                Email Subject
              </label>
              
              <input
                id="newsletter-subject"
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="e.g. Exciting updates from UNIQUECO!"
                maxLength={200}
                disabled={isSending}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="newsletter-message"
                className="text-sm font-medium text-slate-700"
              >
                Your Message
              </label>

              <textarea
                id="newsletter-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your newsletter message here..."
                rows={9}
                maxLength={20000}
                disabled={isSending}
                className="w-full resize-y rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-7 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="text-right text-xs text-slate-400">
                {message.length}/20,000 characters
              </p>
            </div>

            {/* Newsletter Preview */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-5">
          <div className="flex items-center justify-between">
              <h3 className="font-semibold text-[#0B1F3A]">
              Email Preview
              </h3>
              <Badge variant="outline">Live Preview</Badge>
          </div>

          <div className="min-w-0 rounded-lg border bg-white p-3 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Subject
              </p>

              <p className="mt-2 font-semibold text-[#0B1F3A]">
              {subject.trim() || "Your newsletter subject will appear here"}
              </p>

              <div className="my-4 border-t border-slate-100" />

              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Message
              </p>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {message || "Your newsletter message will appear here..."}
              </p>

              <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-400">
                  UNIQUECO Team
              </p>
              </div>
          </div>
          </div>           

            <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 sm:h-5 sm:w-5" />

              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Email recipients
                </p>
                <p className="mt-1 text-sm text-blue-700">
                  {isLoading
                    ? "Loading subscribers..."
                    : `${activeSubscribers.length} active subscriber(s) will receive this email.`}
                </p>
              </div>
            </div>

            {sendError && (
              <div className="flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                {sendError}
              </div>
            )}

            {sendResult && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-green-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                  Newsletter sending completed
                </div>

                <p className="mt-2 text-sm text-green-700">
                  Successfully sent: {sendResult.sent}
                </p>

                <p className="text-sm text-green-700">
                  Failed: {sendResult.failed}
                </p>

                <p className="text-sm text-green-700">
                  Total recipients: {sendResult.totalRecipients}
                </p>
              </div>
            )}

            <Button
              type="submit"
              disabled={
                isSending ||
                isLoading ||
                activeSubscribers.length === 0
              }
              className="w-full gap-2 bg-[#155EEF] hover:bg-blue-700 sm:w-auto"
            >
              {isSending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Sending Newsletter...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send to Active Subscribers
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Subscriber table */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg text-[#0B1F3A]">
              Subscriber List
            </CardTitle>

            <Badge variant="outline">
              {filteredSubscribers.length} of {total} subscribers
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-3 sm:flex-row">
         <input
           type="search"
           value={searchQuery}
           onChange={(event) => setSearchQuery(event.target.value)}
           placeholder="Search subscribers by email..."
           className="w-full min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
         />
         
         <select
           value={statusFilter}
           onChange={(event) => setStatusFilter(event.target.value)}
           className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-56"
         >
           <option value="all">All Subscribers</option>
           <option value="active">Active Subscribers</option>
           <option value="unsubscribed">Unsubscribed</option>
         </select>
         </div>
          {isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading subscribers...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="text-sm text-red-600">{error}</p>
              <Button variant="outline" onClick={loadSubscribers}>
                Try Again
              </Button>
            </div>
          ) : filteredSubscribers.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              {searchQuery.trim() || statusFilter !== "all"
                ? "No subscribers match your current filters."
                : "No newsletter subscribers found."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      Email Address
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      Status
                    </th>
                    <th className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                      Subscription Date
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredSubscribers.map((subscriber) => (
                    <tr
                      key={subscriber.$id}
                      className="hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                        {subscriber.email}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 sm:px-5 sm:py-4">
                        <Badge
                        className={
                            subscriber.status === "active"
                            ? "border-transparent bg-green-100 text-green-700 hover:bg-green-100 text-xs px-2 py-1 whitespace-nowrap"
                            : "border-transparent bg-red-100 text-red-700 hover:bg-red-100 text-xs px-2 py-1 whitespace-nowrap"
                        }
                        >
                        {subscriber.status === "active" ? "Active" : "Unsubscribed"}
                        </Badge>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400 sm:h-4 sm:w-4" />
                          {subscriber.subscribedAt
                            ? new Date(
                                subscriber.subscribedAt,
                              ).toLocaleDateString()
                            : "N/A"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
