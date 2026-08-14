"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RePingMascot, MascotState } from "@/components/ui/mascot";
import { RePingLogo } from "@/components/branding/reping-logo";
import { registerUser, getCurrentSession } from "@/lib/auth";
import {
  User,
  AtSign,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Phone,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    const session = getCurrentSession();
    if (session) {
      router.replace("/dashboard");
    }
  }, [router]);

  // Form State
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  // UI State
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password Input Change Handlers
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    if (val.length > 0) {
      setMascotState("password_focus");
    } else {
      setMascotState("idle");
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setConfirmPassword(val);
    if (val.length > 0) {
      setMascotState("confirm_password_focus");
    } else {
      setMascotState("idle");
    }
  };

  // Submit Register Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!nama.trim() || !username.trim() || !email.trim() || !password) {
      setMascotState("error");
      setErrorMessage("Silakan lengkapi seluruh kolom wajib yang bertanda (*).");
      return;
    }

    if (password.length < 8) {
      setMascotState("error");
      setErrorMessage("Password minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setMascotState("error");
      setErrorMessage("Konfirmasi password tidak cocok dengan password awal.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = registerUser({
        nama,
        username,
        email,
        phone,
        password,
      });

      if (res.success && res.user) {
        setMascotState("success");
        setSuccessMessage(
          `Akun '${res.user.nama}' berhasil dibuat! Mengalihkan ke Halaman Login...`
        );

        setTimeout(() => {
          router.push("/login");
        }, 1200);
      } else {
        setIsSubmitting(false);
        setMascotState("error");
        setErrorMessage(
          res.message || "Gagal mendaftar. Silakan coba lagi."
        );
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col justify-center items-center px-4 py-8 relative selection:bg-primary/30">
      {/* Background Soft Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-peach-pink rounded-full blur-3xl opacity-30 pointer-events-none" />

      {/* Main Register Card */}
      <div className="w-full max-w-md bg-white border border-borderColor rounded-3xl shadow-soft-lg p-6 sm:p-8 flex flex-col gap-6 relative z-10 animate-fade-in transition-all">
        {/* Brand Header */}
        <div className="text-center flex flex-col items-center justify-center">
          <RePingLogo variant="full" size="lg" showTagline />
        </div>

        {/* INTERACTIVE MASCOT */}
        <RePingMascot state={mascotState} />

        {/* Welcome Text */}
        <div className="text-center">
          <h2 className="text-base font-extrabold text-text-primary">
            Daftar Akun Baru 👋
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Akun baru akan otomatis terhubung ke Kelola Admin Re:Ping.
          </p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div className="p-3 bg-status-success/10 border border-status-success/30 rounded-2xl flex items-center gap-2 text-xs font-bold text-status-success animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 bg-status-danger/10 border border-status-danger/30 rounded-2xl flex items-center gap-2 text-xs font-bold text-status-danger animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {/* Nama Lengkap Input */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-nama"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5 text-primary-dark" />
              Nama Lengkap *
            </label>
            <input
              id="reg-nama"
              type="text"
              placeholder="Contoh: Sarah Williams"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              onFocus={() => setMascotState("email_focus")}
              onBlur={() => setMascotState("idle")}
              className="w-full h-10 px-3.5 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
              required
            />
          </div>

          {/* Username Input */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-username"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <AtSign className="w-3.5 h-3.5 text-primary-dark" />
              Username Unik *
            </label>
            <input
              id="reg-username"
              type="text"
              placeholder="Contoh: sarahw"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onFocus={() => setMascotState("username_focus")}
              onBlur={() => setMascotState("idle")}
              className="w-full h-10 px-3.5 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
              required
            />
          </div>

          {/* Email Input */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-email"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-primary-dark" />
              Email Resmi *
            </label>
            <input
              id="reg-email"
              type="email"
              placeholder="Contoh: sarah@reping.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onFocus={() => setMascotState("email_focus")}
              onBlur={() => setMascotState("idle")}
              className="w-full h-10 px-3.5 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
              required
            />
          </div>

          {/* Nomor WhatsApp Input (Optional) */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-phone"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-primary-dark" />
              Nomor WhatsApp
            </label>
            <input
              id="reg-phone"
              type="text"
              placeholder="Contoh: +62 812 3456 7890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onFocus={() => setMascotState("email_focus")}
              onBlur={() => setMascotState("idle")}
              className="w-full h-10 px-3.5 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-password"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-primary-dark" />
              Password * (Min 8 karakter)
            </label>
            <div className="relative flex items-center">
              <input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password..."
                value={password}
                onChange={handlePasswordChange}
                onFocus={() => setMascotState("password_focus")}
                onBlur={() => {
                  if (password.length === 0) setMascotState("idle");
                }}
                className="w-full h-10 pl-3.5 pr-10 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1.5 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password Input */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="reg-confirm-password"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-primary-dark" />
              Konfirmasi Password *
            </label>
            <input
              id="reg-confirm-password"
              type={showPassword ? "text" : "password"}
              placeholder="Ulangi password..."
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              onFocus={() => setMascotState("confirm_password_focus")}
              onBlur={() => {
                if (confirmPassword.length === 0) setMascotState("idle");
              }}
              className="w-full h-10 px-3.5 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 mt-2 bg-gradient-pink-lavender text-text-primary font-extrabold text-xs rounded-2xl shadow-soft-sm hover:shadow-soft-md active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{isSubmitting ? "MENDAFTARKAN..." : "BUAT AKUN SEKARANG"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Login & Privacy Policy Footer Links */}
        <div className="text-center text-xs font-semibold text-text-secondary pt-2 border-t border-borderColor flex flex-col gap-1.5">
          <div>
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="text-primary-dark font-extrabold hover:underline"
            >
              Masuk Ke Akun
            </Link>
          </div>
          <div className="text-[11px] text-text-muted flex items-center justify-center gap-2">
            <Link
              href="/privacy-policy"
              className="hover:text-primary-dark hover:underline transition-colors"
            >
              Privacy Policy
            </Link>
            <span>•</span>
            <Link
              href="/terms"
              className="hover:text-primary-dark hover:underline transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
