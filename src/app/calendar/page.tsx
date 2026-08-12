"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { ScheduleItem } from "@/app/schedules/page";
import { AdminMember } from "@/app/admins/page";
import { LeaveItem } from "@/app/leave/page";
import { findReplacementAdmin } from "@/lib/replacement-engine";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  UserCheck,
  Palmtree,
  MessageSquare,
  AlertCircle,
  X,
  RotateCcw,
  UserX,
  ArrowRight,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isToday,
  isSameDay,
  getDay,
} from "date-fns";
import { id } from "date-fns/locale";

const SCHEDULES_STORAGE_KEY = "reping_chat_schedules";
const LEAVES_STORAGE_KEY = "reping_leaves";
const ADMINS_STORAGE_KEY = "reping_admins";

interface CalendarEvent {
  id: string;
  title: string;
  admin: string;
  time: string;
  type: "balas" | "cuti" | "libur" | "pengganti";
  replacement?: string | null;
  reason?: string | null;
  status?: string;
}

export default function CalendarPage() {
  // Dates State
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 11)); // August 2026
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 7, 11));
  const [activeTab, setActiveTab] = useState("month");

  // Data State read from localStorage
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);

  // Detail Modal State
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Read schedules, leaves, & admins from localStorage
  useEffect(() => {
    try {
      const savedSchedules = localStorage.getItem(SCHEDULES_STORAGE_KEY);
      if (savedSchedules) {
        const parsed = JSON.parse(savedSchedules);
        if (Array.isArray(parsed)) {
          setSchedules(parsed);
        }
      }

      const savedLeaves = localStorage.getItem(LEAVES_STORAGE_KEY);
      if (savedLeaves) {
        const parsedLeaves = JSON.parse(savedLeaves);
        if (Array.isArray(parsedLeaves)) {
          setLeaves(parsedLeaves);
        }
      }

      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      if (savedAdmins) {
        const parsedAdmins = JSON.parse(savedAdmins);
        if (Array.isArray(parsedAdmins)) {
          setAdmins(parsedAdmins);
        }
      }
    } catch (e) {
      console.error("Error loading calendar data from localStorage:", e);
    }
  }, []);

  // Helper to get Admin Name by ID
  const getAdminName = (adminId: string): string => {
    const found = admins.find((a) => a.id === adminId);
    return found ? found.name : "Admin";
  };

  // Days in current active month
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Map JS getDay() (0=Minggu, 1=Senin, ...) to Indonesian Day Name
  const getIndonesianDayName = (date: Date): string => {
    const dayNum = getDay(date);
    const map: { [key: number]: string } = {
      0: "Minggu",
      1: "Senin",
      2: "Selasa",
      3: "Rabu",
      4: "Kamis",
      5: "Jumat",
      6: "Sabtu",
    };
    return map[dayNum] || "Senin";
  };

  // Get Events for a specific Date
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    const dayName = getIndonesianDayName(date);
    const formattedDateStr = format(date, "yyyy-MM-dd");

    const events: CalendarEvent[] = [];

    // 1. Add active schedules matching day name
    const matchingSchedules = schedules.filter(
      (s) => s.day === dayName && s.status === "Aktif"
    );

    matchingSchedules.forEach((s) => {
      const matchedAdmin = admins.find(
        (a) => a.name.toLowerCase() === s.admin.toLowerCase()
      );
      const adminId = matchedAdmin ? matchedAdmin.id : s.admin;

      // Compute calculated replacement
      const rep = findReplacementAdmin(
        adminId,
        formattedDateStr,
        admins,
        leaves
      );

      events.push({
        id: `s-${s.id}`,
        title: s.shiftName || `Shift ${s.admin}`,
        admin: s.admin,
        time: `${s.startTime}–${s.endTime}`,
        type: rep.isOriginalAvailable ? "balas" : "pengganti",
        replacement: rep.replacementAdminName,
        reason: rep.reason,
        status: rep.status,
      });
    });

    // 2. Add active leaves/holidays matching date range
    const activeLeaves = leaves.filter(
      (l) =>
        l.status === "Aktif" &&
        formattedDateStr >= l.tanggalMulai &&
        formattedDateStr <= l.tanggalSelesai
    );

    activeLeaves.forEach((l) => {
      const adminName = getAdminName(l.adminId);
      events.push({
        id: `l-${l.id}`,
        title: `${l.alasan || l.jenis} — ${adminName}`,
        admin: adminName,
        time: "Seharian",
        type: l.jenis === "Cuti" ? "cuti" : "libur",
        reason: l.alasan,
      });
    });

    return events;
  };

  // Click on date cell
  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setIsDetailOpen(true);
  };

  // Jump to Today button handler
  const handleGoToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // Next & Prev Month Handlers
  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  // Event Badge Styles
  const eventBadgeColors = {
    balas: "bg-primary/30 text-primary-dark border border-primary/50",
    cuti: "bg-softYellow/50 text-[#8C6400] border border-softYellow",
    libur: "bg-lavender/40 text-[#5438AC] border border-lavender",
    pengganti: "bg-softBlue/40 text-[#1E56A0] border border-softBlue",
  };

  // Selected date events
  const selectedDateEvents = getEventsForDate(selectedDate);
  const selectedDayName = getIndonesianDayName(selectedDate);

  // Total events in current month
  const totalMonthEvents = daysInMonth.reduce(
    (acc, day) => acc + getEventsForDate(day).length,
    0
  );

  return (
    <AppShell
      title="Kalender Jadwal Balas Chat"
      subtitle="Lihat seluruh jadwal balas chat, cuti, libur, dan admin pengganti dalam satu kalender."
    >
      <div className="flex flex-col gap-6">
        {/* Top Navigation & Controls Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Tabs
              options={[
                { id: "month", label: "Bulan" },
                { id: "week", label: "Minggu" },
                { id: "day", label: "Hari" },
              ]}
              activeId={activeTab}
              onChange={setActiveTab}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={handleGoToToday}
              className="text-xs font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Hari Ini
            </Button>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2 bg-white border border-borderColor rounded-2xl p-1 shadow-soft-sm">
              <button
                onClick={handlePrevMonth}
                title="Bulan Sebelumnya"
                className="p-2 hover:bg-background rounded-xl text-text-secondary hover:text-text-primary transition-colors min-touch-target"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-extrabold px-3 text-text-primary min-w-[120px] text-center">
                {format(currentDate, "MMMM yyyy", { locale: id })}
              </span>
              <button
                onClick={handleNextMonth}
                title="Bulan Berikutnya"
                className="p-2 hover:bg-background rounded-xl text-text-secondary hover:text-text-primary transition-colors min-touch-target"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <Button
              variant="primary"
              onClick={() => (window.location.href = "/schedules")}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Tambah Jadwal
            </Button>
          </div>
        </div>

        {/* Event Legend Panel */}
        <Card className="py-3 px-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold">
          <span className="text-text-secondary uppercase text-[10px] font-extrabold tracking-wider">
            Keterangan Event:
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary" />
              <span>Pink: Jadwal Balas Chat</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-softYellow" />
              <span>Kuning: Cuti Admin</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-lavender" />
              <span>Ungu: Libur Nasional</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-softBlue" />
              <span>Biru: Admin Pengganti</span>
            </div>
          </div>
        </Card>

        {/* Month View Grid */}
        <Card className="p-4 sm:p-6 flex flex-col gap-4 overflow-x-auto">
          {/* Month Day Headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-extrabold text-text-secondary border-b border-borderColor pb-3 min-w-[600px]">
            <span>SEN</span>
            <span>SEL</span>
            <span>RAB</span>
            <span>KAM</span>
            <span>JUM</span>
            <span>SAB</span>
            <span>MIG</span>
          </div>

          {/* Days Grid */}
          {totalMonthEvents === 0 ? (
            <div className="p-8 text-center text-xs text-text-secondary flex flex-col items-center gap-2">
              <AlertCircle className="w-6 h-6 text-status-warning" />
              <span>Tidak ada jadwal pada bulan ini.</span>
            </div>
          ) : null}

          <div className="grid grid-cols-7 gap-2 min-w-[600px]">
            {daysInMonth.map((day, idx) => {
              const dayEvents = getEventsForDate(day);
              const isSelected = isSameDay(day, selectedDate);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={idx}
                  onClick={() => handleDateClick(day)}
                  className={`min-h-[105px] p-2 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-primary-dark bg-primary/10 shadow-soft-sm scale-[1.01]"
                      : "border-borderColor/70 bg-white hover:bg-background"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                        isCurrentDay
                          ? "bg-primary-dark text-white shadow-soft-sm"
                          : "text-text-primary"
                      }`}
                    >
                      {format(day, "d")}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-bold text-text-secondary bg-background px-1.5 py-0.5 rounded-full border border-borderColor">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  {/* Event Chips */}
                  <div className="flex flex-col gap-1 mt-1.5">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg truncate ${
                          eventBadgeColors[ev.type]
                        }`}
                      >
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* DETAIL MODAL UNTUK TANGGAL YANG DIPILIH */}
        <Modal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          title={`Jadwal: ${selectedDayName}, ${format(
            selectedDate,
            "d MMMM yyyy",
            { locale: id }
          )}`}
          subtitle="Rincian seluruh admin bertugas, cuti, libur, dan admin pengganti."
          maxWidth="md"
        >
          <div className="flex flex-col gap-4">
            {selectedDateEvents.length > 0 ? (
              <div className="flex flex-col gap-3">
                {selectedDateEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3.5 bg-background border border-borderColor rounded-2xl flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant={ev.type === "balas" ? "mint" : ev.type === "cuti" ? "yellow" : ev.type === "libur" ? "lavender" : "blue"}>
                          {ev.type === "balas"
                            ? "Balas Chat"
                            : ev.type === "cuti"
                            ? "Cuti Admin"
                            : ev.type === "libur"
                            ? "Libur Nasional"
                            : "Digantikan"}
                        </Badge>
                        <span className="text-xs font-extrabold text-text-primary">
                          {ev.title}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-text-secondary flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary-dark" />
                        {ev.time}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between pt-2 border-t border-borderColor/60 text-xs gap-2">
                      <div className="flex items-center gap-2">
                        <Avatar name={ev.admin} size="sm" />
                        <div className="flex flex-col">
                          <span className="font-bold text-text-primary">
                            Admin Utama: {ev.admin}
                          </span>
                          {ev.reason && (
                            <span className="text-[10px] text-text-secondary">
                              Alasan: {ev.reason}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Display Replacement Info */}
                      {ev.type === "pengganti" && (
                        <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-borderColor shadow-soft-sm">
                          <ArrowRight className="w-3.5 h-3.5 text-primary-dark" />
                          {ev.replacement ? (
                            <div className="flex items-center gap-1.5 text-status-success font-bold">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Pengganti: {ev.replacement}</span>
                            </div>
                          ) : (
                            <span className="text-status-danger font-bold text-[11px]">
                              Tidak ada admin pengganti tersedia
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State Tanggal */
              <div className="p-8 text-center flex flex-col items-center justify-center gap-3 bg-background border border-dashed border-borderColor rounded-2xl">
                <CalendarIcon className="w-8 h-8 text-text-secondary opacity-50" />
                <div>
                  <h4 className="text-xs font-bold text-text-primary">
                    Belum ada jadwal pada tanggal ini.
                  </h4>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Tidak ada jadwal balas chat atau cuti pada {selectedDayName},{" "}
                    {format(selectedDate, "d MMMM yyyy", { locale: id })}.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setIsDetailOpen(false)}>
                Tutup
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
