"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/auth";
import { formatCurrencyINR } from "@/lib/utils";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  Building2,
  Bed,
  Users,
  MessageCircle,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Edit2,
  Check,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface BookingItem {
  id: string;
  bookingCode: string;
  status: string;
  paymentStatus: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  roomCount: number;
  adults: number;
  children: number;
  roomRatePerNight: number;
  roomTotal: number;
  servicesTotal: number;
  grandTotal: number;
  holdToken?: string | null;
  createdAt: string;
  hotel: {
    id: string;
    name: string;
    slug: string;
    landmark?: string | null;
    destination: string;
    featuredImage?: string | null;
  };
  room: {
    id: string;
    name: string;
    type: string;
  };
  services: {
    service: {
      name: string;
      category: string;
      pricingUnit: string;
    };
    quantity: number;
    totalPrice: number;
  }[];
}

interface AccountDashboardClientProps {
  initialUser: SessionUser;
  initialBookings: BookingItem[];
}

export function AccountDashboardClient({ initialUser, initialBookings }: AccountDashboardClientProps) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser>(initialUser);
  const [bookings] = useState<BookingItem[]>(initialBookings);

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editPhone, setEditPhone] = useState(user.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  // Logout state
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setIsEditingProfile(false);
        setProfileMsg("Profile updated successfully!");
        setTimeout(() => setProfileMsg(null), 3000);
      } else {
        setProfileMsg(data.error || "Failed to update profile");
      }
    } catch {
      setProfileMsg("Network error updating profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ENQUIRY_RECEIVED":
        return {
          label: "PENDING VERIFICATION",
          bg: "bg-amber-100 text-amber-900 border-amber-300",
          desc: "Saved in DB. Awaiting admin review.",
        };
      case "PAYMENT_PENDING":
        return {
          label: "AWAITING PAYMENT",
          bg: "bg-sky-100 text-sky-900 border-sky-300",
          desc: "Admin approved. Complete payment to confirm.",
        };
      case "PAYMENT_VERIFIED":
        return {
          label: "PAYMENT VERIFIED",
          bg: "bg-indigo-100 text-indigo-900 border-indigo-300",
          desc: "Payment confirmed. Voucher generating.",
        };
      case "CONFIRMED":
        return {
          label: "CONFIRMED",
          bg: "bg-emerald-100 text-emerald-900 border-emerald-300",
          desc: "Confirmed reservation.",
        };
      case "CANCELLED":
        return {
          label: "CANCELLED",
          bg: "bg-stone-100 text-stone-600 border-stone-200",
          desc: "Cancelled enquiry.",
        };
      case "EXPIRED":
        return {
          label: "HOLD EXPIRED",
          bg: "bg-rose-100 text-rose-900 border-rose-200",
          desc: "Temporary room hold expired.",
        };
      default:
        return {
          label: status,
          bg: "bg-stone-100 text-stone-700 border-stone-200",
          desc: "",
        };
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome Strip */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-850 to-stone-950 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl border border-stone-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Authenticated Guest Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight">
            Namaste, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300">
            Manage your verified room enquiries, date-wise holds, and optional travel add-ons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={loggingOut}
            className="text-stone-300 hover:text-white border-stone-700 hover:bg-stone-800 gap-1.5 text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
          </Button>
        </div>
      </div>

      {profileMsg && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{profileMsg}</span>
        </div>
      )}

      {/* Main Grid: Profile Info & Booking Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Guest Profile Overview */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h2 className="text-base font-serif font-black text-stone-900 flex items-center gap-2">
                <User className="w-4 h-4 text-amber-700" />
                <span>Guest Profile</span>
              </h2>

              {!isEditingProfile && (
                <button
                  onClick={() => setIsEditingProfile(true)}
                  className="text-xs text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1 hover:underline"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl text-stone-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-mono"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Button
                    type="submit"
                    disabled={savingProfile}
                    size="sm"
                    className="bg-stone-900 text-white text-xs font-bold"
                  >
                    {savingProfile ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save Changes"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                    Full Name
                  </span>
                  <p className="font-bold text-stone-900 mt-0.5">{user.name}</p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                    Email Address
                  </span>
                  <p className="font-medium text-stone-800 mt-0.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-stone-400" />
                    <span>{user.email}</span>
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                    Mobile Number
                  </span>
                  <p className="font-medium text-stone-800 mt-0.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-stone-400" />
                    <span>{user.phone ? `+91 ${user.phone}` : "Not provided"}</span>
                  </p>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                    Account Status
                  </span>
                  <p className="font-bold text-emerald-800 mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Guest ({user.role})</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Help Card */}
          <div className="bg-stone-100 rounded-3xl p-6 border border-stone-200 space-y-3 text-xs text-stone-600">
            <h3 className="font-bold text-stone-900 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>Need Direct Concierge Help?</span>
            </h3>
            <p className="leading-relaxed">
              Have questions regarding temple darshan timings, room extensions, or customized cabs?
            </p>
            <a
              href="https://wa.me/918957798493?text=Namaste!%20I%20have%20an%20enquiry%20regarding%20my%20KashiVindhya%20account."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-emerald-800 hover:text-emerald-900 hover:underline"
            >
              <span>Chat with Concierge Desk</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Right Column: My Bookings & Enquiries List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif font-black text-stone-900">
              My Room & Travel Enquiries ({bookings.length})
            </h2>

            <Link
              href="/hotels"
              className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1"
            >
              <span>Explore Hotels</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-4">
              <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-700">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-stone-900 text-lg">No Booking Enquiries Yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
                You haven&apos;t submitted any hotel or room enquiries yet. Discover verified heritage havelis,
                ghat-facing rooms, and optional travel services with zero mandatory packages.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <Link
                  href="/hotels"
                  className="px-4 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 transition-colors"
                >
                  Browse Hotels & Stays
                </Link>
                <Link
                  href="/services"
                  className="px-4 py-2.5 bg-white border border-stone-200 text-stone-800 rounded-xl text-xs font-bold hover:bg-stone-50 transition-colors"
                >
                  Browse Modular Services
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => {
                const statusMeta = getStatusBadge(b.status);
                const sDate = new Date(b.checkInDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });
                const eDate = new Date(b.checkOutDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                });

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl border border-stone-200 hover:border-amber-600/30 p-6 shadow-xs hover:shadow-md transition-all space-y-4"
                  >
                    {/* Header: Code & Status */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-black text-sm text-stone-900">
                          {b.bookingCode}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          Enquired on {new Date(b.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusMeta.bg}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                    </div>

                    {/* Middle: Hotel, Room, Stay Dates */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <h4 className="font-serif font-black text-stone-900 text-base">
                          {b.hotel.name}
                        </h4>
                        <p className="text-stone-500 flex items-center gap-1">
                          <Bed className="w-3.5 h-3.5 text-stone-400" />
                          <span>
                            {b.room.name} ({b.roomCount} Room{b.roomCount > 1 ? "s" : ""})
                          </span>
                        </p>
                        <p className="text-stone-500 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-stone-400" />
                          <span>
                            {b.adults} Adults{b.children > 0 ? `, ${b.children} Children` : ""}
                          </span>
                        </p>
                      </div>

                      <div className="space-y-1 sm:text-right">
                        <div className="text-stone-700 font-semibold flex items-center sm:justify-end gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-amber-600" />
                          <span>
                            {sDate} — {eDate}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500">
                          {b.nights} Night{b.nights > 1 ? "s" : ""} •{" "}
                          {formatCurrencyINR(b.roomRatePerNight)}/night
                        </p>
                        <div className="pt-1">
                          <span className="text-sm font-black text-stone-900 font-mono">
                            Est. {formatCurrencyINR(b.grandTotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Optional Services Attached */}
                    {b.services && b.services.length > 0 && (
                      <div className="pt-3 border-t border-stone-100 space-y-1.5">
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                          Attached Modular Services:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {b.services.map((s, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-stone-50 border border-stone-200 text-[11px] text-stone-700 font-medium"
                            >
                              {s.service.name} (Qty: {s.quantity})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>
                          {b.status === "ENQUIRY_RECEIVED"
                            ? "Admin will review and confirm availability within 30 mins."
                            : statusMeta.desc}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/account/bookings/${b.bookingCode}`}
                          className="px-3 py-1.5 rounded-xl border border-stone-200 hover:border-amber-600 text-stone-800 text-xs font-bold transition-colors"
                        >
                          View Details
                        </Link>

                        <a
                          href={`https://wa.me/918957798493?text=${encodeURIComponent(
                            `Namaste! I would like to check status of my booking enquiry reference ${b.bookingCode} for ${b.hotel.name}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5 fill-white" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
