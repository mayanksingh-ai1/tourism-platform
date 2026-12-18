"use client";

import { useEffect, useState, useCallback } from "react";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Download,
  Calendar,
  Building2,
  Compass,
  CreditCard,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReportData {
  totalBookings: number;
  totalRevenue: number;
  confirmedRevenue: number;
  destinationStats: Record<string, { count: number; totalRevenue: number; confirmedCount: number }>;
  hotelStats: { name: string; count: number; revenue: number; destination: string }[];
  statusCounts: Record<string, number>;
  paymentStatusCounts: Record<string, number>;
  servicePopularity: { name: string; category: string; count: number; revenue: number }[];
  monthlyStats: { month: string; count: number; revenue: number }[];
}

export function AdminReportsClient() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Date range
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setData(json);
      } else {
        setError(json.error || "Failed to generate report");
      }
    } catch {
      setError("Network error generating reports");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/reports");
        const json = await res.json();
        if (ignore) return;
        if (res.ok && json.success) {
          setData(json);
        } else {
          setError(json.error || "Failed to generate report");
        }
      } catch {
        if (!ignore) setError("Network error generating reports");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleExportCsv = () => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from", fromDate);
    if (toDate) params.set("to", toDate);
    params.set("export", "csv");
    window.open(`/api/admin/reports?${params.toString()}`, "_blank");
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">
            Reports & Business Intelligence
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Authoritative revenue calculations, destination breakdowns, and CSV export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleExportCsv}
            className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Export Bookings CSV</span>
          </Button>

          <Button
            variant="outline"
            onClick={fetchReports}
            className="text-stone-700 text-xs rounded-xl flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Date Range Filter Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-stone-600 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-stone-400" />
          <span>Report Period:</span>
        </span>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
        />

        <span className="text-xs text-stone-400">to</span>

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700 focus:outline-none focus:border-amber-600"
        />

        <Button
          onClick={fetchReports}
          className="bg-stone-900 text-white text-xs font-bold rounded-xl px-3 py-1.5"
        >
          Apply Date Filter
        </Button>
      </div>

      {loading ? (
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Aggregating PostgreSQL records...</p>
        </div>
      ) : error || !data ? (
        <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error || "Failed to load report"}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key Financial Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Total Enquiries Submitted
              </span>
              <p className="text-3xl font-black font-mono text-stone-900">{data.totalBookings}</p>
              <p className="text-[10px] text-stone-400">In selected date period</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-emerald-200 bg-emerald-50/20 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                Confirmed Revenue
              </span>
              <p className="text-3xl font-black font-mono text-emerald-950">
                {formatCurrencyINR(data.confirmedRevenue)}
              </p>
              <p className="text-[10px] text-emerald-700">From manually verified payments</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                Total Estimated Pipeline
              </span>
              <p className="text-3xl font-black font-mono text-stone-900">
                {formatCurrencyINR(data.totalRevenue)}
              </p>
              <p className="text-[10px] text-stone-400">Sum of all submitted booking enquiries</p>
            </div>
          </div>

          {/* Destination Breakdown */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-700" />
              <span>Destination Breakdown (Varanasi vs Mirzapur)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-2">
                <span className="text-xs font-bold text-amber-900 uppercase">Varanasi (Kashi)</span>
                <p className="text-2xl font-black font-mono text-amber-950">
                  {formatCurrencyINR(data.destinationStats.VARANASI?.totalRevenue || 0)}
                </p>
                <div className="text-[11px] text-stone-600 flex justify-between">
                  <span>Total Enquiries: {data.destinationStats.VARANASI?.count || 0}</span>
                  <span>Confirmed: {data.destinationStats.VARANASI?.confirmedCount || 0}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200 space-y-2">
                <span className="text-xs font-bold text-emerald-900 uppercase">
                  Mirzapur & Vindhyachal
                </span>
                <p className="text-2xl font-black font-mono text-emerald-950">
                  {formatCurrencyINR(data.destinationStats.MIRZAPUR?.totalRevenue || 0)}
                </p>
                <div className="text-[11px] text-stone-600 flex justify-between">
                  <span>Total Enquiries: {data.destinationStats.MIRZAPUR?.count || 0}</span>
                  <span>Confirmed: {data.destinationStats.MIRZAPUR?.confirmedCount || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hotel-wise & Services Performance (2 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hotel Performance */}
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-stone-600" />
                <span>Hotel-Wise Enquiries & Revenue</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-100 text-[10px] text-stone-400 uppercase font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Hotel Name</th>
                      <th className="py-2.5 px-2">City</th>
                      <th className="py-2.5 px-2 text-right">Bookings</th>
                      <th className="py-2.5 px-3 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.hotelStats.map((h) => (
                      <tr key={h.name} className="hover:bg-stone-50/60">
                        <td className="py-2.5 px-3 font-semibold text-stone-900">{h.name}</td>
                        <td className="py-2.5 px-2 text-stone-500 text-[11px]">{h.destination}</td>
                        <td className="py-2.5 px-2 text-right font-mono font-bold">{h.count}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-black text-stone-900">
                          {formatCurrencyINR(h.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modular Services Popularity */}
            <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-stone-600" />
                <span>Modular Add-On Services Popularity</span>
              </h3>

              {data.servicePopularity.length === 0 ? (
                <p className="text-xs text-stone-400 py-6 text-center">No service add-ons attached yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50 border-b border-stone-100 text-[10px] text-stone-400 uppercase font-bold">
                      <tr>
                        <th className="py-2.5 px-3">Service Name</th>
                        <th className="py-2.5 px-2">Category</th>
                        <th className="py-2.5 px-2 text-right">Qty</th>
                        <th className="py-2.5 px-3 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {data.servicePopularity.slice(0, 8).map((s) => (
                        <tr key={s.name} className="hover:bg-stone-50/60">
                          <td className="py-2.5 px-3 font-semibold text-stone-900">{s.name}</td>
                          <td className="py-2.5 px-2 text-stone-500 text-[11px] uppercase">{s.category}</td>
                          <td className="py-2.5 px-2 text-right font-mono font-bold">{s.count}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-stone-900">
                            {formatCurrencyINR(s.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Payment Status Distribution Cards */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-stone-600" />
              <span>Payment Workflow Distribution</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200">
                <span className="text-[10px] uppercase font-bold text-stone-400">Not Received</span>
                <p className="text-xl font-mono font-bold text-stone-800">
                  {data.paymentStatusCounts.NOT_RECEIVED || 0}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200">
                <span className="text-[10px] uppercase font-bold text-indigo-700">Reported</span>
                <p className="text-xl font-mono font-bold text-indigo-900">
                  {data.paymentStatusCounts.PAYMENT_REPORTED || 0}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-700">Verified</span>
                <p className="text-xl font-mono font-bold text-emerald-900">
                  {data.paymentStatusCounts.PAYMENT_VERIFIED || 0}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                <span className="text-[10px] uppercase font-bold text-rose-700">Rejected</span>
                <p className="text-xl font-mono font-bold text-rose-900">
                  {data.paymentStatusCounts.PAYMENT_REJECTED || 0}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200">
                <span className="text-[10px] uppercase font-bold text-orange-700">Refund Pending</span>
                <p className="text-xl font-mono font-bold text-orange-900">
                  {data.paymentStatusCounts.REFUND_PENDING || 0}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-stone-100 border border-stone-300">
                <span className="text-[10px] uppercase font-bold text-stone-600">Refunded</span>
                <p className="text-xl font-mono font-bold text-stone-900">
                  {data.paymentStatusCounts.REFUNDED || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
