import { Suspense } from "react";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import { Loader2 } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading system settings...</p>
        </div>
      }
    >
      <AdminSettingsClient />
    </Suspense>
  );
}
