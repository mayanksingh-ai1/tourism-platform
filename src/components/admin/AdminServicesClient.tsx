"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Compass,
  Plus,
  Edit2,
  Power,
  Loader2,
  AlertTriangle,
  X,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminService {
  id: string;
  name: string;
  slug: string;
  category: "FOOD" | "TRANSPORTATION" | "TOUR_GUIDE" | "BOAT_RIDE" | "SIGHTSEEING";
  destination: "VARANASI" | "MIRZAPUR";
  tagLine: string;
  description: string;
  price: number;
  pricingUnit: string;
  pricingType: string;
  duration: string;
  image: string;
  verificationStatus: "VERIFIED" | "DEMO" | "UNVERIFIED";
  isActive: boolean;
  _count: { bookings: number };
}

export function AdminServicesClient() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [destFilter, setDestFilter] = useState("ALL");

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState<AdminService | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Add Form State
  const [formData, setFormData] = useState({
    category: "FOOD" as "FOOD" | "TRANSPORTATION" | "TOUR_GUIDE" | "BOAT_RIDE" | "SIGHTSEEING",
    name: "",
    destination: "VARANASI" as "VARANASI" | "MIRZAPUR",
    tagLine: "",
    description: "",
    price: 650,
    pricingUnit: "per person",
    pricingType: "PER_PERSON" as "PER_PERSON" | "PER_VEHICLE" | "PER_HOUR" | "PER_SESSION" | "FIXED",
    duration: "2 Hours",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80",
    verificationStatus: "DEMO" as "VERIFIED" | "DEMO" | "UNVERIFIED",
    isActive: true,
  });

  const fetchServices = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (destFilter !== "ALL") params.set("destination", destFilter);

      const res = await fetch(`/api/admin/services?${params.toString()}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setServices(data.services);
      } else {
        setError(data.error || "Failed to load services");
      }
    } catch {
      setError("Network error fetching modular services");
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, destFilter]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const params = new URLSearchParams();
        if (categoryFilter !== "ALL") params.set("category", categoryFilter);
        if (destFilter !== "ALL") params.set("destination", destFilter);

        const res = await fetch(`/api/admin/services?${params.toString()}`);
        const data = await res.json();
        if (!ignore) {
          if (res.ok && data.success) {
            setServices(data.services);
          } else {
            setError(data.error || "Failed to load services");
          }
        }
      } catch {
        if (!ignore) setError("Network error fetching modular services");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [categoryFilter, destFilter]);

  const handleToggleActive = async (s: AdminService) => {
    try {
      const res = await fetch(`/api/admin/services/${s.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !s.isActive }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setServices((prev) =>
          prev.map((item) => (item.id === s.id ? { ...item, isActive: !item.isActive } : item))
        );
      } else {
        alert(data.error || "Failed to update service status");
      }
    } catch {
      alert("Error updating service");
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowAddModal(false);
        fetchServices();
      } else {
        setModalError(data.error || "Failed to create service");
      }
    } catch {
      setModalError("Network error submitting service");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setSubmitting(true);
    setModalError(null);

    try {
      const res = await fetch(`/api/admin/services/${editingService.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingService.name,
          price: editingService.price,
          pricingUnit: editingService.pricingUnit,
          pricingType: editingService.pricingType,
          duration: editingService.duration,
          tagLine: editingService.tagLine,
          description: editingService.description,
          verificationStatus: editingService.verificationStatus,
          isActive: editingService.isActive,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setEditingService(null);
        fetchServices();
      } else {
        setModalError(data.error || "Failed to update service");
      }
    } catch {
      setModalError("Network error updating service");
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    { label: "All Services", value: "ALL" },
    { label: "Food & Dining", value: "FOOD" },
    { label: "Transportation", value: "TRANSPORTATION" },
    { label: "Tour Guides", value: "TOUR_GUIDE" },
    { label: "Boat Rides", value: "BOAT_RIDE" },
    { label: "Sightseeing", value: "SIGHTSEEING" },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">
            Modular Optional Services
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage 100% standalone travel add-ons. Zero forced packages; all services maintain independent tariffs.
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
          <span>Add New Service</span>
        </Button>
      </div>

      {/* Filter Tabs Bar */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                categoryFilter === cat.value
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-stone-600">Destination:</label>
          <select
            value={destFilter}
            onChange={(e) => setDestFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-stone-50 text-stone-800"
          >
            <option value="ALL">All Regions</option>
            <option value="VARANASI">Varanasi</option>
            <option value="MIRZAPUR">Mirzapur</option>
          </select>
        </div>
      </div>

      {/* Table Area */}
      {loading ? (
        <div className="min-h-[350px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading services from PostgreSQL...</p>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2">
          <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
          <p className="text-xs font-bold">{error}</p>
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-500 space-y-3">
          <Compass className="w-10 h-10 mx-auto text-stone-300" />
          <p className="text-xs font-semibold">No services found for this category filter.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-[10px] text-stone-400 uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-6">Service Name & Category</th>
                  <th className="py-3 px-4">Standalone Tariff</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {services.map((s) => (
                  <tr key={s.id} className="hover:bg-stone-50/60 transition-colors">
                    {/* Name */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                          <Image src={s.image} alt={s.name} fill className="object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-stone-900 text-sm">{s.name}</p>
                          <span className="text-[10px] font-bold text-stone-400 uppercase">
                            {s.category.replace("_", " ")}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Tariff */}
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-stone-900 text-sm">
                        {formatCurrencyINR(s.price)}
                      </span>
                      <span className="text-[10px] text-stone-400 block">{s.pricingUnit}</span>
                    </td>

                    {/* Duration */}
                    <td className="py-4 px-4 text-stone-700 font-medium">{s.duration}</td>

                    {/* Destination */}
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] bg-stone-100 text-stone-700 font-bold">
                        {s.destination === "VARANASI" ? "Varanasi" : "Mirzapur"}
                      </span>
                    </td>

                    {/* Verification */}
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${
                          s.verificationStatus === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                            : "bg-amber-100 text-amber-900 border-amber-300"
                        }`}
                      >
                        {s.verificationStatus}
                      </span>
                    </td>

                    {/* Active Toggle */}
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleToggleActive(s)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                          s.isActive
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-rose-50 text-rose-800 border border-rose-200"
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        <span>{s.isActive ? "ACTIVE" : "INACTIVE"}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => {
                          setModalError(null);
                          setEditingService(s);
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors inline-block"
                        title="Edit Service"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={`/services/${s.slug}`}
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

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Add Modular Service</h3>
                <p className="text-xs text-stone-400">Standalone travel add-on with independent tariff</p>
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

            <form onSubmit={handleCreateService} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as "FOOD" | "TRANSPORTATION" | "TOUR_GUIDE" | "BOAT_RIDE" | "SIGHTSEEING",
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="FOOD">Food & Dining</option>
                    <option value="TRANSPORTATION">Transportation</option>
                    <option value="TOUR_GUIDE">Tour Guide</option>
                    <option value="BOAT_RIDE">Boat Ride</option>
                    <option value="SIGHTSEEING">Sightseeing</option>
                  </select>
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
                    <option value="VARANASI">Varanasi</option>
                    <option value="MIRZAPUR">Mirzapur</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Service Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sunrise Subah-e-Benares Rowing Boat Tour"
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Pricing Unit *</label>
                  <input
                    type="text"
                    required
                    value={formData.pricingUnit}
                    onChange={(e) => setFormData({ ...formData, pricingUnit: e.target.value })}
                    placeholder="e.g. per person / per vehicle"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Duration *</label>
                  <input
                    type="text"
                    required
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g. 2 Hours"
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Tagline *</label>
                <input
                  type="text"
                  required
                  value={formData.tagLine}
                  onChange={(e) => setFormData({ ...formData, tagLine: e.target.value })}
                  placeholder="e.g. Traditional wooden boat ride during sacred morning arati"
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
                  placeholder="Complete explanation of inclusions and experience..."
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Verification Label</label>
                  <select
                    value={formData.verificationStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        verificationStatus: e.target.value as "VERIFIED" | "DEMO" | "UNVERIFIED",
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="DEMO">DEMO / PILOT</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="UNVERIFIED">UNVERIFIED</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Hero Image URL</label>
                  <input
                    type="url"
                    required
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-mono text-[11px]"
                  />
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
                  {submitting ? "Saving..." : "Create Service"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-stone-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-serif font-bold text-stone-900">Edit Service Tariff</h3>
                <p className="text-xs text-stone-400">{editingService.name}</p>
              </div>
              <button
                onClick={() => setEditingService(null)}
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

            <form onSubmit={handleUpdateService} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Service Name *</label>
                <input
                  type="text"
                  required
                  value={editingService.name}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={50}
                    value={editingService.price}
                    onChange={(e) =>
                      setEditingService({ ...editingService, price: Number(e.target.value) })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Pricing Unit *</label>
                  <input
                    type="text"
                    required
                    value={editingService.pricingUnit}
                    onChange={(e) =>
                      setEditingService({ ...editingService, pricingUnit: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Duration</label>
                  <input
                    type="text"
                    value={editingService.duration}
                    onChange={(e) =>
                      setEditingService({ ...editingService, duration: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Verification Status</label>
                  <select
                    value={editingService.verificationStatus}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        verificationStatus: e.target.value as "VERIFIED" | "DEMO" | "UNVERIFIED",
                      })
                    }
                    className="w-full p-2.5 rounded-xl border border-stone-200 bg-white"
                  >
                    <option value="DEMO">DEMO / PILOT</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="UNVERIFIED">UNVERIFIED</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Description</label>
                <textarea
                  rows={3}
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({ ...editingService, description: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl border border-stone-200"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activeServiceEdit"
                  checked={editingService.isActive}
                  onChange={(e) =>
                    setEditingService({ ...editingService, isActive: e.target.checked })
                  }
                  className="rounded text-amber-600"
                />
                <label htmlFor="activeServiceEdit" className="text-stone-700 font-medium">
                  Active for Customer Booking
                </label>
              </div>

              <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingService(null)}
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
