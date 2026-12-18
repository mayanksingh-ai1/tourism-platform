"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  Building2,
  Bed,
  Compass,
  Users,
  ArrowRight,
  Loader2,
  History,
  AlertTriangle,
  RefreshCw,
  CreditCard,
  Ban,
  TrendingUp,
} from "lucide-react";

interface OverviewStats {
  totalBookings: number;
  todaysEnquiries?: number;
  pendingEnquiries: number;
  awaitingPayment: number;
  paymentPending?: number;
  paymentReported?: number;
  paymentVerified?: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalHotels: number;
  activeRooms: number;
  activeServices: number;
  totalCustomers: number;
}

interface RecentBooking {
  id: string;
  bookingCode: string;
  guestName: string;
  guestEmail: string;
  hotel: { name: string; destination: string };
  room: { name: string };
  checkInDate: string;
  checkOutDate: string;
  grandTotal: number;
  status: string;
  createdAt: string;
}

interface RecentLog {
  id: string;
  adminName: string;
  action: string;
  entityType: string;
  entityId: string;
  note: string | null;
  createdAt: string;
}

export function AdminOverviewClient() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [recentLogs, setRecentLogs] = useState<RecentLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      const data = await res.json();
      if (res.ok && data.success) {
        setStats(data.stats);
        setRecentBookings(data.recentBookings || []);
        setRecentLogs(data.recentAuditLogs || []);
      } else {
        setError(data.error || "Failed to load admin overview metrics");
      }
    } catch {
      setError("Network error fetching metrics from server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/overview");
        const data = await res.json();
        if (!ignore) {
          if (res.ok && data.success) {
            setStats(data.stats);
            setRecentBookings(data.recentBookings || []);
            setRecentLogs(data.recentAuditLogs || []);
          } else {
            setError(data.error || "Failed to load admin overview metrics");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching metrics from server");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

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
      default:
        return "bg-stone-100 text-stone-700 border-stone-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        <p className="text-xs font-semibold">Connecting to PostgreSQL & computing metrics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 space-y-4 max-w-xl mx-auto text-center">
        <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
        <h2 className="text-base font-bold">Failed to Load Dashboard Metrics</h2>
        <p className="text-xs text-rose-700">{error}</p>
        <button
          onClick={fetchOverview}
          className="px-4 py-2 bg-rose-700 text-white rounded-xl text-xs font-bold hover:bg-rose-800 transition-colors inline-flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Operations Overview</h1>
          <p className="text-xs text-stone-500 mt-1">
            Real-time business inventory, hotel status, customer enquiries, and verified database statistics.
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Enquiries</span>
            <CalendarDays className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.totalBookings}</p>
          <p className="text-[10px] text-stone-400">All recorded submissions</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-amber-200 bg-amber-50/30 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[10px] font-bold uppercase tracking-wider">Today&apos;s Enquiries</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black font-mono text-amber-900">{stats.todaysEnquiries ?? 0}</p>
          <p className="text-[10px] text-amber-700">Since midnight</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-600">
            <span className="text-[10px] font-bold uppercase tracking-wider">Pending Enquiries</span>
            <Clock className="w-4 h-4 text-stone-400" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.pendingEnquiries}</p>
          <p className="text-[10px] text-stone-500">Awaiting desk review</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-sky-200 bg-sky-50/30 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-sky-700">
            <span className="text-[10px] font-bold uppercase tracking-wider">Payment Pending</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black font-mono text-sky-900">{stats.paymentPending ?? stats.awaitingPayment}</p>
          <p className="text-[10px] text-sky-700">Reviewed, awaiting UTR</p>
        </div>

        <Link
          href="/admin/payments?status=PAYMENT_REPORTED"
          className="bg-white p-4 rounded-3xl border border-indigo-200 bg-indigo-50/30 hover:border-indigo-400 transition-colors shadow-xs space-y-1.5 block"
        >
          <div className="flex items-center justify-between text-indigo-700">
            <span className="text-[10px] font-bold uppercase tracking-wider">Payment Reported</span>
            <CreditCard className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black font-mono text-indigo-900">{stats.paymentReported ?? 0}</p>
          <p className="text-[10px] text-indigo-700">UTR submitted (Verify)</p>
        </Link>

        <Link
          href="/admin/payments?status=PAYMENT_VERIFIED"
          className="bg-white p-4 rounded-3xl border border-emerald-200 bg-emerald-50/30 hover:border-emerald-400 transition-colors shadow-xs space-y-1.5 block"
        >
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[10px] font-bold uppercase tracking-wider">Payment Verified</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black font-mono text-emerald-900">{stats.paymentVerified ?? 0}</p>
          <p className="text-[10px] text-emerald-700">Admin verified</p>
        </Link>

        <div className="bg-white p-4 rounded-3xl border border-emerald-300 bg-emerald-50/20 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[10px] font-bold uppercase tracking-wider">Confirmed</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black font-mono text-emerald-950">{stats.confirmedBookings}</p>
          <p className="text-[10px] text-emerald-700">Voucher released</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Cancelled</span>
            <Ban className="w-4 h-4 text-stone-400" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-600">{stats.cancelledBookings}</p>
          <p className="text-[10px] text-stone-400">Inventory freed</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Hotels</span>
            <Building2 className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.totalHotels}</p>
          <p className="text-[10px] text-stone-400">Varanasi & Mirzapur</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Rooms</span>
            <Bed className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.activeRooms}</p>
          <p className="text-[10px] text-stone-400">Categories live</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Services</span>
            <Compass className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.activeServices}</p>
          <p className="text-[10px] text-stone-400">Modular add-ons</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Registered Guests</span>
            <Users className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black font-mono text-stone-900">{stats.totalCustomers}</p>
          <p className="text-[10px] text-stone-400">Customer portal accounts</p>
        </div>
      </div>

      {/* Two Column Layout: Recent Bookings & Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Enquiries Table (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-base font-bold text-stone-900">Recent Booking Enquiries</h2>
              <p className="text-xs text-stone-400">Latest guest submissions</p>
            </div>
            <Link
              href="/admin/bookings"
              className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <p className="text-xs text-stone-500 py-8 text-center">No bookings recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-[10px] text-stone-400 uppercase font-bold">
                    <th className="pb-3">Reference</th>
                    <th className="pb-3">Guest & Hotel</th>
                    <th className="pb-3">Dates</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {recentBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 font-mono font-bold text-stone-900">{b.bookingCode}</td>
                      <td className="py-3">
                        <p className="font-bold text-stone-800">{b.guestName}</p>
                        <p className="text-[11px] text-stone-400 truncate max-w-[160px]">
                          {b.hotel.name}
                        </p>
                      </td>
                      <td className="py-3 text-[11px] text-stone-600">
                        {new Date(b.checkInDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                      <td className="py-3 font-mono font-bold text-stone-900">
                        {formatCurrencyINR(b.grandTotal)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase ${getStatusBadge(
                            b.status
                          )}`}
                        >
                          {b.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[11px] transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Audit Trail (1 Col) */}
        <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div>
              <h2 className="text-base font-bold text-stone-900">Operational Activity</h2>
              <p className="text-xs text-stone-400">PostgreSQL Audit Trail</p>
            </div>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
            >
              <span>History</span>
              <History className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-xs text-stone-500 py-8 text-center">No audit records yet.</p>
          ) : (
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-2xl bg-stone-50 border border-stone-100 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono font-bold text-stone-700 uppercase">{log.action}</span>
                    <span className="text-stone-400">
                      {new Date(log.createdAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-stone-600 font-medium text-[11px] leading-tight">
                    {log.note || `${log.action} on ${log.entityType}`}
                  </p>
                  <p className="text-[10px] text-stone-400">By: {log.adminName}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
