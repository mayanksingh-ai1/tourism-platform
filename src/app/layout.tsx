import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "KashiVindhya | Varanasi & Mirzapur Tourism & Hotel Booking Platform",
  description:
    "Premium, trustworthy, and fast tourism portal for Varanasi (Kashi) and Mirzapur. Book verified riverside havelis, luxury stays, sunrise Ganga boat rides, certified Sanskrit tour guides, and waterfall excursions with transparent independent pricing.",
  keywords: [
    "Varanasi Hotel Booking",
    "Kashi Vishwanath Stay",
    "Mirzapur Waterfalls Tourism",
    "Ganga Aarti Boat Ride Booking",
    "Chunar Fort Tourism",
    "Maa Vindhyavasini Darshan",
    "Assi Ghat Stays",
    "Lakhaniya Dari Waterfalls",
    "Dashashwamedh Ghat Hotels",
    "Banarasi Thali",
  ],
  authors: [{ name: "KashiVindhya Tourism Platform" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-stone-50 text-stone-900">
        {children}
      </body>
    </html>
  );
}
