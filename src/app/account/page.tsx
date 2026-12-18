import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { AccountDashboardClient } from "@/components/account/AccountDashboardClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "My Account & Bookings | KashiVindhya",
  description: "Manage your Varanasi and Mirzapur hotel bookings, date-wise room holds, and modular services.",
};

async function AccountContent() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch bookings for the logged-in customer
  const bookings = await db.booking.findMany({
    where: { userId: user.id },
    include: {
      hotel: {
        select: {
          id: true,
          name: true,
          slug: true,
          landmark: true,
          destination: true,
          featuredImage: true,
        },
      },
      room: {
        select: {
          id: true,
          name: true,
          type: true,
        },
      },
      services: {
        include: {
          service: {
            select: {
              name: true,
              category: true,
              pricingUnit: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Serialize dates for Client Component
  const serializedBookings = bookings.map((b) => ({
    ...b,
    checkInDate: b.checkInDate.toISOString(),
    checkOutDate: b.checkOutDate.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
    verifiedAt: b.verifiedAt ? b.verifiedAt.toISOString() : null,
    services: b.services.map((s) => ({
      ...s,
      serviceDate: s.serviceDate ? s.serviceDate.toISOString() : null,
    })),
  }));

  return (
    <AccountDashboardClient
      initialUser={user}
      initialBookings={serializedBookings}
    />
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
              <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
              <p className="text-xs font-semibold">Loading your account and bookings...</p>
            </div>
          }
        >
          <AccountContent />
        </Suspense>
      </div>
    </div>
  );
}
