import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { BookingDetailClient } from "@/components/account/BookingDetailClient";
import { Loader2 } from "lucide-react";

interface BookingPageProps {
  params: Promise<{
    bookingId: string;
  }>;
}

export async function generateMetadata({ params }: BookingPageProps): Promise<Metadata> {
  const { bookingId } = await params;
  return {
    title: `Booking Enquiry ${bookingId} | KashiVindhya`,
    description: `View details, date-wise hold status, and financial breakdown for booking reference ${bookingId}.`,
  };
}

async function BookingDetailContent({ params }: BookingPageProps) {
  const { bookingId } = await params;
  const user = await getSessionUser();

  if (!user) {
    redirect(`/login?callbackUrl=/account/bookings/${bookingId}`);
  }

  const booking = await db.booking.findFirst({
    where: {
      OR: [{ id: bookingId }, { bookingCode: bookingId }],
    },
    include: {
      hotel: {
        select: {
          id: true,
          name: true,
          slug: true,
          landmark: true,
          address: true,
          destination: true,
          featuredImage: true,
          contactPhone: true,
        },
      },
      room: {
        select: {
          id: true,
          name: true,
          type: true,
          bedConfig: true,
          hasAc: true,
          hasAttachedBathroom: true,
        },
      },
      services: {
        include: {
          service: {
            select: {
              name: true,
              category: true,
              pricingUnit: true,
              pricingType: true,
            },
          },
        },
      },
    },
  });

  if (!booking) {
    notFound();
  }

  // Security check: isolate customer bookings
  if (booking.userId && booking.userId !== user.id && user.role !== "ADMIN") {
    redirect("/account");
  }

  const serializedBooking = {
    ...booking,
    checkInDate: booking.checkInDate.toISOString(),
    checkOutDate: booking.checkOutDate.toISOString(),
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    verifiedAt: booking.verifiedAt ? booking.verifiedAt.toISOString() : null,
    services: booking.services.map((s) => ({
      ...s,
      serviceDate: s.serviceDate ? s.serviceDate.toISOString() : null,
    })),
  };

  return <BookingDetailClient booking={serializedBooking} />;
}

export default function BookingDetailPage({ params }: BookingPageProps) {
  return (
    <div className="min-h-screen bg-stone-50 py-10 px-4 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            <p className="text-xs font-semibold">Loading booking details...</p>
          </div>
        }
      >
        <BookingDetailContent params={params} />
      </Suspense>
    </div>
  );
}
