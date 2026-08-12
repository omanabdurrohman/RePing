"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { AdminMember } from "@/app/admins/page";
import { logActivity } from "@/lib/audit-logger";
import {
  Plus,
  Palmtree,
  Calendar,
  UserCheck,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  AlertCircle,
  Filter,
  UserX,
} from "lucide-react";

export interface LeaveItem {
  id: string;
  adminId: string;
  jenis: "Cuti" | "Libur";
  tanggalMulai: string;
  tanggalSelesai: string;
  alasan: string;
  status: "Aktif" | "Selesai" | "Dibatalkan";
  createdAt: string;
}

const STORAGE_KEY = "reping_leaves";
const ADMINS_STORAGE_KEY = "reping_admins";

const defaultLeaves: LeaveItem[] = [
  {
    id: "leave-seed-1",
    adminId: "admin-seed-1", // Sarah Williams
    jenis: "Cuti",
    alasan: "Cuti Tahunan",
    tanggalMulai: "2026-08-12",
    tanggalSelesai: "2026-08-14",
    status: "Aktif",
    createdAt: "2026-08-01T08:00:00.000Z",
  },
  {
    id: "leave-seed-2",
    adminId: "admin-seed-2", // Michael Chen
    jenis: "Libur",
    alasan: "Libur Hari Kemerdekaan",
    tanggalMulai: "2026-08-17",
    tanggalSelesai: "2026-08-17",
    status: "Aktif",
    createdAt: "2026-08-01T08:00:00.000Z",
  },
  {
    id: "leave-seed-3",
    adminId: "admin-seed-3", // Jessica Tan
    jenis: "Cuti",
    alasan: "Cuti Sakit",
    tanggalMulai: "2026-08-20",
    tanggalSelesai: "2026-08-21",
    status: "Aktif",
    createdAt: "2026-08-02T08:00:00.000Z",
  },
];

export default function LeavePage() {
  // State
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [jenisTabFilter, setJenisTabFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Selesai" | "Dibatalkan">("Semua");

  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirm Delete Modal State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    adminId: "",
    jenis: "Cuti" as "Cuti" | "Libur",
    tanggalMulai: "2026-08-12",
    tanggalSelesai: "2026-08-14",
    alasan: "",
    status: "Aktif" as "Aktif" | "Selesai" | "Dibatalkan",
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initial Load from localStorage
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

    // 2. Load Leaves (Never overwrite user data if key exists)
    try {
      const savedLeaves = localStorage.getItem(STORAGE_KEY);
      if (savedLeaves !== null) {
        const parsedLeaves = JSON.parse(savedLeaves);
        if (Array.isArray(parsedLeaves)) {
          setLeaves(parsedLeaves);
          return;
        }
      }
      // Seed ONLY if key has never been created
      setLeaves(defaultLeaves);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultLeaves));
    } catch (e) {
      console.error("Error reading reping_leaves:", e);
      setLeaves(defaultLeaves);
    }
  }, []);

  // Helper to lookup Admin by ID
  const getAdminById = (adminId: string): AdminMember | undefined => {
    return admins.find((a) => a.id === adminId);
  };

  // Save to localStorage helper
  const saveLeavesToStorage = (updated: LeaveItem[]) => {
    setLeaves(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("reping-data-updated"));
      }
    } catch (e) {
      console.error("Error saving reping_leaves:", e);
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
    const todayStr = new Date().toISOString().split("T")[0];

    setFormData({
      adminId: firstAdminId,
      jenis: "Cuti",
      tanggalMulai: todayStr,
      tanggalSelesai: todayStr,
      alasan: "",
      status: "Aktif",
    });
    setFormErrors({});
    setIsEditMode(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  // Open Modal Edit
  const handleOpenEditModal = (item: LeaveItem) => {
    setFormData({
      adminId: item.adminId,
      jenis: item.jenis,
      tanggalMulai: item.tanggalMulai,
      tanggalSelesai: item.tanggalSelesai,
      alasan: item.alasan,
      status: item.status,
    });
    setFormErrors({});
    setIsEditMode(true);
    setEditingId(item.id);
    setIsModalOpen(true);
  };

  // Validate Form
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.adminId) {
      errors.adminId = "Admin wajib dipilih.";
    }

    if (!formData.jenis) {
      errors.jenis = "Jenis permohonan wajib dipilih.";
    }

    if (!formData.tanggalMulai) {
      errors.tanggalMulai = "Tanggal mulai wajib diisi.";
    }

    if (!formData.tanggalSelesai) {
      errors.tanggalSelesai = "Tanggal selesai wajib diisi.";
    }

    if (formData.tanggalMulai && formData.tanggalSelesai) {
      if (formData.tanggalSelesai < formData.tanggalMulai) {
        errors.tanggalSelesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
      }
    }

    if (!formData.alasan.trim()) {
      errors.alasan = "Alasan wajib diisi.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Leave
  const handleSaveLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEditMode && editingId) {
      // Update existing item by ID
      const updated = leaves.map((item) =>
        item.id === editingId
          ? {
              ...item,
              adminId: formData.adminId,
              jenis: formData.jenis,
              tanggalMulai: formData.tanggalMulai,
              tanggalSelesai: formData.tanggalSelesai,
              alasan: formData.alasan.trim(),
              status: formData.status,
            }
          : item
      );
      saveLeavesToStorage(updated);
      logActivity({
        action: "UPDATE",
        module: "LEAVE",
        description: `Mengubah permohonan ${formData.jenis} (${formData.alasan.trim()})`,
        targetId: editingId,
      });
      showToast("Data permohonan berhasil diperbarui.");
    } else {
      // Add new item with unique ID
      const newId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `leave-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const newLeave: LeaveItem = {
        id: newId,
        adminId: formData.adminId,
        jenis: formData.jenis,
        tanggalMulai: formData.tanggalMulai,
        tanggalSelesai: formData.tanggalSelesai,
        alasan: formData.alasan.trim(),
        status: formData.status,
        createdAt: new Date().toISOString(),
      };

      saveLeavesToStorage([newLeave, ...leaves]);
      logActivity({
        action: "CREATE",
        module: "LEAVE",
        description: `Menambahkan permohonan ${formData.jenis} (${formData.alasan.trim()})`,
        targetId: newId,
      });
      showToast("Data permohonan libur/cuti berhasil ditambahkan.");
    }

    setIsModalOpen(false);
  };

  // Quick Status Change Handler
  const handleStatusChange = (id: string, newStatus: "Aktif" | "Selesai" | "Dibatalkan") => {
    const updated = leaves.map((item) =>
      item.id === id ? { ...item, status: newStatus } : item
    );
    saveLeavesToStorage(updated);
    logActivity({
      action: newStatus === "Aktif" ? "ACTIVATE" : "DEACTIVATE",
      module: "LEAVE",
      description: `Mengubah status permohonan menjadi ${newStatus}`,
      targetId: id,
    });
    showToast(`Status berhasil diubah menjadi ${newStatus}.`);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const targetObj = leaves.find((l) => l.id === deleteTargetId);
    const targetReason = targetObj ? targetObj.alasan : deleteTargetId;

    const updated = leaves.filter((item) => item.id !== deleteTargetId);
    saveLeavesToStorage(updated);

    logActivity({
      action: "DELETE",
      module: "LEAVE",
      description: `Menghapus data permohonan ${targetReason}`,
      targetId: deleteTargetId,
    });

    setDeleteTargetId(null);
    showToast("Data permohonan berhasil dihapus.");
  };

  // Filter & Search Logic
  const filteredLeaves = leaves.filter((item) => {
    const query = searchQuery.toLowerCase();
    const adminObj = getAdminById(item.adminId);
    const adminName = adminObj ? adminObj.name.toLowerCase() : "";

    const matchesSearch =
      adminName.includes(query) ||
      item.jenis.toLowerCase().includes(query) ||
      item.alasan.toLowerCase().includes(query);

    const matchesJenisTab =
      jenisTabFilter === "all" ||
      (jenisTabFilter === "cuti" && item.jenis === "Cuti") ||
      (jenisTabFilter === "libur" && item.jenis === "Libur");

    const matchesStatus =
      statusFilter === "Semua" || item.status === statusFilter;

    return matchesSearch && matchesJenisTab && matchesStatus;
  });

  const countCuti = leaves.filter((l) => l.jenis === "Cuti").length;
  const countLibur = leaves.filter((l) => l.jenis === "Libur").length;

  return (
    <AppShell
      title="Libur & Cuti"
      subtitle="Kelola pengajuan cuti admin dan jadwal libur nasional agar ketersediaan tim terdata dengan akurat."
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
                placeholder="Cari admin, jenis, alasan..."
              />
            </div>

            {/* Jenis Tabs */}
            <Tabs
              options={[
                { id: "all", label: "Semua", count: leaves.length },
                { id: "cuti", label: "Cuti Admin", count: countCuti },
                { id: "libur", label: "Libur Nasional", count: countLibur },
              ]}
              activeId={jenisTabFilter}
              onChange={setJenisTabFilter}
            />

            {/* Status Select Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Selesai">Selesai</option>
              <option value="Dibatalkan">Dibatalkan</option>
            </select>
          </div>

          <Button variant="primary" onClick={handleOpenAddModal}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Cuti / Libur
          </Button>
        </div>

        {/* Leave Cards Grid or Empty State */}
        {filteredLeaves.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredLeaves.map((item) => {
              const assignedAdmin = getAdminById(item.adminId);
              const adminDisplayName = assignedAdmin
                ? assignedAdmin.name
                : "Admin (Tidak Ditemukan)";

              return (
                <Card
                  key={item.id}
                  hoverEffect
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-yellow-peach rounded-2xl text-text-primary shadow-soft-sm">
                      <Palmtree className="w-6 h-6 text-[#8C6400]" />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-text-primary">
                          {adminDisplayName}
                        </h3>
                        <Badge
                          variant={item.jenis === "Cuti" ? "yellow" : "lavender"}
                        >
                          {item.alasan || item.jenis}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary mt-1">
                        <span className="flex items-center gap-1 font-semibold text-text-primary">
                          <Calendar className="w-3.5 h-3.5 text-primary-dark" />
                          {item.tanggalMulai} s.d. {item.tanggalSelesai}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-semibold text-status-danger">
                          <UserX className="w-3.5 h-3.5" />
                          Status Hadir: Tidak Tersedia (Libur/Cuti)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-borderColor">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as any)
                      }
                      className="h-9 px-2 bg-white border border-borderColor rounded-xl text-xs font-bold text-text-primary focus:outline-none"
                    >
                      <option value="Aktif">Status: Aktif</option>
                      <option value="Selesai">Status: Selesai</option>
                      <option value="Dibatalkan">Status: Dibatalkan</option>
                    </select>

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleOpenEditModal(item)}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTargetId(item.id)}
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
            <div className="p-4 bg-gradient-yellow-peach rounded-full text-text-primary shadow-soft-sm">
              <Palmtree className="w-8 h-8 text-[#8C6400]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-primary">
                {leaves.length === 0
                  ? "Belum ada data libur atau cuti."
                  : "Data libur & cuti tidak ditemukan."}
              </h3>
              <p className="text-xs text-text-secondary mt-1">
                {leaves.length === 0
                  ? "Tambahkan jadwal permohonan cuti admin atau hari libur nasional."
                  : "Tidak ada permohonan yang sesuai dengan filter atau kata kunci terpilih."}
              </p>
            </div>
            <Button variant="primary" onClick={handleOpenAddModal}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Cuti / Libur
            </Button>
          </Card>
        )}

        {/* MODAL FORM TAMBAH / EDIT CUTI */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isEditMode ? "Edit Permohonan Cuti / Libur" : "Tambah Permohonan Cuti / Libur"}
          subtitle="Isi rincian nama admin, tanggal, dan alasan pengajuan."
        >
          <form onSubmit={handleSaveLeave} className="flex flex-col gap-4">
            {/* Select Admin */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Admin *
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
                    {adm.name} ({adm.role})
                  </option>
                ))}
              </select>
              {formErrors.adminId && (
                <span className="text-xs text-status-danger">
                  {formErrors.adminId}
                </span>
              )}
            </div>

            {/* Select Jenis */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Jenis Permohonan *
              </label>
              <select
                value={formData.jenis}
                onChange={(e) =>
                  setFormData({ ...formData, jenis: e.target.value as any })
                }
                className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              >
                <option value="Cuti">Cuti Admin</option>
                <option value="Libur">Libur Nasional</option>
              </select>
            </div>

            {/* Date Pickers */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                label="Tanggal Mulai *"
                value={formData.tanggalMulai}
                onChange={(e) =>
                  setFormData({ ...formData, tanggalMulai: e.target.value })
                }
                error={formErrors.tanggalMulai}
              />

              <Input
                type="date"
                label="Tanggal Selesai *"
                value={formData.tanggalSelesai}
                onChange={(e) =>
                  setFormData({ ...formData, tanggalSelesai: e.target.value })
                }
                error={formErrors.tanggalSelesai}
              />
            </div>

            {/* Input Alasan */}
            <Input
              label="Alasan / Judul *"
              placeholder="Contoh: Cuti Tahunan, Libur Kemerdekaan, Cuti Sakit..."
              value={formData.alasan}
              onChange={(e) =>
                setFormData({ ...formData, alasan: e.target.value })
              }
              error={formErrors.alasan}
            />

            {/* Status Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as any })
                }
                className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              >
                <option value="Aktif">Aktif</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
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
                Simpan
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL KONFIRMASI HAPUS */}
        <Modal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          title="Hapus Permohonan Cuti / Libur"
          subtitle="Apakah Anda yakin ingin menghapus data ini?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Tindakan ini tidak dapat dibatalkan. Data permohonan yang telah dihapus akan hilang dari sistem.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setDeleteTargetId(null)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Hapus Data
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
