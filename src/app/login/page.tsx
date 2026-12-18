import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In | KashiVindhya Guest Portal",
  description: "Sign in to your KashiVindhya account to view booking enquiries, room reservations, and optional travel services.",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-stone-50 py-16 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}
