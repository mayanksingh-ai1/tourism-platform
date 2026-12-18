import React from "react";
import Link from "next/link";
import {
  Compass,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  MessageCircle,
  Heart,
  ChevronRight,
} from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 border-t border-amber-900/40">
      {/* Upper Value Proposition Strip */}
      <div className="border-b border-stone-800 bg-stone-900/60 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 text-stone-300">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Direct Local Pricing</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Zero middleman commission. Direct hotel and boatman tariffs.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Instant WhatsApp Booking</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Enquire in 30 seconds. Saved securely in PostgreSQL database.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">No Double Bookings</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Strict date-wise inventory tracking prevents room overlaps.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-600/10 border border-amber-600/30 flex items-center justify-center text-amber-400 shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">100% Modular Services</h4>
              <p className="text-xs text-stone-400 mt-1 leading-relaxed">
                Independent pricing. Add only what you need—never forced bundles.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Description */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-md">
                <Compass className="w-5 h-5 text-amber-100" />
              </div>
              <span className="text-2xl font-black text-white font-serif tracking-tight">
                Kashi<span className="text-amber-500">Vindhya</span>
              </span>
            </div>

            <p className="text-sm text-stone-400 leading-relaxed max-w-md">
              The premier heritage hospitality and experiential travel platform dedicated exclusively to the sacred ghats of Varanasi and the ancient forts & waterfalls of Mirzapur. Experience authentic spirituality, transparent bookings, and personalized local care.
            </p>

            <div className="pt-2 space-y-2 text-xs text-stone-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Varanasi Office:</strong> Godowlia Crossing, Near Dashashwamedh Ghat, Varanasi, UP 221001
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Mirzapur Office:</strong> Vindhyachal Dham Temple Road, Mirzapur, UP 231304
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+91 98765 43210 (24x7 Helpline)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>namaste@kashivindhya.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links: Destinations */}
          <div className="space-y-3">
            <h5 className="text-sm font-semibold text-white tracking-wider uppercase font-sans">
              Destinations
            </h5>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/destinations/varanasi" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Varanasi (Kashi) Full Guide
                </Link>
              </li>
              <li>
                <Link href="/destinations/varanasi/kashi-vishwanath-temple" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Kashi Vishwanath Dham
                </Link>
              </li>
              <li>
                <Link href="/destinations/varanasi/dashashwamedh-ghat" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Dashashwamedh Ganga Aarti
                </Link>
              </li>
              <li>
                <Link href="/destinations/mirzapur" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Mirzapur & Waterfalls Guide
                </Link>
              </li>
              <li>
                <Link href="/destinations/mirzapur/maa-vindhyavasini-temple" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Maa Vindhyavasini Shaktipeeth
                </Link>
              </li>
              <li>
                <Link href="/destinations/mirzapur/chunar-fort" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Historic Chunar Fort
                </Link>
              </li>
              <li>
                <Link href="/destinations/mirzapur/lakhaniya-dari" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Lakhaniya Dari Waterfalls
                </Link>
              </li>
            </ul>
          </div>

          {/* Hotels & Stays */}
          <div className="space-y-3">
            <h5 className="text-sm font-semibold text-white tracking-wider uppercase font-sans">
              Hotels & Havelis
            </h5>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Heritage Ghat Palaces
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  River Ganga Balcony Suites
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Varanasi Boutique Havelis
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Chunar Sandstone Retreats
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Vindhya Waterfall Camps
                </Link>
              </li>
              <li>
                <Link href="/hotels" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Pilgrim Yatri Bhavans
                </Link>
              </li>
            </ul>
          </div>

          {/* Optional Services & Trust */}
          <div className="space-y-3">
            <h5 className="text-sm font-semibold text-white tracking-wider uppercase font-sans">
              Modular Services
            </h5>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/services/sunrise-ganga-wooden-rowboat" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Sunrise Ganga Rowing Boat
                </Link>
              </li>
              <li>
                <Link href="/services/evening-ganga-aarti-bajra-cruise" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Ganga Aarti Bajra Cruise
                </Link>
              </li>
              <li>
                <Link href="/services/kashi-vishwanath-corridor-heritage-scholar" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Certified Sanskrit Guides
                </Link>
              </li>
              <li>
                <Link href="/services/varanasi-to-mirzapur-vindhyachal-suv-day-cab" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Varanasi-Mirzapur AC Cabs
                </Link>
              </li>
              <li>
                <Link href="/services/royal-sattvic-banarasi-thali-feast" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Sattvic Banarasi Dining
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Explore All 22 Services
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <ChevronRight className="w-3.5 h-3.5 text-amber-500/60" />
                  Track Existing Booking
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p className="flex items-center gap-1">
            © 2026 KashiVindhya Tourism Platform. Made with{" "}
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for pilgrims & travelers.
          </p>
          <div className="flex items-center gap-4">
            <Link href="#privacy" className="hover:text-stone-300 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="#terms" className="hover:text-stone-300 transition-colors">
              Terms of Booking
            </Link>
            <span>•</span>
            <Link href="#cancellation" className="hover:text-stone-300 transition-colors">
              Refund & Cancellation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
