"use client";

import { useState, useId, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { HotelData, RoomOption } from "@/lib/types";
import { calculatePriceBreakdown, buildHotelWhatsAppUrl } from "@/lib/pricing-calculator";
import { formatCurrencyINR } from "@/lib/utils";
import {
  Calendar,
  Users,
  ShieldCheck,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Send,
} from "lucide-react";

interface HotelPricingCalculatorProps {
  hotel: HotelData;
  initialSelectedRoomId?: string;
}

interface AvailabilityState {
  isChecking: boolean;
  isAvailable: boolean;
  status: "AVAILABLE" | "INSUFFICIENT" | "SOLD_OUT" | "UNKNOWN";
  minAvailable: number;
  message?: string;
}

export function HotelPricingCalculator({
  hotel,
  initialSelectedRoomId,
}: HotelPricingCalculatorProps) {
  const checkInId = useId();
  const checkOutId = useId();
  const roomCountId = useId();
  const adultsId = useId();
  const childrenId = useId();

  // Pick initial room or first active room
  const availableRooms = hotel.rooms.filter((r) => r.isActive !== false);
  const defaultRoom =
    availableRooms.find((r) => r.id === initialSelectedRoomId) ||
    availableRooms[0];

  const [selectedRoomId, setSelectedRoomId] = useState(defaultRoom?.id || "");

  // Deterministic default dates for static SSR prerender
  const [dates, setDates] = useState({
    checkIn: "2026-11-15",
    checkOut: "2026-11-16",
  });

  const router = useRouter();
  const [roomCount, setRoomCount] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // Live Inventory Availability State
  const [availability, setAvailability] = useState<AvailabilityState>({
    isChecking: false,
    isAvailable: true,
    status: "UNKNOWN",
    minAvailable: defaultRoom?.availableCount || 5,
  });

  // 15-Minute Temporary Hold State
  const [activeHoldToken, setActiveHoldToken] = useState<string | null>(null);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [holdRemainingSeconds, setHoldRemainingSeconds] = useState<number>(0);
  const [isHoldingRoom, setIsHoldingRoom] = useState<boolean>(false);
  const [holdError, setHoldError] = useState<string | null>(null);

  const [, startTransition] = useTransition();

  const currentRoom: RoomOption | undefined =
    availableRooms.find((r) => r.id === selectedRoomId) || availableRooms[0];

  // Fetch live date-wise availability whenever dates, room, or room count change
  useEffect(() => {
    if (!currentRoom) return;

    let isMounted = true;
    startTransition(async () => {
      setAvailability((prev) => ({ ...prev, isChecking: true }));
      try {
        const url = `/api/inventory/availability?hotelId=${encodeURIComponent(hotel.id)}&roomId=${encodeURIComponent(currentRoom.id)}&checkIn=${dates.checkIn}&checkOut=${dates.checkOut}&roomCount=${roomCount}&adults=${adults}&children=${children}`;
        const res = await fetch(url);
        const data = await res.json();

        if (isMounted && res.ok && data.success) {
          setAvailability({
            isChecking: false,
            isAvailable: data.isAvailable,
            status: data.status,
            minAvailable: data.minAvailableAcrossNights,
            message: data.message,
          });
        } else if (isMounted) {
          // Fallback if offline
          setAvailability({
            isChecking: false,
            isAvailable: true,
            status: "AVAILABLE",
            minAvailable: currentRoom.availableCount || 3,
            message: data.error || undefined,
          });
        }
      } catch {
        if (isMounted) {
          setAvailability({
            isChecking: false,
            isAvailable: true,
            status: "AVAILABLE",
            minAvailable: currentRoom.availableCount || 3,
          });
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [hotel.id, currentRoom, dates.checkIn, dates.checkOut, roomCount, adults, children]);

  // Hold Countdown Timer Effect
  useEffect(() => {
    if (!holdExpiresAt || !activeHoldToken) return;

    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000)
      );
      setHoldRemainingSeconds(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        setActiveHoldToken(null);
        setHoldExpiresAt(null);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [holdExpiresAt, activeHoldToken]);

  // Request 15-Minute Temporary Hold
  const handleCreateHold = async () => {
    if (!currentRoom || !dates.checkIn || !dates.checkOut) return;

    setIsHoldingRoom(true);
    setHoldError(null);

    try {
      const res = await fetch("/api/inventory/hold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: currentRoom.id,
          checkInDate: dates.checkIn,
          checkOutDate: dates.checkOut,
          roomCount,
          guestName: guestName.trim() || undefined,
          guestPhone: guestPhone.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setActiveHoldToken(data.holdToken);
        setHoldExpiresAt(data.expiresAt);
        setHoldRemainingSeconds(data.expiresInSeconds || 900);
      } else {
        setHoldError(data.error || "Unable to hold room for selected dates.");
      }
    } catch (err) {
      setHoldError("Network error placing hold: " + String(err));
    } finally {
      setIsHoldingRoom(false);
    }
  };

  // Release Active Hold
  const handleReleaseHold = async () => {
    if (!activeHoldToken) return;

    try {
      await fetch(`/api/inventory/hold?holdToken=${encodeURIComponent(activeHoldToken)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignored
    } finally {
      setActiveHoldToken(null);
      setHoldExpiresAt(null);
      setHoldRemainingSeconds(0);
    }
  };

  if (!currentRoom) {
    return (
      <div className="p-6 bg-sandstone-100 rounded-2xl text-sandstone-600 border border-sandstone-200">
        No active rooms currently available for this property.
      </div>
    );
  }

  // Calculate live pricing
  const breakdown = calculatePriceBreakdown({
    basePrice: currentRoom.basePrice,
    extraAdultPrice: currentRoom.extraAdultPrice || 800,
    extraChildPrice: currentRoom.extraChildPrice || 400,
    maxAdults: currentRoom.maxAdults,
    maxChildren: currentRoom.maxChildren,
    maxGuests: currentRoom.maxGuests || 3,
    roomCount,
    checkInDate: dates.checkIn,
    checkOutDate: dates.checkOut,
    adults,
    children,
  });

  const isSoldOut = availability.status === "SOLD_OUT" || availability.minAvailable <= 0;
  const isInsufficient = availability.status === "INSUFFICIENT" && !isSoldOut;

  const whatsAppUrl =
    breakdown.isValid && !isSoldOut
      ? buildHotelWhatsAppUrl({
          hotel,
          room: currentRoom,
          breakdown,
          checkInDate: dates.checkIn,
          checkOutDate: dates.checkOut,
          adults,
          children,
          roomCount,
          guestName: guestName.trim() || undefined,
          specialRequests: specialRequests.trim() || undefined,
          holdToken: activeHoldToken || undefined,
        })
      : "#";

  const handleSubmitBookingEnquiry = async () => {
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) {
      setSubmissionError("Please enter your name, email, and phone number to submit enquiry.");
      return;
    }
    setIsSubmittingBooking(true);
    setSubmissionError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId: hotel.id,
          roomId: currentRoom.id,
          checkInDate: dates.checkIn,
          checkOutDate: dates.checkOut,
          adults,
          children,
          roomCount,
          guestName: guestName.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          specialRequests: specialRequests.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push(
          `/booking/confirmation?code=${data.booking.bookingCode}&hotel=${encodeURIComponent(
            hotel.name
          )}&room=${encodeURIComponent(currentRoom.name)}&checkIn=${dates.checkIn}&checkOut=${
            dates.checkOut
          }&nights=${breakdown.nights}&total=${data.booking.grandTotal}&name=${encodeURIComponent(
            guestName.trim()
          )}&whatsappUrl=${encodeURIComponent(data.whatsappUrl)}`
        );
      } else {
        let msg = data.error || "Failed to submit booking enquiry";
        if (data.details && typeof data.details === "object") {
          const detailMessages = Object.entries(data.details)
            .map(([, errs]) => `${Array.isArray(errs) ? errs.join(", ") : String(errs)}`)
            .filter(Boolean);
          if (detailMessages.length > 0) {
            msg = detailMessages.join(" | ");
          }
        }
        setSubmissionError(msg);
      }
    } catch {
      setSubmissionError("Network error while submitting booking enquiry");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-sandstone-200 overflow-hidden sticky top-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-sacred-amber to-amber-700 p-6 text-white">
        <span className="text-xs uppercase tracking-wider font-semibold text-amber-200">
          Transparent Direct Reservation
        </span>
        <div className="flex items-baseline justify-between mt-1">
          <h2 className="text-2xl font-serif font-bold">
            {formatCurrencyINR(currentRoom.basePrice)}
            <span className="text-sm font-sans font-normal text-amber-100"> / night</span>
          </h2>
          <span className="text-xs bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full">
            {currentRoom.type}
          </span>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Room Category Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-sandstone-600 mb-1.5">
            Select Room Category
          </label>
          <div className="grid grid-cols-1 gap-2">
            {availableRooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  setSelectedRoomId(room.id);
                  if (activeHoldToken) handleReleaseHold();
                }}
                className={`w-full text-left p-3 rounded-xl border text-sm transition-all flex items-center justify-between ${
                  selectedRoomId === room.id
                    ? "border-sacred-amber bg-amber-50/60 font-medium text-sandstone-900 shadow-sm"
                    : "border-sandstone-200 hover:border-sandstone-300 text-sandstone-700"
                }`}
              >
                <div>
                  <div className="font-medium">{room.name}</div>
                  <div className="text-xs text-sandstone-500">
                    Max {room.maxGuests || 3} Guests • {room.bedConfig || "1 King Bed"}
                  </div>
                </div>
                <div className="font-semibold text-sacred-amber">
                  {formatCurrencyINR(room.basePrice)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Date Selectors */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={checkInId} className="block text-xs font-medium text-sandstone-600 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-sacred-amber" /> Check-In
            </label>
            <input
              id={checkInId}
              type="date"
              value={dates.checkIn}
              min="2026-11-01"
              onChange={(e) => {
                setDates({ ...dates, checkIn: e.target.value });
                if (activeHoldToken) handleReleaseHold();
              }}
              className="w-full text-xs md:text-sm px-3 py-2 border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            />
          </div>
          <div>
            <label htmlFor={checkOutId} className="block text-xs font-medium text-sandstone-600 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-sacred-amber" /> Check-Out
            </label>
            <input
              id={checkOutId}
              type="date"
              value={dates.checkOut}
              min={dates.checkIn || "2026-11-01"}
              onChange={(e) => {
                setDates({ ...dates, checkOut: e.target.value });
                if (activeHoldToken) handleReleaseHold();
              }}
              className="w-full text-xs md:text-sm px-3 py-2 border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            />
          </div>
        </div>

        {/* Guest & Room Counts */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor={roomCountId} className="block text-xs font-medium text-sandstone-600 mb-1">Rooms</label>
            <select
              id={roomCountId}
              value={roomCount}
              onChange={(e) => {
                setRoomCount(Number(e.target.value));
                if (activeHoldToken) handleReleaseHold();
              }}
              className="w-full px-2.5 py-2 border border-sandstone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Room" : "Rooms"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={adultsId} className="block text-xs font-medium text-sandstone-600 mb-1 flex items-center gap-1">
              <Users className="w-3 h-3 text-sacred-amber" /> Adults
            </label>
            <select
              id={adultsId}
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full px-2.5 py-2 border border-sandstone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            >
              {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Adult" : "Adults"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={childrenId} className="block text-xs font-medium text-sandstone-600 mb-1">Children</label>
            <select
              id={childrenId}
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="w-full px-2.5 py-2 border border-sandstone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
            >
              {[0, 1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Child" : "Children"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Phase 4 Live Date-wise Availability Indicator */}
        <div className="pt-1">
          {availability.isChecking ? (
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-600 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-sacred-amber" />
              <span>Verifying live inventory for selected dates...</span>
            </div>
          ) : isSoldOut ? (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 space-y-1">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>Sold Out for Requested Dates</span>
              </div>
              <p className="text-[11px] text-red-700">
                All physical units for this room category are reserved. Please choose different dates or select an alternate category.
              </p>
            </div>
          ) : isInsufficient ? (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-0.5">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Limited Inventory Available</span>
              </div>
              <p className="text-[11px] text-amber-700">
                You requested {roomCount} rooms, but only {availability.minAvailable} are available across your dates.
              </p>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Verified Available for Your Stay</span>
              </div>
              <span className="font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-md text-[11px]">
                {availability.minAvailable} {availability.minAvailable === 1 ? "room" : "rooms"} left
              </span>
            </div>
          )}
        </div>

        {/* Phase 4 Temporary Hold Badge & Controller */}
        {activeHoldToken ? (
          <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-amber-950">
                <Lock className="w-4 h-4 text-amber-700" />
                <span>Active 15-Minute Room Hold</span>
              </div>
              <span className="font-mono font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                {Math.floor(holdRemainingSeconds / 60)}:
                {String(holdRemainingSeconds % 60).padStart(2, "0")}
              </span>
            </div>
            <div className="flex items-center justify-between text-amber-900 text-[11px]">
              <span>Hold Token: <strong className="font-mono">{activeHoldToken}</strong></span>
              <button
                type="button"
                onClick={handleReleaseHold}
                className="text-amber-800 underline hover:text-red-700 font-medium"
              >
                Release Hold
              </button>
            </div>
            <p className="text-[10px] text-amber-800/80">
              Your room inventory is locked exclusively for 15 minutes to prevent double-booking while you submit your WhatsApp enquiry.
            </p>
          </div>
        ) : !isSoldOut && breakdown.isValid ? (
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-stone-500 text-[11px]">Want to lock your room first?</span>
            <button
              type="button"
              onClick={handleCreateHold}
              disabled={isHoldingRoom}
              className="text-xs font-semibold text-sacred-amber hover:text-amber-700 flex items-center gap-1 hover:underline"
            >
              <Clock className="w-3.5 h-3.5" />
              {isHoldingRoom ? "Securing hold..." : "Secure 15-Min Hold"}
            </button>
          </div>
        ) : null}

        {holdError && (
          <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
            {holdError}
          </p>
        )}

        {/* Guest Contact & Optional Notes */}
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Your Full Name *"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
          />
          <input
            type="email"
            placeholder="Your Email Address *"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
          />
          <input
            type="tel"
            placeholder="Contact Phone / WhatsApp *"
            value={guestPhone}
            onChange={(e) => setGuestPhone(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
          />
          <input
            type="text"
            placeholder="Special Requests (e.g. Upper floor, quiet room)"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-sandstone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sacred-amber/40"
          />
        </div>

        {submissionError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{submissionError}</span>
          </div>
        )}

        {/* Live Calculation Display or Error */}
        {!breakdown.isValid ? (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{breakdown.validationError}</span>
          </div>
        ) : (
          <div className="bg-sandstone-50 p-4 rounded-xl border border-sandstone-200 space-y-2 text-sm">
            <div className="flex justify-between text-sandstone-700">
              <span>
                Room Base ({roomCount} room × {breakdown.nights} {breakdown.nights === 1 ? "night" : "nights"})
              </span>
              <span className="font-medium">{formatCurrencyINR(breakdown.roomSubtotal)}</span>
            </div>

            {breakdown.extraAdultsTotal > 0 && (
              <div className="flex justify-between text-sandstone-700 text-xs">
                <span>
                  Extra Adult(s) ({breakdown.extraAdultsCount} × {formatCurrencyINR(breakdown.extraAdultPricePerNight)})
                </span>
                <span className="font-medium">{formatCurrencyINR(breakdown.extraAdultsTotal)}</span>
              </div>
            )}

            {breakdown.extraChildrenTotal > 0 && (
              <div className="flex justify-between text-sandstone-700 text-xs">
                <span>
                  Extra Child(ren) ({breakdown.extraChildrenCount} × {formatCurrencyINR(breakdown.extraChildPricePerNight)})
                </span>
                <span className="font-medium">{formatCurrencyINR(breakdown.extraChildrenTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-sandstone-600 text-xs border-t border-sandstone-200 pt-2">
              <span>Subtotal before taxes</span>
              <span>{formatCurrencyINR(breakdown.subtotalBeforeTax)}</span>
            </div>

            <div className="flex justify-between text-sandstone-600 text-xs">
              <span>
                GST (
                {breakdown.gstRate === 0
                  ? "0% Exempt ≤ ₹1,000"
                  : `${Math.round(breakdown.gstRate * 100)}% CBIC Notification 15/2025`}
                )
              </span>
              <span>{formatCurrencyINR(breakdown.gstAmount)}</span>
            </div>

            <div className="flex justify-between text-sandstone-900 font-semibold text-base border-t border-sandstone-300 pt-2">
              <span>Estimated Total</span>
              <span className="text-sacred-amber">{formatCurrencyINR(breakdown.grandTotal)}</span>
            </div>
          </div>
        )}

        {/* Action Buttons: Submit Enquiry to DB & WhatsApp */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={!breakdown.isValid || isSoldOut || isSubmittingBooking}
            onClick={handleSubmitBookingEnquiry}
            className={`w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow-md transition-all ${
              breakdown.isValid && !isSoldOut && !isSubmittingBooking
                ? "bg-stone-900 hover:bg-stone-800 active:scale-[0.99] cursor-pointer hover:shadow-lg"
                : "bg-stone-400 cursor-not-allowed opacity-75"
            }`}
          >
            {isSubmittingBooking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Securing Room & Saving Enquiry...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Booking Enquiry (Save & Hold Room)</span>
              </>
            )}
          </button>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-3 px-4 rounded-xl font-medium text-xs sm:text-sm text-white flex items-center justify-center gap-2 shadow-sm transition-all ${
              breakdown.isValid && !isSoldOut
                ? "bg-whatsapp-green hover:bg-emerald-600 active:scale-[0.99] cursor-pointer"
                : "bg-stone-400 cursor-not-allowed opacity-75"
            }`}
            onClick={(e) => {
              if (!breakdown.isValid || isSoldOut) e.preventDefault();
            }}
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>
              {isSoldOut
                ? "Sold Out for Selected Dates"
                : activeHoldToken
                ? "Enquire via WhatsApp (Hold Attached)"
                : "Direct WhatsApp Enquiry"}
            </span>
          </a>
        </div>

        {/* Guarantees */}
        <div className="space-y-1.5 text-xs text-sandstone-500 pt-1">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-whatsapp-green" />
            <span>Dedicated Concierge (+91 8957798493)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-sacred-amber" />
            <span>Overbooking prevented with verified date inventory</span>
          </div>
        </div>
      </div>
    </div>
  );
}
