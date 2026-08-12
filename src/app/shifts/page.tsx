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
import { logActivity } from "@/lib/audit-logger";
import {
  Plus,
  Clock,
  MessageSquare,
  Edit2,
  Trash2,
  CheckCircle2,
  Calendar,
  Users,
  ToggleLeft,
  ToggleRight,
  MoreVertical,
  AlertCircle,
  Filter,
} from "lucide-react";

export interface ShiftItem {
  id: string;
  namaShift: string;
  jamMulai: string;
  jamSelesai: string;
  adminId: string;
  hari: string;
  status: "Aktif" | "Nonaktif";
}

const STORAGE_KEY = "reping_shifts";
const ADMINS_STORAGE_KEY = "reping_admins";

const defaultShifts: ShiftItem[] = [
  {
    id: "shift-seed-1",
    namaShift: "Shift Pagi — Layanan Pelanggan",
    jamMulai: "08:00",
    jamSelesai: "16:00",
    adminId: "admin-seed-1",
    hari: "Senin",
    status: "Aktif",
  },
  {
    id: "shift-seed-2",
    namaShift: "Shift Siang — Pesan Utama",
    jamMulai: "10:00",
    jamSelesai: "18:00",
    adminId: "admin-seed-2",
    hari: "Selasa",
    status: "Aktif",
  },
  {
    id: "shift-seed-3",
    namaShift: "Shift Sore — Respons Cepat",
    jamMulai: "14:00",
    jamSelesai: "22:00",
    adminId: "admin-seed-3",
    hari: "Rabu",
    status: "Nonaktif",
  },
  {
    id: "shift-seed-4",
    namaShift: "Shift Malam — Pertanyaan Umum",
    jamMulai: "18:00",
    jamSelesai: "24:00",
    adminId: "admin-seed-4",
    hari: "Kamis",
    status: "Aktif",
  },
];

const DAYS_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export default function ShiftsPage() {
  // State
  const [shifts, setShifts] = useState<ShiftItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Nonaktif">("Semua");
  const [dayFilter, setDayFilter] = useState<string>("Semua");

  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  // Confirm Delete Modal State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    namaShift: "",
    adminId: "",
    hari: "Senin",
    jamMulai: "08:00",
    jamSelesai: "16:00",
    status: "Aktif" as "Aktif" | "Nonaktif",
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Load shifts & admins from localStorage
  useEffect(() => {
    // 1. Load Admins
    try {
      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      if (savedAdmins) {
        const parsedAdmins = JSON.parse(savedAdmins);
        if (Array.isArray(parsedAdmins)) {
          setAdmins(parsedAdmins);
        }
      }
    } catch (e) {
      console.error("Error reading reping_admins:", e);
    }

    // 2. Load Shifts (Never overwrite user changes if key exists)
    try {
      const savedShifts = localStorage.getItem(STORAGE_KEY);
      if (savedShifts !== null) {
        const parsedShifts = JSON.parse(savedShifts);
        if (Array.isArray(parsedShifts)) {
          setShifts(parsedShifts);
          return;
        }
      }
      // Seed ONLY if key has never been created
      setShifts(defaultShifts);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultShifts));
    } catch (e) {
      console.error("Error reading reping_shifts:", e);
      setShifts(defaultShifts);
    }
  }, []);

  // Helper to lookup Admin by ID
  const getAdminById = (adminId: string): AdminMember | undefined => {
    return admins.find((a) => a.id === adminId);
  };

  // Save to localStorage helper
  const saveShiftsToStorage = (updated: ShiftItem[]) => {
    setShifts(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("reping-data-updated"));
      }
    } catch (e) {
      console.error("Error saving reping_shifts:", e);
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
    const firstAdminId = admins.length > 0 ? admins[0].id : "";
    setFormData({
      namaShift: "",
      adminId: firstAdminId,
      hari: "Senin",
      jamMulai: "08:00",
      jamSelesai: "16:00",
      status: "Aktif",
    });
    setFormErrors({});
    setIsEditMode(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  // Open Modal Edit
  const handleOpenEditModal = (shift: ShiftItem) => {
    setFormData({
      namaShift: shift.namaShift,
      adminId: shift.adminId,
      hari: shift.hari || "Senin",
      jamMulai: shift.jamMulai,
      jamSelesai: shift.jamSelesai,
      status: shift.status,
    });
    setFormErrors({});
    setIsEditMode(true);
    setEditingId(shift.id);
    setOpenDropdownId(null);
    setIsModalOpen(true);
  };

  // Validate Form
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.namaShift.trim()) {
      errors.namaShift = "Nama shift wajib diisi.";
    }

    if (!formData.adminId) {
      errors.adminId = "Admin wajib dipilih.";
    }

    if (!formData.hari) {
      errors.hari = "Hari wajib dipilih.";
    }

    if (!formData.jamMulai) {
      errors.jamMulai = "Jam mulai wajib diisi.";
    }

    if (!formData.jamSelesai) {
      errors.jamSelesai = "Jam selesai wajib diisi.";
    }

    if (formData.jamMulai && formData.jamSelesai) {
      if (formData.jamSelesai < formData.jamMulai) {
        errors.jamSelesai = "Jam selesai tidak boleh lebih awal dari jam mulai.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Shift
  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEditMode && editingId) {
      // Update existing shift by ID
      const updated = shifts.map((item) =>
        item.id === editingId
          ? {
              ...item,
              namaShift: formData.namaShift.trim(),
              adminId: formData.adminId,
              hari: formData.hari,
              jamMulai: formData.jamMulai,
              jamSelesai: formData.jamSelesai,
              status: formData.status,
            }
          : item
      );
      saveShiftsToStorage(updated);
      logActivity({
        action: "UPDATE",
        module: "SHIFT",
        description: `Mengubah jadwal shift ${formData.namaShift.trim()}`,
        targetId: editingId,
      });
      showToast("Jadwal shift berhasil diperbarui.");
    } else {
      // Add new shift with unique ID
      const newId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `shift-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const newShift: ShiftItem = {
        id: newId,
        namaShift: formData.namaShift.trim(),
        adminId: formData.adminId,
        hari: formData.hari,
        jamMulai: formData.jamMulai,
        jamSelesai: formData.jamSelesai,
        status: formData.status,
      };

      saveShiftsToStorage([newShift, ...shifts]);
      logActivity({
        action: "CREATE",
        module: "SHIFT",
        description: `Menambahkan jadwal shift ${formData.namaShift.trim()}`,
        targetId: newId,
      });
      showToast("Jadwal shift baru berhasil ditambahkan.");
    }

    setIsModalOpen(false);
  };

  // Toggle Shift Status (Aktif / Nonaktif)
  const handleToggleStatus = (id: string) => {
    let nextSt: "Aktif" | "Nonaktif" = "Aktif";
    let targetShiftName = "";

    const updated = shifts.map((item) => {
      if (item.id === id) {
        nextSt = item.status === "Aktif" ? "Nonaktif" : "Aktif";
        targetShiftName = item.namaShift;
        return { ...item, status: nextSt };
      }
      return item;
    });

    saveShiftsToStorage(updated);
    logActivity({
      action: nextSt === "Aktif" ? "ACTIVATE" : "DEACTIVATE",
      module: "SHIFT",
      description: `Mengubah status shift ${targetShiftName} menjadi ${nextSt}`,
      targetId: id,
    });
    showToast("Status shift berhasil diubah.");
  };

  // Confirm Delete Shift
  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const targetObj = shifts.find((s) => s.id === deleteTargetId);
    const targetName = targetObj ? targetObj.namaShift : deleteTargetId;

    const updated = shifts.filter((item) => item.id !== deleteTargetId);
    saveShiftsToStorage(updated);

    logActivity({
      action: "DELETE",
      module: "SHIFT",
      description: `Menghapus jadwal shift ${targetName}`,
      targetId: deleteTargetId,
    });

    setDeleteTargetId(null);
    setOpenDropdownId(null);
    showToast("Jadwal shift berhasil dihapus.");
  };

  // Filter & Search Logic
  const filteredShifts = shifts.filter((shift) => {
    const query = searchQuery.toLowerCase();
    const adminObj = getAdminById(shift.adminId);
    const adminName = adminObj ? adminObj.name.toLowerCase() : "";

    const matchesSearch =
      shift.namaShift.toLowerCase().includes(query) ||
      shift.hari.toLowerCase().includes(query) ||
      adminName.includes(query);

    const matchesStatus =
      statusFilter === "Semua" || shift.status === statusFilter;

    const matchesDay = dayFilter === "Semua" || shift.hari === dayFilter;

    return matchesSearch && matchesStatus && matchesDay;
  });

  return (
    <AppShell
      title="Jadwal Shift Tim"
      subtitle="Kelola dan pantau alokasi jam kerja serta shift admin balas chat."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Control & Filter Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari shift, admin, hari..."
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

            {/* Day Filter Select */}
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

          <Button variant="primary" onClick={handleOpenAddModal}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Shift
          </Button>
        </div>

        {/* Shift Cards Grid or Empty State */}
        {filteredShifts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredShifts.map((shift) => {
              const assignedAdmin = getAdminById(shift.adminId);
              const adminDisplayName = assignedAdmin
                ? assignedAdmin.name
                : "Admin (Tidak Ditemukan)";

              return (
                <Card key={shift.id} hoverEffect className="flex flex-col gap-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-gradient-pink-lavender rounded-2xl text-text-primary shadow-soft-sm">
                        <Clock className="w-6 h-6" />
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-text-primary">
                            {shift.jamMulai} – {shift.jamSelesai} WIB
                          </h3>
                        </div>
                        <span className="text-xs font-bold text-primary-dark mt-0.5">
                          {shift.namaShift}
                        </span>
                      </div>
                    </div>

                    {/* Toggle Status Badge */}
                    <button
                      onClick={() => handleToggleStatus(shift.id)}
                      title="Klik untuk mengubah status"
                      className="cursor-pointer"
                    >
                      <Badge
                        variant={shift.status === "Aktif" ? "mint" : "gray"}
                        pulseDot={shift.status === "Aktif"}
                      >
                        {shift.status}
                      </Badge>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-borderColor/80 text-xs">
                    <div className="flex flex-col gap-0.5 bg-background p-2.5 rounded-2xl border border-borderColor">
                      <span className="text-[10px] font-bold text-text-secondary uppercase">
                        Admin Penanggung Jawab
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <Avatar name={adminDisplayName} size="sm" />
                        <span className="font-bold text-text-primary truncate">
                          {adminDisplayName}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-0.5 bg-background p-2.5 rounded-2xl border border-borderColor justify-center">
                      <span className="text-[10px] font-bold text-text-secondary uppercase">
                        Hari Penugasan
                      </span>
                      <span className="font-semibold text-text-primary flex items-center gap-1 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-lavender" />
                        {shift.hari}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-borderColor/50">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleOpenEditModal(shift)}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTargetId(shift.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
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
                {shifts.length === 0 ? "Belum ada jadwal shift." : "Shift tidak ditemukan."}
              </h3>
              <p className="text-xs text-text-secondary mt-1">
                {shifts.length === 0
                  ? "Tambahkan alokasi shift jam kerja baru untuk tim admin balas chat kamu."
                  : "Tidak ada jadwal shift yang sesuai dengan pencarian atau filter terpilih."}
              </p>
            </div>
            <Button variant="primary" onClick={handleOpenAddModal}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Shift Baru
            </Button>
          </Card>
        )}

        {/* MODAL FORM TAMBAH / EDIT SHIFT */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isEditMode ? "Edit Jadwal Shift" : "Tambah Shift Baru"}
          subtitle="Isi rincian jam kerja shift dan admin penanggung jawab."
        >
          <form onSubmit={handleSaveShift} className="flex flex-col gap-4">
            {/* Input Nama Shift */}
            <Input
              label="Nama Shift *"
              placeholder="Contoh: Shift Pagi — Layanan Pelanggan"
              value={formData.namaShift}
              onChange={(e) =>
                setFormData({ ...formData, namaShift: e.target.value })
              }
              error={formErrors.namaShift}
            />

            {/* Select Admin */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Admin Penanggung Jawab *
              </label>
              <select
                value={formData.adminId}
                onChange={(e) =>
                  setFormData({ ...formData, adminId: e.target.value })
                }
                className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              >
                <option value="">-- Pilih Admin --</option>
                {admins.map((adm) => (
                  <option key={adm.id} value={adm.id}>
                    {adm.name} ({adm.role} — {adm.status})
                  </option>
                ))}
              </select>
              {formErrors.adminId && (
                <span className="text-xs text-status-danger">
                  {formErrors.adminId}
                </span>
              )}
            </div>

            {/* Select Hari */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Hari *
              </label>
              <select
                value={formData.hari}
                onChange={(e) =>
                  setFormData({ ...formData, hari: e.target.value })
                }
                className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              >
                {DAYS_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Time Mulai & Selesai */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="time"
                label="Jam Mulai *"
                value={formData.jamMulai}
                onChange={(e) =>
                  setFormData({ ...formData, jamMulai: e.target.value })
                }
                error={formErrors.jamMulai}
              />

              <Input
                type="time"
                label="Jam Selesai *"
                value={formData.jamSelesai}
                onChange={(e) =>
                  setFormData({ ...formData, jamSelesai: e.target.value })
                }
                error={formErrors.jamSelesai}
              />
            </div>

            {/* Status Radio */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Status *
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="shiftStatus"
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
                    name="shiftStatus"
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

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-borderColor">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan Shift
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL KONFIRMASI HAPUS SHIFT */}
        <Modal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          title="Hapus Jadwal Shift"
          subtitle="Apakah Anda yakin ingin menghapus shift ini?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Tindakan ini akan menghapus jadwal shift dari sistem secara permanen.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setDeleteTargetId(null)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Hapus Shift
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
