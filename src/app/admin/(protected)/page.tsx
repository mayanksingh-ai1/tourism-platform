import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard Overview | KashiVindhya Operations",
  description: "Real-time operations, inventory metrics, and booking enquiries overview.",
};

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading operations dashboard...</p>
        </div>
      }
    >
      <AdminOverviewClient />
    </Suspense>
  );
}
