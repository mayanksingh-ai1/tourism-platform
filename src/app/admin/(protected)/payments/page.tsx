import { Suspense } from "react";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";
import { Loader2 } from "lucide-react";

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading payment ledger...</p>
        </div>
      }
    >
      <AdminPaymentsClient />
    </Suspense>
  );
}
