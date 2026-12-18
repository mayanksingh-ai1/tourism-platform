import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account | KashiVindhya Guest Portal",
  description: "Register for a KashiVindhya account to manage room booking enquiries, hold dates, and add optional services in Varanasi and Mirzapur.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-stone-50 py-16 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        <RegisterForm />
      </div>
    </div>
  );
}
