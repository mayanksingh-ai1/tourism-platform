"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  CreditCard,
  Building2,
  Bed,
  Layers,
  Compass,
  Users,
  BarChart3,
  Settings,
  History,
  ExternalLink,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";

interface AdminSidebarProps {
  user: SessionUser;
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: "Bookings",
      href: "/admin/bookings",
      icon: CalendarDays,
    },
    {
      label: "Payments",
      href: "/admin/payments",
      icon: CreditCard,
    },
    {
      label: "Hotels",
      href: "/admin/hotels",
      icon: Building2,
    },
    {
      label: "Rooms",
      href: "/admin/rooms",
      icon: Bed,
    },
    {
      label: "Inventory Engine",
      href: "/admin/inventory",
      icon: Layers,
    },
    {
      label: "Modular Services",
      href: "/admin/services",
      icon: Compass,
    },
    {
      label: "Customers",
      href: "/admin/customers",
      icon: Users,
    },
    {
      label: "Reports & Analytics",
      href: "/admin/reports",
      icon: BarChart3,
    },
    {
      label: "Settings",
      href: "/admin/settings",
      icon: Settings,
    },
    {
      label: "Audit Logs",
      href: "/admin/audit-logs",
      icon: History,
    },
  ];

  return (
    <aside className="w-64 bg-stone-900 text-stone-200 flex flex-col border-r border-stone-800 shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-6 border-b border-stone-800 flex items-center justify-between">
        <Link href="/admin" className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg font-black text-amber-500 tracking-wide">
              KashiVindhya
            </span>
            <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
              Operations
            </span>
          </div>
          <p className="text-[10px] text-stone-400">Varanasi & Mirzapur Admin Console</p>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] uppercase font-bold text-stone-300 tracking-wider">
          Management & Operations
        </div>

        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? "bg-amber-600 text-white shadow-md shadow-amber-900/40"
                  : "text-stone-300 hover:bg-stone-800/80 hover:text-white"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-stone-300"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User & Role Footer */}
      <div className="p-4 border-t border-stone-800 bg-stone-950/60 space-y-3">
        <div className="flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-stone-300 truncate">{user.email}</p>
          </div>
          <span
            className={`px-2 py-0.5 text-[9px] font-mono font-bold rounded uppercase ${
              user.role === "SUPER_ADMIN"
                ? "bg-rose-900/60 text-rose-300 border border-rose-700/50"
                : user.role === "ADMIN"
                ? "bg-amber-900/60 text-amber-300 border border-amber-700/50"
                : "bg-sky-900/60 text-sky-300 border border-sky-700/50"
            }`}
          >
            {user.role}
          </span>
        </div>

        <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[11px]">
          <Link
            href="/"
            target="_blank"
            className="text-stone-300 hover:text-amber-400 flex items-center gap-1 transition-colors"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
