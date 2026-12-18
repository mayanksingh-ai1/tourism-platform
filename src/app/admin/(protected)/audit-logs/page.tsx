import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAuditLogsClient } from "@/components/admin/AdminAuditLogsClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Administrative Audit Trail | KashiVindhya Operations",
  description: "Immutable PostgreSQL audit logs of administrative actions, mutations, and status changes.",
};

export default function AdminAuditLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-stone-500">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          <p className="text-xs font-semibold">Loading audit logs...</p>
        </div>
      }
    >
      <AdminAuditLogsClient />
    </Suspense>
  );
}
