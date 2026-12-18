"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import {
  ArrowLeft,
  Lock,
  MessageCircle,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  FileText,
  Send,
  History,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateDirectCustomerWhatsAppUrl } from "@/lib/whatsapp";

interface BookingDetailPayload {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  whatsappNumber: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  roomCount: number;
  adults: number;
  children: number;
  roomRatePerNight: number;
  roomTotal: number;
  servicesTotal: number;
  grandTotal: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  verifiedAt?: string | null;
  verifiedBy?: string | null;
  adminNotes: string | null;
  rejectionReason: string | null;
  holdToken: string | null;
  createdAt: string;
  hotel: {
    id: string;
    name: string;
    destination: string;
    address: string;
    landmark: string;
  };
  room: {
    id: string;
    name: string;
    type: string;
    bedConfig: string;
  };
  services: {
    id: string;
    quantity: number;
    totalPrice: number;
    service: {
      name: string;
      category: string;
      pricingUnit: string;
    };
  }[];
}

interface HoldRecord {
  id: string;
  holdToken: string;
  status: string;
  expiresAt: string;
}

interface AuditItem {
  id: string;
  adminName: string;
  action: string;
  details: Record<string, unknown> | null;
  note: string | null;
  createdAt: string;
}

export function AdminBookingDetailClient({ id }: { id: string }) {
  const [booking, setBooking] = useState<BookingDetailPayload | null>(null);
  const [holdRecord, setHoldRecord] = useState<HoldRecord | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Note form state
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Operational action state
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch(`/api/admin/bookings/${id}`);
        const data = await res.json();
        if (ignore) return;
        if (res.ok && data.success) {
          setBooking(data.booking);
          setHoldRecord(data.holdRecord);
          setAuditLogs(data.auditLogs || []);
        } else {
          setError(data.error || "Failed to load booking details");
        }
      } catch {
        if (!ignore) setError("Network error fetching booking record");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [id]);

  const refreshDetail = async () => {
    try {
      const res = await fetch(`/api/admin/bookings/${id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setBooking(data.booking);
        setHoldRecord(data.holdRecord);
        setAuditLogs(data.auditLogs || []);
      }
    } catch {
      // ignore
    }
  };

  const handleVerifyPayment = async () => {
    const utr = prompt("Enter bank UTR / transaction reference number (or leave blank to use existing):", booking?.paymentReference || "");
    if (utr === null) return;

    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking?.id,
          transactionRef: utr.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage("Payment verified and booking confirmed successfully!");
        refreshDetail();
      } else {
        alert(data.error || "Payment verification failed");
      }
    } catch {
      alert("Error verifying payment");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPayment = async () => {
    const reason = prompt("Enter mandatory reason for rejecting payment:");
    if (!reason || !reason.trim()) return;

    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/payments/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking?.id,
          rejectionReason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage("Payment rejected and reason recorded.");
        refreshDetail();
      } else {
        alert(data.error || "Payment rejection failed");
      }
    } catch {
      alert("Error rejecting payment");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRecordRefund = async () => {
    const amountStr = prompt("Enter refund amount in INR:", String(booking?.grandTotal || 0));
    if (!amountStr) return;
    const amount = Number(amountStr);
    if (!amount || amount <= 0) {
      alert("Invalid refund amount");
      return;
    }
    const reason = prompt("Enter reason for refund:");
    if (!reason || !reason.trim()) {
      alert("Mandatory refund reason required");
      return;
    }

    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/payments/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking?.id,
          refundAmount: amount,
          refundReason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage(`Refund of ₹${amount} recorded successfully.`);
        refreshDetail();
      } else {
        alert(data.error || "Refund processing failed");
      }
    } catch {
      alert("Error recording refund");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setSavingNote(true);

    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNote: newNote.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setNewNote("");
        refreshDetail();
      } else {
        alert(data.error || "Failed to add note");
      }
    } catch {
      alert("Error adding note");
    } finally {
      setSavingNote(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === "CANCELLED" && !confirm("Are you sure you want to cancel this booking enquiry? Any temporary room hold will be released.")) {
      return;
    }

    let rejectionReason: string | undefined = undefined;
    if (newStatus === "REJECTED") {
      const reason = prompt("Enter the reason for rejecting this enquiry:");
      if (!reason) return;
      rejectionReason = reason;
    }

    setActionLoading(true);
    setActionMessage(null);

    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, rejectionReason }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActionMessage(`Status updated to ${newStatus}.`);
        refreshDetail();
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch {
      alert("Error updating status");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-stone-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        <p className="text-xs font-semibold">Loading booking voucher and audit history...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 max-w-lg mx-auto text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
        <p className="text-xs font-bold">{error || "Booking not found"}</p>
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Bookings</span>
        </Link>
      </div>
    );
  }

  const sDate = new Date(booking.checkInDate).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const eDate = new Date(booking.checkOutDate).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Bookings</span>
        </Link>

        <span className="font-mono text-xs text-stone-400">
          Internal ID: <strong className="text-stone-700">{booking.id}</strong>
        </span>
      </div>

      {actionMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Main Voucher Container */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Header Banner */}
        <div className="bg-stone-900 text-white p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider bg-amber-500/20 text-amber-300 border-amber-500/30">
              {booking.status.replace("_", " ")}
            </span>
            <span className="text-xs text-stone-400 font-mono">
              Enquired on {new Date(booking.createdAt).toLocaleString("en-IN")}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">
            Booking Reference: {booking.bookingCode}
          </h1>

          <p className="text-xs text-stone-300">
            Hotel: <strong className="text-amber-400">{booking.hotel.name}</strong> • Room:{" "}
            <strong>{booking.room.name}</strong>
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Guest Card & Stay Card (2 cols) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-stone-100">
            {/* Guest Info */}
            <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Customer & Contact
              </span>

              <h2 className="text-base font-bold text-stone-900">{booking.guestName}</h2>

              <div className="space-y-1.5 text-xs text-stone-600">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-stone-400" />
                  <span>{booking.guestEmail}</span>
                </p>
                <p className="flex items-center gap-2 font-mono">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>+91 {booking.whatsappNumber || booking.guestPhone}</span>
                </p>
              </div>

              <div className="pt-2">
                <a
                  href={generateDirectCustomerWhatsAppUrl(
                    booking.whatsappNumber || booking.guestPhone,
                    `Namaste ${booking.guestName}! This is KashiVindhya Concierge regarding your booking reference ${booking.bookingCode} at ${booking.hotel.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Message Guest on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Stay Info */}
            <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Stay Particulars
              </span>

              <div className="space-y-1 text-xs">
                <p className="font-bold text-stone-900">{booking.hotel.name}</p>
                <p className="text-[11px] text-stone-500">{booking.hotel.landmark || booking.hotel.address}</p>
                <p className="font-semibold text-stone-800 pt-1">
                  {booking.room.name} ({booking.roomCount} room{booking.roomCount > 1 ? "s" : ""})
                </p>
                <p className="text-[11px] text-stone-500">
                  {booking.adults} Adults{booking.children > 0 ? `, ${booking.children} Children` : ""} •{" "}
                  {booking.room.bedConfig}
                </p>
              </div>

              <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-400">Check-In</span>
                  <p className="font-bold text-stone-900">{sDate}</p>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-400">Check-Out</span>
                  <p className="font-bold text-stone-900">{eDate}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Attached Modular Services */}
          {booking.services && booking.services.length > 0 && (
            <div className="space-y-3 pb-6 border-b border-stone-100">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Attached Optional Services ({booking.services.length})
              </h3>
              <div className="space-y-2">
                {booking.services.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-stone-900">{item.service.name}</h4>
                      <p className="text-[11px] text-stone-500">
                        Qty: {item.quantity} • {item.service.pricingUnit}
                      </p>
                    </div>
                    <span className="font-black text-stone-900 font-mono text-sm">
                      {formatCurrencyINR(item.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Financial Breakdown & Hold Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-stone-100">
            {/* Financial Summary */}
            <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-2 text-xs">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Price Computation Breakdown
              </span>

              <div className="flex items-center justify-between text-stone-600">
                <span>
                  Room ({booking.roomCount} room × {booking.nights} night ×{" "}
                  {formatCurrencyINR(booking.roomRatePerNight)})
                </span>
                <span className="font-mono font-medium">{formatCurrencyINR(booking.roomTotal)}</span>
              </div>

              {booking.servicesTotal > 0 && (
                <div className="flex items-center justify-between text-stone-600">
                  <span>Optional Services</span>
                  <span className="font-mono font-medium">
                    {formatCurrencyINR(booking.servicesTotal)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-stone-200 flex items-baseline justify-between text-stone-900">
                <span className="font-bold text-sm">Estimated Grand Total</span>
                <span className="text-xl font-black font-mono">
                  {formatCurrencyINR(booking.grandTotal)}
                </span>
              </div>
            </div>

            {/* Payment & Concurrency Hold Status (2 cards) */}
            <div className="space-y-4">
              {/* Payment Status Card */}
              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Manual Payment Status
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider bg-stone-100 text-stone-800 border-stone-300">
                    {booking.paymentStatus.replace("_", " ")}
                  </span>
                </div>

                <div className="space-y-1.5 text-stone-700">
                  <p>
                    <strong>Method:</strong>{" "}
                    <span className="uppercase">{booking.paymentMethod?.replace("_", " ") || "UPI / Bank Transfer"}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <strong>Transaction UTR:</strong>
                    {booking.paymentReference ? (
                      <code className="font-mono text-[11px] bg-stone-200 px-1 py-0.5 rounded">
                        {booking.paymentReference}
                      </code>
                    ) : (
                      <span className="text-stone-400 italic">Pending submission</span>
                    )}
                  </p>
                  {booking.verifiedBy && (
                    <p className="text-[11px] text-emerald-800">
                      <strong>Verified By:</strong> {booking.verifiedBy}{" "}
                      {booking.verifiedAt && `on ${new Date(booking.verifiedAt).toLocaleDateString("en-IN")}`}
                    </p>
                  )}
                  {booking.rejectionReason && (
                    <p className="text-[11px] text-rose-700">
                      <strong>Rejection Reason:</strong> {booking.rejectionReason}
                    </p>
                  )}
                </div>
              </div>

              {/* Hold Status */}
              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-2 text-xs">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Inventory Concurrency Hold
                </span>

                {holdRecord ? (
                  <div className="space-y-1.5">
                    <p className="flex items-center gap-1.5 font-bold text-stone-800">
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Hold Token: </span>
                      <code className="font-mono text-[11px] bg-stone-200 px-1 py-0.5 rounded">
                        {holdRecord.holdToken}
                      </code>
                    </p>
                    <p className="text-[11px] text-stone-600">
                      Hold Status: <strong className="uppercase">{holdRecord.status}</strong>
                    </p>
                    <p className="text-[11px] text-stone-600">
                      Expiration:{" "}
                      <strong>{new Date(holdRecord.expiresAt).toLocaleTimeString("en-IN")}</strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-stone-500 text-[11px]">
                    No active temporary hold record found.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Operational Status Action Bar */}
          <div className="bg-amber-50/60 rounded-3xl p-6 border border-amber-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Operational & Payment Verification Desk</h3>
                <p className="text-[11px] text-stone-500">
                  Manual payment verification commits room inventory and confirms official booking.
                </p>
              </div>

              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-900 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                <span>Zero Gateway • Manual Concierge Verification</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Payment Verification Button */}
              {booking.paymentStatus !== "PAYMENT_VERIFIED" && booking.status !== "CANCELLED" && (
                <Button
                  onClick={handleVerifyPayment}
                  disabled={actionLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verify Manual Payment & Confirm Booking</span>
                </Button>
              )}

              {/* Reject Payment Button */}
              {booking.paymentStatus !== "PAYMENT_REJECTED" && booking.paymentStatus !== "PAYMENT_VERIFIED" && booking.status !== "CANCELLED" && (
                <Button
                  variant="outline"
                  onClick={handleRejectPayment}
                  disabled={actionLoading}
                  className="text-rose-700 border-rose-300 hover:bg-rose-50 text-xs font-semibold rounded-xl flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject Payment with Reason</span>
                </Button>
              )}

              {/* Record Refund Button */}
              {booking.paymentStatus === "PAYMENT_VERIFIED" && (
                <Button
                  variant="outline"
                  onClick={handleRecordRefund}
                  disabled={actionLoading}
                  className="text-stone-700 border-stone-300 hover:bg-stone-50 text-xs font-semibold rounded-xl flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Record Refund & Release Room</span>
                </Button>
              )}

              {/* Mark Reviewed & Awaiting Payment */}
              {booking.status === "ENQUIRY_RECEIVED" && (
                <Button
                  onClick={() => handleStatusChange("PAYMENT_PENDING")}
                  disabled={actionLoading}
                  className="bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs rounded-xl"
                >
                  Mark Reviewed & Awaiting Payment
                </Button>
              )}

              {/* Cancel Booking Enquiry */}
              {booking.status !== "CANCELLED" && booking.status !== "CONFIRMED" && (
                <Button
                  variant="outline"
                  onClick={() => handleStatusChange("CANCELLED")}
                  disabled={actionLoading}
                  className="text-stone-600 border-stone-200 hover:bg-stone-50 text-xs font-semibold rounded-xl"
                >
                  Cancel Enquiry
                </Button>
              )}
            </div>
          </div>

          {/* Internal Admin Notes Section */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-stone-500" />
              <span>Internal Operations Log & Notes</span>
            </h3>

            {booking.adminNotes ? (
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-700 whitespace-pre-line font-sans leading-relaxed">
                {booking.adminNotes}
              </div>
            ) : (
              <p className="text-xs text-stone-400 italic">No internal operational notes recorded yet.</p>
            )}

            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={2}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add operational notes, customer discussion logs, or room assignment preferences..."
                className="w-full p-3 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={savingNote || !newNote.trim()}
                  className="bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <Send className="w-3 h-3" />
                  <span>{savingNote ? "Saving Note..." : "Add Internal Note"}</span>
                </Button>
              </div>
            </form>
          </div>

          {/* Related Audit Trail */}
          {auditLogs.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-stone-100">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-stone-500" />
                <span>Audit Trail for this Booking</span>
              </h3>

              <div className="space-y-2">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-stone-50 border border-stone-100 text-xs flex items-center justify-between"
                  >
                    <div>
                      <span className="font-mono font-bold text-stone-800 uppercase text-[10px]">
                        {log.action}
                      </span>
                      <p className="text-stone-600 text-[11px]">{log.note}</p>
                    </div>
                    <div className="text-right text-[10px] text-stone-400">
                      <p className="font-semibold text-stone-700">{log.adminName}</p>
                      <p>{new Date(log.createdAt).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
