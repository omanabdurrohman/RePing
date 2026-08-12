"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Clock,
  Users,
  Palmtree,
  UserCheck,
  Bell,
  Activity,
  User,
  Settings,
  LogOut,
  CalendarDays,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/logo";
import { getStoredReminders } from "@/lib/alarm-engine";
import { logoutUser } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: string;
}

const mainNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Kalender", href: "/calendar", icon: Calendar },
  { label: "Jadwal Balas Chat", href: "/schedules", icon: Clock },
  { label: "Kelola Admin", href: "/admins", icon: Users },
  { label: "Jadwal Shift", href: "/shifts", icon: CalendarDays },
  { label: "Libur & Cuti", href: "/leave", icon: Palmtree },
  { label: "Pengganti", href: "/replacements", icon: UserCheck },
  { label: "Pengingat", href: "/reminders", icon: Bell, badgeKey: "reminders" },
  { label: "Aktivitas & Audit Log", href: "/activity", icon: Activity },
];

const secondaryNavItems: NavItem[] = [
  { label: "Profil", href: "/profile", icon: User },
  { label: "Pengaturan", href: "/settings", icon: Settings },
];

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onLogoutClick?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  className,
  isOpen,
  onClose,
  onLogoutClick,
}) => {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [ringingCount, setRingingCount] = useState<number>(0);

  // Poll active ringing alarms for sidebar badge count
  useEffect(() => {
    const updateBadge = () => {
      const reminders = getStoredReminders();
      const ringing = reminders.filter((r) => r.status === "RINGING").length;
      setRingingCount(ringing);
    };

    updateBadge();
    const interval = setInterval(updateBadge, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    if (onLogoutClick) {
      onLogoutClick();
    } else {
      logoutUser();
      router.push("/login");
    }
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-40 animate-fade-in"
        />
      )}

      {/* SINGLE UNIFIED SIDEBAR ELEMENT (Fixed Desktop + Mobile Drawer) */}
      <aside
        className={cn(
          "w-64 h-screen bg-white border-r border-borderColor flex flex-col justify-between p-5 fixed left-0 top-0 z-50 select-none shadow-soft-sm transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
      >
        <div className="flex flex-col justify-between h-full">
          <div>
            {/* Single Logo Branding in Sidebar */}
            <div className="px-2 py-3 mb-4 flex items-center justify-between">
              <Logo size="md" showTagline={false} />
              {onClose && (
                <button
                  onClick={onClose}
                  aria-label="Tutup Menu"
                  className="lg:hidden p-1.5 rounded-xl hover:bg-background text-text-secondary cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Navigation Group 1 */}
            <nav className="flex flex-col gap-1">
              <span className="px-3 text-[10px] font-extrabold tracking-wider uppercase text-text-secondary mb-1">
                Menu Utama
              </span>
              {mainNavItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));

                const displayBadge =
                  item.badgeKey === "reminders" && ringingCount > 0
                    ? String(ringingCount)
                    : null;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-semibold text-xs transition-all duration-200 group min-touch-target",
                      isActive
                        ? "bg-primary/15 text-primary-dark shadow-soft-sm font-extrabold scale-[1.01]"
                        : "text-text-secondary hover:text-text-primary hover:bg-background"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "w-4 h-4 transition-transform group-hover:scale-110",
                          isActive ? "text-primary-dark" : "text-text-secondary"
                        )}
                      />
                      <span>{item.label}</span>
                    </div>
                    {displayBadge && (
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-extrabold animate-pulse",
                          "bg-status-danger text-white shadow-soft-sm"
                        )}
                      >
                        {displayBadge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Navigation Group 2 & Footer Logout */}
          <div>
            <div className="w-full h-px bg-borderColor my-3" />
            <nav className="flex flex-col gap-1">
              {secondaryNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-semibold text-xs transition-all duration-200 group min-touch-target",
                      isActive
                        ? "bg-primary/15 text-primary-dark shadow-soft-sm font-extrabold"
                        : "text-text-secondary hover:text-text-primary hover:bg-background"
                    )}
                  >
                    <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", isActive ? "text-primary-dark" : "text-text-secondary")} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-semibold text-xs text-status-danger hover:bg-status-danger/10 transition-all duration-200 mt-1 min-touch-target w-full text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </nav>
          </div>
        </div>
      </aside>
    </>
  );
};


