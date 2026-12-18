import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Console | KashiVindhya Operations",
  description: "Administrative console for managing Varanasi & Mirzapur hotels, rooms, inventory, bookings, and modular services.",
};

async function ProtectedAdminShell({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/admin/login");
  }

  if (!isAdminRole(user.role)) {
    redirect("/admin/access-denied");
  }

  return (
    <div className="min-h-screen flex bg-stone-100 text-stone-900">
      <AdminSidebar user={user} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopbar user={user} />
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-stone-950 text-amber-500">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      }
    >
      <ProtectedAdminShell>{children}</ProtectedAdminShell>
    </Suspense>
  );
}
