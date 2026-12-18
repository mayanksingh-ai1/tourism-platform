"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Power,
  Loader2,
  AlertTriangle,
  X,
  MapPin,
  Star,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHotel {
  id: string;
  name: string;
  slug: string;
  destination: "VARANASI" | "MIRZAPUR";
  hotelCategory: string;
  tagline: string;
  description: string;
  address: string;
  landmark: string;
  contactPhone: string | null;
  contactEmail: string | null;
  starRating: number;
  featuredImage: string;
  isDemo: boolean;
  isActive: boolean;
  rooms: { id: string; name: string; basePrice: number; isActive: boolean }[];
  _count: { bookings: number; rooms: number };
}

export function AdminHotelsClient() {
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [destination, setDestination] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState<AdminHotel | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // New Hotel Form State
  const [formData, setFormData] = useState({
    name: "",
    destination: "VARANASI" as "VARANASI" | "MIRZAPUR",
    hotelCategory: "Heritage Haveli",
    tagline: "",
    description: "",
    address: "",
    landmark: "",
    contactPhone: "+91 8957798493",
    contactEmail: "reservations@kashivindhya.com",
    starRating: 4,
    featuredImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    isDemo: false,
    isActive: true,
  });

  const fetchHotels = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (destination !== "ALL") params.set("destination", destination);
      if (search) params.set("search", search);

      const res = await fetch(`/api/admin/hotels?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setHotels(data.hotels);
      } else {
        setError(data.error || "Failed to load hotels");
      }
    } catch {
      setError("Network error fetching hotels");
    } finally {
      setLoading(false);
    }
  }, [destination, search]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (destination !== "ALL") params.set("destination", destination);
        if (search) params.set("search", search);

        const res = await fetch(`/api/admin/hotels?${params.toString()}`);
        const data = await res.json();
        if (!ignore) {
          if (res.ok && data.success) {
            setHotels(data.hotels);
          } else {
            setError(data.error || "Failed to load hotels");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching hotels");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [destination, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHotels();
  };

  const handleToggleActive = async (hotel: AdminHotel) => {
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !hotel.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setHotels((prev) =>
          prev.map((h) => (h.id === hotel.id ? { ...h, isActive: !h.isActive } : h))
        );
      } else {
        alert(data.error || "Failed to update hotel status");
      }
    } catch {
      alert("Error updating hotel status");
    }
  };

  const handleCreateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/admin/hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowAddModal(false);
        fetchHotels();
      } else {
        setModalError(data.error || "Failed to create hotel");
      }
    } catch {
      setModalError("Network error submitting hotel details");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHotel) return;
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch(`/api/admin/hotels/${editingHotel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingHotel.name,
          destination: editingHotel.destination,
          hotelCategory: editingHotel.hotelCategory,
          tagline: editingHotel.tagline,
          description: editingHotel.description,
          address: editingHotel.address,
          landmark: editingHotel.landmark,
          contactPhone: editingHotel.contactPhone,
          contactEmail: editingHotel.contactEmail,
          starRating: editingHotel.starRating,
          featuredImage: editingHotel.featuredImage,
          isDemo: editingHotel.isDemo,
          isActive: editingHotel.isActive,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEditingHotel(null);
        fetchHotels();
      } else {
        setModalError(data.error || "Failed to update hotel");
      }
    } catch {
      setModalError("Network error updating hotel");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Hotel Management</h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage heritage havelis, ghat-facing hotels, and retreat stays in Varanasi and Mirzapur.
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
          <span>Add New Hotel</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "VARANASI", "MIRZAPUR"].map((dest) => (
            <button
              key={dest}
              onClick={() => setDestination(dest)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                destination === dest
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {dest === "ALL" ? "All Destinations" : dest === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}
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
              placeholder="Search by hotel name or landmark..."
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

      {/* Content Area */}
      {loading ? (
        <div className="min-h-[300px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading hotels from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : hotels.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <Building2 className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No hotels match your current search or filter criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Hotel Details</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Rooms</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {hotels.map((h) => (
                  <tr key={h.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Hotel Details */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                          <Image
                            src={h.featuredImage || "/placeholder-hotel.jpg"}
                            alt={h.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-stone-900 text-sm">{h.name}</p>
                          <p className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-stone-400" />
                            <span>{h.landmark || h.address}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Destination */}
                    <td className="py-4 px-4 font-semibold text-stone-700">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] bg-stone-100 text-stone-700 font-bold">
                        {h.destination === "VARANASI" ? "Varanasi (Kashi)" : "Mirzapur"}
                      </span>
                    </td>

                    {/* Star Rating */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span className="font-bold text-stone-800 text-xs">{h.starRating} Stars</span>
                      </div>
                    </td>

                    {/* Rooms Count */}
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-stone-900">{h._count?.rooms || 0}</span>
                      <span className="text-[10px] text-stone-400 ml-1">Categories</span>
                    </td>

                    {/* Verification Status */}
                    <td className="py-4 px-4">
                      {h.isDemo ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          DEMO / PILOT
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                          VERIFIED
                        </span>
                      )}
                    </td>

                    {/* Active Status Toggle */}
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleActive(h)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                          h.isActive
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{h.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => {
                          setModalError(null);
                          setEditingHotel(h);
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors inline-block"
                        title="Edit Hotel"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={`/hotels/${h.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-800 transition-colors inline-block"
                        title="Preview Public Page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Hotel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Add New Hotel</h3>
                <p className="text-xs text-stone-400">Add accommodation in Varanasi or Mirzapur</p>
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

            <form onSubmit={handleCreateHotel} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Hotel Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ganga Kashi Heritage Haveli"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Destination *</label>
                  <select
                    value={formData.destination}
                    onChange={(e) =>
                      setFormData({ ...formData, destination: e.target.value as "VARANASI" | "MIRZAPUR" })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="VARANASI">Varanasi (Kashi)</option>
                    <option value="MIRZAPUR">Mirzapur (Vindhyachal / Chunar)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Tagline *</label>
                  <input
                    type="text"
                    required
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    placeholder="e.g. 200-Year-Old Palace on the Banks of Mother Ganga"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Landmark *</label>
                  <input
                    type="text"
                    required
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    placeholder="e.g. 150m from Dashashwamedh Ghat"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Complete Address *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full street address in Varanasi or Mirzapur"
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Authentic description of architectural heritage and guest amenities..."
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Star Rating (1-5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={formData.starRating}
                    onChange={(e) => setFormData({ ...formData, starRating: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Contact Phone</label>
                  <input
                    type="text"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Verification</label>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="isDemoAdd"
                      checked={formData.isDemo}
                      onChange={(e) => setFormData({ ...formData, isDemo: e.target.checked })}
                      className="rounded text-amber-600"
                    />
                    <label htmlFor="isDemoAdd" className="text-stone-600">
                      Mark as DEMO
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Featured Image URL *</label>
                <input
                  type="url"
                  required
                  value={formData.featuredImage}
                  onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 font-mono text-[11px]"
                />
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
                  {submitting ? "Saving to Database..." : "Create Hotel"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Hotel Modal */}
      {editingHotel && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Edit Hotel</h3>
                <p className="text-xs text-stone-400">Update property details in PostgreSQL</p>
              </div>
              <button
                onClick={() => setEditingHotel(null)}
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

            <form onSubmit={handleUpdateHotel} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Hotel Name *</label>
                  <input
                    type="text"
                    required
                    value={editingHotel.name}
                    onChange={(e) => setEditingHotel({ ...editingHotel, name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Tagline</label>
                  <input
                    type="text"
                    value={editingHotel.tagline}
                    onChange={(e) => setEditingHotel({ ...editingHotel, tagline: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Landmark</label>
                  <input
                    type="text"
                    value={editingHotel.landmark}
                    onChange={(e) => setEditingHotel({ ...editingHotel, landmark: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Address</label>
                  <input
                    type="text"
                    value={editingHotel.address}
                    onChange={(e) => setEditingHotel({ ...editingHotel, address: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Description</label>
                <textarea
                  rows={3}
                  value={editingHotel.description}
                  onChange={(e) => setEditingHotel({ ...editingHotel, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Contact Phone</label>
                  <input
                    type="text"
                    value={editingHotel.contactPhone || ""}
                    onChange={(e) => setEditingHotel({ ...editingHotel, contactPhone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Star Rating</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={editingHotel.starRating}
                    onChange={(e) =>
                      setEditingHotel({ ...editingHotel, starRating: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Verification</label>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="isDemoEdit"
                      checked={editingHotel.isDemo}
                      onChange={(e) => setEditingHotel({ ...editingHotel, isDemo: e.target.checked })}
                      className="rounded text-amber-600"
                    />
                    <label htmlFor="isDemoEdit" className="text-stone-600">
                      Mark as DEMO
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Featured Image URL</label>
                <input
                  type="url"
                  value={editingHotel.featuredImage}
                  onChange={(e) => setEditingHotel({ ...editingHotel, featuredImage: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200 font-mono text-[11px]"
                />
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingHotel(null)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
