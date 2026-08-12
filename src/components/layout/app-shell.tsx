"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import {
  evaluateAlarms,
  acknowledgeActiveRingingAlarms,
  requestNotificationPermission,
  ReminderItem,
  AlarmAudioController,
} from "@/lib/alarm-engine";
import { getStoredSettings, applyGlobalTheme } from "@/lib/settings-store";
import { getCurrentSession, logoutUser, AuthUser } from "@/lib/auth";
import { logActivity } from "@/lib/audit-logger";
import {
  Bell,
  CheckCircle2,
  X,
  Volume2,
  LogOut,
  Loader2,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  title,
  subtitle,
}) => {
  const pathname = usePathname();
  const router = useRouter();

  // Auth State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Logout Modal State
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState<boolean>(false);

  // UI State
  const [acknowledgedBanner, setAcknowledgedBanner] = useState<string | null>(null);
  const [activeRingingList, setActiveRingingList] = useState<ReminderItem[]>([]);
  const [audioAutoplayBlocked, setAudioAutoplayBlocked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 1. Session Protection Check
  useEffect(() => {
    const checkAuth = () => {
      const session = getCurrentSession();
      if (!session) {
        setIsAuthLoading(true);
        router.replace("/login");
      } else {
        setCurrentUser(session);
        setIsAuthLoading(false);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // 2. Alarm Evaluator & Theme Init
  useEffect(() => {
    // Initialize stored global theme immediately
    const settings = getStoredSettings();
    applyGlobalTheme(settings.appearance.theme);

    // Request Notification Permission on mount
    requestNotificationPermission();

    // Main Alarm Evaluator Engine (every 2s)
    const runEvaluator = () => {
      const { ringingList } = evaluateAlarms();
      setActiveRingingList(ringingList);
    };

    runEvaluator();
    const interval = setInterval(runEvaluator, 2000);

    // Tab Visibility Change & Window Focus listener
    const handleVisibilityOrFocusChange = () => {
      const { ringingList } = evaluateAlarms();
      setActiveRingingList(ringingList);
    };

    window.addEventListener("focus", handleVisibilityOrFocusChange);
    document.addEventListener("visibilitychange", handleVisibilityOrFocusChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleVisibilityOrFocusChange);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocusChange);
    };
  }, []);

  // Handle Stop Alarm & Acknowledge
  const handleAcknowledgeAndStopAlarm = () => {
    const { acknowledgedCount } = acknowledgeActiveRingingAlarms();
    AlarmAudioController.stopAlarm();
    setActiveRingingList([]);
    setAudioAutoplayBlocked(false);

    if (acknowledgedCount > 0) {
      setAcknowledgedBanner(
        `🔔 ${acknowledgedCount} Alarm pengingat shift balas chat dihentikan dan dikonfirmasi.`
      );
    }
  };

  // Enable Audio Playback if Autoplay Policy Blocked Sound
  const handleEnableAudio = () => {
    AlarmAudioController.startAlarm();
    setAudioAutoplayBlocked(false);
  };

  // Handle Unified Logout Execution
  const handleConfirmLogout = () => {
    const userToLogout = currentUser;
    setIsLogoutModalOpen(false);

    // 1. Execute Logout
    logoutUser();

    // 2. Log Audit Event
    if (userToLogout) {
      logActivity({
        action: "LOGOUT_SUCCESS",
        module: "AUTHENTICATION",
        description: `User '${userToLogout.nama}' (${userToLogout.email}) berhasil keluar dari sistem Re:PING.`,
      });
    }

    // 3. Clear auth state & redirect
    setCurrentUser(null);
    setIsAuthLoading(true);
    router.replace("/login");
  };

  // Show loading screen while checking session to prevent flicker / unauthorized view
  if (isAuthLoading || !currentUser) {
    return (
      <div className="min-h-screen bg-background text-text-primary flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-primary-dark animate-spin" />
          <span className="text-xs font-bold text-text-secondary">
            Memverifikasi sesi Re:PING...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-background text-text-primary flex relative">
      {/* Acknowledged Alarm Notification Banner */}
      {acknowledgedBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-pink-lavender text-text-primary px-5 py-3 rounded-2xl shadow-soft-lg border border-primary-dark/30 flex items-center gap-3 text-xs font-bold animate-fade-in max-w-lg">
          <CheckCircle2 className="w-5 h-5 text-status-success shrink-0" />
          <span className="flex-1">{acknowledgedBanner}</span>
          <button
            onClick={() => setAcknowledgedBanner(null)}
            className="p-1 hover:bg-white/50 rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* REALTIME RINGING ALARM POPUP MODAL */}
      <Modal
        isOpen={activeRingingList.length > 0}
        onClose={() => {}} // Non-dismissable by clicking overlay!
        title="🔔 ALARM PENGINGAT BALAS CHAT"
        subtitle="Alarm aktif! Buka dan konfirmasi untuk mematikan suara alarm pengingat."
        maxWidth="md"
      >
        <div className="flex flex-col gap-5">
          <div className="p-4 bg-status-danger/10 border border-status-danger/30 rounded-2xl flex items-center justify-between gap-3 text-status-danger font-extrabold text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-status-danger animate-ping shrink-0" />
              <span>🔴 ALARM AKTIF — STATUS RINGING</span>
            </div>
            <span className="px-2.5 py-1 bg-status-danger text-white rounded-full text-[10px]">
              {activeRingingList.length} Pengingat Aktif
            </span>
          </div>

          <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
            {activeRingingList.map((item) => (
              <div
                key={item.id}
                className="p-4 bg-background border border-borderColor rounded-2xl flex flex-col gap-1 text-left shadow-soft-sm"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-text-primary">
                    {item.title}
                  </h4>
                  <span className="text-[10px] font-extrabold text-status-danger bg-status-danger/10 px-2 py-0.5 rounded-lg">
                    {item.time}
                  </span>
                </div>
                <span className="text-xs font-bold text-primary-dark">
                  {item.shiftDetail}
                </span>
                <span className="text-[11px] text-text-secondary">
                  Admin Bertanggung Jawab: <strong className="text-text-primary">{item.admin}</strong> • Hari: {item.day}
                </span>
              </div>
            ))}
          </div>

          {audioAutoplayBlocked && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleEnableAudio}
              className="w-full text-xs font-bold text-status-warning border-status-warning/40 bg-status-warning/10"
            >
              <Volume2 className="w-4 h-4 mr-1.5" />
              🔊 AKTIFKAN SUARA ALARM (Autoplay Diblokir Browser)
            </Button>
          )}

          <div className="flex flex-col gap-2 pt-2 border-t border-borderColor">
            <Button
              variant="danger"
              size="lg"
              onClick={handleAcknowledgeAndStopAlarm}
              className="w-full text-sm font-extrabold py-3.5 shadow-soft-lg cursor-pointer"
            >
              🛑 BUKA & MATIKAN ALARM
            </Button>
          </div>
        </div>
      </Modal>

      {/* UNIFIED LOGOUT CONFIRMATION MODAL */}
      <Modal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        title="Konfirmasi Logout"
        subtitle="Apakah Anda yakin ingin keluar dari akun Re:PING?"
        maxWidth="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-xs text-text-secondary leading-relaxed">
            Sesi aktif Anda akan dihentikan dan Anda perlu masuk kembali untuk mengakses dashboard dan pengingat chat.
          </p>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
            <Button
              variant="secondary"
              onClick={() => setIsLogoutModalOpen(false)}
            >
              Batal
            </Button>
            <Button variant="danger" onClick={handleConfirmLogout}>
              <LogOut className="w-4 h-4 mr-1.5" />
              Keluar Sekarang
            </Button>
          </div>
        </div>
      </Modal>

      {/* Sidebar (Desktop Fixed + Mobile Drawer) */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogoutClick={() => setIsLogoutModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Header (Topbar) */}
        <Header
          title={title}
          subtitle={subtitle}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogoutClick={() => setIsLogoutModalOpen(true)}
        />

        {/* Content Container (Fluid max-w-1440px) */}
        <main className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 py-6 flex-1">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
};
