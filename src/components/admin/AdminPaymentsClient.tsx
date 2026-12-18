"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import {
  CreditCard,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  AlertTriangle,
  Filter,
  Eye,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaymentItem {
  id: string;
  bookingId: string;
  bookingCode: string;
  amount: number;
  paymentMethod: string;
  transactionRef: string | null;
  receiptUrl: string | null;
  status: string;
  reportedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  rejectionReason: string | null;
  internalNotes: string | null;
  refundAmount: number | null;
  refundedAt: string | null;
  refundReason: string | null;
  createdAt: string;
  booking?: {
    id: string;
    bookingCode: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    whatsappNumber: string;
    status: string;
    checkInDate: string;
    checkOutDate: string;
    roomCount: number;
    grandTotal: number;
    hotel?: { name: string; destination: string };
    room?: { name: string; type: string };
  };
}

export function AdminPaymentsClient() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Modals state
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);
  const [actionType, setActionType] = useState<"VERIFY" | "REJECT" | "REFUND" | "VIEW" | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Action form state
  const [formTransactionRef, setFormTransactionRef] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formRejectionReason, setFormRejectionReason] = useState("");
  const [formRefundAmount, setFormRefundAmount] = useState<number | "">("");
  const [formRefundReason, setFormRefundReason] = useState("");

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (statusFilter && statusFilter !== "ALL") params.set("status", statusFilter);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const res = await fetch(`/api/admin/payments?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setPayments(data.payments);
        setTotal(data.total);
      } else {
        setError(data.error || "Failed to load payments ledger");
      }
    } catch {
      setError("Network error fetching payments");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, fromDate, toDate]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/payments");
        const data = await res.json();
        if (ignore) return;
        if (res.ok && data.success) {
          setPayments(data.payments);
          setTotal(data.total);
        } else {
          setError(data.error || "Failed to load payments");
        }
      } catch {
        if (!ignore) setError("Network error fetching payments");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPayments();
  };

  const openVerifyModal = (payment: PaymentItem) => {
    setSelectedPayment(payment);
    setFormTransactionRef(payment.transactionRef || "");
    setFormNotes("");
    setActionType("VERIFY");
  };

  const openRejectModal = (payment: PaymentItem) => {
    setSelectedPayment(payment);
    setFormRejectionReason("");
    setActionType("REJECT");
  };

  const openRefundModal = (payment: PaymentItem) => {
    setSelectedPayment(payment);
    setFormRefundAmount(payment.amount);
    setFormRefundReason("");
    setActionType("REFUND");
  };

  const openViewModal = (payment: PaymentItem) => {
    setSelectedPayment(payment);
    setActionType("VIEW");
  };

  const closeModal = () => {
    setSelectedPayment(null);
    setActionType(null);
    setActionLoading(false);
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    setActionLoading(true);

    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: selectedPayment.id,
          bookingId: selectedPayment.bookingId,
          transactionRef: formTransactionRef.trim() || undefined,
          internalNotes: formNotes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        closeModal();
        fetchPayments();
      } else {
        alert(data.error || "Payment verification failed");
      }
    } catch {
      alert("Error verifying payment");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    if (!formRejectionReason.trim()) {
      alert("Mandatory rejection reason required");
      return;
    }
    setActionLoading(true);

    try {
      const res = await fetch("/api/admin/payments/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: selectedPayment.id,
          bookingId: selectedPayment.bookingId,
          rejectionReason: formRejectionReason.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        closeModal();
        fetchPayments();
      } else {
        alert(data.error || "Payment rejection failed");
      }
    } catch {
      alert("Error rejecting payment");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    if (!formRefundAmount || Number(formRefundAmount) <= 0) {
      alert("Valid positive refund amount required");
      return;
    }
    if (!formRefundReason.trim()) {
      alert("Mandatory refund reason required");
      return;
    }
    setActionLoading(true);

    try {
      const res = await fetch("/api/admin/payments/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: selectedPayment.id,
          bookingId: selectedPayment.bookingId,
          refundAmount: Number(formRefundAmount),
          refundReason: formRefundReason.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        closeModal();
        fetchPayments();
      } else {
        alert(data.error || "Refund processing failed");
      }
    } catch {
      alert("Error recording refund");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAYMENT_VERIFIED":
      case "VERIFIED":
        return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "PAYMENT_REPORTED":
      case "UNDER_REVIEW":
        return "bg-indigo-100 text-indigo-900 border-indigo-300 animate-pulse";
      case "NOT_RECEIVED":
      case "UNPAID":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "PAYMENT_REJECTED":
      case "FAILED":
        return "bg-rose-100 text-rose-900 border-rose-300";
      case "REFUND_PENDING":
        return "bg-orange-100 text-orange-900 border-orange-300";
      case "REFUNDED":
        return "bg-stone-200 text-stone-700 border-stone-300";
      default:
        return "bg-stone-100 text-stone-700 border-stone-200";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Manual Payment Management</h1>
          <p className="text-xs text-stone-500 mt-1">
            Manual UPI & bank transfer verification desk. Zero automated payment gateways.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 shadow-xs">
            Total Payments: <strong className="text-stone-900 font-mono">{total}</strong>
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3">
          {/* Keyword Search */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by booking code (KV-...), guest name, phone, or UTR..."
              className="pl-9 pr-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 w-full"
            />
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
              }}
              className="px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PAYMENT_REPORTED">Payment Reported (Awaiting Verification)</option>
              <option value="PAYMENT_VERIFIED">Payment Verified</option>
              <option value="NOT_RECEIVED">Not Received</option>
              <option value="PAYMENT_REJECTED">Payment Rejected</option>
              <option value="REFUND_PENDING">Refund Pending</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span>From:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
            />
            <span>To:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-colors shrink-0"
          >
            Apply Filters
          </button>
        </form>
      </div>

      {/* Main Ledger Table */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading payment ledger...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <CreditCard className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No payment records found matching your filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Booking Reference</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Method & UTR</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Attribution</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Booking Code */}
                    <td className="py-4 px-6">
                      <Link
                        href={`/admin/bookings/${p.bookingId}`}
                        className="font-mono font-bold text-amber-800 hover:underline block"
                      >
                        {p.bookingCode}
                      </Link>
                      <span className="text-[10px] text-stone-400 block mt-0.5">
                        {p.booking?.hotel?.name || "Hotel Stay"}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-stone-900">{p.booking?.guestName || "Guest"}</p>
                      <p className="text-[11px] text-stone-500 font-mono">
                        {p.booking?.guestPhone ? `+91 ${p.booking.guestPhone}` : "—"}
                      </p>
                    </td>

                    {/* Amount */}
                    <td className="py-4 px-4 font-mono font-black text-stone-900 text-sm">
                      {formatCurrencyINR(p.amount)}
                      {p.refundAmount && (
                        <span className="block text-[10px] text-rose-600 font-normal">
                          Refunded: {formatCurrencyINR(p.refundAmount)}
                        </span>
                      )}
                    </td>

                    {/* Method & UTR */}
                    <td className="py-4 px-4">
                      <span className="font-semibold text-stone-800 block uppercase text-[11px]">
                        {p.paymentMethod.replace("_", " ")}
                      </span>
                      {p.transactionRef ? (
                        <code className="text-[11px] font-mono bg-stone-100 px-1.5 py-0.5 rounded text-stone-700">
                          UTR: {p.transactionRef}
                        </code>
                      ) : (
                        <span className="text-[10px] text-stone-400 italic">No UTR submitted</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getStatusBadge(
                          p.status
                        )}`}
                      >
                        {p.status.replace("_", " ")}
                      </span>
                    </td>

                    {/* Attribution */}
                    <td className="py-4 px-4 text-[11px] text-stone-500">
                      {p.verifiedBy ? (
                        <div>
                          <p className="font-semibold text-stone-800">{p.verifiedBy}</p>
                          <p className="text-[10px] text-stone-400 font-mono">
                            {p.verifiedAt ? new Date(p.verifiedAt).toLocaleDateString("en-IN") : ""}
                          </p>
                        </div>
                      ) : (
                        <span className="text-stone-400 italic">Pending review</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.status !== "PAYMENT_VERIFIED" && p.status !== "REFUNDED" && (
                          <Button
                            size="sm"
                            onClick={() => openVerifyModal(p)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl h-8 px-2.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            <span>Verify</span>
                          </Button>
                        )}

                        {p.status !== "PAYMENT_REJECTED" && p.status !== "PAYMENT_VERIFIED" && p.status !== "REFUNDED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openRejectModal(p)}
                            className="text-rose-700 border-rose-200 hover:bg-rose-50 text-xs rounded-xl h-8 px-2.5"
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            <span>Reject</span>
                          </Button>
                        )}

                        {p.status === "PAYMENT_VERIFIED" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openRefundModal(p)}
                            className="text-stone-700 border-stone-300 hover:bg-stone-50 text-xs rounded-xl h-8 px-2.5"
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />
                            <span>Refund</span>
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openViewModal(p)}
                          className="text-stone-600 hover:bg-stone-100 text-xs rounded-xl h-8 px-2"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Verify Payment Modal */}
      {actionType === "VERIFY" && selectedPayment && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Verify Manual Payment</span>
              </h3>
              <button onClick={closeModal} className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              You are verifying manual bank or UPI payment for booking reference{" "}
              <strong className="font-mono text-stone-900">{selectedPayment.bookingCode}</strong>.
              Upon verification, the room inventory will be atomically committed and the booking marked as{" "}
              <strong className="text-emerald-700 font-bold">CONFIRMED</strong>.
            </p>

            <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200 text-xs space-y-1">
              <p>
                <strong>Guest:</strong> {selectedPayment.booking?.guestName}
              </p>
              <p>
                <strong>Amount:</strong>{" "}
                <span className="font-mono font-bold text-stone-900">
                  {formatCurrencyINR(selectedPayment.amount)}
                </span>
              </p>
              <p>
                <strong>Payment Method:</strong> {selectedPayment.paymentMethod}
              </p>
            </div>

            <form onSubmit={handleVerifySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Bank UTR / Transaction Reference ID
                </label>
                <input
                  type="text"
                  value={formTransactionRef}
                  onChange={(e) => setFormTransactionRef(e.target.value)}
                  placeholder="e.g. UTR1234567890 or IMPS987654"
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Internal Verification Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Verified against HDFC Bank statement at 11:30 AM..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={closeModal} className="text-xs">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  {actionLoading ? "Verifying..." : "Confirm & Verify Payment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      {actionType === "REJECT" && selectedPayment && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                <span>Reject Manual Payment</span>
              </h3>
              <button onClick={closeModal} className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Rejecting payment for booking reference{" "}
              <strong className="font-mono text-stone-900">{selectedPayment.bookingCode}</strong>.
              Any active room hold will be released. A mandatory rejection reason must be provided.
            </p>

            <form onSubmit={handleRejectSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Mandatory Rejection Reason *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formRejectionReason}
                  onChange={(e) => setFormRejectionReason(e.target.value)}
                  placeholder="e.g. UTR reference not found in bank statement, or partial amount deposited..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-rose-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={closeModal} className="text-xs">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading || !formRejectionReason.trim()}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
                >
                  {actionLoading ? "Rejecting..." : "Reject Payment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Refund Modal */}
      {actionType === "REFUND" && selectedPayment && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-base font-serif font-bold text-stone-900 flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-stone-700" />
                <span>Record Manual Refund</span>
              </h3>
              <button onClick={closeModal} className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Record a manual refund for booking reference{" "}
              <strong className="font-mono text-stone-900">{selectedPayment.bookingCode}</strong>.
              If the booking was confirmed, booked room inventory will be safely restored to available.
            </p>

            <form onSubmit={handleRefundSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Refund Amount (INR) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedPayment.amount}
                  value={formRefundAmount}
                  onChange={(e) => setFormRefundAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Refund Reason *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formRefundReason}
                  onChange={(e) => setFormRefundReason(e.target.value)}
                  placeholder="e.g. Guest requested cancellation 7 days prior; refunded per hotel cancellation policy..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={closeModal} className="text-xs">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs"
                >
                  {actionLoading ? "Recording..." : "Record Refund"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Payment Details Modal */}
      {actionType === "VIEW" && selectedPayment && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="text-base font-serif font-bold text-stone-900">
                Payment Details: {selectedPayment.bookingCode}
              </h3>
              <button onClick={closeModal} className="p-1.5 text-stone-400 hover:text-stone-700 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p>
                <strong>Status:</strong>{" "}
                <span className="uppercase font-bold text-stone-800">{selectedPayment.status}</span>
              </p>
              <p>
                <strong>Total Amount:</strong>{" "}
                <span className="font-mono font-bold text-stone-900">
                  {formatCurrencyINR(selectedPayment.amount)}
                </span>
              </p>
              <p>
                <strong>Payment Method:</strong> {selectedPayment.paymentMethod}
              </p>
              <p>
                <strong>Transaction Reference:</strong>{" "}
                <code className="font-mono">{selectedPayment.transactionRef || "None"}</code>
              </p>
              {selectedPayment.verifiedBy && (
                <p>
                  <strong>Verified By:</strong> {selectedPayment.verifiedBy} (
                  {selectedPayment.verifiedAt ? new Date(selectedPayment.verifiedAt).toLocaleString("en-IN") : ""})
                </p>
              )}
              {selectedPayment.rejectionReason && (
                <p className="text-rose-700">
                  <strong>Rejection Reason:</strong> {selectedPayment.rejectionReason}
                </p>
              )}
              {selectedPayment.refundAmount && (
                <p className="text-stone-700">
                  <strong>Refund:</strong> {formatCurrencyINR(selectedPayment.refundAmount)} (
                  {selectedPayment.refundReason})
                </p>
              )}
              {selectedPayment.internalNotes && (
                <div>
                  <strong>Internal Notes:</strong>
                  <p className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-700 mt-1 whitespace-pre-line font-mono text-[11px]">
                    {selectedPayment.internalNotes}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-between items-center">
              <Link
                href={`/admin/bookings/${selectedPayment.bookingId}`}
                className="text-xs font-bold text-amber-700 hover:underline"
              >
                Go to Full Booking Voucher →
              </Link>
              <Button variant="outline" onClick={closeModal} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
