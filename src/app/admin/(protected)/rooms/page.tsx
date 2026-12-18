import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminRoomsClient } from "@/components/admin/AdminRoomsClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Room Category Management | KashiVindhya Operations",
  description: "Configure room categories, guest capacity, pricing, and physical inventory.",
};

export default function AdminRoomsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading room records...</p>
        </div>
      }
    >
      <AdminRoomsClient />
    </Suspense>
  );
}
