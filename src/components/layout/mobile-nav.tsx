"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Bell,
  User,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mobileItems = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Kalender", href: "/calendar", icon: Calendar },
  { label: "Jadwal", href: "/schedules", icon: Clock },
  { label: "Pengingat", href: "/reminders", icon: Bell },
  { label: "Profil", href: "/profile", icon: User },
];

export const MobileNav: React.FC = () => {
  const pathname = usePathname() || "/";

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
      {/* Floating FAB (+) Action Button */}
      <div className="absolute -top-6 left-1/2 -translate-x-1/2">
        <button
          onClick={() => alert("Tambah Jadwal Baru")}
          className="w-13 h-13 bg-gradient-pink-lavender text-text-primary rounded-full shadow-pink-glow flex items-center justify-center border-4 border-white active:scale-90 transition-transform min-touch-target"
          aria-label="Tambah Jadwal Baru"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>

      {/* Bottom Bar Container */}
      <nav className="bg-white/95 backdrop-blur-md border-t border-borderColor px-3 pt-2 flex items-center justify-around shadow-soft-lg" style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 8px)' }}>
        {mobileItems.map((item, index) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          // Gap in middle for Floating Action Button
          const isCenterGap = index === 2;

          return (
            <React.Fragment key={item.href}>
              {isCenterGap && <div className="w-10" />}
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 min-touch-target px-2 rounded-xl transition-all duration-200",
                  isActive
                    ? "text-primary-dark font-bold scale-105"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <div
                  className={cn(
                    "p-1.5 rounded-full transition-colors",
                    isActive ? "bg-primary/20" : "bg-transparent"
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </Link>
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
};
