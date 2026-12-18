"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import {
  CalendarDays,
  Search,
  Eye,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

interface AdminBookingSummary {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  whatsappNumber: string;
  nights: number;
  roomCount: number;
  checkInDate: string;
  checkOutDate: string;
  grandTotal: number;
  status: string;
  paymentStatus?: string;
  paymentReference?: string;
  createdAt: string;
  hotel: { id: string; name: string; destination: string };
  room: { id: string; name: string; type: string };
  services: { service: { name: string } }[];
}

export function AdminBookingsClient() {
  const [bookings, setBookings] = useState<AdminBookingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [destinationFilter, setDestinationFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (destinationFilter !== "ALL") params.set("destination", destinationFilter);
      if (paymentStatusFilter !== "ALL") params.set("paymentStatus", paymentStatusFilter);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setBookings(data.bookings);
      } else {
        setError(data.error || "Failed to load bookings");
      }
    } catch {
      setError("Network error fetching bookings list");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, destinationFilter, paymentStatusFilter, search]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        if (destinationFilter !== "ALL") params.set("destination", destinationFilter);
        if (paymentStatusFilter !== "ALL") params.set("paymentStatus", paymentStatusFilter);
        if (search) params.set("search", search);

        const res = await fetch(`/api/admin/bookings?${params.toString()}`);
        const data = await res.json();

        if (!ignore) {
          if (res.ok && data.success) {
            setBookings(data.bookings);
          } else {
            setError(data.error || "Failed to load bookings");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching bookings list");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [statusFilter, destinationFilter, paymentStatusFilter, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ENQUIRY_RECEIVED":
        return "bg-amber-100 text-amber-900 border-amber-300";
      case "PAYMENT_PENDING":
        return "bg-sky-100 text-sky-900 border-sky-300";
      case "CONFIRMED":
        return "bg-emerald-100 text-emerald-900 border-emerald-300";
      case "CANCELLED":
        return "bg-stone-100 text-stone-600 border-stone-200";
      case "EXPIRED":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-stone-100 text-stone-700 border-stone-200";
    }
  };

  const statusTabs = [
    { label: "All Enquiries", value: "ALL" },
    { label: "Pending Verification", value: "ENQUIRY_RECEIVED" },
    { label: "Awaiting Payment", value: "PAYMENT_PENDING" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Cancelled", value: "CANCELLED" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">
            Booking & Enquiry Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Review customer room enquiries, monitor 15-minute inventory holds, add internal notes, and track operational progress.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.value
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Destination & Payment Filters */}
        <div className="flex items-center gap-2">
          <select
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
          >
            <option value="ALL">All Destinations</option>
            <option value="VARANASI">Varanasi</option>
            <option value="MIRZAPUR">Mirzapur</option>
          </select>

          <select
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
          >
            <option value="ALL">All Payments</option>
            <option value="NOT_RECEIVED">Not Received</option>
            <option value="PAYMENT_REPORTED">Payment Reported</option>
            <option value="PAYMENT_VERIFIED">Payment Verified</option>
            <option value="PAYMENT_REJECTED">Payment Rejected</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code, guest name, phone..."
              className="pl-9 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 w-64"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800"
          >
            Search
          </button>
        </form>
      </div>

      {/* Bookings Table */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading bookings from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <CalendarDays className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No booking enquiries match your criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Reference</th>
                  <th className="py-3 px-4">Guest Details</th>
                  <th className="py-3 px-4">Hotel & Room Category</th>
                  <th className="py-3 px-4">Stay Dates</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Operational Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Booking Reference */}
                    <td className="py-4 px-6 font-mono font-bold text-stone-900">
                      <p>{b.bookingCode}</p>
                      <span className="text-[10px] text-stone-400 font-normal">
                        {new Date(b.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </td>

                    {/* Guest Details */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-stone-900">{b.guestName}</p>
                      <p className="text-[11px] text-stone-400 font-mono">
                        +91 {b.whatsappNumber || b.guestPhone}
                      </p>
                      <p className="text-[10px] text-stone-400">{b.guestEmail}</p>
                    </td>

                    {/* Hotel & Room */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-stone-800">{b.hotel?.name}</p>
                      <p className="text-[11px] text-stone-400">
                        {b.room?.name} ({b.roomCount} room{b.roomCount > 1 ? "s" : ""})
                      </p>
                      {b.services?.length > 0 && (
                        <span className="text-[10px] text-amber-700 font-semibold">
                          +{b.services.length} modular service(s)
                        </span>
                      )}
                    </td>

                    {/* Stay Dates */}
                    <td className="py-4 px-4 font-mono text-[11px] text-stone-700">
                      <p>
                        {new Date(b.checkInDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        -{" "}
                        {new Date(b.checkOutDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                      <span className="text-[10px] text-stone-400">{b.nights} night(s)</span>
                    </td>

                    {/* Total */}
                    <td className="py-4 px-4 font-mono font-bold text-stone-900 text-sm">
                      {formatCurrencyINR(b.grandTotal)}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wide ${getStatusBadge(
                          b.status
                        )}`}
                      >
                        {b.status.replace("_", " ")}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/admin/bookings/${b.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
