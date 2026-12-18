"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatCurrencyINR } from "@/lib/utils";
import { generateCustomerConciergeWhatsAppUrl, getAdminWhatsAppNumber, getFormattedAdminWhatsAppNumber } from "@/lib/whatsapp";
import {
  Bed,
  Users,
  MessageCircle,
  Phone,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  XCircle,
  Loader2,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface BookingDetailServiceItem {
  quantity: number;
  totalPrice: number;
  service: {
    name: string;
    category: string;
    pricingUnit: string;
    pricingType?: string;
  };
}

export interface BookingDetailData {
  id: string;
  bookingCode: string;
  status: string;
  paymentStatus: string;
  paymentReference?: string | null;
  paymentMethod?: string | null;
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
  createdAt: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  whatsappNumber?: string | null;
  hotel: {
    name: string;
    landmark?: string | null;
    address?: string | null;
    destination: string;
  };
  room: {
    name: string;
    bedConfig?: string | null;
  };
  services: BookingDetailServiceItem[];
}

interface BookingDetailProps {
  booking: BookingDetailData;
}

export function BookingDetailClient({ booking }: BookingDetailProps) {
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>(booking.status);
  const [paymentStatus, setPaymentStatus] = useState<string>(booking.paymentStatus);
  const [paymentRef, setPaymentRef] = useState<string | null>(booking.paymentReference || null);

  // UTR submission state
  const [showUtrForm, setShowUtrForm] = useState(false);
  const [utrInput, setUtrInput] = useState("");
  const [paymentMethodInput, setPaymentMethodInput] = useState("UPI_TRANSFER");
  const [reportingPayment, setReportingPayment] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const handleCancelEnquiry = async () => {
    if (!confirm("Are you sure you want to cancel this booking enquiry?")) return;

    setCancelling(true);
    setCancelError(null);

    try {
      const res = await fetch(`/api/bookings/${booking.bookingCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "CANCEL" }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("CANCELLED");
        router.refresh();
      } else {
        setCancelError(data.error || "Failed to cancel booking enquiry");
      }
    } catch {
      setCancelError("Network error attempting cancellation");
    } finally {
      setCancelling(false);
    }
  };

  const handleReportPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!utrInput.trim()) return;
    setReportingPayment(true);

    try {
      const res = await fetch(`/api/bookings/${booking.bookingCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REPORT_PAYMENT",
          transactionRef: utrInput.trim(),
          paymentMethod: paymentMethodInput,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setPaymentStatus("PAYMENT_REPORTED");
        setPaymentRef(utrInput.trim());
        setShowUtrForm(false);
        setReportSuccess(true);
        router.refresh();
      } else {
        alert(data.error || "Failed to submit payment UTR");
      }
    } catch {
      alert("Error submitting payment details");
    } finally {
      setReportingPayment(false);
    }
  };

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

  const getStatusDisplay = (st: string) => {
    switch (st) {
      case "ENQUIRY_RECEIVED":
        return {
          title: "ENQUIRY PENDING ADMIN VERIFICATION",
          bg: "bg-amber-100 text-amber-900 border-amber-300",
          desc: "Your booking enquiry is securely logged in PostgreSQL. Our desk will verify room inventory and send you payment instructions via WhatsApp.",
        };
      case "PAYMENT_PENDING":
        return {
          title: "AWAITING PAYMENT SUBMISSION",
          bg: "bg-sky-100 text-sky-900 border-sky-300",
          desc: "Admin approved your enquiry. Please submit your payment verification proof to confirm.",
        };
      case "CONFIRMED":
        return {
          title: "RESERVATION CONFIRMED",
          bg: "bg-emerald-100 text-emerald-900 border-emerald-300",
          desc: "Payment verified by admin. Your room reservation is confirmed.",
        };
      case "CANCELLED":
        return {
          title: "ENQUIRY CANCELLED",
          bg: "bg-stone-100 text-stone-600 border-stone-200",
          desc: "This booking enquiry has been cancelled. Any active room hold has been released.",
        };
      default:
        return {
          title: st,
          bg: "bg-stone-100 text-stone-700 border-stone-200",
          desc: "",
        };
    }
  };

  const statusMeta = getStatusDisplay(status);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back to Account Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Account</span>
        </Link>

        <span className="text-xs text-stone-400">
          Booking ID: <strong className="text-stone-700 font-mono">{booking.bookingCode}</strong>
        </span>
      </div>

      {cancelError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{cancelError}</span>
        </div>
      )}

      {/* Main Voucher Container */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Status Header */}
        <div className="bg-stone-900 text-white p-6 sm:p-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border tracking-wide uppercase ${statusMeta.bg}`}
            >
              {statusMeta.title}
            </span>

            <span className="text-xs text-stone-400 font-mono">
              Created {new Date(booking.createdAt).toLocaleString("en-IN")}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white">
            Booking Reference: {booking.bookingCode}
          </h1>

          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed max-w-2xl">
            {statusMeta.desc}
          </p>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Hotel & Stay Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-stone-100">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Hotel & Location
              </span>
              <h2 className="text-lg font-serif font-black text-stone-900">
                {booking.hotel.name}
              </h2>
              <p className="text-xs text-stone-500 leading-relaxed">
                {booking.hotel.landmark || booking.hotel.address}
              </p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-stone-100 text-stone-700">
                  📍 {booking.hotel.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Room Category & Guests
              </span>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Bed className="w-4 h-4 text-amber-600" />
                <span>
                  {booking.room.name} ({booking.roomCount} Room{booking.roomCount > 1 ? "s" : ""})
                </span>
              </h3>
              <p className="text-xs text-stone-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-stone-400" />
                <span>
                  {booking.adults} Adults{booking.children > 0 ? `, ${booking.children} Children` : ""}
                </span>
              </p>
              {booking.room.bedConfig && (
                <p className="text-xs text-stone-500">
                  Bed Setup: <strong>{booking.room.bedConfig}</strong>
                </p>
              )}
            </div>
          </div>

          {/* Stay Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-stone-100">
            <div className="bg-stone-50 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Check-In Date
              </span>
              <p className="text-xs sm:text-sm font-bold text-stone-900">{sDate}</p>
              <span className="text-[10px] text-stone-500">From 12:00 PM</span>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Check-Out Date
              </span>
              <p className="text-xs sm:text-sm font-bold text-stone-900">{eDate}</p>
              <span className="text-[10px] text-stone-500">Until 11:00 AM</span>
            </div>

            <div className="bg-stone-50 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Total Stay
              </span>
              <p className="text-xs sm:text-sm font-bold text-stone-900">
                {booking.nights} Night{booking.nights > 1 ? "s" : ""}
              </p>
              <span className="text-[10px] text-stone-500">
                {formatCurrencyINR(booking.roomRatePerNight)} / night / room
              </span>
            </div>
          </div>

          {/* Selected Optional Services */}
          {booking.services && booking.services.length > 0 && (
            <div className="space-y-3 pb-6 border-b border-stone-100">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Attached Modular Services
              </h3>
              <div className="space-y-2">
                {booking.services.map((item: BookingDetailServiceItem, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-stone-900">{item.service.name}</h4>
                      <p className="text-[11px] text-stone-500">
                        Quantity: {item.quantity} • {item.service.pricingUnit}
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

          {/* Financial Summary */}
          <div className="bg-stone-50 rounded-3xl p-6 border border-stone-200 space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
              Price Calculation Breakdown
            </h3>

            <div className="space-y-2 text-xs text-stone-600">
              <div className="flex items-center justify-between">
                <span>
                  Room Subtotal ({booking.roomCount} room × {booking.nights} nights ×{" "}
                  {formatCurrencyINR(booking.roomRatePerNight)})
                </span>
                <span className="font-mono font-medium">{formatCurrencyINR(booking.roomTotal)}</span>
              </div>

              {booking.servicesTotal > 0 && (
                <div className="flex items-center justify-between">
                  <span>Optional Services Subtotal</span>
                  <span className="font-mono font-medium">
                    {formatCurrencyINR(booking.servicesTotal)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-stone-200 flex items-baseline justify-between text-stone-900">
                <span className="font-bold text-sm">Estimated Grand Total</span>
                <span className="text-2xl font-black font-mono">
                  {formatCurrencyINR(booking.grandTotal)}
                </span>
              </div>
            </div>

            <div className="pt-2 text-[10px] text-stone-500 flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>No Hidden Fees:</strong> Direct tariff without compulsory bundles or online
                markup. Payment is verified manually by admin before confirming.
              </span>
            </div>
          </div>

          {/* Guest Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-stone-600">
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400">Guest Name</span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.guestName}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400">Email</span>
              <p className="font-medium text-stone-800 mt-0.5">{booking.guestEmail}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-stone-400">Mobile / WhatsApp</span>
              <p className="font-medium text-stone-800 mt-0.5 font-mono">
                +91 {booking.whatsappNumber || booking.guestPhone}
              </p>
            </div>
          </div>

          {/* Payment Status & UTR Submission Card */}
          <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Payment Status
                </span>
                <p className="text-xs font-bold text-stone-900 mt-0.5 uppercase">
                  {paymentStatus.replace("_", " ")}
                </p>
              </div>

              {paymentRef && (
                <div className="text-right">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Submitted UTR Reference
                  </span>
                  <p className="text-xs font-mono font-bold text-stone-800 mt-0.5">{paymentRef}</p>
                </div>
              )}
            </div>

            {reportSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>UTR submitted successfully! Admin desk will verify shortly.</span>
              </div>
            )}

            {paymentStatus !== "PAYMENT_VERIFIED" && status !== "CANCELLED" && (
              <div className="pt-2">
                {!showUtrForm ? (
                  <Button
                    onClick={() => setShowUtrForm(true)}
                    className="bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Report Manual UPI / Bank Payment (Submit UTR)</span>
                  </Button>
                ) : (
                  <form onSubmit={handleReportPaymentSubmit} className="space-y-3 bg-white p-4 rounded-xl border border-stone-200">
                    <p className="text-xs font-bold text-stone-900">Submit Bank Transfer / UPI Reference</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Payment Mode
                        </label>
                        <select
                          value={paymentMethodInput}
                          onChange={(e) => setPaymentMethodInput(e.target.value)}
                          className="w-full p-2 rounded-xl border border-stone-200 text-xs"
                        >
                          <option value="UPI_TRANSFER">UPI Transfer (GPay / PhonePe / Paytm)</option>
                          <option value="NEFT_RTGS">NEFT / RTGS Bank Transfer</option>
                          <option value="IMPS">IMPS Immediate Transfer</option>
                          <option value="CASH_AT_COUNTER">Cash at Reception Desk</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                          12-Digit UTR / Transaction Reference ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={utrInput}
                          onChange={(e) => setUtrInput(e.target.value)}
                          placeholder="e.g. 431289123456"
                          className="w-full p-2 rounded-xl border border-stone-200 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        type="submit"
                        disabled={reportingPayment || !utrInput.trim()}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl"
                      >
                        {reportingPayment ? "Submitting..." : "Submit UTR for Verification"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowUtrForm(false)}
                        className="text-xs rounded-xl"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={generateCustomerConciergeWhatsAppUrl(booking.bookingCode, booking.guestName, booking.hotel.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center gap-2 shadow-md hover:scale-102"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Chat with Concierge on WhatsApp</span>
              </a>

              <a
                href={`tel:+${getAdminWhatsAppNumber()}`}
                className="px-4 py-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs transition-colors flex items-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-stone-600" />
                <span>Call Helpdesk ({getFormattedAdminWhatsAppNumber()})</span>
              </a>
            </div>

            {status !== "CANCELLED" && status !== "CONFIRMED" && (
              <Button
                variant="outline"
                disabled={cancelling}
                onClick={handleCancelEnquiry}
                className="text-rose-700 border-rose-200 hover:bg-rose-50 text-xs font-semibold gap-1.5"
              >
                {cancelling ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>Cancel Enquiry</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
