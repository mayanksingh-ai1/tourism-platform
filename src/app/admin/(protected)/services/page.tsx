import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminServicesClient } from "@/components/admin/AdminServicesClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Modular Services Management | KashiVindhya Operations",
  description: "Configure unbundled travel services, standalone tariffs, and verification labels.",
};

export default function AdminServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading modular services...</p>
        </div>
      }
    >
      <AdminServicesClient />
    </Suspense>
  );
}
