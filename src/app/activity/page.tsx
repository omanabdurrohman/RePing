"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  AuditLogItem,
  AUDIT_LOGS_STORAGE_KEY,
  defaultAuditLogs,
} from "@/lib/audit-logger";
import { Activity, Clock, User, Tag, FileText, CheckCircle2, X, Filter } from "lucide-react";
import { format, isToday, subDays, parseISO } from "date-fns";
import { id } from "date-fns/locale";

export default function ActivityPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("Semua");
  const [moduleFilter, setModuleFilter] = useState<string>("Semua");
  const [dateFilter, setDateFilter] = useState<string>("Semua");

  // Selected Log for Detail Modal
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  // Load audit logs from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setLogs(parsed);
          return;
        }
      }
      // Seed ONLY if key does not exist yet
      setLogs(defaultAuditLogs);
      localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(defaultAuditLogs));
    } catch (e) {
      console.error("Error reading reping_audit_logs:", e);
      setLogs(defaultAuditLogs);
    }
  }, []);

  // Format Helper for timestamp
  const formatLogTime = (isoString: string) => {
    try {
      const date = parseISO(isoString);
      if (isToday(date)) {
        return `Hari Ini • ${format(date, "HH:mm")} WIB`;
      }
      return format(date, "d MMMM yyyy • HH:mm", { locale: id }) + " WIB";
    } catch (e) {
      return isoString;
    }
  };

  // Filter & Search Logic
  const filteredLogs = logs.filter((log) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      log.userName.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.module.toLowerCase().includes(query) ||
      log.description.toLowerCase().includes(query);

    const matchesAction =
      actionFilter === "Semua" || log.action === actionFilter;

    const matchesModule =
      moduleFilter === "Semua" || log.module === moduleFilter;

    // Date Filter Logic
    let matchesDate = true;
    if (dateFilter !== "Semua") {
      try {
        const logDate = parseISO(log.timestamp);
        const now = new Date();
        if (dateFilter === "today") {
          matchesDate = isToday(logDate);
        } else if (dateFilter === "7days") {
          matchesDate = logDate >= subDays(now, 7);
        } else if (dateFilter === "30days") {
          matchesDate = logDate >= subDays(now, 30);
        }
      } catch (e) {
        matchesDate = true;
      }
    }

    return matchesSearch && matchesAction && matchesModule && matchesDate;
  });

  // Color Mapping for Module Badges
  const moduleBadgeVariants: { [key: string]: any } = {
    ADMIN: "lavender",
    CHAT_SCHEDULE: "mint",
    SHIFT: "blue",
    LEAVE: "yellow",
    REPLACEMENT: "peach",
    SETTINGS: "default",
    PROFILE: "default",
  };

  const actionBadgeVariants: { [key: string]: any } = {
    CREATE: "mint",
    UPDATE: "lavender",
    DELETE: "danger",
    ACTIVATE: "mint",
    DEACTIVATE: "peach",
    LOGIN: "default",
    LOGOUT: "default",
  };

  return (
    <AppShell
      title="Aktivitas & Audit Log"
      subtitle="Jejak audit lengkap perubahan jadwal, pengajuan cuti, dan aksi otomatis sistem Re:Ping."
    >
      <div className="flex flex-col gap-6">
        {/* Top Control Bar & Filters */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aktivitas, user, deskripsi..."
              />
            </div>

            {/* Filter Action */}
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Action</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="ACTIVATE">ACTIVATE</option>
              <option value="DEACTIVATE">DEACTIVATE</option>
            </select>

            {/* Filter Module */}
            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Modul</option>
              <option value="ADMIN">Kelola Admin</option>
              <option value="CHAT_SCHEDULE">Jadwal Balas Chat</option>
              <option value="SHIFT">Jadwal Shift</option>
              <option value="LEAVE">Libur & Cuti</option>
              <option value="REPLACEMENT">Admin Pengganti</option>
            </select>

            {/* Filter Date */}
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Waktu</option>
              <option value="today">Hari Ini</option>
              <option value="7days">7 Hari Terakhir</option>
              <option value="30days">30 Hari Terakhir</option>
            </select>
          </div>

          <Badge variant="default" dot>Audit Log Realtime</Badge>
        </div>

        {/* Log Timeline List or Empty State */}
        <Card className="p-6">
          {filteredLogs.length > 0 ? (
            <div className="relative pl-6 border-l-2 border-borderColor/80 flex flex-col gap-6 my-2">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className="relative flex items-start justify-between cursor-pointer group hover:bg-background p-2.5 rounded-2xl transition-colors"
                >
                  {/* Timeline Bullet Dot */}
                  <div
                    className={`absolute -left-[35px] top-3 p-1 rounded-full text-white shadow-soft-sm transition-transform group-hover:scale-110 ${
                      log.action === "DELETE"
                        ? "bg-status-danger"
                        : log.action === "CREATE"
                        ? "bg-status-success"
                        : "bg-primary-dark"
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex flex-col gap-1 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-text-primary">
                        {log.userName}
                      </span>
                      <Badge
                        variant={actionBadgeVariants[log.action] || "default"}
                        className="text-[10px]"
                      >
                        {log.action}
                      </Badge>
                      <Badge
                        variant={moduleBadgeVariants[log.module] || "default"}
                        className="text-[10px]"
                      >
                        {log.module}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-text-primary">
                      {log.description}
                    </p>
                    <span className="text-[11px] text-text-secondary">
                      {formatLogTime(log.timestamp)}
                    </span>
                  </div>

                  <Button size="sm" variant="secondary" className="shrink-0">
                    Detail
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
              <Activity className="w-8 h-8 text-text-secondary opacity-50" />
              <div>
                <h4 className="text-base font-bold text-text-primary">
                  Data aktivitas tidak ditemukan.
                </h4>
                <p className="text-xs text-text-secondary mt-1">
                  Tidak ada catatan audit log yang sesuai dengan filter atau kata kunci pencarian kamu.
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* MODAL DETAIL AUDIT LOG */}
        <Modal
          isOpen={!!selectedLog}
          onClose={() => setSelectedLog(null)}
          title="Rincian Audit Log Aktivitas"
          subtitle="Detail lengkap rekaman audit sistem Re:Ping."
          maxWidth="md"
        >
          {selectedLog && (
            <div className="flex flex-col gap-4 text-xs">
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">ID Audit Log</span>
                <span className="font-extrabold text-text-primary font-mono">{selectedLog.id}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Waktu Eksekusi</span>
                <span className="font-bold text-text-primary">{formatLogTime(selectedLog.timestamp)}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Pengguna / Eksekutor</span>
                <span className="font-bold text-text-primary">{selectedLog.userName}</span>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Jenis Action</span>
                <Badge variant={actionBadgeVariants[selectedLog.action] || "default"}>
                  {selectedLog.action}
                </Badge>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Modul Terkait</span>
                <Badge variant={moduleBadgeVariants[selectedLog.module] || "default"}>
                  {selectedLog.module}
                </Badge>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Target Item ID</span>
                <span className="font-mono font-bold text-text-primary">{selectedLog.targetId || "-"}</span>
              </div>

              <div className="flex flex-col gap-1 py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Deskripsi Aktivitas</span>
                <span className="font-semibold text-text-primary bg-background p-2.5 rounded-xl border border-borderColor mt-1">
                  {selectedLog.description}
                </span>
              </div>

              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary font-semibold">Status Aksi</span>
                <Badge variant="mint" pulseDot>
                  {selectedLog.status}
                </Badge>
              </div>

              <div className="flex items-center justify-end pt-2">
                <Button variant="secondary" onClick={() => setSelectedLog(null)}>
                  Tutup Detail
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </AppShell>
  );
}
