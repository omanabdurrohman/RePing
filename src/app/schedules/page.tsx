"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { AdminMember } from "@/app/admins/page";
import { LeaveItem } from "@/app/leave/page";
import { findReplacementAdmin } from "@/lib/replacement-engine";
import { logActivity } from "@/lib/audit-logger";
import {
  Plus,
  MoreVertical,
  Edit2,
  Copy,
  Trash2,
  Filter,
  Clock,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ToggleLeft,
  ToggleRight,
  X,
  UserCheck,
  UserX,
} from "lucide-react";

export interface ScheduleItem {
  id: string;
  admin: string;
  day: string;
  startTime: string;
  endTime: string;
  shiftName: string;
  status: "Aktif" | "Nonaktif";
  repeat: string;
}

const STORAGE_KEY = "reping_chat_schedules";
const ADMINS_STORAGE_KEY = "reping_admins";
const LEAVES_STORAGE_KEY = "reping_leaves";

const defaultSchedules: ScheduleItem[] = [
  {
    id: "sched-seed-1",
    admin: "Sarah Williams",
    day: "Senin",
    startTime: "08:00",
    endTime: "16:00",
    shiftName: "Shift Pagi — Layanan Pelanggan",
    status: "Aktif",
    repeat: "Setiap Hari",
  },
  {
    id: "sched-seed-2",
    admin: "Michael Chen",
    day: "Selasa",
    startTime: "10:00",
    endTime: "18:00",
    shiftName: "Shift Siang — Pesan Utama",
    status: "Aktif",
    repeat: "Senin – Jumat",
  },
  {
    id: "sched-seed-3",
    admin: "Jessica Tan",
    day: "Rabu",
    startTime: "14:00",
    endTime: "22:00",
    shiftName: "Shift Sore — Respons Cepat",
    status: "Nonaktif",
    repeat: "Setiap Hari",
  },
  {
    id: "sched-seed-4",
    admin: "David Kim",
    day: "Kamis",
    startTime: "18:00",
    endTime: "24:00",
    shiftName: "Shift Malam — Pertanyaan Umum",
    status: "Aktif",
    repeat: "Mingguan",
  },
];

const DAYS_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export default function SchedulesPage() {
  // State
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Nonaktif">("Semua");
  const [dayFilter, setDayFilter] = useState<string>("Semua");

  // UI States
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirm Delete Modal State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields & Validation
  const [formData, setFormData] = useState({
    admin: "",
    day: "Senin",
    startTime: "08:00",
    endTime: "16:00",
    shiftName: "",
    status: "Aktif" as "Aktif" | "Nonaktif",
    repeat: "Setiap Hari",
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initial Load from localStorage
  useEffect(() => {
    try {
      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      if (savedAdmins) {
        const parsed = JSON.parse(savedAdmins);
        if (Array.isArray(parsed)) setAdmins(parsed);
      }

      const savedLeaves = localStorage.getItem(LEAVES_STORAGE_KEY);
      if (savedLeaves) {
        const parsed = JSON.parse(savedLeaves);
        if (Array.isArray(parsed)) setLeaves(parsed);
      }

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSchedules(parsed);
          return;
        }
      }
      setSchedules(defaultSchedules);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSchedules));
    } catch (e) {
      console.error("Error reading localStorage:", e);
      setSchedules(defaultSchedules);
    }
  }, []);

  // Save to localStorage helper
  const saveSchedulesToStorage = (updated: ScheduleItem[]) => {
    setSchedules(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("reping-data-updated"));
      }
    } catch (e) {
      console.error("Error saving to localStorage:", e);
    }
  };

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Open Modal Add
  const handleOpenAddModal = () => {
    const firstAdminName = admins.length > 0 ? admins[0].name : "";
    setFormData({
      admin: firstAdminName,
      day: "Senin",
      startTime: "08:00",
      endTime: "16:00",
      shiftName: "Shift Balas Chat",
      status: "Aktif",
      repeat: "Setiap Hari",
    });
    setFormErrors({});
    setIsEditMode(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  // Open Modal Edit
  const handleOpenEditModal = (item: ScheduleItem) => {
    setFormData({
      admin: item.admin,
      day: item.day || "Senin",
      startTime: item.startTime,
      endTime: item.endTime,
      shiftName: item.shiftName,
      status: item.status,
      repeat: item.repeat || "Setiap Hari",
    });
    setFormErrors({});
    setIsEditMode(true);
    setEditingId(item.id);
    setOpenDropdownId(null);
    setIsModalOpen(true);
  };

  // Validate Form
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.admin.trim()) {
      errors.admin = "Nama admin wajib diisi.";
    }

    if (!formData.day) {
      errors.day = "Hari wajib dipilih.";
    }

    if (!formData.startTime) {
      errors.startTime = "Jam mulai wajib diisi.";
    }

    if (!formData.endTime) {
      errors.endTime = "Jam selesai wajib diisi.";
    }

    if (formData.startTime && formData.endTime) {
      if (formData.endTime < formData.startTime) {
        errors.endTime = "Jam selesai tidak boleh lebih awal dari jam mulai.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Schedule
  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEditMode && editingId) {
      const updated = schedules.map((item) =>
        item.id === editingId
          ? {
              ...item,
              admin: formData.admin.trim(),
              day: formData.day,
              startTime: formData.startTime,
              endTime: formData.endTime,
              shiftName: formData.shiftName.trim() || `Shift ${formData.admin}`,
              status: formData.status,
              repeat: formData.repeat,
            }
          : item
      );
      saveSchedulesToStorage(updated);
      logActivity({
        action: "UPDATE",
        module: "CHAT_SCHEDULE",
        description: `Mengubah jadwal balas chat ${formData.admin.trim()}`,
        targetId: editingId,
      });
      showToast("Jadwal berhasil diperbarui.");
    } else {
      const newId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `sched-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const newItem: ScheduleItem = {
        id: newId,
        admin: formData.admin.trim(),
        day: formData.day,
        startTime: formData.startTime,
        endTime: formData.endTime,
        shiftName: formData.shiftName.trim() || `Shift ${formData.admin}`,
        status: formData.status,
        repeat: formData.repeat,
      };
      saveSchedulesToStorage([newItem, ...schedules]);
      logActivity({
        action: "CREATE",
        module: "CHAT_SCHEDULE",
        description: `Menambahkan jadwal balas chat untuk ${formData.admin.trim()} (${formData.day})`,
        targetId: newId,
      });
      showToast("Jadwal baru berhasil disimpan.");
    }

    setIsModalOpen(false);
  };

  // Toggle Schedule Status
  const handleToggleStatus = (id: string) => {
    let nextSt: "Aktif" | "Nonaktif" = "Aktif";
    let targetShiftName = "";

    const updated = schedules.map((item) => {
      if (item.id === id) {
        nextSt = item.status === "Aktif" ? "Nonaktif" : "Aktif";
        targetShiftName = item.shiftName;
        return { ...item, status: nextSt };
      }
      return item;
    });

    saveSchedulesToStorage(updated);
    logActivity({
      action: nextSt === "Aktif" ? "ACTIVATE" : "DEACTIVATE",
      module: "CHAT_SCHEDULE",
      description: `Mengubah status jadwal ${targetShiftName || "#" + id} menjadi ${nextSt}`,
      targetId: id,
    });
    showToast("Status jadwal berhasil diubah.");
  };

  // Duplicate Schedule
  const handleDuplicateSchedule = (item: ScheduleItem) => {
    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `sched-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    const newItem: ScheduleItem = {
      ...item,
      id: newId,
      shiftName: `${item.shiftName} (Salinan)`,
    };
    saveSchedulesToStorage([newItem, ...schedules]);
    logActivity({
      action: "CREATE",
      module: "CHAT_SCHEDULE",
      description: `Menduplikasi jadwal ${item.shiftName}`,
      targetId: newId,
    });
    setOpenDropdownId(null);
    showToast("Jadwal berhasil diduplikasi.");
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const targetObj = schedules.find((s) => s.id === deleteTargetId);
    const targetName = targetObj ? targetObj.shiftName : deleteTargetId;

    const updated = schedules.filter((item) => item.id !== deleteTargetId);
    saveSchedulesToStorage(updated);

    logActivity({
      action: "DELETE",
      module: "CHAT_SCHEDULE",
      description: `Menghapus jadwal balas chat ${targetName}`,
      targetId: deleteTargetId,
    });

    setDeleteTargetId(null);
    setOpenDropdownId(null);
    showToast("Jadwal berhasil dihapus.");
  };

  // Filtering & Searching Logic
  const filteredSchedules = schedules.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.admin.toLowerCase().includes(query) ||
      item.shiftName.toLowerCase().includes(query) ||
      item.day.toLowerCase().includes(query) ||
      item.status.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "Semua" || item.status === statusFilter;

    const matchesDay = dayFilter === "Semua" || item.day === dayFilter;

    return matchesSearch && matchesStatus && matchesDay;
  });

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <AppShell
      title="Jadwal Balas Chat"
      subtitle="Atur kapan dan siapa admin yang bertanggung jawab membalas chat pelanggan."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Control Bar & Filters */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari admin, shift, hari, status..."
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex items-center gap-1.5 p-1 bg-white border border-borderColor rounded-2xl shadow-soft-sm">
              {(["Semua", "Aktif", "Nonaktif"] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                    statusFilter === st
                      ? "bg-gradient-pink-lavender text-text-primary shadow-soft-sm"
                      : "text-text-secondary hover:bg-background"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Day Filter Dropdown */}
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Hari</option>
              {DAYS_LIST.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="primary"
            size="md"
            className="w-full lg:w-auto"
            onClick={handleOpenAddModal}
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Jadwal
          </Button>
        </div>

        {/* Schedules List or Empty State */}
        {filteredSchedules.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredSchedules.map((schedule) => {
              // Find matching admin object to run replacement logic
              const matchedAdmin = admins.find(
                (a) => a.name.toLowerCase() === schedule.admin.toLowerCase()
              );
              const adminId = matchedAdmin ? matchedAdmin.id : schedule.admin;

              const repResult = findReplacementAdmin(
                adminId,
                todayStr,
                admins,
                leaves
              );

              return (
                <Card
                  key={schedule.id}
                  hoverEffect
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-pink-lavender rounded-2xl text-text-primary shadow-soft-sm">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-text-primary">
                          {schedule.startTime} – {schedule.endTime} WIB
                        </h3>
                        {/* Interactive Status Toggle Badge */}
                        <button
                          onClick={() => handleToggleStatus(schedule.id)}
                          title="Klik untuk mengubah status"
                          className="cursor-pointer"
                        >
                          <Badge
                            variant={schedule.status === "Aktif" ? "mint" : "gray"}
                            pulseDot={schedule.status === "Aktif"}
                          >
                            {schedule.status}
                          </Badge>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary mt-1">
                        <span className="flex items-center gap-1 font-semibold text-text-primary">
                          <MessageSquare className="w-3.5 h-3.5 text-primary-dark" />
                          {schedule.shiftName}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-text-primary">
                          Hari: {schedule.day}
                        </span>
                        <span>•</span>
                        <span>Pengulangan: {schedule.repeat}</span>
                      </div>
                    </div>
                  </div>

                  {/* Admin & Action Options */}
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-borderColor">
                    {/* Admin Status Display */}
                    <div className="flex items-center gap-4">
                      {/* Original Admin */}
                      <div className="flex items-center gap-2">
                        <Avatar name={schedule.admin} size="md" />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-text-primary">
                            {schedule.admin}
                          </span>
                          <span className="text-[10px] text-text-secondary">
                            {repResult.isOriginalAvailable ? (
                              <span className="text-status-success font-semibold">
                                Status: Bertugas
                              </span>
                            ) : (
                              <span className="text-status-danger font-semibold">
                                Status: Cuti / Libur
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Replacement Admin (If Original is Unavailable) */}
                      {!repResult.isOriginalAvailable && (
                        <div className="flex items-center gap-2 pl-3 border-l border-borderColor">
                          {repResult.replacementAdminName ? (
                            <>
                              <Avatar
                                name={repResult.replacementAdminName}
                                size="md"
                                status="online"
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-extrabold text-primary-dark">
                                  {repResult.replacementAdminName}
                                </span>
                                <span className="text-[10px] font-bold text-status-success flex items-center gap-1">
                                  <UserCheck className="w-3 h-3" />
                                  Pengganti (Menggantikan)
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-status-danger">
                                Tidak ada pengganti
                              </span>
                              <span className="text-[10px] text-text-secondary">
                                Tidak ada admin aktif tersedia
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        onClick={() =>
                          setOpenDropdownId(
                            openDropdownId === schedule.id ? null : schedule.id
                          )
                        }
                        className="p-2.5 rounded-xl hover:bg-background border border-borderColor text-text-secondary hover:text-text-primary transition-colors min-touch-target"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Action Dropdown */}
                      {openDropdownId === schedule.id && (
                        <div className="absolute right-0 top-12 z-20 w-48 bg-white border border-borderColor rounded-2xl shadow-soft-lg p-1.5 flex flex-col gap-1">
                          <button
                            onClick={() => handleOpenEditModal(schedule)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-background rounded-xl w-full text-left"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-primary-dark" />
                            Edit Jadwal
                          </button>

                          <button
                            onClick={() => handleToggleStatus(schedule.id)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-background rounded-xl w-full text-left"
                          >
                            {schedule.status === "Aktif" ? (
                              <>
                                <ToggleLeft className="w-3.5 h-3.5 text-text-secondary" />
                                Set Nonaktif
                              </>
                            ) : (
                              <>
                                <ToggleRight className="w-3.5 h-3.5 text-status-success" />
                                Set Aktif
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleDuplicateSchedule(schedule)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-background rounded-xl w-full text-left"
                          >
                            <Copy className="w-3.5 h-3.5 text-lavender" />
                            Duplikasi Jadwal
                          </button>

                          <div className="h-px bg-borderColor my-0.5" />

                          <button
                            onClick={() => setDeleteTargetId(schedule.id)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-status-danger hover:bg-status-danger/10 rounded-xl w-full text-left"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Hapus Jadwal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <Card className="flex flex-col items-center justify-center p-12 text-center gap-4 my-6 border-dashed">
            <div className="p-4 bg-gradient-pink-lavender rounded-full text-text-primary shadow-soft-sm">
              <Clock className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Belum ada jadwal balas chat
              </h3>
              <p className="text-xs text-text-secondary mt-1">
                {searchQuery || statusFilter !== "Semua" || dayFilter !== "Semua"
                  ? "Tidak ada jadwal yang sesuai dengan filter atau kata kunci kamu."
                  : "Tambahkan jadwal shift balas chat baru untuk tim kamu."}
              </p>
            </div>
            <Button variant="primary" onClick={handleOpenAddModal}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Jadwal Baru
            </Button>
          </Card>
        )}

        {/* MODAL FORM TAMBAH / EDIT JADWAL */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isEditMode ? "Edit Jadwal Balas Chat" : "Tambah Jadwal Balas Chat Baru"}
          subtitle="Isi rincian nama admin, hari, dan rentang jam kerja balas chat."
        >
          <form onSubmit={handleSaveSchedule} className="flex flex-col gap-4">
            {/* Select/Input Admin */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Nama Admin *
              </label>
              {admins.length > 0 ? (
                <select
                  value={formData.admin}
                  onChange={(e) =>
                    setFormData({ ...formData, admin: e.target.value })
                  }
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                >
                  <option value="">-- Pilih Admin --</option>
                  {admins.map((adm) => (
                    <option key={adm.id} value={adm.name}>
                      {adm.name} ({adm.role})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  placeholder="Masukkan nama admin..."
                  value={formData.admin}
                  onChange={(e) =>
                    setFormData({ ...formData, admin: e.target.value })
                  }
                  error={formErrors.admin}
                />
              )}
              {formErrors.admin && (
                <span className="text-xs text-status-danger">
                  {formErrors.admin}
                </span>
              )}
            </div>

            {/* Input Nama Shift */}
            <Input
              label="Nama Shift / Catatan"
              placeholder="Contoh: Shift Pagi — Respons Cepat"
              value={formData.shiftName}
              onChange={(e) =>
                setFormData({ ...formData, shiftName: e.target.value })
              }
            />

            {/* Select Hari & Repeat */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                  Hari *
                </label>
                <select
                  value={formData.day}
                  onChange={(e) =>
                    setFormData({ ...formData, day: e.target.value })
                  }
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                >
                  {DAYS_LIST.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                {formErrors.day && (
                  <span className="text-xs text-status-danger">
                    {formErrors.day}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                  Pengulangan
                </label>
                <select
                  value={formData.repeat}
                  onChange={(e) =>
                    setFormData({ ...formData, repeat: e.target.value })
                  }
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                >
                  <option value="Setiap Hari">Setiap Hari</option>
                  <option value="Senin – Jumat">Senin – Jumat</option>
                  <option value="Mingguan">Mingguan</option>
                  <option value="Sekali saja">Sekali saja</option>
                </select>
              </div>
            </div>

            {/* Time Pickers (Mulai & Selesai) */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="time"
                label="Jam Mulai *"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData({ ...formData, startTime: e.target.value })
                }
                error={formErrors.startTime}
              />

              <Input
                type="time"
                label="Jam Selesai *"
                value={formData.endTime}
                onChange={(e) =>
                  setFormData({ ...formData, endTime: e.target.value })
                }
                error={formErrors.endTime}
              />
            </div>

            {/* Status Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Status Initial
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    checked={formData.status === "Aktif"}
                    onChange={() =>
                      setFormData({ ...formData, status: "Aktif" })
                    }
                    className="accent-primary-dark"
                  />
                  <span>Aktif</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    checked={formData.status === "Nonaktif"}
                    onChange={() =>
                      setFormData({ ...formData, status: "Nonaktif" })
                    }
                    className="accent-text-secondary"
                  />
                  <span>Nonaktif</span>
                </label>
              </div>
            </div>

            {/* Form Actions (Simpan / Batal) */}
            <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-borderColor">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan Jadwal
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL KONFIRMASI HAPUS */}
        <Modal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          title="Hapus Jadwal Balas Chat"
          subtitle="Apakah Anda yakin ingin menghapus jadwal ini?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Tindakan ini tidak dapat dibatalkan. Jadwal yang telah dihapus akan hilang dari sistem.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setDeleteTargetId(null)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Hapus Jadwal
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
