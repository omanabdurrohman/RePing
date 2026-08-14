"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { RePingMascot, MascotState } from "@/components/ui/mascot";
import { RePingLogo } from "@/components/branding/reping-logo";
import { loginUser, loginGoogleUser, getCurrentSession } from "@/lib/auth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Loader2,
} from "lucide-react";

declare global {
  interface Window {
    google?: any;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Form State
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // UI State
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Google OAuth Config Modal
  const [showGoogleModal, setShowGoogleModal] = useState(false);

  // Handle Google Credential Response from GIS
  const handleGoogleCredentialResponse = useCallback(
    async (response: any) => {
      if (!response || !response.credential) {
        setMascotState("error");
        setErrorMessage("Gagal menerima ID Token dari Google.");
        return;
      }

      setIsSubmitting(true);
      setMascotState("email_focus");
      setErrorMessage(null);

      try {
        // 1. Send ID Token to server-side verification endpoint
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ credential: response.credential }),
        });

        const data = await res.json();

        if (!res.ok || !data.success || !data.googleUser) {
          setIsSubmitting(false);
          setMascotState("error");
          setErrorMessage(
            data.message || "Gagal memverifikasi token Google di server."
          );
          return;
        }

        // 2. Perform account matching / linking in reping_admins
        const loginRes = loginGoogleUser(data.googleUser);

        if (loginRes.success && loginRes.user) {
          setMascotState("success");
          setSuccessMessage(
            `Selamat datang, ${loginRes.user.nama}! Berhasil masuk dengan Google.`
          );

          setTimeout(() => {
            router.push("/dashboard");
          }, 1000);
        } else {
          setIsSubmitting(false);
          setMascotState("error");
          setErrorMessage(
            loginRes.message || "Gagal memproses akun Google pada sistem Re:PING."
          );
        }
      } catch (err) {
        console.error("Error Google Auth:", err);
        setIsSubmitting(false);
        setMascotState("error");
        setErrorMessage(
          "Terjadi kesalahan koneksi saat login dengan Google. Silakan coba lagi."
        );
      }
    },
    [router]
  );

  // Initialize Google Identity Services (GIS)
  const initGoogleGIS = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (
      typeof window !== "undefined" &&
      window.google?.accounts?.id &&
      clientId &&
      clientId !== "YOUR_GOOGLE_CLIENT_ID"
    ) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        if (googleBtnRef.current) {
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            type: "standard",
            theme: "outline",
            size: "large",
            text: "continue_with",
            shape: "pill",
            width: "320",
          });
        }
      } catch (e) {
        console.error("GIS initialization error:", e);
      }
    }
  }, [handleGoogleCredentialResponse]);

  useEffect(() => {
    const session = getCurrentSession();
    if (session) {
      router.replace("/dashboard");
      return;
    }
    initGoogleGIS();
  }, [router, initGoogleGIS]);

  // Password Input Change Handler
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);

    if (val.length > 0) {
      setMascotState("password_focus");
    } else {
      setMascotState("idle");
    }
  };

  // Submit Standard Login Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!emailOrUsername.trim() || !password) {
      setMascotState("error");
      setErrorMessage("Silakan isi Email / Username dan Password.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = loginUser(emailOrUsername, password);

      if (res.success && res.user) {
        setMascotState("success");
        setSuccessMessage(`Selamat datang kembali, ${res.user.nama}!`);

        setTimeout(() => {
          router.push("/dashboard");
        }, 1000);
      } else {
        setIsSubmitting(false);
        setMascotState("error");
        setErrorMessage(
          res.message || "Email / Username atau Password tidak sesuai."
        );
      }
    }, 600);
  };

  // Handle Google Sign-In Click
  const handleGoogleSignIn = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId || clientId === "YOUR_GOOGLE_CLIENT_ID") {
      setShowGoogleModal(true);
      return;
    }

    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      initGoogleGIS();
      window.google.accounts.id.prompt((notification: any) => {
        if (
          notification.isNotDisplayed() ||
          notification.isSkippedMoment()
        ) {
          const hiddenGisBtn = googleBtnRef.current?.querySelector(
            "div[role=button]"
          ) as HTMLElement;
          if (hiddenGisBtn) {
            hiddenGisBtn.click();
          }
        }
      });
    } else {
      setShowGoogleModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col justify-center items-center px-4 py-8 relative selection:bg-primary/30">
      {/* Load Google Identity Services Script */}
      <Script
        src="https://accounts.google.com/gsi/client"
        onLoad={initGoogleGIS}
        strategy="afterInteractive"
      />

      {/* Background Soft Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-pink-lavender rounded-full blur-3xl opacity-30 pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-white border border-borderColor rounded-3xl shadow-soft-lg p-6 sm:p-8 flex flex-col gap-6 relative z-10 animate-fade-in transition-all">
        {/* Brand Header */}
        <div className="text-center flex flex-col items-center justify-center">
          <RePingLogo variant="full" size="lg" />
        </div>

        {/* INTERACTIVE MASCOT */}
        <RePingMascot state={mascotState} />

        {/* Welcome Text */}
        <div className="text-center">
          <h2 className="text-base font-extrabold text-text-primary">
            Selamat Datang 👋
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Masuk ke akun Re:PING untuk mengelola jadwal dan pengingat chat.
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

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Email / Username Input */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-identifier"
              className="text-xs font-bold text-text-primary flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5 text-primary-dark" />
              Email atau Username *
            </label>
            <input
              id="login-identifier"
              type="text"
              placeholder="Masukkan email atau username..."
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              onFocus={() => setMascotState("email_focus")}
              onBlur={() =>
                setMascotState(password.length > 0 ? "password_focus" : "idle")
              }
              className="w-full h-11 px-4 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
              required
            />
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="text-xs font-bold text-text-primary flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-primary-dark" />
                Password *
              </label>

              <button
                type="button"
                onClick={() =>
                  alert(
                    "Silakan hubungi Super Admin Re:Ping untuk mengatur ulang kata sandi akun Anda."
                  )
                }
                className="text-[11px] font-bold text-primary-dark hover:underline cursor-pointer"
              >
                Lupa password?
              </button>
            </div>

            <div className="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password..."
                value={password}
                onChange={handlePasswordChange}
                onFocus={() => setMascotState("password_focus")}
                onBlur={() => {
                  if (password.length === 0) setMascotState("idle");
                }}
                className="w-full h-11 pl-4 pr-11 bg-background border border-borderColor rounded-2xl text-xs font-medium text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary-dark transition-all"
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

          {/* Remember Me */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember-me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-primary-dark cursor-pointer rounded"
            />
            <label
              htmlFor="remember-me"
              className="text-xs text-text-secondary font-medium cursor-pointer"
            >
              Ingat akun saya di perangkat ini
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 mt-2 bg-gradient-pink-lavender text-text-primary font-extrabold text-xs rounded-2xl shadow-soft-sm hover:shadow-soft-md active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>MEMPROSES...</span>
              </>
            ) : (
              <>
                <span>MASUK SEKARANG</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-1">
          <div className="flex-1 h-[1px] bg-borderColor" />
          <span className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">
            atau
          </span>
          <div className="flex-1 h-[1px] bg-borderColor" />
        </div>

        {/* Google OAuth Button Container */}
        <div className="relative w-full">
          <button
            type="button"
            disabled={isSubmitting}
            aria-label="Lanjutkan dengan Google"
            onClick={handleGoogleSignIn}
            className="w-full h-11 bg-white border border-borderColor hover:bg-background text-text-primary font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-3 shadow-soft-sm cursor-pointer disabled:opacity-50"
          >
            {/* Official Google G Logo SVG */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.29v3.15C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.29C.47 8.21 0 10.05 0 12s.47 3.79 1.29 5.42l3.99-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.58l3.99 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Lanjutkan dengan Google</span>
          </button>

          {/* Hidden Container for rendering Google GIS SDK button if needed */}
          <div ref={googleBtnRef} className="hidden" />
        </div>

        {/* Register & Privacy Policy Footer Links */}
        <div className="text-center text-xs font-semibold text-text-secondary pt-2 border-t border-borderColor flex flex-col gap-1.5">
          <div>
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-primary-dark font-extrabold hover:underline"
            >
              Buat Akun Baru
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

      {/* Google OAuth Configuration Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-borderColor rounded-3xl p-6 max-w-sm w-full flex flex-col gap-4 text-center shadow-soft-lg">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary-dark mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-extrabold text-text-primary">
                Konfigurasi Google OAuth
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Google Sign-In OAuth 2.0 membutuhkan variabel lingkungan{" "}
                <code className="font-bold text-primary-dark bg-background px-1 py-0.5 rounded">
                  NEXT_PUBLIC_GOOGLE_CLIENT_ID
                </code>{" "}
                pada file <code className="font-bold bg-background px-1 py-0.5 rounded">.env.local</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowGoogleModal(false)}
              className="w-full h-10 bg-gradient-pink-lavender text-text-primary font-bold text-xs rounded-xl cursor-pointer"
            >
              Tutup & Masuk via Email/Username
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
