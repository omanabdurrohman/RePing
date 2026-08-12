"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { SearchInput, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  Plus,
  Clock,
  MessageSquare,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Users,
  Shield,
  ToggleLeft,
  ToggleRight,
  MoreVertical,
} from "lucide-react";
import { logActivity } from "@/lib/audit-logger";

export interface AdminMember {
  id: string;
  name: string;
  role: "Super Admin" | "Admin";
  status: "Aktif" | "Nonaktif";
  email: string;
  phone: string;
  replacementOrder: number;
  assignedShift?: string;
  nextShift?: string;
}

const STORAGE_KEY = "reping_admins";

const defaultAdmins: AdminMember[] = [
  {
    id: "admin-seed-1",
    name: "Sarah Williams",
    role: "Admin",
    status: "Aktif",
    email: "sarah@reping.id",
    phone: "+62 812 3456 7890",
    replacementOrder: 1,
    assignedShift: "Shift Pagi (08:00–16:00)",
    nextShift: "Hari ini • 16:00 WIB",
  },
  {
    id: "admin-seed-2",
    name: "Michael Chen",
    role: "Admin",
    status: "Aktif",
    email: "michael@reping.id",
    phone: "+62 813 9876 5432",
    replacementOrder: 2,
    assignedShift: "Shift Siang (10:00–18:00)",
    nextShift: "Hari ini • 18:00 WIB",
  },
  {
    id: "admin-seed-3",
    name: "Jessica Tan",
    role: "Admin",
    status: "Nonaktif",
    email: "jessica@reping.id",
    phone: "+62 811 2233 4455",
    replacementOrder: 3,
    assignedShift: "Shift Sore (14:00–22:00)",
    nextShift: "Digantikan oleh Michael",
  },
  {
    id: "admin-seed-4",
    name: "David Kim",
    role: "Super Admin",
    status: "Aktif",
    email: "david@reping.id",
    phone: "+62 815 6677 8899",
    replacementOrder: 4,
    assignedShift: "Shift Malam (18:00–24:00)",
    nextShift: "Besok • 08:00 WIB",
  },
];

export default function AdminsPage() {
  // State
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Nonaktif">("Semua");
  const [roleFilter, setRoleFilter] = useState<"Semua" | "Super Admin" | "Admin">("Semua");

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
    name: "",
    email: "",
    phone: "",
    role: "Admin" as "Super Admin" | "Admin",
    status: "Aktif" as "Aktif" | "Nonaktif",
    replacementOrder: 1,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initial Load from localStorage (Never overwrite user data if key exists)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setAdmins(parsed);
          return;
        }
      }
      // Seed ONLY if key has never been created
      setAdmins(defaultAdmins);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultAdmins));
    } catch (e) {
      console.error("Error reading localStorage reping_admins:", e);
      setAdmins(defaultAdmins);
    }
  }, []);

  // Save to localStorage helper
  const saveAdminsToStorage = (updated: AdminMember[]) => {
    setAdmins(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("reping-data-updated"));
      }
    } catch (e) {
      console.error("Error saving reping_admins:", e);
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
    const nextOrder =
      admins.length > 0
        ? Math.max(...admins.map((a) => a.replacementOrder || 0)) + 1
        : 1;

    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "Admin",
      status: "Aktif",
      replacementOrder: nextOrder,
    });
    setFormErrors({});
    setIsEditMode(false);
    setEditingId(null);
    setIsModalOpen(true);
  };

  // Open Modal Edit
  const handleOpenEditModal = (admin: AdminMember) => {
    setFormData({
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      role: admin.role,
      status: admin.status,
      replacementOrder: admin.replacementOrder || 1,
    });
    setFormErrors({});
    setIsEditMode(true);
    setEditingId(admin.id);
    setOpenDropdownId(null);
    setIsModalOpen(true);
  };

  // Validate Form
  const validateForm = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      errors.name = "Nama admin wajib diisi.";
    }

    if (!formData.email.trim()) {
      errors.email = "Email wajib diisi.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = "Format email tidak valid (contoh: user@domain.com).";
      }
    }

    if (!formData.phone.trim()) {
      errors.phone = "Nomor WhatsApp wajib diisi.";
    }

    if (!formData.replacementOrder || formData.replacementOrder < 1) {
      errors.replacementOrder = "Urutan pengganti harus berupa angka positif (>= 1).";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Admin
  const handleSaveAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEditMode && editingId) {
      // Update existing admin by ID
      const updated = admins.map((item) =>
        item.id === editingId
          ? {
              ...item,
              name: formData.name.trim(),
              email: formData.email.trim(),
              phone: formData.phone.trim(),
              role: formData.role,
              status: formData.status,
              replacementOrder: Number(formData.replacementOrder),
            }
          : item
      );
      saveAdminsToStorage(updated);
      logActivity({
        action: "UPDATE",
        module: "ADMIN",
        description: `Mengubah data admin ${formData.name.trim()}`,
        targetId: editingId,
      });
      showToast("Data admin berhasil diperbarui.");
    } else {
      // Add new admin with unique ID
      const newId =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `admin-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

      const newAdmin: AdminMember = {
        id: newId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        role: formData.role,
        status: formData.status,
        replacementOrder: Number(formData.replacementOrder),
        assignedShift: "Shift Fleksibel",
        nextShift: "Belum Ditugaskan",
      };

      saveAdminsToStorage([newAdmin, ...admins]);
      logActivity({
        action: "CREATE",
        module: "ADMIN",
        description: `Menambahkan admin baru ${formData.name.trim()}`,
        targetId: newId,
      });
      showToast("Admin baru berhasil ditambahkan.");
    }

    setIsModalOpen(false);
  };

  // Toggle Admin Status (Aktif / Nonaktif)
  const handleToggleStatus = (id: string) => {
    let nextSt: "Aktif" | "Nonaktif" = "Aktif";
    let targetName = "";

    const updated = admins.map((item) => {
      if (item.id === id) {
        nextSt = item.status === "Aktif" ? "Nonaktif" : "Aktif";
        targetName = item.name;
        return { ...item, status: nextSt };
      }
      return item;
    });

    saveAdminsToStorage(updated);
    logActivity({
      action: nextSt === "Aktif" ? "ACTIVATE" : "DEACTIVATE",
      module: "ADMIN",
      description: `Mengubah status admin ${targetName} menjadi ${nextSt}`,
      targetId: id,
    });
    showToast("Status admin berhasil diubah.");
  };

  // Confirm Delete Admin
  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    const targetObj = admins.find((a) => a.id === deleteTargetId);
    const targetName = targetObj ? targetObj.name : deleteTargetId;

    const updated = admins.filter((item) => item.id !== deleteTargetId);
    saveAdminsToStorage(updated);

    logActivity({
      action: "DELETE",
      module: "ADMIN",
      description: `Menghapus admin ${targetName}`,
      targetId: deleteTargetId,
    });

    setDeleteTargetId(null);
    setOpenDropdownId(null);
    showToast("Admin berhasil dihapus.");
  };

  // Search & Filter Logic
  const filteredAdmins = admins.filter((admin) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      admin.name.toLowerCase().includes(query) ||
      admin.email.toLowerCase().includes(query) ||
      admin.phone.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "Semua" || admin.status === statusFilter;

    const matchesRole =
      roleFilter === "Semua" || admin.role === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  return (
    <AppShell
      title="Kelola Admin"
      subtitle="Kelola anggota tim, peran, penugasan shift, dan jadwal kerja mereka."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Controls & Filter Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="w-full sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama admin, email, WhatsApp..."
              />
            </div>

            {/* Filter Status Buttons */}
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

            {/* Filter Role Select */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="h-11 px-3 bg-white border border-borderColor rounded-2xl text-xs font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30 shadow-soft-sm"
            >
              <option value="Semua">Semua Role</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <Button variant="primary" onClick={handleOpenAddModal}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Admin Baru
          </Button>
        </div>

        {/* Admin Cards Grid or Empty State */}
        {filteredAdmins.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAdmins.map((admin) => (
              <Card key={admin.id} hoverEffect className="flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={admin.name}
                      status={admin.status === "Aktif" ? "online" : "away"}
                      size="lg"
                    />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-text-primary">
                          {admin.name}
                        </h3>
                        <Badge
                          variant={admin.role === "Super Admin" ? "lavender" : "default"}
                          className="text-[10px]"
                        >
                          {admin.role}
                        </Badge>
                      </div>
                      <span className="text-xs text-text-secondary mt-0.5">
                        {admin.email}
                      </span>
                    </div>
                  </div>

                  {/* Toggle Status Badge */}
                  <button
                    onClick={() => handleToggleStatus(admin.id)}
                    title="Klik untuk mengubah status"
                    className="cursor-pointer"
                  >
                    <Badge
                      variant={admin.status === "Aktif" ? "mint" : "gray"}
                      pulseDot={admin.status === "Aktif"}
                    >
                      {admin.status}
                    </Badge>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-borderColor/80 text-xs">
                  <div className="flex flex-col gap-0.5 bg-background p-2.5 rounded-2xl border border-borderColor">
                    <span className="text-[10px] font-bold text-text-secondary uppercase">
                      Penugasan Shift
                    </span>
                    <span className="font-semibold text-text-primary flex items-center gap-1 truncate">
                      <MessageSquare className="w-3.5 h-3.5 text-primary-dark" />
                      {admin.assignedShift || "Shift Fleksibel"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5 bg-background p-2.5 rounded-2xl border border-borderColor">
                    <span className="text-[10px] font-bold text-text-secondary uppercase">
                      Urutan Pengganti
                    </span>
                    <span className="font-semibold text-text-primary flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-lavender" />
                      Prioritas #{admin.replacementOrder || 1}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-medium text-text-secondary">
                    {admin.phone}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleOpenEditModal(admin)}
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTargetId(admin.id)}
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
          <Card className="flex flex-col items-center justify-center p-12 text-center gap-4 my-6 border-dashed">
            <div className="p-4 bg-gradient-pink-lavender rounded-full text-text-primary shadow-soft-sm">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-primary">
                {admins.length === 0 ? "Belum ada admin." : "Admin tidak ditemukan."}
              </h3>
              <p className="text-xs text-text-secondary mt-1">
                {admins.length === 0
                  ? "Tambahkan anggota admin baru untuk mulai mengelola jadwal shift."
                  : "Tidak ada admin yang cocok dengan kata kunci atau filter terpilih."}
              </p>
            </div>
            <Button variant="primary" onClick={handleOpenAddModal}>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Admin Baru
            </Button>
          </Card>
        )}

        {/* MODAL FORM TAMBAH / EDIT ADMIN */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={isEditMode ? "Edit Data Admin" : "Tambah Admin Baru"}
          subtitle="Isi informasi lengkap anggota tim admin Re:Ping."
        >
          <form onSubmit={handleSaveAdmin} className="flex flex-col gap-4">
            {/* Input Nama */}
            <Input
              label="Nama Admin *"
              placeholder="Masukkan nama lengkap admin..."
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              error={formErrors.name}
            />

            {/* Input Email */}
            <Input
              type="email"
              label="Email *"
              placeholder="contoh: sarah@reping.id"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              error={formErrors.email}
            />

            {/* Input WhatsApp */}
            <Input
              label="Nomor WhatsApp *"
              placeholder="contoh: +62 812 3456 7890"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              error={formErrors.phone}
            />

            {/* Role & Urutan Pengganti */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                  Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      role: e.target.value as "Super Admin" | "Admin",
                    })
                  }
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                >
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                  Urutan Pengganti *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.replacementOrder}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      replacementOrder: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full h-11 bg-white border border-borderColor rounded-2xl px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                />
                {formErrors.replacementOrder && (
                  <span className="text-xs text-status-danger">
                    {formErrors.replacementOrder}
                  </span>
                )}
              </div>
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
                    name="adminStatus"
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
                    name="adminStatus"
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
                Simpan Admin
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL KONFIRMASI HAPUS ADMIN */}
        <Modal
          isOpen={!!deleteTargetId}
          onClose={() => setDeleteTargetId(null)}
          title="Hapus Admin"
          subtitle="Apakah Anda yakin ingin menghapus admin ini?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Tindakan ini akan menghapus data admin dari sistem secara permanen.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setDeleteTargetId(null)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete}>
                Hapus Admin
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
