import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Customer Management | KashiVindhya Operations",
  description: "Customer accounts, registration records, and historical travel enquiries.",
};

export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading customer accounts...</p>
        </div>
      }
    >
      <AdminCustomersClient />
    </Suspense>
  );
}
