import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { RePingLogo } from "@/components/branding/reping-logo";
import { ShieldAlert, ArrowLeft, Info } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service — Re:PING",
  description: "Syarat dan Ketentuan penggunaan aplikasi Re:PING.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/30">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#1A1B20]/90 backdrop-blur-md border-b border-borderColor transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <RePingLogo size="md" />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/privacy-policy"
              className="px-3.5 py-2 rounded-xl border border-borderColor hover:bg-background text-xs font-bold text-text-primary transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Privacy Policy</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col gap-6 items-center text-center justify-center">
        <div className="w-14 h-14 rounded-3xl bg-primary/20 text-primary-dark flex items-center justify-center shadow-soft-sm">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary">
            Terms of Service (Syarat & Ketentuan)
          </h1>
          <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto">
            Halaman Syarat & Ketentuan penggunaan platform Re:PING sedang dalam tahap penyusunan resmi.
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm text-xs text-text-secondary text-left flex flex-col gap-3 w-full max-w-md">
          <div className="flex items-center gap-2 text-primary-dark font-extrabold">
            <Info className="w-4 h-4" />
            <span>Informasi Penting</span>
          </div>
          <p>
            Dengan menggunakan Re:PING saat ini, Anda menyetujui penggunaan aplikasi sesuai dengan peruntukan operasional tim, manajemen shift, dan pengingat balas chat sebagaimana dijelaskan pada Kebijakan Privasi kami.
          </p>
        </div>

        <div className="flex items-center gap-3 pt-4">
          <Link
            href="/privacy-policy"
            className="px-5 py-2.5 rounded-2xl bg-gradient-pink-lavender text-text-primary text-xs font-extrabold shadow-soft-sm hover:shadow-soft-md transition-all"
          >
            Baca Privacy Policy
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-2xl bg-white dark:bg-[#1D1E24] border border-borderColor text-text-primary text-xs font-bold hover:bg-background transition-all"
          >
            Kembali ke Halaman Login
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#1A1B20] border-t border-borderColor py-6 transition-colors">
        <div className="max-w-5xl mx-auto px-4 text-center text-xs text-text-secondary flex flex-col sm:flex-row items-center justify-between gap-4">
          <RePingLogo size="sm" />
          <nav aria-label="Footer Navigation" className="flex items-center gap-4 font-bold">
            <Link href="/privacy-policy" className="hover:text-primary-dark">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="text-primary-dark">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/login" className="hover:text-primary-dark">
              Login
            </Link>
            <span>•</span>
            <Link href="/register" className="hover:text-primary-dark">
              Register
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
