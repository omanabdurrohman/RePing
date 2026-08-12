"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { logActivity } from "@/lib/audit-logger";
import { logoutUser } from "@/lib/auth";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Key,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Camera,
  Trash2,
  LogOut,
  ArrowLeft,
  X,
} from "lucide-react";

export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  nomorWhatsApp: string;
  role: string;
  avatar: string; // base64 or image url
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "reping_current_profile";

const defaultProfile: UserProfile = {
  id: "usr-admin-1",
  nama: "Ilham Pratama",
  email: "ilham@reping.id",
  nomorWhatsApp: "+62 812 9988 7766",
  role: "Manager Operasional",
  avatar: "",
  createdAt: "15 Januari 2026",
  updatedAt: new Date().toISOString(),
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit Profile Form State
  const [editForm, setEditForm] = useState({
    nama: "",
    email: "",
    nomorWhatsApp: "",
    avatar: "",
  });
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<{ [key: string]: string }>({});

  // Image File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setProfile({ ...defaultProfile, ...parsed });
          return;
        }
      }
      setProfile(defaultProfile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultProfile));
    } catch (e) {
      console.error("Error loading profile from localStorage:", e);
      setProfile(defaultProfile);
    }
  }, []);

  // Save profile to storage helper
  const saveProfileToStorage = (updated: UserProfile) => {
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("reping-data-updated"));
      }
    } catch (e) {
      console.error("Error saving profile to localStorage:", e);
    }
  };

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Open Edit Profile Modal
  const handleOpenEditModal = () => {
    setEditForm({
      nama: profile.nama,
      email: profile.email,
      nomorWhatsApp: profile.nomorWhatsApp,
      avatar: profile.avatar || "",
    });
    setEditErrors({});
    setIsEditModalOpen(true);
  };

  // Avatar Upload Handler
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check image type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setEditErrors((prev) => ({
        ...prev,
        avatar: "Format file tidak didukung (gunakan JPG, PNG, atau WEBP).",
      }));
      return;
    }

    // Check file size (max 2MB)
    const maxSizeInBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      setEditErrors((prev) => ({
        ...prev,
        avatar: "Ukuran foto terlalu besar (maksimal 2 MB).",
      }));
      return;
    }

    // Convert file to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setEditForm((prev) => ({ ...prev, avatar: base64String }));
      setEditErrors((prev) => ({ ...prev, avatar: "" }));
    };
    reader.readAsDataURL(file);
  };

  // Remove Avatar Handler
  const handleRemoveAvatar = () => {
    setEditForm((prev) => ({ ...prev, avatar: "" }));
    setEditErrors((prev) => ({ ...prev, avatar: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Validate Edit Profile Form
  const validateEditForm = () => {
    const errors: { [key: string]: string } = {};

    if (!editForm.nama.trim() || editForm.nama.trim().length < 2) {
      errors.nama = "Nama lengkap wajib diisi minimal 2 karakter.";
    }

    if (!editForm.email.trim()) {
      errors.email = "Email wajib diisi.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editForm.email.trim())) {
        errors.email = "Format email tidak valid.";
      }
    }

    if (!editForm.nomorWhatsApp.trim()) {
      errors.nomorWhatsApp = "Nomor WhatsApp wajib diisi.";
    } else {
      const phoneRegex = /^[0-9+\-\s()]{8,20}$/;
      if (!phoneRegex.test(editForm.nomorWhatsApp.trim())) {
        errors.nomorWhatsApp = "Format nomor WhatsApp tidak valid.";
      }
    }

    setEditErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEditForm()) return;

    const avatarChanged = editForm.avatar !== profile.avatar;

    const updated: UserProfile = {
      ...profile,
      nama: editForm.nama.trim(),
      email: editForm.email.trim(),
      nomorWhatsApp: editForm.nomorWhatsApp.trim(),
      avatar: editForm.avatar,
      updatedAt: new Date().toISOString(),
    };

    saveProfileToStorage(updated);
    setIsEditModalOpen(false);

    logActivity({
      action: "UPDATE",
      module: "PROFILE",
      description: avatarChanged
        ? "User memperbarui foto profil"
        : "User memperbarui profil",
      targetId: profile.id,
    });

    showToast("Profil berhasil diperbarui.");
  };

  // Validate Password Form
  const validatePasswordForm = () => {
    const errors: { [key: string]: string } = {};

    if (!passwordForm.currentPassword) {
      errors.currentPassword = "Password saat ini wajib diisi.";
    }

    if (!passwordForm.newPassword || passwordForm.newPassword.length < 8) {
      errors.newPassword = "Password baru minimal 8 karakter.";
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = "Konfirmasi password baru tidak cocok.";
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Save Password
  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setIsPasswordModalOpen(false);
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    logActivity({
      action: "UPDATE",
      module: "PROFILE",
      description: "User mengubah password",
      targetId: profile.id,
    });

    showToast("Password berhasil diperbarui.");
  };

  // Handle Logout
  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    logoutUser();
    logActivity({
      action: "LOGOUT_SUCCESS",
      module: "AUTHENTICATION",
      description: `User '${profile.nama}' (${profile.email}) berhasil keluar dari sistem.`,
      targetId: profile.id,
    });
    window.location.href = "/login";
  };

  return (
    <AppShell
      title="Profil Pengguna"
      subtitle="Kelola informasi pribadi, peran akun, dan kredensial keamanan Re:Ping."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Profile Card Header */}
        <Card className="bg-gradient-pink-lavender border-none text-text-primary shadow-soft-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar
                  name={profile.nama}
                  status="online"
                  size="xl"
                  src={profile.avatar || undefined}
                />
              </div>
              <div className="flex flex-col text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl font-extrabold">{profile.nama}</h2>
                  <Badge variant="mint" pulseDot>
                    Aktif
                  </Badge>
                </div>
                <span className="text-xs font-semibold text-text-primary/80 mt-0.5">
                  {profile.role}
                </span>
                <span className="text-xs text-text-primary/70 mt-1">
                  {profile.email}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                className="bg-white/90"
                onClick={handleOpenEditModal}
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit Profil
              </Button>
            </div>
          </div>
        </Card>

        {/* Profile Information Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="flex flex-col gap-4">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-bold text-text-primary">
                Informasi Pribadi
              </h3>
              <Button
                variant="secondary"
                size="sm"
                className="text-xs font-bold"
                onClick={handleOpenEditModal}
              >
                <Edit3 className="w-3.5 h-3.5 mr-1" />
                Edit
              </Button>
            </div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Nama Lengkap</span>
                <span className="font-bold text-text-primary">
                  {profile.nama}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Email</span>
                <span className="font-bold text-text-primary">
                  {profile.email}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Nomor WhatsApp</span>
                <span className="font-bold text-text-primary">
                  {profile.nomorWhatsApp}
                </span>
              </div>
            </div>
          </Card>

          <Card className="flex flex-col gap-4">
            <h3 className="text-base font-bold text-text-primary mb-1">
              Peran & Hak Akses
            </h3>
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Role Utama</span>
                <Badge variant="lavender">{profile.role}</Badge>
              </div>
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Hak Akses Modul</span>
                <span className="font-bold text-text-primary">
                  Full Access (Semua Modul)
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-borderColor">
                <span className="text-text-secondary">Tanggal Bergabung</span>
                <span className="font-bold text-text-primary">
                  {profile.createdAt}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Security & Action Buttons */}
        <Card className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-pink-lavender rounded-2xl text-text-primary shadow-soft-sm">
              <Key className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h4 className="text-sm font-bold text-text-primary">
                Keamanan & Sesi Akun
              </h4>
              <p className="text-xs text-text-secondary">
                Kelola kata sandi akun dan keluar dari sesi aktif.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setPasswordForm({
                  currentPassword: "",
                  newPassword: "",
                  confirmPassword: "",
                });
                setPasswordErrors({});
                setIsPasswordModalOpen(true);
              }}
            >
              <Key className="w-4 h-4 mr-1.5" />
              Ubah Password
            </Button>

            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsLogoutModalOpen(true)}
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Logout
            </Button>
          </div>
        </Card>

        {/* MODAL EDIT PROFIL */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Edit Profil Pengguna"
          subtitle="Perbarui nama lengkap, email, nomor WhatsApp, dan foto profil."
        >
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            {/* Avatar Upload / Preview Section */}
            <div className="flex flex-col items-center justify-center gap-3 p-4 bg-background border border-borderColor rounded-2xl">
              <Avatar
                name={editForm.nama || "User"}
                size="xl"
                src={editForm.avatar || undefined}
              />
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp,image/jpg"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-3.5 h-3.5 mr-1.5" />
                  Ubah Foto
                </Button>
                {editForm.avatar && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleRemoveAvatar}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Hapus Foto
                  </Button>
                )}
              </div>
              {editErrors.avatar && (
                <span className="text-xs text-status-danger font-semibold">
                  {editErrors.avatar}
                </span>
              )}
            </div>

            {/* Inputs */}
            <Input
              label="Nama Lengkap *"
              placeholder="Masukkan nama lengkap..."
              value={editForm.nama}
              onChange={(e) =>
                setEditForm({ ...editForm, nama: e.target.value })
              }
              error={editErrors.nama}
            />

            <Input
              type="email"
              label="Email *"
              placeholder="contoh@reping.id"
              value={editForm.email}
              onChange={(e) =>
                setEditForm({ ...editForm, email: e.target.value })
              }
              error={editErrors.email}
            />

            <Input
              label="Nomor WhatsApp *"
              placeholder="+62 812 3456 7890"
              value={editForm.nomorWhatsApp}
              onChange={(e) =>
                setEditForm({ ...editForm, nomorWhatsApp: e.target.value })
              }
              error={editErrors.nomorWhatsApp}
            />

            {/* Readonly Role */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold tracking-wide text-text-secondary uppercase">
                Role Akun (Informasi)
              </label>
              <input
                type="text"
                disabled
                value={profile.role}
                className="w-full h-11 bg-background border border-borderColor rounded-2xl px-3 text-xs font-bold text-text-secondary cursor-not-allowed"
              />
              <span className="text-[10px] text-text-secondary">
                Role hanya dapat diubah oleh Super Admin dari menu Kelola Admin.
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-borderColor">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsEditModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL UBAH PASSWORD */}
        <Modal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
          title="Ubah Password"
          subtitle="Masukkan password saat ini dan password baru minimal 8 karakter."
          maxWidth="sm"
        >
          <form onSubmit={handleSavePassword} className="flex flex-col gap-4">
            <Input
              type="password"
              label="Password Saat Ini *"
              placeholder="Masukkan password saat ini..."
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  currentPassword: e.target.value,
                })
              }
              error={passwordErrors.currentPassword}
            />

            <Input
              type="password"
              label="Password Baru *"
              placeholder="Minimal 8 karakter..."
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: e.target.value,
                })
              }
              error={passwordErrors.newPassword}
            />

            <Input
              type="password"
              label="Konfirmasi Password Baru *"
              placeholder="Ulangi password baru..."
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  confirmPassword: e.target.value,
                })
              }
              error={passwordErrors.confirmPassword}
            />

            <div className="flex items-center justify-end gap-3 mt-2 pt-3 border-t border-borderColor">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsPasswordModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="primary">
                Simpan Password
              </Button>
            </div>
          </form>
        </Modal>

        {/* MODAL LOGOUT */}
        <Modal
          isOpen={isLogoutModalOpen}
          onClose={() => setIsLogoutModalOpen(false)}
          title="Konfirmasi Logout"
          subtitle="Apakah Anda yakin ingin keluar dari akun ini?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Anda akan keluar dari sesi Re:Ping aktif.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setIsLogoutModalOpen(false)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmLogout}>
                Logout Sekarang
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AppShell>
  );
}
