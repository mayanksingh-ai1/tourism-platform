"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  Phone,
  Mail,
  MapPin,
  Save,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Building2,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SystemSettingsMap {
  businessName: string;
  adminWhatsAppNumber: string;
  supportEmail: string;
  supportPhone: string;
  officeAddress: string;
  cancellationPolicy: string;
  paymentInstructions: string;
  currencyCode: string;
  currencySymbol: string;
  enableVaranasi: string;
  enableMirzapur: string;
  whatsappTemplate: string;
}

export function AdminSettingsClient() {
  const [settings, setSettings] = useState<SystemSettingsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/settings");
        const json = await res.json();
        if (ignore) return;
        if (res.ok && json.success) {
          setSettings(json.settings);
        } else {
          setError(json.error || "Failed to load settings");
        }
      } catch {
        if (!ignore) setError("Network error fetching settings");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleChange = (key: keyof SystemSettingsMap, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSaveSuccess(false);
    setError(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setSettings(json.settings);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 4000);
      } else {
        setError(json.error || "Failed to update settings");
      }
    } catch {
      setError("Network error saving settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-stone-500">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        <p className="text-xs font-semibold">Loading system settings...</p>
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-3xl text-rose-900 text-center space-y-2 max-w-lg mx-auto">
        <AlertTriangle className="w-6 h-6 text-rose-600 mx-auto" />
        <p className="text-xs font-bold">{error}</p>
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-stone-900">Platform Settings</h1>
          <p className="text-xs text-stone-500 mt-1">
            Centralized business profile, WhatsApp concierge routing, policies, and destination toggles.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-stone-600 bg-white border border-stone-200 px-3 py-1.5 rounded-xl shadow-xs">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          <span>RBAC Protected</span>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Settings saved and persisted in PostgreSQL.</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Identity */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-amber-700" />
            <span>Business Identity & Contact</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Business Name</label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Admin WhatsApp Concierge Number</span>
              </label>
              <input
                type="text"
                value={settings.adminWhatsAppNumber}
                onChange={(e) => handleChange("adminWhatsAppNumber", e.target.value)}
                placeholder="e.g. 918957798493"
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:border-amber-600"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">
                Default: 918957798493 (+91 8957798493)
              </span>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-stone-400" />
                <span>Support Email</span>
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => handleChange("supportEmail", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>Helpline Contact Phone</span>
              </label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={(e) => handleChange("supportPhone", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-none focus:border-amber-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-stone-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-stone-400" />
                <span>Office Address</span>
              </label>
              <input
                type="text"
                value={settings.officeAddress}
                onChange={(e) => handleChange("officeAddress", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        {/* Policies & Manual Payment Instructions */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
            <Settings className="w-4 h-4 text-stone-600" />
            <span>Booking Policies & Manual Payment Workflow</span>
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Default Cancellation Policy Notice
              </label>
              <textarea
                rows={2}
                value={settings.cancellationPolicy}
                onChange={(e) => handleChange("cancellationPolicy", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Manual Bank / UPI Payment Instructions (Given to Customers)
              </label>
              <textarea
                rows={2}
                value={settings.paymentInstructions}
                onChange={(e) => handleChange("paymentInstructions", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        </div>

        {/* Currency & Destinations */}
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-stone-600" />
            <span>Currency & Destination Hubs</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Currency Code</label>
              <input
                type="text"
                disabled
                value={settings.currencyCode}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 font-mono text-stone-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                disabled
                value={settings.currencySymbol}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 font-mono text-stone-500 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Varanasi Hub</label>
              <select
                value={settings.enableVaranasi}
                onChange={(e) => handleChange("enableVaranasi", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-stone-800 focus:outline-none focus:border-amber-600"
              >
                <option value="true">Enabled (Active)</option>
                <option value="false">Disabled</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Mirzapur Hub</label>
              <select
                value={settings.enableMirzapur}
                onChange={(e) => handleChange("enableMirzapur", e.target.value)}
                className="w-full p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-stone-800 focus:outline-none focus:border-amber-600"
              >
                <option value="true">Enabled (Active)</option>
                <option value="false">Disabled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-xs"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving Settings..." : "Save Settings"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
