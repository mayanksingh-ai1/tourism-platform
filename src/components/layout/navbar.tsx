"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Menu,
  X,
  Phone,
  MessageCircle,
  CalendarCheck,
  Sparkles,
  User,
  LogIn,
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-amber-900/10 bg-white/95 backdrop-blur-md shadow-xs">
      {/* Top Announcement & Quick Connect Bar */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-800 to-orange-900 text-amber-100 text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 border-b border-amber-700/30">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Varanasi & Mirzapur Official Tourist Hub
          </span>
          <span className="hidden md:inline text-amber-300/40">|</span>
          <span className="hidden md:inline text-amber-200">
            Ganga Aarti: 6:00 PM • Maa Vindhyavasini: Open
          </span>
        </div>

        <div className="flex items-center gap-4 ml-auto text-amber-100">
          <a
            href="tel:+919876543210"
            className="hidden sm:flex items-center gap-1 hover:text-white transition-colors"
          >
            <Phone className="w-3 h-3 text-amber-300" />
            <span>+91 98765 43210</span>
          </a>
          <a
            href="https://wa.me/919876543210?text=Namaste!%20I%20need%20assistance%20with%20Varanasi%20and%20Mirzapur%20hotels%20and%20services."
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-emerald-400 text-amber-900" />
            <span>WhatsApp Support</span>
          </a>
          <Link
            href="/track"
            className="hidden sm:inline-flex items-center gap-1 bg-amber-950/60 hover:bg-amber-950 px-2 py-0.5 rounded text-amber-200 hover:text-white transition-colors border border-amber-600/30"
          >
            <CalendarCheck className="w-3 h-3 text-amber-400" />
            <span>Track Booking</span>
          </Link>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-700 via-amber-600 to-orange-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform duration-200">
            <Compass className="w-6 h-6 text-amber-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-stone-900 font-serif">
                Kashi<span className="text-amber-700">Vindhya</span>
              </span>
              <Badge variant="heritage" className="hidden sm:inline-flex text-[10px] py-0 px-2">
                VERIFIED
              </Badge>
            </div>
            <p className="text-[11px] font-medium text-amber-900/80 tracking-wider uppercase">
              Varanasi & Mirzapur Tourism
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2">
          <Link
            href="/destinations/varanasi"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            Varanasi (Kashi)
          </Link>
          <Link
            href="/destinations/mirzapur"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            Mirzapur & Waterfalls
          </Link>
          <Link
            href="/hotels"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            Hotels & Stays
          </Link>
          <Link
            href="/services"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            Modular Services
          </Link>
          <Link
            href="/#how-it-works"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            How It Works
          </Link>
          <Link
            href="/#faqs"
            className="px-3 py-2 text-sm font-semibold text-stone-700 hover:text-amber-700 rounded-lg hover:bg-amber-50/70 transition-colors"
          >
            FAQs
          </Link>
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          {user ? (
            <Link href="/account">
              <Button variant="outline" size="sm" className="font-semibold gap-1.5 border-amber-600/30 text-amber-900 bg-amber-50/50 hover:bg-amber-100/50">
                <User className="w-3.5 h-3.5 text-amber-700" />
                <span className="truncate max-w-[120px]">{user.name}</span>
              </Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button variant="outline" size="sm" className="font-medium gap-1.5">
                <LogIn className="w-3.5 h-3.5 text-stone-600" />
                <span>Sign In</span>
              </Button>
            </Link>
          )}

          <a
            href="https://wa.me/918957798493?text=Namaste!%20I%20would%20like%20to%20enquire%20about%20hotel%20rooms%20and%20tours%20in%20Varanasi%20and%20Mirzapur."
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="whatsapp" size="sm" className="gap-2 font-semibold shadow-xs">
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Concierge Desk</span>
            </Button>
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2.5 rounded-xl text-stone-700 hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-600"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6 text-stone-900" />
          ) : (
            <Menu className="w-6 h-6 text-stone-900" />
          )}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 pt-4 pb-6 space-y-3 shadow-xl">
          <div className="space-y-1">
            <Link
              href="/destinations/varanasi"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              Varanasi (Kashi Ghats & Temples)
            </Link>
            <Link
              href="/destinations/mirzapur"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              Mirzapur (Shaktipeeth & Waterfalls)
            </Link>
            <Link
              href="/hotels"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              Hotels & Room Categories
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              Modular Services (Boat, Guide, Cabs)
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              How Booking & Verification Works
            </Link>
            <Link
              href="/#faqs"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-base font-semibold text-stone-800 hover:bg-amber-50 hover:text-amber-700"
            >
              Frequently Asked Questions
            </Link>
          </div>

          <div className="pt-3 border-t border-stone-100 flex flex-col gap-2.5">
            {user ? (
              <Link href="/account" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center gap-2 border-amber-600/30 text-amber-900 bg-amber-50">
                  <User className="w-4 h-4 text-amber-700" />
                  <span>My Account ({user.name})</span>
                </Button>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center gap-1.5 text-xs font-bold">
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full justify-center bg-stone-900 text-white text-xs font-bold">
                    <span>Register</span>
                  </Button>
                </Link>
              </div>
            )}

            <a
              href="https://wa.me/918957798493?text=Namaste!%20I%20need%20help%20planning%20my%20trip%20to%20Varanasi%20and%20Mirzapur."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Button variant="whatsapp" className="w-full justify-center gap-2">
                <MessageCircle className="w-4 h-4 fill-white" />
                Chat on WhatsApp Now
              </Button>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
