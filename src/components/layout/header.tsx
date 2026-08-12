"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Sparkles, Menu, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { SearchInput } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/brand/logo";
import { getCurrentSession, logoutUser, AuthUser } from "@/lib/auth";
import { getStoredReminders } from "@/lib/alarm-engine";

interface HeaderProps {
  title?: string;
  subtitle?: string;
  onToggleSidebar?: () => void;
  onLogoutClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = "Dashboard",
  subtitle = "Selamat pagi, Ilham 👋 Semua jadwal tim kamu terlihat aman hari ini.",
  onToggleSidebar,
  onLogoutClick,
}) => {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [ringingCount, setRingingCount] = useState<number>(0);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load session user
    const user = getCurrentSession();
    setCurrentUser(user);

    // Poll active ringing alarms for notification badge
    const updateBadge = () => {
      const reminders = getStoredReminders();
      const count = reminders.filter((r) => r.status === "RINGING" || r.status === "UPCOMING" || r.status === "OVERDUE").length;
      setRingingCount(count);
    };

    updateBadge();
    const interval = setInterval(updateBadge, 2000);

    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logoutUser();
    router.push("/login");
  };

  const userName = currentUser?.nama || "Ilham Pratama";
  const userRole = currentUser?.role || "Administrator";

  return (
    <header className="w-full bg-white/90 backdrop-blur-md border-b border-borderColor sticky top-0 z-20 px-4 lg:px-8 py-3.5 flex items-center justify-between shadow-soft-sm">
      {/* Left: Responsive Hamburger Menu & Title */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu Toggle (Mobile & Tablet) */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 bg-background hover:bg-borderColor/50 border border-borderColor rounded-xl text-text-primary transition-colors cursor-pointer min-touch-target flex items-center justify-center"
          aria-label="Buka Menu"
        >
          <Menu className="w-5 h-5 text-text-primary" />
        </button>

        {/* Page Title & Greeting */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-lg lg:text-xl font-extrabold text-text-primary tracking-tight">
              {title}
            </h1>
            <span className="p-1 bg-softYellow/40 rounded-lg text-text-primary">
              <Sparkles className="w-3.5 h-3.5 text-[#8C6400]" />
            </span>
          </div>
          <p className="text-xs text-text-secondary font-medium hidden sm:block">{subtitle}</p>
        </div>
      </div>

      {/* Right Controls: Search, Notifications, Profile Avatar Dropdown */}
      <div className="flex items-center gap-3">
        {/* Search Input (Desktop) */}
        <div className="hidden md:block w-64 lg:w-72">
          <SearchInput />
        </div>

        {/* Notifications Link Button */}
        <Link
          href="/reminders"
          aria-label="Notifikasi Pengingat"
          className="relative p-2.5 bg-white border border-borderColor rounded-2xl text-text-primary hover:bg-background transition-all shadow-soft-sm min-touch-target flex items-center justify-center cursor-pointer"
        >
          <Bell className="w-4 h-4 text-text-primary" />
          {ringingCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-status-danger text-[9px] font-extrabold text-white animate-pulse">
              {ringingCount}
            </span>
          )}
        </Link>

        {/* Profile Avatar & Interactive Dropdown Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 hover:bg-background border border-transparent hover:border-borderColor rounded-2xl transition-all cursor-pointer select-none"
          >
            <Avatar name={userName} status="online" size="md" />
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-extrabold text-text-primary leading-none">
                {userName}
              </span>
              <span className="text-[10px] text-text-secondary font-medium mt-0.5">
                {userRole}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-text-secondary hidden sm:block" />
          </button>

          {/* Profile Dropdown Menu */}
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-borderColor rounded-2xl shadow-soft-lg py-2 z-50 animate-fade-in flex flex-col gap-0.5">
              <div className="px-3.5 py-2 border-b border-borderColor sm:hidden">
                <p className="text-xs font-bold text-text-primary leading-none">{userName}</p>
                <p className="text-[10px] text-text-secondary mt-0.5">{userRole}</p>
              </div>

              <Link
                href="/profile"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-background transition-colors"
              >
                <User className="w-4 h-4 text-text-secondary" />
                <span>Profil Saya</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-text-primary hover:bg-background transition-colors"
              >
                <Settings className="w-4 h-4 text-text-secondary" />
                <span>Pengaturan</span>
              </Link>

              <div className="w-full h-px bg-borderColor my-1" />

              <button
                onClick={onLogoutClick || handleLogout}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-status-danger hover:bg-status-danger/10 transition-colors w-full text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

