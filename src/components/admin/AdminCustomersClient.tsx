"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Users,
  Search,
  Eye,
  Loader2,
  AlertTriangle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  whatsappNumber: string | null;
  role: string;
  createdAt: string;
  _count: { bookings: number };
}

interface CustomerBooking {
  id: string;
  bookingCode: string;
  grandTotal: number;
  status: string;
  paymentStatus?: string;
  paymentReference?: string | null;
  checkInDate: string;
  checkOutDate: string;
  hotel: { name: string; destination: string };
  room: { name: string };
  payments?: { amount: number; status: string; transactionRef: string | null }[];
}

export function AdminCustomersClient() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search
  const [search, setSearch] = useState("");

  // Customer Detail Modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [customerBookings, setCustomerBookings] = useState<CustomerBooking[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = useCallback(async (querySearch?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      const s = querySearch !== undefined ? querySearch : search;
      if (s) params.set("search", s);

      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomers(data.customers);
        setTotal(data.total);
      } else {
        setError(data.error || "Failed to load customers");
      }
    } catch {
      setError("Network error fetching customer records");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/customers");
        const data = await res.json();
        if (ignore) return;
        if (res.ok && data.success) {
          setCustomers(data.customers);
          setTotal(data.total);
        } else {
          setError(data.error || "Failed to load customers");
        }
      } catch {
        if (!ignore) setError("Network error fetching customer records");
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
    fetchCustomers();
  };

  const handleViewCustomer = async (cust: CustomerRecord) => {
    setSelectedCustomer(cust);
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/customers/${cust.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setCustomerBookings(data.customer.bookings || []);
      }
    } catch {
      setCustomerBookings([]);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Customer Records</h1>
          <p className="text-xs text-stone-500 mt-1">
            Registered customer accounts, contact details, and historical booking enquiries.
          </p>
        </div>

        <span className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 shadow-xs">
          Total Guests: <strong className="text-stone-900 font-mono">{total}</strong>
        </span>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full max-w-md">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer name, email, or mobile..."
              className="pl-9 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-amber-600 w-full"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Table Area */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading customer records...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <Users className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No registered customers found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Customer Name</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4">Total Bookings</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Name */}
                    <td className="py-4 px-6 font-bold text-stone-900">{c.name}</td>

                    {/* Email */}
                    <td className="py-4 px-4 text-stone-600 font-mono text-[11px]">{c.email}</td>

                    {/* Phone */}
                    <td className="py-4 px-4 text-stone-600 font-mono text-[11px]">
                      {c.phone ? `+91 ${c.phone}` : "—"}
                    </td>

                    {/* Registered Date */}
                    <td className="py-4 px-4 text-stone-500">
                      {new Date(c.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Bookings Count */}
                    <td className="py-4 px-4 font-mono font-bold text-stone-900">
                      {c._count?.bookings || 0}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-6 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewCustomer(c)}
                        className="text-xs text-stone-700"
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        <span>View History</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Detail Drawer/Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-stone-400 font-mono">{selectedCustomer.email}</p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400">Mobile Phone</span>
                <p className="font-mono font-bold text-stone-800">
                  {selectedCustomer.phone ? `+91 ${selectedCustomer.phone}` : "Not provided"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400">WhatsApp</span>
                <p className="font-mono font-bold text-stone-800">
                  {selectedCustomer.whatsappNumber
                    ? `+91 ${selectedCustomer.whatsappNumber}`
                    : "Not provided"}
                </p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-stone-400">Account Role</span>
                <p className="font-bold text-stone-800 uppercase">{selectedCustomer.role}</p>
              </div>
            </div>

            {/* Booking History */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Booking Enquiries History ({customerBookings.length})
              </h4>

              {detailLoading ? (
                <div className="py-6 text-center text-stone-400 text-xs flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                  <span>Loading customer bookings...</span>
                </div>
              ) : customerBookings.length === 0 ? (
                <p className="text-xs text-stone-400 py-4 text-center">No bookings submitted yet.</p>
              ) : (
                <div className="space-y-2">
                  {customerBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-stone-900">{b.bookingCode}</span>
                          <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-stone-200 text-stone-700 uppercase">
                            {b.status.replace("_", " ")}
                          </span>
                          {b.paymentStatus && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-900 uppercase">
                              {b.paymentStatus.replace("_", " ")}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          {b.hotel.name} • {b.room.name}
                        </p>
                        <p className="text-[10px] text-stone-400 font-mono">
                          {new Date(b.checkInDate).toLocaleDateString("en-IN")} to{" "}
                          {new Date(b.checkOutDate).toLocaleDateString("en-IN")}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="font-mono font-bold text-stone-900 block text-sm">
                          {formatCurrencyINR(b.grandTotal)}
                        </span>
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="text-[11px] font-bold text-amber-700 hover:underline mt-1 inline-block"
                        >
                          View Voucher
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                variant="outline"
                onClick={() => setSelectedCustomer(null)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
