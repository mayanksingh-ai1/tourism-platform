import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In | KashiVindhya Operations",
  description: "Secure login portal for KashiVindhya administrators and operational staff.",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-stone-950 py-16 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <AdminLoginForm />
      </div>
    </div>
  );
}
