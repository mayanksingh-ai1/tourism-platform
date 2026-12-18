import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingConfirmationClient } from "@/components/booking/BookingConfirmationClient";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Enquiry Submitted | KashiVindhya",
  description: "Your room booking enquiry has been received and saved. Connect on WhatsApp to complete payment verification.",
};

export default function BookingConfirmationPage() {
  return (
    <div className="min-h-screen bg-stone-50 py-16 px-4 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="max-w-md mx-auto p-12 text-center text-stone-500 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            <span className="text-xs font-semibold">Loading booking details...</span>
          </div>
        }
      >
        <BookingConfirmationClient />
      </Suspense>
    </div>
  );
}
