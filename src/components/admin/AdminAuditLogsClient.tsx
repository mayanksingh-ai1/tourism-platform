"use client";

import { useEffect, useState, useCallback } from "react";
import {
  History,
  Search,
  Loader2,
  AlertTriangle,
  RefreshCw,
  FileCode,
} from "lucide-react";

interface AuditLogEntry {
  id: string;
  adminId: string;
  adminEmail: string;
  adminName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown> | null;
  note: string | null;
  createdAt: string;
}

export function AdminAuditLogsClient() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const fetchLogs = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (entityFilter !== "ALL") params.set("entityType", entityFilter);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setLogs(data.logs);
      } else {
        setError(data.error || "Failed to load audit logs");
      }
    } catch {
      setError("Network error fetching audit trail");
    } finally {
      setLoading(false);
    }
  }, [entityFilter, search]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (entityFilter !== "ALL") params.set("entityType", entityFilter);
        if (search) params.set("search", search);

        const res = await fetch(`/api/admin/audit-logs?${params.toString()}`);
        const data = await res.json();
        if (!ignore) {
          if (res.ok && data.success) {
            setLogs(data.logs);
          } else {
            setError(data.error || "Failed to load audit logs");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching audit trail");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [entityFilter, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    fetchLogs();
  };

  const entityOptions = [
    { label: "All Entities", value: "ALL" },
    { label: "Hotels", value: "Hotel" },
    { label: "Rooms", value: "Room" },
    { label: "Inventory", value: "RoomInventory" },
    { label: "Bookings", value: "Booking" },
    { label: "Services", value: "Service" },
    { label: "Users", value: "User" },
  ];

  const getActionBadgeColor = (action: string) => {
    if (action.includes("CREATE")) return "bg-emerald-100 text-emerald-900 border-emerald-300";
    if (action.includes("UPDATE") || action.includes("ADJUST"))
      return "bg-amber-100 text-amber-900 border-amber-300";
    if (action.includes("DEACTIVATE") || action.includes("CANCEL") || action.includes("REJECT"))
      return "bg-rose-100 text-rose-800 border-rose-200";
    if (action.includes("LOGIN")) return "bg-sky-100 text-sky-900 border-sky-300";
    return "bg-stone-100 text-stone-700 border-stone-200";
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">
            Administrative Audit Trail
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Immutable operational logs recorded in PostgreSQL. Every administrative mutation is tracked.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchLogs();
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {entityOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                setLoading(true);
                setEntityFilter(opt.value);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                entityFilter === opt.value
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by admin name, action, or note..."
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

      {/* Table Area */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading audit history from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <History className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No audit log records found for this filter.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Timestamp (IST)</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Entity Target</th>
                  <th className="py-3 px-4">Operational Reason / Note</th>
                  <th className="py-3 px-6">State Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Timestamp */}
                    <td className="py-4 px-6 font-mono text-[11px] text-stone-600 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>

                    {/* Operator */}
                    <td className="py-4 px-4">
                      <p className="font-bold text-stone-900">{log.adminName}</p>
                      <p className="text-[10px] text-stone-400 font-mono">{log.adminEmail}</p>
                    </td>

                    {/* Action */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border uppercase tracking-wider ${getActionBadgeColor(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>

                    {/* Entity Target */}
                    <td className="py-4 px-4">
                      <span className="font-semibold text-stone-800">{log.entityType}</span>
                      <p className="text-[10px] text-stone-400 font-mono truncate max-w-[120px]">
                        ID: {log.entityId}
                      </p>
                    </td>

                    {/* Note */}
                    <td className="py-4 px-4 text-stone-700 max-w-xs">
                      {log.note ? (
                        <p className="leading-snug">{log.note}</p>
                      ) : (
                        <span className="text-stone-300 italic">No note provided</span>
                      )}
                    </td>

                    {/* Details Diff */}
                    <td className="py-4 px-6">
                      {log.details ? (
                        <details className="cursor-pointer group">
                          <summary className="text-[10px] text-amber-700 font-bold group-hover:underline flex items-center gap-1">
                            <FileCode className="w-3 h-3" />
                            <span>Inspect Payload</span>
                          </summary>
                          <pre className="mt-2 p-2 rounded-xl bg-stone-900 text-stone-200 text-[10px] font-mono overflow-x-auto max-w-xs max-h-32">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        <span className="text-stone-300 text-[11px]">—</span>
                      )}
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
