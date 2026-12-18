import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Inventory Management Engine | KashiVindhya Operations",
  description: "Date-wise physical inventory tracking, 15-minute hold inspection, and row-locked adjustments.",
};

export default function AdminInventoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading inventory engine matrix...</p>
        </div>
      }
    >
      <AdminInventoryClient />
    </Suspense>
  );
}
