import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBookingsClient } from "@/components/admin/AdminBookingsClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Booking Enquiries Management | KashiVindhya Operations",
  description: "Operational management of room bookings, status workflows, and guest enquiries.",
};

export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading booking enquiries...</p>
        </div>
      }
    >
      <AdminBookingsClient />
    </Suspense>
  );
}
