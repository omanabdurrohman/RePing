"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import {
  ReminderItem,
  REMINDERS_STORAGE_KEY,
  defaultReminders,
  getStoredReminders,
  saveStoredReminders,
  evaluateAlarms,
} from "@/lib/alarm-engine";
import { AdminMember } from "@/app/admins/page";
import { logActivity } from "@/lib/audit-logger";
import {
  Bell,
  Clock,
  CheckCircle2,
  Plus,
  RotateCcw,
  AlertCircle,
  Volume2,
  Calendar,
  Check,
  Trash2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

const ADMINS_STORAGE_KEY = "reping_admins";

export default function RemindersPage() {
  const [activeTab, setActiveTab] = useState("RINGING");
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);

  // UI States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add Form State
  const [formData, setFormData] = useState({
    title: "",
    admin: "",
    shiftDetail: "",
    time: "08:00",
    day: "Senin",
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Load reminders & admins
  useEffect(() => {
    const loadedReminders = getStoredReminders();
    setReminders(loadedReminders);

    try {
      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      if (savedAdmins) {
        const parsed = JSON.parse(savedAdmins);
        if (Array.isArray(parsed)) setAdmins(parsed);
      }
    } catch (e) {
      console.error("Error loading admins:", e);
    }
  }, []);

  // Poll reminders status every 2 seconds
  useEffect(() => {
    const update = () => {
      const { updatedList } = evaluateAlarms();
      setReminders(updatedList);
    };
    const interval = setInterval(update, 2000);
    return () => clearInterval(interval);
  }, []);

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter Reminders by Tab
  const filteredReminders = reminders.filter((item) => {
    if (activeTab === "RINGING") return item.status === "RINGING" || item.status === "ACKNOWLEDGED";
    if (activeTab === "UPCOMING") return item.status === "UPCOMING" || item.status === "SNOOZED";
    if (activeTab === "COMPLETED") return item.status === "COMPLETED";
    if (activeTab === "OVERDUE") return item.status === "OVERDUE";
    return true;
  });

  // Snooze Reminder Handler
  const handleSnooze = (remId: string, minutes: number) => {
    const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    let targetTitle = "";

    const updated = reminders.map((item) => {
      if (item.id === remId) {
        targetTitle = item.title;
        return {
          ...item,
          status: "SNOOZED" as const,
          snoozeUntil,
        };
      }
      return item;
    });

    saveStoredReminders(updated);
    setReminders(updated);

    logActivity({
      action: "UPDATE",
      module: "CHAT_SCHEDULE",
      description: `Pengingat '${targetTitle}' ditunda ${minutes} menit`,
      targetId: remId,
    });

    showToast(`Pengingat ditunda ${minutes} menit.`);
  };

  // Complete Reminder Handler
  const handleComplete = (remId: string) => {
    let targetTitle = "";

    const updated = reminders.map((item) => {
      if (item.id === remId) {
        targetTitle = item.title;
        return {
          ...item,
          status: "COMPLETED" as const,
        };
      }
      return item;
    });

    saveStoredReminders(updated);
    setReminders(updated);

    logActivity({
      action: "UPDATE",
      module: "CHAT_SCHEDULE",
      description: `Pengingat '${targetTitle}' diselesaikan`,
      targetId: remId,
    });

    showToast("Pengingat diselesaikan.");
  };

  // Delete Reminder Handler
  const handleDeleteReminder = (remId: string) => {
    let targetTitle = "";

    const updated = reminders.filter((item) => {
      if (item.id === remId) {
        targetTitle = item.title;
        return false;
      }
      return true;
    });

    saveStoredReminders(updated);
    setReminders(updated);

    logActivity({
      action: "DELETE",
      module: "CHAT_SCHEDULE",
      description: `Menghapus pengingat '${targetTitle}'`,
      targetId: remId,
    });

    showToast("Pengingat berhasil dihapus.");
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    const firstAdmin = admins.length > 0 ? admins[0].name : "Sarah Williams";
    setFormData({
      title: "Mulai Shift Balas Chat",
      admin: firstAdmin,
      shiftDetail: "Shift Pagi — Layanan Pelanggan (08:00–16:00)",
      time: "08:00",
      day: "Senin",
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  // Submit Save New Reminder
  const handleSaveNewReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormErrors({ title: "Judul pengingat wajib diisi." });
      return;
    }

    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `rem-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const newItem: ReminderItem = {
      id: newId,
      title: formData.title.trim(),
      admin: formData.admin.trim() || "Admin Re:Ping",
      shiftDetail: formData.shiftDetail.trim() || `Shift ${formData.time} WIB`,
      time: `${formData.time} WIB`,
      day: formData.day,
      triggerTime: new Date().toISOString(), // Immediate/upcoming
      status: "UPCOMING",
      category: "balas",
      createdAt: new Date().toISOString(),
    };

    const updated = [newItem, ...reminders];
    saveStoredReminders(updated);
    setReminders(updated);
    setIsAddModalOpen(false);

    logActivity({
      action: "CREATE",
      module: "CHAT_SCHEDULE",
      description: `Menambahkan pengingat baru '${formData.title.trim()}'`,
      targetId: newId,
    });

    showToast("Pengingat baru berhasil ditambahkan.");
  };

  // Counts for Tabs
  const countRinging = reminders.filter(
    (r) => r.status === "RINGING" || r.status === "ACKNOWLEDGED"
  ).length;
  const countUpcoming = reminders.filter(
    (r) => r.status === "UPCOMING" || r.status === "SNOOZED"
  ).length;
  const countCompleted = reminders.filter((r) => r.status === "COMPLETED").length;
  const countOverdue = reminders.filter((r) => r.status === "OVERDUE").length;

  return (
    <AppShell
      title="Pengingat Balas Chat (Sistem Alarm)"
      subtitle="Sistem Alarm Wajib Dibuka — Pengingat berbunyi sampai aplikasi Re:Ping dibuka oleh admin."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Control & Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Tabs
            options={[
              { id: "RINGING", label: "Aktif / Dikonfirmasi", count: countRinging },
              { id: "UPCOMING", label: "Akan Datang", count: countUpcoming },
              { id: "COMPLETED", label: "Selesai", count: countCompleted },
              { id: "OVERDUE", label: "Terlewat", count: countOverdue },
            ]}
            activeId={activeTab}
            onChange={setActiveTab}
          />

          <Button variant="primary" onClick={handleOpenAddModal}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Pengingat
          </Button>
        </div>

        {/* Reminders List or Empty State */}
        {filteredReminders.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredReminders.map((rem) => (
              <Card
                key={rem.id}
                hoverEffect
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-2xl text-text-primary shadow-soft-sm ${
                      rem.status === "RINGING"
                        ? "bg-status-danger text-white animate-bounce"
                        : rem.status === "ACKNOWLEDGED"
                        ? "bg-gradient-pink-lavender"
                        : "bg-gradient-peach-pink"
                    }`}
                  >
                    <Bell className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-text-primary">
                        {rem.title}
                      </h3>
                      {rem.status === "RINGING" && (
                        <Badge variant="danger" pulseDot>
                          ALARM AKTIF (RINGING)
                        </Badge>
                      )}
                      {rem.status === "ACKNOWLEDGED" && (
                        <Badge variant="mint" pulseDot>
                          Dikonfirmasi (App Dibuka)
                        </Badge>
                      )}
                      {rem.status === "SNOOZED" && (
                        <Badge variant="yellow">Ditunda</Badge>
                      )}
                      {rem.status === "COMPLETED" && (
                        <Badge variant="mint">Selesai</Badge>
                      )}
                      {rem.status === "OVERDUE" && (
                        <Badge variant="danger">Terlewat</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary mt-1">
                      <span className="flex items-center gap-1 font-semibold text-text-primary">
                        <Clock className="w-3.5 h-3.5 text-primary-dark" />
                        {rem.time}
                      </span>
                      <span>•</span>
                      <span>{rem.shiftDetail}</span>
                      <span>•</span>
                      <span>Hari: {rem.day}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-borderColor">
                  <div className="flex items-center gap-2">
                    <Avatar name={rem.admin} size="sm" />
                    <span className="text-xs font-bold text-text-primary">
                      {rem.admin}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Snooze options available AFTER app acknowledgement */}
                    {(rem.status === "ACKNOWLEDGED" || rem.status === "RINGING") && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSnooze(rem.id, 5)}
                          title="Tunda 5 Menit"
                          className="px-2 py-1 bg-background border border-borderColor rounded-xl text-[11px] font-bold text-text-secondary hover:text-text-primary hover:bg-white transition-colors"
                        >
                          +5m
                        </button>
                        <button
                          onClick={() => handleSnooze(rem.id, 15)}
                          title="Tunda 15 Menit"
                          className="px-2 py-1 bg-background border border-borderColor rounded-xl text-[11px] font-bold text-text-secondary hover:text-text-primary hover:bg-white transition-colors"
                        >
                          +15m
                        </button>
                      </div>
                    )}

                    {rem.status !== "COMPLETED" && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleComplete(rem.id)}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        Selesai
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteReminder(rem.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* Empty State */
          <Card className="flex flex-col items-center justify-center p-12 text-center gap-3 border-dashed">
            <Bell className="w-8 h-8 text-text-secondary opacity-50" />
            <div>
              <h4 className="text-base font-bold text-text-primary">
                Tidak ada pengingat dalam kategori ini.
              </h4>
              <p className="text-xs text-text-secondary mt-1">
                Seluruh alarm dan pengingat balas chat berjalan secara otomatis.
              </p>
            </div>
          </Card>
        )}

        {/* MODAL TAMBAH PENGINGAT */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Pengingat Shift Baru"
          subtitle="Buat pengingat alarm baru untuk shift balas chat."
        >
          <form onSubmit={handleSaveNewReminder} className="flex flex-col gap-4">
            <Input
              label="Judul Pengingat *"
              placeholder="Contoh: Mulai Shift Balas Chat Pagi"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              error={formErrors.title}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Admin Bertugas
              </label>
              <select
                value={formData.admin}
                onChange={(e) => setFormData({ ...formData, admin: e.target.value })}
                className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none"
              >
                {admins.map((a) => (
                  <option key={a.id} value={a.name}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Rincian Shift / Catatan"
              placeholder="Shift Pagi — Layanan Pelanggan"
              value={formData.shiftDetail}
              onChange={(e) => setFormData({ ...formData, shiftDetail: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                  Hari
                </label>
                <select
                  value={formData.day}
                  onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none"
                >
                  {["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                type="time"
                label="Jam Shift"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-borderColor">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsAddModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan Pengingat
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
