"use client";

import { useEffect, useState, useCallback } from "react";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Layers,
  Calendar,
  Lock,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
  X,
  Building2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface InventoryCell {
  date: string;
  totalInventory: number;
  bookedCount: number;
  heldCount: number;
  availableCount: number;
}

interface RoomInventoryData {
  roomId: string;
  roomName: string;
  roomType: string;
  basePrice: number;
  totalInventory: number;
  matrix: InventoryCell[];
}

interface ActiveHold {
  id: string;
  holdToken: string;
  roomId: string;
  roomCount: number;
  guestName: string | null;
  guestPhone: string | null;
  checkIn: string;
  checkOut: string;
  expiresAt: string;
}

interface HotelOption {
  id: string;
  name: string;
  destination: string;
  rooms: { id: string; name: string }[];
}

export function AdminInventoryClient() {
  const [hotels, setHotels] = useState<HotelOption[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("ALL");
  const [roomsData, setRoomsData] = useState<RoomInventoryData[]>([]);
  const [activeHolds, setActiveHolds] = useState<ActiveHold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Range Adjustment Modal State
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustTargetRoomId, setAdjustTargetRoomId] = useState("");
  const [adjustStartDate, setAdjustStartDate] = useState("2026-11-10");
  const [adjustEndDate, setAdjustEndDate] = useState("2026-11-15");
  const [newTotalInventory, setNewTotalInventory] = useState(6);
  const [adjustReason, setAdjustReason] = useState("");
  const [adjusting, setAdjusting] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  // Fetch initial hotels list
  useEffect(() => {
    let ignore = false;
    async function loadHotels() {
      try {
        const res = await fetch("/api/admin/hotels");
        const data = await res.json();
        if (!ignore && res.ok && data.success && data.hotels.length > 0) {
          setHotels(data.hotels);
          setSelectedHotelId(data.hotels[0].id);
        }
      } catch {
        if (!ignore) setError("Failed to load hotel options");
      }
    }
    loadHotels();
    return () => {
      ignore = true;
    };
  }, []);

  const fetchInventory = useCallback(async () => {
    if (!selectedHotelId) return;
    try {
      const params = new URLSearchParams();
      params.set("hotelId", selectedHotelId);
      if (selectedRoomId !== "ALL") params.set("roomId", selectedRoomId);

      const res = await fetch(`/api/admin/inventory?${params.toString()}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setRoomsData(data.rooms || []);
        setActiveHolds(data.activeHolds || []);
      } else {
        setError(data.error || "Failed to load inventory matrix");
      }
    } catch {
      setError("Network error fetching inventory data");
    } finally {
      setLoading(false);
    }
  }, [selectedHotelId, selectedRoomId]);

  useEffect(() => {
    let ignore = false;
    if (!selectedHotelId) return;

    async function load() {
      try {
        const params = new URLSearchParams();
        params.set("hotelId", selectedHotelId);
        if (selectedRoomId !== "ALL") params.set("roomId", selectedRoomId);

        const res = await fetch(`/api/admin/inventory?${params.toString()}`);
        const data = await res.json();

        if (!ignore) {
          if (res.ok && data.success) {
            setRoomsData(data.rooms || []);
            setActiveHolds(data.activeHolds || []);
          } else {
            setError(data.error || "Failed to load inventory matrix");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching inventory data");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [selectedHotelId, selectedRoomId]);

  const handleForceReleaseHold = async (holdToken: string) => {
    if (!confirm("Are you sure you want to force-release this hold? Rooms will instantly return to available inventory.")) {
      return;
    }

    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ releaseHoldToken: holdToken }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchInventory();
      } else {
        alert(data.error || "Failed to release hold");
      }
    } catch {
      alert("Error releasing hold");
    }
  };

  const handleRangeAdjustmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdjusting(true);
    setAdjustError(null);

    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: adjustTargetRoomId,
          startDate: adjustStartDate,
          endDate: adjustEndDate,
          newTotalInventory,
          reason: adjustReason,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowAdjustModal(false);
        setAdjustReason("");
        fetchInventory();
      } else {
        setAdjustError(data.error || "Failed to adjust inventory range");
      }
    } catch {
      setAdjustError("Network error submitting inventory adjustment");
    } finally {
      setAdjusting(false);
    }
  };

  const currentHotel = hotels.find((h) => h.id === selectedHotelId);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Inventory Engine</h1>
          <p className="text-xs text-stone-500 mt-1">
            Strict PostgreSQL row-locking engine maintaining the invariant:{" "}
            <code className="text-amber-800 bg-amber-50 px-1 py-0.5 rounded font-mono font-bold">
              Total = Available + Held + Booked
            </code>
          </p>
        </div>

        <button
          onClick={fetchInventory}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Matrix</span>
        </button>
      </div>

      {/* Selectors Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-stone-400" />
            <label className="text-xs font-bold text-stone-700">Hotel:</label>
            <select
              value={selectedHotelId}
              onChange={(e) => {
                setSelectedHotelId(e.target.value);
                setSelectedRoomId("ALL");
              }}
              className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50 text-stone-800"
            >
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.destination})
                </option>
              ))}
            </select>
          </div>

          {currentHotel && (
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-stone-400" />
              <label className="text-xs font-bold text-stone-700">Room Category:</label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50 text-stone-800"
              >
                <option value="ALL">All Categories ({currentHotel.rooms?.length || 0})</option>
                {currentHotel.rooms?.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <Button
          onClick={() => {
            if (roomsData.length > 0) {
              setAdjustTargetRoomId(roomsData[0].roomId);
              setNewTotalInventory(roomsData[0].totalInventory || 5);
            }
            setAdjustError(null);
            setShowAdjustModal(true);
          }}
          className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          <span>Adjust Inventory Range</span>
        </Button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Reading date-wise row locks from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : roomsData.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <Layers className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No room inventory found for this hotel selection.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {roomsData.map((room) => (
            <div
              key={room.roomId}
              className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden space-y-4 p-6"
            >
              {/* Room Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-stone-900">{room.roomName}</h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-700">
                      {room.roomType}
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Baseline: <strong className="text-stone-700">{room.totalInventory} physical rooms</strong> •{" "}
                    Rate: {formatCurrencyINR(room.basePrice)}/night
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAdjustTargetRoomId(room.roomId);
                    setNewTotalInventory(room.totalInventory);
                    setAdjustError(null);
                    setShowAdjustModal(true);
                  }}
                  className="text-xs text-stone-700 font-semibold"
                >
                  Adjust Room Baseline
                </Button>
              </div>

              {/* Date Matrix Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4 rounded-l-xl">Stay Date</th>
                      <th className="py-2.5 px-3">Total Physical</th>
                      <th className="py-2.5 px-3">Confirmed Booked</th>
                      <th className="py-2.5 px-3">15-Min Held</th>
                      <th className="py-2.5 px-3">Available To Book</th>
                      <th className="py-2.5 px-4 rounded-r-xl">Invariant Math Check</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {room.matrix.slice(0, 14).map((day) => {
                      const isInvariantOk =
                        day.totalInventory === day.availableCount + day.heldCount + day.bookedCount;
                      const dateObj = new Date(day.date);
                      const formattedDate = dateObj.toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      });

                      return (
                        <tr key={day.date} className="hover:bg-stone-50/50 transition-colors">
                          <td className="py-2.5 px-4 font-bold text-stone-900 font-mono">
                            {formattedDate}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-stone-800">
                            {day.totalInventory}
                          </td>
                          <td className="py-2.5 px-3">
                            {day.bookedCount > 0 ? (
                              <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                                {day.bookedCount} booked
                              </span>
                            ) : (
                              <span className="text-stone-300 font-mono">0</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {day.heldCount > 0 ? (
                              <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                                <Clock className="w-3 h-3" />
                                <span>{day.heldCount} held</span>
                              </span>
                            ) : (
                              <span className="text-stone-300 font-mono">0</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`font-mono font-black text-sm ${
                                day.availableCount > 0 ? "text-emerald-700" : "text-rose-600"
                              }`}
                            >
                              {day.availableCount} available
                            </span>
                          </td>
                          <td className="py-2.5 px-4">
                            {isInvariantOk ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Invariant Valid ({day.totalInventory} = {day.availableCount}+{day.heldCount}+{day.bookedCount})</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                <span>Discrepancy</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {/* Active Holds Section */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-600" />
                  <span>Temporary 15-Minute Concurrency Holds ({activeHolds.length})</span>
                </h3>
                <p className="text-xs text-stone-400">
                  Holds temporarily reserve inventory while a customer checks out or verifies booking.
                </p>
              </div>
            </div>

            {activeHolds.length === 0 ? (
              <p className="text-xs text-stone-500 py-4">No active inventory holds currently in progress.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-[10px] text-stone-400 uppercase font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Hold Token</th>
                      <th className="py-2.5 px-3">Guest Contact</th>
                      <th className="py-2.5 px-3">Stay Dates</th>
                      <th className="py-2.5 px-3">Rooms</th>
                      <th className="py-2.5 px-3">Expires In</th>
                      <th className="py-2.5 px-3 text-right">Force Release</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {activeHolds.map((h) => (
                      <tr key={h.id} className="hover:bg-stone-50/50">
                        <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{h.holdToken}</td>
                        <td className="py-2.5 px-3 text-stone-700">
                          {h.guestName || "Enquiry Guest"} ({h.guestPhone || "Phone not provided"})
                        </td>
                        <td className="py-2.5 px-3 text-stone-600 font-mono text-[11px]">
                          {h.checkIn} to {h.checkOut}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-stone-800">{h.roomCount}</td>
                        <td className="py-2.5 px-3 text-amber-700 font-medium">
                          {new Date(h.expiresAt).toLocaleTimeString("en-IN")}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleForceReleaseHold(h.holdToken)}
                            className="p-1 rounded text-rose-600 hover:bg-rose-50"
                            title="Force release hold"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Range Adjustment Modal */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Adjust Physical Inventory</h3>
                <p className="text-xs text-stone-400">Validated range adjustment with audit trail</p>
              </div>
              <button
                onClick={() => setShowAdjustModal(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {adjustError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                {adjustError}
              </div>
            )}

            <form onSubmit={handleRangeAdjustmentSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Target Room Category *</label>
                <select
                  required
                  value={adjustTargetRoomId}
                  onChange={(e) => setAdjustTargetRoomId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white font-semibold"
                >
                  {roomsData.map((r) => (
                    <option key={r.roomId} value={r.roomId}>
                      {r.roomName} ({r.roomType})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={adjustStartDate}
                    onChange={(e) => setAdjustStartDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">End Date *</label>
                  <input
                    type="date"
                    required
                    value={adjustEndDate}
                    onChange={(e) => setAdjustEndDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">New Physical Total Rooms *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={newTotalInventory}
                  onChange={(e) => setNewTotalInventory(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-stone-200 font-mono text-sm font-bold"
                />
                <p className="text-[10px] text-stone-400">
                  Must be greater than or equal to currently occupied + held rooms on every night in this range.
                </p>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Mandatory Audit Reason *</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Seasonal room allocation increase / Renovation completion"
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAdjustModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={adjusting}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                >
                  {adjusting ? "Applying Row Locks..." : "Confirm Inventory Adjustment"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
