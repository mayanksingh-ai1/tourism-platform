import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, LogOut } from "lucide-react";

export const metadata: Metadata = {
  title: "Access Denied | KashiVindhya Operations",
  description: "Unauthorized access attempt to administrative operations console.",
};

export default function AccessDeniedPage() {
  return (
    <div className="min-h-screen bg-stone-950 py-16 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-rose-950/80 border border-rose-800 flex items-center justify-center mx-auto text-rose-400">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-serif font-black text-white">403 — Access Denied</h1>
          <p className="text-xs text-stone-300 leading-relaxed">
            Your current account does not have administrative privileges to access this area.
            The KashiVindhya Admin Console is strictly reserved for authenticated operational staff.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-3">
          <Link
            href="/"
            className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Website</span>
          </Link>

          <Link
            href="/admin/login"
            className="w-full py-3 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-stone-700"
          >
            <LogOut className="w-4 h-4" />
            <span>Switch to an Admin Account</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
