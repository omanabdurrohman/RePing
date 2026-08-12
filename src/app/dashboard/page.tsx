"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Clock,
  Users,
  Bell,
  MessageSquare,
  Activity,
  TrendingUp,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

import { getCurrentSession, getStoredAdmins, AuthUser, ADMINS_STORAGE_KEY, defaultAdminsList } from "@/lib/auth";
import { AUDIT_LOGS_STORAGE_KEY, defaultAuditLogs, AuditLogItem } from "@/lib/audit-logger";
import { REMINDERS_STORAGE_KEY, ReminderItem, defaultReminders } from "@/lib/alarm-engine";
import { findReplacementAdmin } from "@/lib/replacement-engine";
import { ScheduleItem } from "@/app/schedules/page";
import { ShiftItem } from "@/app/shifts/page";
import { LeaveItem } from "@/app/leave/page";
import { AdminMember } from "@/app/admins/page";

const SCHEDULES_STORAGE_KEY = "reping_chat_schedules";
const SHIFTS_STORAGE_KEY = "reping_shifts";
const LEAVES_STORAGE_KEY = "reping_leaves";

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [recentLogs, setRecentLogs] = useState<AuditLogItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [shifts, setShifts] = useState<ShiftItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  // Load all data from localStorage
  const loadDashboardData = () => {
    try {
      const session = getCurrentSession();
      setCurrentUser(session);

      const savedLogs = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
      setRecentLogs(savedLogs ? JSON.parse(savedLogs) : defaultAuditLogs);

      const savedSchedules = localStorage.getItem(SCHEDULES_STORAGE_KEY);
      setSchedules(savedSchedules ? JSON.parse(savedSchedules) : []);

      const savedReminders = localStorage.getItem(REMINDERS_STORAGE_KEY);
      setReminders(savedReminders ? JSON.parse(savedReminders) : defaultReminders);

      const savedShifts = localStorage.getItem(SHIFTS_STORAGE_KEY);
      setShifts(savedShifts ? JSON.parse(savedShifts) : []);

      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      setAdmins(savedAdmins ? JSON.parse(savedAdmins) : defaultAdminsList);

      const savedLeaves = localStorage.getItem(LEAVES_STORAGE_KEY);
      setLeaves(savedLeaves ? JSON.parse(savedLeaves) : []);

      setErrorState(null);
    } catch (e) {
      console.error("Dashboard data load error:", e);
      setErrorState("Data dashboard tidak dapat dimuat.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key &&
        [
          AUDIT_LOGS_STORAGE_KEY,
          SCHEDULES_STORAGE_KEY,
          REMINDERS_STORAGE_KEY,
          SHIFTS_STORAGE_KEY,
          ADMINS_STORAGE_KEY,
          LEAVES_STORAGE_KEY,
        ].includes(e.key)
      ) {
        loadDashboardData();
      }
    };
    window.addEventListener("storage", handleStorageChange);

    // Custom event listener for local same-tab updates
    const handleLocalUpdate = () => loadDashboardData();
    window.addEventListener("reping-data-updated", handleLocalUpdate);

    // Interval to refresh time-based logic (progress bars, current shift, etc) every 60s
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("reping-data-updated", handleLocalUpdate);
      clearInterval(interval);
    };
  }, []);

  // Time Helpers
  const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const currentDayName = dayNames[now.getDay()];

  // 1. JADWAL HARI INI
  const activeSchedulesToday = useMemo(() => {
    return schedules.filter((s) => s.status === "Aktif" && s.day === currentDayName);
  }, [schedules, currentDayName]);

  // 2 & 4. BALASAN TERJADWAL & PENGINGAT AKTIF
  const { totalScheduled, activeReminders, ringingReminders, completedReminders, overdueReminders } = useMemo(() => {
    const active = reminders.filter((r) => ["UPCOMING", "RINGING", "SNOOZED"].includes(r.status));
    const ringing = reminders.filter((r) => r.status === "RINGING");
    const completed = reminders.filter((r) => r.status === "COMPLETED");
    const overdue = reminders.filter((r) => r.status === "OVERDUE");
    return {
      totalScheduled: reminders.length, 
      activeReminders: active.length,
      ringingReminders: ringing.length,
      completedReminders: completed.length,
      overdueReminders: overdue.length,
    };
  }, [reminders]);

  // 3. ADMIN AKTIF
  const activeAdminsCount = useMemo(() => {
    return admins.filter((a) => a.status === "Aktif").length;
  }, [admins]);

  // 5. SHIFT AKTIF SAAT INI
  const activeShiftData = useMemo(() => {
    const currentMins = now.getHours() * 60 + now.getMinutes();
    let currentShift: ShiftItem | null = null;
    let progress = 0;
    let minsRemaining = 0;

    for (const shift of shifts) {
      if (shift.status === "Nonaktif") continue;
      const [startH, startM] = shift.jamMulai.split(":").map(Number);
      const [endH, endM] = shift.jamSelesai.split(":").map(Number);
      const startMins = startH * 60 + startM;
      let endMins = endH * 60 + endM;
      
      // Handle overnight shift
      if (endMins <= startMins) endMins += 24 * 60;
      
      let checkCurrentMins = currentMins;
      if (currentMins < startMins && endMins > 24 * 60) checkCurrentMins += 24 * 60;

      if (checkCurrentMins >= startMins && checkCurrentMins <= endMins) {
        currentShift = shift;
        const totalDuration = endMins - startMins;
        const elapsed = checkCurrentMins - startMins;
        progress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
        minsRemaining = endMins - checkCurrentMins;
        break;
      }
    }

    if (!currentShift) return null;

    // Check Leave & Replacement
    const primaryAdmin = admins.find((a) => a.id === currentShift?.adminId);
    let actualAdminName = primaryAdmin ? primaryAdmin.name : "Admin Tidak Diketahui";
    
    // Format YYYY-MM-DD
    const todayStr = now.toISOString().split("T")[0];
    const isOnLeave = leaves.some(
      (l) => l.adminId === currentShift?.adminId && l.status === "Aktif" && l.tanggalMulai <= todayStr && l.tanggalSelesai >= todayStr
    );

    let isReplaced = false;

    if (currentShift.adminId) {
       const replacementInfo = findReplacementAdmin(currentShift.adminId, todayStr, admins, leaves);
       if (replacementInfo.replacementAdminName && replacementInfo.replacementAdminName !== actualAdminName) {
         actualAdminName = replacementInfo.replacementAdminName;
         isReplaced = true;
       }
    }

    return {
      shift: currentShift,
      actualAdminName,
      isOnLeave,
      isReplaced,
      progress: Math.round(progress),
      remainingTime: `${Math.floor(minsRemaining / 60)}j ${minsRemaining % 60}m`,
    };
  }, [shifts, now, admins, leaves]);

  // 6. JADWAL TERDEKAT
  const upcomingSchedules = useMemo(() => {
    const currentMins = now.getHours() * 60 + now.getMinutes();
    
    // Sort active schedules today by time
    let upcoming = activeSchedulesToday.filter((s) => {
      const [sh, sm] = s.startTime.split(":").map(Number);
      return (sh * 60 + sm) >= currentMins;
    }).sort((a, b) => {
      const [ah, am] = a.startTime.split(":").map(Number);
      const [bh, bm] = b.startTime.split(":").map(Number);
      return (ah * 60 + am) - (bh * 60 + bm);
    });

    // If none today, find tomorrow's (simplified fallback to first sorted overall)
    if (upcoming.length === 0 && schedules.length > 0) {
       upcoming = schedules.filter(s => s.status === "Aktif").sort((a, b) => {
         const [ah, am] = a.startTime.split(":").map(Number);
         const [bh, bm] = b.startTime.split(":").map(Number);
         return (ah * 60 + am) - (bh * 60 + bm);
       });
    }
    
    return upcoming.slice(0, 4);
  }, [activeSchedulesToday, schedules, now]);

  // Relative Time Formatter
  const getRelativeTime = (isoString: string) => {
    const timeMs = new Date(isoString).getTime();
    const diffMs = now.getTime() - timeMs;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit yang lalu`;
    if (diffHours < 24) return `${diffHours} jam yang lalu`;
    if (diffDays === 1) return "Kemarin";
    return new Date(isoString).toLocaleDateString("id-ID", { day: '2-digit', month: 'short' });
  };


  if (isLoading) {
    return (
      <AppShell title="Dashboard">
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
          <Loader2 className="w-8 h-8 text-primary-dark animate-spin" />
          <span className="text-xs font-bold text-text-secondary">Memuat data aktual dashboard...</span>
        </div>
      </AppShell>
    );
  }

  if (errorState) {
    return (
      <AppShell title="Dashboard">
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-status-danger">
          <AlertCircle className="w-8 h-8" />
          <span className="text-xs font-bold">{errorState}</span>
        </div>
      </AppShell>
    );
  }

  const firstName = currentUser?.nama?.split(" ")[0] || "User";
  const greetingSubtitle = `Selamat pagi, ${firstName} 👋 Pantau status seluruh shift dan pengingat hari ini.`;

  return (
    <AppShell
      title="Dashboard"
      subtitle={greetingSubtitle}
    >
      <div className="flex flex-col gap-6">
        {/* 1. STATISTIC CARDS (4 Horizontal Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Jadwal Hari Ini */}
          <Link href="/calendar" className="bg-white border border-borderColor rounded-2xl p-5 shadow-soft-sm hover:shadow-soft-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
                Jadwal Hari Ini
              </span>
              <div className="p-2.5 rounded-2xl bg-primary/10 text-primary-dark group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-text-primary tracking-tight">{activeSchedulesToday.length}</span>
              <span className="text-xs font-bold text-text-secondary">Jadwal</span>
            </div>
            <p className="text-[11px] font-medium text-text-secondary">
              Berlaku dan aktif hari ini
            </p>
          </Link>

          {/* Card 2: Balasan Terjadwal */}
          <Link href="/schedules" className="bg-white border border-borderColor rounded-2xl p-5 shadow-soft-sm hover:shadow-soft-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
                Balasan Terjadwal
              </span>
              <div className="p-2.5 rounded-2xl bg-softBlue/20 text-[#2B6CB0] group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-text-primary tracking-tight">{totalScheduled}</span>
              <span className="text-xs font-bold text-text-secondary">Total</span>
            </div>
            <p className="text-[11px] font-medium text-text-secondary">
              Riwayat dan jadwal pengingat
            </p>
          </Link>

          {/* Card 3: Admin Aktif */}
          <Link href="/admins" className="bg-white border border-borderColor rounded-2xl p-5 shadow-soft-sm hover:shadow-soft-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer block">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
                Admin Aktif
              </span>
              <div className="p-2.5 rounded-2xl bg-mint/20 text-[#276749] group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-text-primary tracking-tight">{activeAdminsCount}</span>
              <span className="text-xs font-bold text-text-secondary">Admin</span>
            </div>
            <p className="text-[11px] font-medium text-text-secondary">
              Status aktif dalam sistem
            </p>
          </Link>

          {/* Card 4: Pengingat Aktif */}
          <Link href="/reminders" className="bg-white border border-borderColor rounded-2xl p-5 shadow-soft-sm hover:shadow-soft-md transition-all duration-200 flex flex-col justify-between gap-3 group cursor-pointer block relative">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
                Pengingat Aktif
              </span>
              <div className={`p-2.5 rounded-2xl transition-transform group-hover:scale-110 ${ringingReminders > 0 ? "bg-status-danger/20 text-status-danger animate-pulse" : "bg-softYellow/30 text-[#B7791F]"}`}>
                <Bell className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-text-primary tracking-tight">{activeReminders}</span>
              <span className="text-xs font-bold text-text-secondary">Pengingat</span>
            </div>
            <p className="text-[11px] font-medium text-text-secondary">
              {ringingReminders > 0 ? (
                <span className="text-status-danger font-bold uppercase">{ringingReminders} Ringing!</span>
              ) : (
                "Perlu perhatian shift mendatang"
              )}
            </p>
          </Link>
        </div>

        {/* 2. MAIN CONTENT GRID (SHIFT AKTIF & JADWAL TERDEKAT) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COL (2 cols): SHIFT AKTIF SAAT INI */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Shift Aktif Saat Ini Card */}
            <Card className="bg-white border border-borderColor rounded-2xl p-6 shadow-soft-sm flex flex-col gap-5 relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${activeShiftData ? "bg-status-success animate-ping" : "bg-text-muted"}`} />
                  <h3 className="text-base font-extrabold text-text-primary">
                    Shift Aktif Saat Ini
                  </h3>
                </div>
                <Badge variant={activeShiftData ? "mint" : "gray"} pulseDot={!!activeShiftData} className="text-xs px-3 py-1 font-extrabold">
                  {activeShiftData ? "Sedang Bertugas" : "Tidak Ada Shift"}
                </Badge>
              </div>

              {activeShiftData ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-background p-4 rounded-2xl border border-borderColor">
                    <div className="flex items-center gap-3.5">
                      <Avatar name={activeShiftData.actualAdminName} status="online" size="lg" />
                      <div className="flex flex-col">
                        <h4 className="text-base font-extrabold text-text-primary">
                          {activeShiftData.actualAdminName}
                        </h4>
                        <p className="text-xs font-bold text-primary-dark mt-0.5">
                          {activeShiftData.shift.namaShift}
                        </p>
                        <span className="text-[11px] text-text-secondary font-medium mt-0.5">
                          {activeShiftData.isReplaced 
                            ? <span className="text-status-warning font-bold">(Pengganti karena admin utama cuti/libur)</span>
                            : "Admin utama bertugas"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:items-end text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-borderColor w-full sm:w-auto">
                      <span className="text-[11px] uppercase font-extrabold text-text-secondary tracking-wider">
                        Waktu Shift
                      </span>
                      <span className="text-sm font-black text-text-primary mt-0.5">
                        {activeShiftData.shift.jamMulai} — {activeShiftData.shift.jamSelesai} WIB
                      </span>
                      <span className="text-[11px] font-bold text-status-warning mt-1 bg-softYellow/30 px-2 py-0.5 rounded-md">
                        Jam Balas Berakhir: {activeShiftData.shift.jamSelesai} WIB
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar Shift */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="flex justify-between text-xs font-bold text-text-secondary">
                      <span>Progres Waktu Shift</span>
                      <span className="text-primary-dark font-extrabold">{activeShiftData.progress}% Selesai (Sisa {activeShiftData.remainingTime})</span>
                    </div>
                    <div className="w-full h-2.5 bg-background rounded-full overflow-hidden border border-borderColor">
                      <div className="h-full bg-gradient-pink-lavender rounded-full transition-all duration-500" style={{ width: `${activeShiftData.progress}%` }} />
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-8 text-center text-text-secondary bg-background rounded-2xl border border-borderColor border-dashed">
                  <p className="text-xs font-bold">Belum ada shift yang sedang berlangsung saat ini.</p>
                </div>
              )}
            </Card>

            {/* JADWAL TERDEKAT */}
            <Card className="bg-white border border-borderColor rounded-2xl p-6 shadow-soft-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div>
                  <h3 className="text-base font-extrabold text-text-primary">
                    Jadwal Terdekat
                  </h3>
                  <p className="text-xs text-text-secondary font-medium mt-0.5">
                    Daftar antrean jadwal balas chat berikutnya
                  </p>
                </div>
                <Link
                  href="/schedules"
                  className="text-xs font-extrabold text-primary-dark hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {upcomingSchedules.length > 0 ? upcomingSchedules.map((schedule) => (
                  <div key={schedule.id} className="p-3.5 bg-background border border-borderColor rounded-2xl flex items-center justify-between hover:bg-white hover:shadow-soft-sm transition-all">
                    <div className="flex items-center gap-3.5">
                      <div className="px-3 py-1.5 bg-primary/10 text-primary-dark rounded-xl text-xs font-black shrink-0">
                        {schedule.startTime} WIB
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-text-primary">
                          {schedule.shiftName}
                        </h4>
                        <p className="text-[11px] text-text-secondary font-medium">
                          Oleh: <strong className="text-text-primary font-bold">{schedule.admin}</strong> • {schedule.day}
                        </p>
                      </div>
                    </div>
                    <Badge variant="mint" className="text-[10px] font-extrabold px-2.5">
                      Tersedia
                    </Badge>
                  </div>
                )) : (
                  <div className="p-6 text-center text-text-secondary">
                    <p className="text-xs font-bold">Belum ada jadwal terdekat untuk saat ini.</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* RIGHT COL (1 col): RINGKASAN MINGGUAN & AKTIVITAS TERBARU */}
          <div className="flex flex-col gap-6">
            {/* RINGKASAN MINGGUAN */}
            <Card className="bg-white border border-borderColor rounded-2xl p-6 shadow-soft-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div>
                  <h3 className="text-base font-extrabold text-text-primary">
                    Ringkasan Sistem
                  </h3>
                  <p className="text-xs text-text-secondary font-medium mt-0.5">
                    Statistik ketepatan balas pengingat
                  </p>
                </div>
                <div className="p-2 bg-primary/10 rounded-xl text-primary-dark">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>

              {/* Progress Metrics */}
              <div className="flex flex-col gap-3.5">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-text-secondary">Balasan Terjadwal (Total)</span>
                    <span className="text-text-primary font-black">{totalScheduled} Pesan</span>
                  </div>
                  <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                    <div className="h-full bg-softBlue rounded-full w-[100%]" />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-text-secondary">Selesai Tepat Waktu</span>
                    <span className="text-status-success font-black">{completedReminders}</span>
                  </div>
                  <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                    <div className="h-full bg-status-success rounded-full transition-all" style={{ width: totalScheduled ? `${(completedReminders / totalScheduled) * 100}%` : '0%' }} />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-text-secondary">Terlambat (Overdue)</span>
                    <span className="text-status-danger font-black">{overdueReminders}</span>
                  </div>
                  <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                    <div className="h-full bg-status-danger rounded-full transition-all" style={{ width: totalScheduled ? `${(overdueReminders / totalScheduled) * 100}%` : '0%' }} />
                  </div>
                </div>
              </div>
            </Card>

            {/* AKTIVITAS TERBARU */}
            <Card className="bg-white border border-borderColor rounded-2xl p-6 shadow-soft-sm flex flex-col gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-borderColor">
                <div>
                  <h3 className="text-base font-extrabold text-text-primary">
                    Aktivitas Terbaru
                  </h3>
                  <p className="text-xs text-text-secondary font-medium mt-0.5">
                    Audit log aktivitas tim terkini
                  </p>
                </div>
                <Link
                  href="/activity"
                  className="p-1.5 hover:bg-background rounded-xl text-text-secondary hover:text-primary-dark transition-colors cursor-pointer"
                >
                  <Activity className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                {recentLogs.length > 0 ? recentLogs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-2.5 hover:bg-background rounded-2xl transition-colors">
                    <Avatar name={log.userName} size="sm" />
                    <div className="flex flex-col text-left flex-1 min-w-0">
                      <p className="text-xs font-bold text-text-primary truncate">
                        {log.userName}
                      </p>
                      <p className="text-[11px] text-text-secondary line-clamp-2 mt-0.5">
                        {log.description}
                      </p>
                      <span className="text-[9px] font-semibold text-text-muted mt-1">
                        {getRelativeTime(log.timestamp)}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="py-6 text-center text-text-secondary">
                    <p className="text-xs font-bold">Belum ada aktivitas terbaru.</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
