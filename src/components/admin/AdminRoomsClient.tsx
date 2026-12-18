"use client";

import { useEffect, useState, useCallback } from "react";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Bed,
  Plus,
  Edit2,
  Power,
  Loader2,
  AlertTriangle,
  X,
  Building2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminRoom {
  id: string;
  hotelId: string;
  name: string;
  slug: string;
  type: string;
  basePrice: number;
  weekendPrice: number | null;
  extraAdultPrice: number;
  extraChildPrice: number;
  maxAdults: number;
  maxChildren: number;
  maxGuests: number;
  bedConfig: string;
  hasAc: boolean;
  hasAttachedBathroom: boolean;
  totalInventory: number;
  description: string;
  amenities: string[];
  isActive: boolean;
  hotel: { id: string; name: string; destination: string };
  _count: { bookings: number };
}

interface AdminHotelOption {
  id: string;
  name: string;
  destination: string;
}

export function AdminRoomsClient() {
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [hotels, setHotels] = useState<AdminHotelOption[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<AdminRoom | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // New Room Form State
  const [formData, setFormData] = useState({
    hotelId: "",
    name: "",
    type: "DELUXE",
    basePrice: 3500,
    weekendPrice: 4200,
    extraAdultPrice: 800,
    extraChildPrice: 400,
    maxAdults: 2,
    maxChildren: 1,
    maxGuests: 3,
    bedConfig: "1 King Bed",
    hasAc: true,
    hasAttachedBathroom: true,
    totalInventory: 5,
    description: "Comfortable spacious accommodation equipped with modern amenities and scenic heritage ambiance.",
    amenities: ["Free Wi-Fi", "Air Conditioning", "Hot Water 24/7", "Power Backup"],
    images: ["https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"],
    isActive: true,
  });

  const fetchData = useCallback(async () => {
    try {
      const [roomsRes, hotelsRes] = await Promise.all([
        fetch(
          selectedHotelId !== "ALL"
            ? `/api/admin/rooms?hotelId=${selectedHotelId}`
            : "/api/admin/rooms"
        ),
        fetch("/api/admin/hotels"),
      ]);

      const [roomsData, hotelsData] = await Promise.all([roomsRes.json(), hotelsRes.json()]);

      if (roomsRes.ok && roomsData.success) {
        setRooms(roomsData.rooms);
      } else {
        setError(roomsData.error || "Failed to load rooms");
      }

      if (hotelsRes.ok && hotelsData.success) {
        setHotels(hotelsData.hotels);
        if (!formData.hotelId && hotelsData.hotels.length > 0) {
          setFormData((prev) => ({ ...prev, hotelId: hotelsData.hotels[0].id }));
        }
      }
    } catch {
      setError("Network error fetching rooms data");
    } finally {
      setLoading(false);
    }
  }, [selectedHotelId, formData.hotelId]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [roomsRes, hotelsRes] = await Promise.all([
          fetch(
            selectedHotelId !== "ALL"
              ? `/api/admin/rooms?hotelId=${selectedHotelId}`
              : "/api/admin/rooms"
          ),
          fetch("/api/admin/hotels"),
        ]);

        const [roomsData, hotelsData] = await Promise.all([roomsRes.json(), hotelsRes.json()]);

        if (!ignore) {
          if (roomsRes.ok && roomsData.success) {
            setRooms(roomsData.rooms);
          } else {
            setError(roomsData.error || "Failed to load rooms");
          }

          if (hotelsRes.ok && hotelsData.success) {
            setHotels(hotelsData.hotels);
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching rooms data");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [selectedHotelId]);

  const handleToggleActive = async (room: AdminRoom) => {
    try {
      const res = await fetch("/api/admin/rooms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: room.id, isActive: !room.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRooms((prev) =>
          prev.map((r) => (r.id === room.id ? { ...r, isActive: !r.isActive } : r))
        );
      } else {
        alert(data.error || "Failed to toggle room status");
      }
    } catch {
      alert("Error toggling room status");
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowAddModal(false);
        fetchData();
      } else {
        setModalError(data.error || "Failed to create room");
      }
    } catch {
      setModalError("Network error submitting room");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/admin/rooms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingRoom.id,
          name: editingRoom.name,
          type: editingRoom.type,
          basePrice: editingRoom.basePrice,
          weekendPrice: editingRoom.weekendPrice,
          extraAdultPrice: editingRoom.extraAdultPrice,
          extraChildPrice: editingRoom.extraChildPrice,
          maxAdults: editingRoom.maxAdults,
          maxChildren: editingRoom.maxChildren,
          maxGuests: editingRoom.maxGuests,
          bedConfig: editingRoom.bedConfig,
          totalInventory: editingRoom.totalInventory,
          hasAc: editingRoom.hasAc,
          hasAttachedBathroom: editingRoom.hasAttachedBathroom,
          isActive: editingRoom.isActive,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEditingRoom(null);
        fetchData();
      } else {
        setModalError(data.error || "Failed to update room");
      }
    } catch {
      setModalError("Network error updating room");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Room Category Management</h1>
          <p className="text-xs text-stone-500 mt-1">
            Configure room types, direct base prices, guest capacity, and inventory baselines.
          </p>
        </div>

        <Button
          onClick={() => {
            setModalError(null);
            setShowAddModal(true);
          }}
          className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Room Category</span>
        </Button>
      </div>

      {/* Hotel Filter Selector */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-stone-600">Filter by Hotel:</label>
          <select
            value={selectedHotelId}
            onChange={(e) => setSelectedHotelId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50 text-stone-800"
          >
            <option value="ALL">All Hotels ({rooms.length} rooms)</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.destination})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="min-h-[300px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading rooms from database...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : rooms.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <Bed className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No room categories found for this selection.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Room Category & Hotel</th>
                  <th className="py-3 px-4">Base Rate / Night</th>
                  <th className="py-3 px-4">Max Guests</th>
                  <th className="py-3 px-4">Bed Setup</th>
                  <th className="py-3 px-4">Inventory Baseline</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rooms.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Room & Hotel */}
                    <td className="py-4 px-6">
                      <p className="font-bold text-stone-900 text-sm">{r.name}</p>
                      <p className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-stone-400" />
                        <span>{r.hotel?.name || "KashiVindhya Stay"}</span>
                      </p>
                    </td>

                    {/* Price */}
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-stone-900 text-sm">
                        {formatCurrencyINR(r.basePrice)}
                      </span>
                      {r.weekendPrice && (
                        <p className="text-[10px] text-stone-400">
                          Wknd: {formatCurrencyINR(r.weekendPrice)}
                        </p>
                      )}
                    </td>

                    {/* Capacity */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-stone-700">
                        <Users className="w-3.5 h-3.5 text-stone-400" />
                        <span>
                          {r.maxAdults} Adults{r.maxChildren > 0 ? `, ${r.maxChildren} Child` : ""}
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-400">Max {r.maxGuests} total</span>
                    </td>

                    {/* Bed Setup */}
                    <td className="py-4 px-4 text-stone-700">
                      <p className="font-medium">{r.bedConfig}</p>
                      <span className="text-[10px] text-stone-400">
                        {r.hasAc ? "AC" : "Non-AC"} • {r.hasAttachedBathroom ? "En-suite Bath" : "Shared"}
                      </span>
                    </td>

                    {/* Total Physical Rooms */}
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-stone-900">{r.totalInventory}</span>
                      <span className="text-[10px] text-stone-400 ml-1">Rooms</span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleActive(r)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                          r.isActive
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{r.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => {
                          setModalError(null);
                          setEditingRoom(r);
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors inline-block"
                        title="Edit Room Pricing & Capacity"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Add Room Category</h3>
                <p className="text-xs text-stone-400">Configure new room for a selected hotel</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateRoom} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Select Hotel *</label>
                <select
                  required
                  value={formData.hotelId}
                  onChange={(e) => setFormData({ ...formData, hotelId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                >
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.destination})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Room Category Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Royal Ganga-Facing Balcony Deluxe"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="DELUXE">Deluxe</option>
                    <option value="PREMIUM">Premium</option>
                    <option value="HERITAGE_HAVELI">Heritage Haveli</option>
                    <option value="RIVER_VIEW_SUITE">River View Suite</option>
                    <option value="LUXURY_PALACE">Luxury Palace</option>
                    <option value="FAMILY">Family Suite</option>
                    <option value="STANDARD">Standard</option>
                    <option value="BUDGET">Budget</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Base Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Weekend Price (INR)</label>
                  <input
                    type="number"
                    min={500}
                    value={formData.weekendPrice}
                    onChange={(e) => setFormData({ ...formData, weekendPrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Total Physical Rooms *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.totalInventory}
                    onChange={(e) =>
                      setFormData({ ...formData, totalInventory: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Max Adults</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.maxAdults}
                    onChange={(e) => setFormData({ ...formData, maxAdults: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Max Children</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.maxChildren}
                    onChange={(e) => setFormData({ ...formData, maxChildren: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Max Guests Total</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.maxGuests}
                    onChange={(e) => setFormData({ ...formData, maxGuests: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Bed Setup</label>
                  <input
                    type="text"
                    value={formData.bedConfig}
                    onChange={(e) => setFormData({ ...formData, bedConfig: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="flex items-center gap-4 pt-6">
                  <label className="flex items-center gap-1.5 font-medium text-stone-700">
                    <input
                      type="checkbox"
                      checked={formData.hasAc}
                      onChange={(e) => setFormData({ ...formData, hasAc: e.target.checked })}
                      className="rounded text-amber-600"
                    />
                    <span>Has AC</span>
                  </label>

                  <label className="flex items-center gap-1.5 font-medium text-stone-700">
                    <input
                      type="checkbox"
                      checked={formData.hasAttachedBathroom}
                      onChange={(e) =>
                        setFormData({ ...formData, hasAttachedBathroom: e.target.checked })
                      }
                      className="rounded text-amber-600"
                    />
                    <span>Attached Bathroom</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                >
                  {submitting ? "Saving Room..." : "Create Room"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Room Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Edit Room Details</h3>
                <p className="text-xs text-stone-400">
                  {editingRoom.name} • {editingRoom.hotel?.name}
                </p>
              </div>
              <button
                onClick={() => setEditingRoom(null)}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleUpdateRoom} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Room Name *</label>
                <input
                  type="text"
                  required
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Base Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={editingRoom.basePrice}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, basePrice: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Weekend Price (INR)</label>
                  <input
                    type="number"
                    min={500}
                    value={editingRoom.weekendPrice || ""}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        weekendPrice: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Max Adults</label>
                  <input
                    type="number"
                    min={1}
                    value={editingRoom.maxAdults}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, maxAdults: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Max Children</label>
                  <input
                    type="number"
                    min={0}
                    value={editingRoom.maxChildren}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, maxChildren: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Total Physical Rooms</label>
                  <input
                    type="number"
                    min={1}
                    value={editingRoom.totalInventory}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, totalInventory: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Bed Setup</label>
                <input
                  type="text"
                  value={editingRoom.bedConfig}
                  onChange={(e) => setEditingRoom({ ...editingRoom, bedConfig: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-1.5 font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={editingRoom.hasAc}
                    onChange={(e) => setEditingRoom({ ...editingRoom, hasAc: e.target.checked })}
                    className="rounded text-amber-600"
                  />
                  <span>Air Conditioned</span>
                </label>

                <label className="flex items-center gap-1.5 font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={editingRoom.hasAttachedBathroom}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, hasAttachedBathroom: e.target.checked })
                    }
                    className="rounded text-amber-600"
                  />
                  <span>Attached Bathroom</span>
                </label>

                <label className="flex items-center gap-1.5 font-medium text-stone-700">
                  <input
                    type="checkbox"
                    checked={editingRoom.isActive}
                    onChange={(e) => setEditingRoom({ ...editingRoom, isActive: e.target.checked })}
                    className="rounded text-amber-600"
                  />
                  <span>Active for Booking</span>
                </label>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRoom(null)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                >
                  {submitting ? "Saving..." : "Save Room Details"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
