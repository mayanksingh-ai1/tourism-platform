import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBookingDetailClient } from "@/components/admin/AdminBookingDetailClient";
import { Loader2 } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Manage Booking ${id} | KashiVindhya Operations`,
    description: `Operational details, hold status, and internal notes for booking ${id}.`,
  };
}

export default async function AdminBookingDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading booking voucher...</p>
        </div>
      }
    >
      <AdminBookingDetailClient id={id} />
    </Suspense>
  );
}
