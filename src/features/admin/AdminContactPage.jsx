
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Mail,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  ArrowLeft,
  UserRound,
  CalendarDays,
  LoaderCircle,
  Inbox,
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
  getContactMessages,
  replyToContactMessage,
  updateContactMessageStatus,
} from "@/lib/actions";

export default function AdminContactPage() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [reply, setReply] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadMessages = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getContactMessages();
      setMessages(response || []);

      setSelectedMessage((current) => {
        if (!current) return null;

        return (
          response.find((item) => item.$id === current.$id) || null
        );
      });
    } catch (err) {
      console.error("Contact messages loading error:", err);
      setError(err.message || "Unable to load contact messages.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const newMessages = messages.filter(
    (message) => message.status === "New"
  );

  const repliedMessages = messages.filter(
    (message) => message.status === "Replied"
  );

  const closedMessages = messages.filter(
    (message) => message.status === "Closed"
  );

  const filteredMessages = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return messages.filter((message) => {
      const matchesSearch =
        message.name?.toLowerCase().includes(search) ||
        message.email?.toLowerCase().includes(search) ||
        message.subject?.toLowerCase().includes(search) ||
        message.message?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" || message.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [messages, searchQuery, statusFilter]);

  const handleReply = async (event) => {
    event.preventDefault();

    if (!selectedMessage || !reply.trim()) {
      setActionError("Please enter your reply.");
      return;
    }

    try {
      setIsSending(true);
      setActionError("");
      setSuccessMessage("");

      await replyToContactMessage(
        selectedMessage.$id,
        reply.trim()
      );

      setReply("");
      setSuccessMessage("Your reply has been sent successfully.");

      await loadMessages();
    } catch (err) {
      console.error("Contact reply error:", err);
      setActionError(err.message || "Unable to send your reply.");
    } finally {
      setIsSending(false);
    }
  };

  const handleStatusChange = async (status) => {
    if (!selectedMessage || status === selectedMessage.status) return;

    try {
      setIsUpdating(true);
      setActionError("");
      setSuccessMessage("");

      await updateContactMessageStatus(
        selectedMessage.$id,
        status
      );

      setMessages((current) =>
        current.map((message) =>
          message.$id === selectedMessage.$id
            ? { ...message, status }
            : message
        )
      );

      setSelectedMessage((current) =>
        current ? { ...current, status } : null
      );

      setSuccessMessage("Message status updated successfully.");
    } catch (err) {
      console.error("Contact status update error:", err);
      setActionError(err.message || "Unable to update message status.");
    } finally {
      setIsUpdating(false);
    }
  };

  const openMessage = (message) => {
    setSelectedMessage(message);
    setReply("");
    setActionError("");
    setSuccessMessage("");
  };

  const getStatusBadge = (status) => {
    const styles = {
      New: "bg-blue-100 text-blue-700 hover:bg-blue-100",
      Replied: "bg-green-100 text-green-700 hover:bg-green-100",
      Closed: "bg-slate-100 text-slate-600 hover:bg-slate-100",
    };

    return (
      <Badge
        className={`border-transparent whitespace-nowrap ${
          styles[status] || styles.New
        }`}
      >
        {status || "New"}
      </Badge>
    );
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page heading */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0B1F3A] sm:text-2xl">
            Contact Messages
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage customer enquiries and reply through email.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={loadMessages}
          disabled={isLoading}
          className="min-h-11 w-full gap-2 sm:w-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Card>
          <CardContent className="flex min-w-0 items-start justify-between gap-2 p-3 sm:items-center sm:p-5">
            <div>
              <p className="text-xs leading-5 text-slate-500 sm:text-sm">Total Messages</p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:mt-2 sm:text-3xl">
                {isLoading ? "..." : messages.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3">
              <MessageSquare className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex min-w-0 items-start justify-between gap-2 p-3 sm:items-center sm:p-5">
            <div>
              <p className="text-xs leading-5 text-slate-500 sm:text-sm">New Messages</p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:mt-2 sm:text-3xl">
                {isLoading ? "..." : newMessages.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3">
              <Inbox className="h-5 w-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex min-w-0 items-start justify-between gap-2 p-3 sm:items-center sm:p-5">
            <div>
              <p className="text-xs leading-5 text-slate-500 sm:text-sm">Replied</p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:mt-2 sm:text-3xl">
                {isLoading ? "..." : repliedMessages.length}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex min-w-0 items-start justify-between gap-2 p-3 sm:items-center sm:p-5">
            <div>
              <p className="text-xs leading-5 text-slate-500 sm:text-sm">Closed</p>
              <p className="mt-1 text-2xl font-bold text-[#0B1F3A] sm:mt-2 sm:text-3xl">
                {isLoading ? "..." : closedMessages.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3">
              <Mail className="h-5 w-5 text-slate-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Message details */}
      {selectedMessage && (
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedMessage(null);
                    setReply("");
                    setActionError("");
                    setSuccessMessage("");
                  }}
                  className="shrink-0"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>

                <div>
                  <CardTitle className="text-lg text-[#0B1F3A]">
                    Message Details
                  </CardTitle>
                  <p className="mt-1 text-xs text-slate-500">
                    Received {formatDate(selectedMessage.$createdAt)}
                  </p>
                </div>
              </div>

              {getStatusBadge(selectedMessage.status)}
            </div>
          </CardHeader>

          <CardContent className="min-w-0 space-y-4 p-3 pt-0 sm:space-y-5 sm:p-6 sm:pt-0">
            <div className="grid min-w-0 gap-4 rounded-xl bg-slate-50 p-3 sm:grid-cols-2 sm:p-4">
              <div className="flex items-start gap-3">
                <UserRound className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Customer Name</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#0B1F3A]">
                    {selectedMessage.name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Email Address</p>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="mt-1 block break-all text-sm font-semibold text-blue-600 hover:underline"
                  >
                    {selectedMessage.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:col-span-2">
                <CalendarDays className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Received</p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatDate(selectedMessage.$createdAt)}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Subject
              </p>
              <h3 className="mt-2 text-lg font-semibold text-[#0B1F3A]">
                {selectedMessage.subject}
              </h3>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                Customer Message
              </p>
              <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700">
                {selectedMessage.message}
              </div>
            </div>

            {selectedMessage.adminReply && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-green-600">
                  Previous Admin Reply
                </p>
                <div className="whitespace-pre-wrap break-words rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-slate-700">
                  {selectedMessage.adminReply}
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Replied: {formatDate(selectedMessage.repliedAt)}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="contact-status"
                className="text-sm font-medium text-slate-700"
              >
                Update Message Status
              </label>

              <select
                id="contact-status"
                value={selectedMessage.status || "New"}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                disabled={isUpdating}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-xs"
              >
                <option value="New">New</option>
                <option value="Replied">Replied</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-3 font-semibold text-[#0B1F3A]">
                Reply to Customer
              </h3>

              <form onSubmit={handleReply} className="space-y-4">
                <textarea
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write your reply to the customer..."
                  rows={6}
                  maxLength={5000}
                  disabled={isSending}
                  cclassName="w-full min-w-0 resize-y rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm leading-7 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:px-4"
                />

                <p className="text-right text-xs text-slate-400">
                  {reply.length}/5,000 characters
                </p>

                {actionError && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {actionError}
                  </div>
                )}

                {successMessage && (
                  <div className="flex items-start gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    {successMessage}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSending || !reply.trim()}
                  className="min-h-12 w-full gap-2 bg-[#155EEF] hover:bg-blue-700 sm:w-auto"
                >
                  {isSending ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Sending Reply...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Reply by Email
                    </>
                  )}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Message list */}
      {!selectedMessage && (
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-lg text-[#0B1F3A]">
                Customer Messages
              </CardTitle>

              <Badge variant="outline">
                {filteredMessages.length} of {messages.length} messages
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name, email, or subject..."
                className="min-h-12 w-full min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:px-4"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="min-h-12 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-56 sm:px-4"
              >
                <option value="all">All Messages</option>
                <option value="New">New</option>
                <option value="Replied">Replied</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            {error && (
              <div className="flex flex-col items-center gap-3 p-8 text-center">
                <AlertCircle className="h-8 w-8 text-red-500" />
                <p className="text-sm text-red-600">{error}</p>
                <Button variant="outline" onClick={loadMessages}>
                  Try Again
                </Button>
              </div>
            )}

            {isLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading contact messages...
              </div>
            ) : !error && filteredMessages.length === 0 ? (
              <div className="flex flex-col items-center gap-3 p-10 text-center">
                <Inbox className="h-10 w-10 text-slate-300" />
                <p className="text-xs leading-5 text-slate-500 sm:text-sm">
                  {searchQuery.trim() || statusFilter !== "all"
                    ? "No messages match your current filters."
                    : "No customer messages found."}
                </p>
              </div>
            ) : !error ? (
              <div className="space-y-3">
                {filteredMessages.map((message) => (
                  <button
                    key={message.$id}
                    type="button"
                    onClick={() => openMessage(message)}
                    className="w-full min-w-0 rounded-xl border border-slate-200 bg-white p-3 text-left transition active:bg-blue-50/50 hover:border-blue-300 hover:bg-blue-50/30 sm:p-4"
                  >
                    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="break-words font-semibold text-[#0B1F3A]">
                            {message.name}
                          </p>
                          {getStatusBadge(message.status)}
                        </div>

                        <p className="mt-1 break-all text-xs text-slate-500">
                          {message.email}
                        </p>

                        <p className="mt-3 break-words text-sm font-medium text-slate-700">
                          {message.subject}
                        </p>

                        <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-slate-500">
                          {message.message}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400 sm:justify-end">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(message.$createdAt)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
