import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { RePingLogo } from "@/components/branding/reping-logo";
import {
  ShieldCheck,
  Database,
  HardDrive,
  Key,
  Mic,
  Music,
  Bell,
  FileText,
  Lock,
  Server,
  Share2,
  UserCheck,
  Trash2,
  RefreshCw,
  Mail,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Cookie,
  UserX,
  Info,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — Re:PING",
  description: "Kebijakan privasi aplikasi Re:PING.",
};

// TODO: Ganti support@reping.example dengan alamat email dukungan resmi Re:PING jika sudah tersedia.
const SUPPORT_EMAIL = "support@reping.example";

const sectionsNav = [
  { id: "pendahuluan", label: "1. Pendahuluan" },
  { id: "data-digunakan", label: "2. Data yang Kami Gunakan" },
  { id: "cara-disimpan", label: "3. Cara Data Disimpan" },
  { id: "google-login", label: "4. Penggunaan Google Login" },
  { id: "microphone", label: "5. Microphone & Rekaman Audio" },
  { id: "custom-audio", label: "6. Custom Ringtone" },
  { id: "notification", label: "7. Notification" },
  { id: "audit-log", label: "8. Audit Log" },
  { id: "keamanan-data", label: "9. Keamanan Data" },
  { id: "penyimpanan-lokal", label: "10. Penyimpanan Lokal" },
  { id: "berbagi-data", label: "11. Berbagi Data" },
  { id: "hak-pengguna", label: "12. Hak Pengguna" },
  { id: "penghapusan-data", label: "13. Penghapusan Data" },
  { id: "kebijakan-anak", label: "14. Data Anak-Anak" },
  { id: "cookie-pelacakan", label: "15. Cookie & Pelacakan" },
  { id: "pihak-ketiga", label: "16. Layanan Pihak Ketiga" },
  { id: "perubahan-kebijakan", label: "17. Perubahan Kebijakan" },
  { id: "kontak", label: "18. Kontak" },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/30">
      {/* Top Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#1A1B20]/90 backdrop-blur-md border-b border-borderColor transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 hover:opacity-90 transition-opacity"
            aria-label="Re:PING Home"
          >
            <RePingLogo size="md" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-xl border border-borderColor hover:bg-background text-xs font-bold text-text-primary transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Masuk</span>
            </Link>
            <Link
              href="/register"
              className="px-3.5 py-2 rounded-xl bg-gradient-pink-lavender text-text-primary text-xs font-extrabold shadow-soft-sm hover:shadow-soft-md transition-all hidden sm:inline-flex"
            >
              Daftar Akun
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col gap-8">
        {/* HERO TITLE HEADER */}
        <section className="bg-gradient-pink-lavender p-6 sm:p-10 rounded-3xl border border-borderColor shadow-soft-sm relative overflow-hidden flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-white/80 dark:bg-black/30 backdrop-blur-xs rounded-full text-[11px] font-black uppercase tracking-wider text-primary-dark border border-primary/20">
              Kebijakan Privasi Resmi
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
              Privacy Policy Re:PING
            </h1>
            <p className="text-sm sm:text-base font-medium text-text-secondary">
              Kebijakan Privasi & Transparansi Pengolahan Data Pengguna
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary pt-2 border-t border-black/10 dark:border-white/10">
            <Info className="w-4 h-4 text-primary-dark shrink-0" />
            <span>Terakhir diperbarui: 13 Agustus 2026</span>
          </div>
        </section>

        {/* IMPORTANT NOTICE: LOCAL-ONLY ARCHITECTURE DISCLAIMER */}
        <section className="p-5 sm:p-6 bg-status-warning/10 border-2 border-status-warning/40 rounded-3xl flex flex-col sm:flex-row items-start gap-4 shadow-soft-sm">
          <div className="w-10 h-10 rounded-2xl bg-status-warning/20 text-status-warning flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-1.5 flex-1">
            <h2 className="text-sm font-extrabold text-text-primary uppercase tracking-wide flex items-center gap-2">
              <span>Arsitektur Penyimpanan Lokal (Local-Only Architecture)</span>
            </h2>
            <p className="text-xs sm:text-sm text-text-primary leading-relaxed font-semibold bg-white/60 dark:bg-black/20 p-3.5 rounded-2xl border border-status-warning/20">
              &quot;Pada versi saat ini, sebagian data aplikasi disimpan secara lokal pada perangkat/browser pengguna. Oleh karena itu data lokal tidak secara otomatis tersinkron antar perangkat kecuali fitur sinkronisasi server telah diaktifkan.&quot;
            </p>
          </div>
        </section>

        {/* QUICK JUMP / NAVIGATION CHIPS */}
        <section className="p-4 sm:p-5 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-3">
          <span className="text-xs font-extrabold text-text-secondary uppercase tracking-wider">
            Daftar Isi Kebijakan Privasi
          </span>
          <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
            {sectionsNav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="px-3 py-1.5 bg-background hover:bg-primary/10 hover:text-primary-dark border border-borderColor rounded-xl text-xs font-semibold transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </section>

        {/* SECTIONS CONTENT */}
        <div className="flex flex-col gap-6">
          {/* 1. PENDAHULUAN */}
          <section
            id="pendahuluan"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary-dark flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                1. Pendahuluan
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Selamat datang di <strong>Re:PING</strong>. Re:PING adalah platform pengingat jadwal balas chat dan pengelolaan shift admin yang dirancang untuk membantu tim layanan pelanggan, tim penjualan, dan admin profesional merespons komunikasi secara tepat waktu dan terorganisir.
              </p>
              <p>
                Kami sangat menghargai privasi Anda dan berkomitmen untuk melindungi data serta informasi yang Anda percayakan kepada kami. Kebijakan Privasi ini dibuat untuk memberikan transparansi penuh mengenai data apa yang diolah oleh Re:PING, bagaimana data tersebut disimpan pada browser/perangkat Anda, serta hak-hak yang Anda miliki sebagai pengguna aplikasi.
              </p>
            </div>
          </section>

          {/* 2. DATA YANG KAMI GUNAKAN */}
          <section
            id="data-digunakan"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-lavender/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                2. Data yang Kami Gunakan
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING secara jujur dan terbatas hanya mengolah data yang benar-benar dibutuhkan untuk menjalankan fungsi dan fitur pengingat jadwal aplikasi. Data tersebut meliputi:
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Identitas Akun:</strong>
                    <span>Nama lengkap, username, dan alamat email.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Profil & Kontak:</strong>
                    <span>Nomor WhatsApp (jika diisi) dan foto avatar (jika digunakan).</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Data Admin & Tim:</strong>
                    <span>Daftar admin, peran (role), dan status aktif admin.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Jadwal & Shift:</strong>
                    <span>Jadwal balas chat, jadwal shift, data libur/cuti, dan admin pengganti.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Pengingat & Alarm:</strong>
                    <span>Daftar pengingat aktif, jam pengingat, dan riwayat konfirmasi alarm.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Pengaturan Aplikasi:</strong>
                    <span>Tema tampilan (light/dark), preferensi nada dering, dan volume.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Audit Log Sistem:</strong>
                    <span>Catatan aktivitas lokal aplikasi untuk keperluan keamanan internal.</span>
                  </div>
                </li>
                <li className="p-3 bg-background border border-borderColor rounded-2xl flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-text-primary block text-xs">Custom Audio & Rekaman:</strong>
                    <span>File audio pilihan pengguna & rekaman suara jika memilih merekam nada via microphone.</span>
                  </div>
                </li>
              </ul>
              <p className="text-xs italic text-text-muted pt-1">
                Re:PING tidak pernah mengumpulkan data pribadi di luar daftar di atas dan tidak mengambil informasi rahasia tanpa persetujuan Anda.
              </p>
            </div>
          </section>

          {/* 3. CARA DATA DISIMPAN */}
          <section
            id="cara-disimpan"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-soft-blue/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <HardDrive className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                3. Cara Data Disimpan
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Sebagian besar data aplikasi Re:PING saat ini disimpan secara lokal langsung pada browser atau perangkat pengguna menggunakan teknologi penyimpanan web:
              </p>
              <div className="flex flex-col gap-3.5 pt-1">
                <div className="p-4 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-1">
                    1. Penyimpanan LocalStorage
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Data berukuran ringan seperti <code>session</code>, <code>profile</code>, daftar <code>admin</code>, <code>schedule</code> (jadwal balas chat), <code>shift</code>, <code>leave</code> (cuti), <code>reminder</code>, <code>settings</code> (pengaturan), dan <code>audit log</code> disimpan di browser pengguna melalui <strong>localStorage</strong>.
                  </p>
                </div>

                <div className="p-4 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-1">
                    2. Penyimpanan IndexedDB
                  </h3>
                  <p className="text-xs text-text-secondary">
                    File audio kustom (*custom ringtone*), audio yang diunggah, atau rekaman suara disimpan secara lokal menggunakan database browser <strong>IndexedDB</strong> pada perangkat Anda agar dapat diputar dengan responsif tanpa memerlukan koneksi internet.
                  </p>
                </div>
              </div>
              <p className="text-xs font-semibold text-primary-dark pt-1">
                Transparansi: Saat ini Re:PING tidak menggunakan database cloud terpusat untuk menyimpan data operasional aplikasi harian Anda.
              </p>
            </div>
          </section>

          {/* 4. PENGGUNAAN GOOGLE LOGIN */}
          <section
            id="google-login"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Key className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                4. Penggunaan Google Login
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING menyediakan opsi kemudahan masuk menggunakan layanan <strong>Google Sign-In</strong> (Google Identity Services API).
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Tujuan Autentikasi:</strong> Google Login digunakan semata-mata untuk memverifikasi identitas pengguna saat proses masuk atau pendaftaran akun.
                </li>
                <li>
                  <strong>Tanpa Penyimpanan Password:</strong> Re:PING <strong>TIDAK PERNAH</strong> menerima, meminta, atau menyimpan password akun Google Anda.
                </li>
                <li>
                  <strong>Verifikasi Token Aman:</strong> Verifikasi ID Token dari Google diproses di sisi server (*server-side token verification*).
                </li>
                <li>
                  <strong>Perlindungan Rahasia (Secrets):</strong> Client secret Google hanya disimpan pada file konfigurasi server yang aman dan <strong>tidak pernah dituliskan</strong> di dalam kode publik atau Privacy Policy ini.
                </li>
                <li>
                  <strong>Informasi Dasar Akun:</strong> Data dasar akun yang diizinkan oleh pengguna (seperti nama lengkap dan email) hanya digunakan untuk membuat atau menghubungkan akun Re:PING.
                </li>
              </ul>
            </div>
          </section>

          {/* 5. MICROPHONE & REKAMAN AUDIO */}
          <section
            id="microphone"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                5. Microphone & Rekaman Audio
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING menghormati privasi ruang fisik dan komunikasi pengguna:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Penggunaan Disengaja:</strong> Akses microphone hanya aktif jika pengguna secara eksplisit menekan tombol dan membuka fitur <strong>&quot;Rekam Nada&quot;</strong> di aplikasi.
                </li>
                <li>
                  <strong>Izin Perangkat (Permission Prompt):</strong> Browser atau sistem operasi akan menampilkan pop-up konfirmasi izin sebelum microphone dapat digunakan.
                </li>
                <li>
                  <strong>Tanpa Perekaman Diam-Diam:</strong> Re:PING <strong>TIDAK BISA</strong> dan <strong>TIDAK PERNAH</strong> merekam audio secara diam-diam di latar belakang.
                </li>
                <li>
                  <strong>Penghentian Stream Segera:</strong> Setelah proses merekam selesai atau dibatalkan, aliran microphone (*audio stream tracks*) langsung dihentikan dan ditutup sepenuhnya oleh aplikasi.
                </li>
              </ul>
            </div>
          </section>

          {/* 6. CUSTOM RINGTONE */}
          <section
            id="custom-audio"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Music className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                6. Custom Ringtone & Alarm Audio
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING memberikan kebebasan bagi pengguna untuk mengatur nada pengingat alarm:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Pengguna dapat memilih file audio milik sendiri dari komputer/HP.</li>
                <li>Pengguna dapat merekam nada suara secara langsung via microphone.</li>
                <li>Pengguna dapat mengatur nada tersebut sebagai suara alarm pengingat balas chat.</li>
              </ul>
              <p className="text-xs font-medium text-text-primary bg-background p-3 rounded-2xl border border-borderColor">
                Seluruh berkas audio kustom tersebut disimpan secara lokal di browser/perangkat Anda melalui IndexedDB dan tidak diunggah ke server publik.
              </p>
            </div>
          </section>

          {/* 7. NOTIFICATION */}
          <section
            id="notification"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                7. Notification (Notifikasi Browser & Perangkat)
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Fitur notifikasi digunakan untuk mengirimkan pengingat visual dan suara mengenai jadwal balas chat dan pergantian shift admin.
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Notifikasi hanya akan dikirimkan jika Anda telah menyetujui izin (*Notification Permission*) pada browser Anda.</li>
                <li>Anda dapat mengubah atau menghentikan izin notifikasi kapan saja melalui menu pengaturan browser/sistem operasi.</li>
                <li>
                  <strong>Batasan Perangkat:</strong> Pengiriman notifikasi dipengaruhi oleh kebijakan hemat daya OS, status tab browser, dan mode fokus. Oleh karena itu, Re:PING tidak dapat menjamin notifikasi akan selalu muncul di 100% semua kondisi perangkat.
                </li>
              </ul>
            </div>
          </section>

          {/* 8. AUDIT LOG */}
          <section
            id="audit-log"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                8. Audit Log Aktivitas & Keamanan
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Untuk menjaga akuntabilitas operasional tim dan keamanan sistem, Re:PING mencatat aktivitas aplikasi tertentu meliputi:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-1">
                <div className="p-2.5 bg-background rounded-xl text-center text-xs font-semibold border border-borderColor">Login & Logout</div>
                <div className="p-2.5 bg-background rounded-xl text-center text-xs font-semibold border border-borderColor">Registrasi Akun</div>
                <div className="p-2.5 bg-background rounded-xl text-center text-xs font-semibold border border-borderColor">Perubahan Admin</div>
                <div className="p-2.5 bg-background rounded-xl text-center text-xs font-semibold border border-borderColor">Perubahan Shift & Jadwal</div>
              </div>
              <p className="font-semibold text-text-primary pt-1">
                Hal yang TIDAK PERNAH dicatat dalam Audit Log:
              </p>
              <ul className="list-disc pl-5 text-xs space-y-1 text-status-danger">
                <li>Password pengguna</li>
                <li>Google client secret</li>
                <li>Token rahasia autentikasi</li>
              </ul>
            </div>
          </section>

          {/* 9. KEAMANAN DATA */}
          <section
            id="keamanan-data"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                9. Keamanan Data
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING menerapkan langkah-langkah keamanan berlapis yang relevan untuk melindungi integritas sistem, antara lain:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary">Protected Routes</h3>
                  <p className="text-xs text-text-secondary">Pencegahan akses halaman internal tanpa sesi autentikasi valid.</p>
                </div>
                <div className="p-3 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary">Server-Side Token Verification</h3>
                  <p className="text-xs text-text-secondary">Verifikasi kriptografi token Google di sisi server.</p>
                </div>
                <div className="p-3 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary">Environment Secret Separation</h3>
                  <p className="text-xs text-text-secondary">Pemisahan variabel kunci rahasia aplikasi dari kode publik.</p>
                </div>
                <div className="p-3 bg-background border border-borderColor rounded-2xl">
                  <h3 className="text-xs font-bold text-text-primary">Security Headers & Audit Logging</h3>
                  <p className="text-xs text-text-secondary">Proteksi header keamanan web dan pencatatan audit aktivitas.</p>
                </div>
              </div>
              <p className="text-xs italic text-text-muted pt-1">
                Catatan Realistis: Meskipun kami menerapkan standar keamanan web modern, tidak ada metode transmisi internet atau penyimpanan elektronik yang 100% bebas dari risiko. Kami tidak membuat klaim berlebihan yang menjamin sistem mutlak tidak dapat diretas.
              </p>
            </div>
          </section>

          {/* 10. PENYIMPANAN LOKAL */}
          <section
            id="penyimpanan-lokal"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Server className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                10. Penyimpanan Lokal (Local-Only Architecture)
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p className="font-bold text-text-primary p-4 bg-primary/10 border border-primary/30 rounded-2xl">
                &quot;Pada versi saat ini, sebagian data aplikasi disimpan secara lokal pada perangkat/browser pengguna. Oleh karena itu data lokal tidak secara otomatis tersinkron antar perangkat kecuali fitur sinkronisasi server telah diaktifkan.&quot;
              </p>
              <p>
                Konsep *Local-Only Architecture* memberikan keuntungan privasi tinggi di mana data operasional tim Anda tetap berada di perangkat lokal Anda. Namun, ini juga berarti Anda bertanggung jawab untuk tidak membersihkan penyimpanan browser jika ingin mempertahankan data tersebut pada perangkat yang sama.
              </p>
            </div>
          </section>

          {/* 11. BERBAGI DATA */}
          <section
            id="berbagi-data"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Share2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                11. Berbagi Data
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Jujur dan Transparan: Re:PING <strong>TIDAK PERNAH MENJUAL</strong> data pribadi pengguna kepada pihak ketiga atau broker data.
              </p>
              <p>
                Pengungkapan data hanya terjadi dalam kondisi terbatas:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Penyedia Autentikasi:</strong> Penggunaan Google Login melibatkan interaksi dengan infrastruktur Google Sign-In untuk memverifikasi token sesi Anda.
                </li>
                <li>
                  <strong>Kewajiban Hukum:</strong> Apabila diharuskan oleh hukum atau perintah pengadilan yang sah.
                </li>
              </ul>
            </div>
          </section>

          {/* 12. HAK PENGGUNA */}
          <section
            id="hak-pengguna"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                12. Hak Pengguna
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>Sebagai pengguna Re:PING, Anda memiliki hak penuh untuk:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Mengakses, mengubah, atau memperbarui informasi profil dan jadwal admin di aplikasi.</li>
                <li>Mengatur atau mencabut izin akses microphone dan notifikasi melalui browser Anda.</li>
                <li>Mengosongkan atau menghapus seluruh penyimpanan data lokal aplikasi dari browser Anda kapan saja.</li>
              </ul>
            </div>
          </section>

          {/* 13. PENGHAPUSAN DATA */}
          <section
            id="penghapusan-data"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                13. Penghapusan Data
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Anda dapat menghapus data lokal Re:PING dengan langkah mudah:
              </p>
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>Melalui Fitur Aplikasi:</strong> Gunakan menu <em>Pengaturan</em> &gt; <em>Keluar Akun / Reset Sesi</em> (jika tersedia).
                </li>
                <li>
                  <strong>Melalui Pengaturan Browser:</strong> Hapus *Clear Browsing Data* / *Site Storage* (localStorage & IndexedDB) untuk domain Re:PING.
                </li>
              </ol>
              <p className="text-xs text-text-muted">
                Untuk akun atau sesi autentikasi yang dikelola via backend, Anda dapat mengikuti mekanisme manajemen akun yang tersedia di aplikasi.
              </p>
            </div>
          </section>

          {/* 14. DATA ANAK-ANAK */}
          <section
            id="kebijakan-anak"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <UserX className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                14. Privasi Anak-Anak
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING merupakan aplikasi manajemen kerja dan pengingat bisnis yang ditujukan untuk penggunaan profesional. <strong>Re:PING tidak secara khusus ditujukan untuk anak-anak.</strong> Kami tidak dengan sengaja mengumpulkan data pribadi dari anak-anak di bawah umur.
              </p>
            </div>
          </section>

          {/* 15. COOKIE & PELACAKAN PIHAK KETIGA */}
          <section
            id="cookie-pelacakan"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-600/10 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Cookie className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                15. Penggunaan Cookie & Pelacakan
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Re:PING <strong>TIDAK MENGGUNAKAN</strong> cookie pelacak iklan pihak ketiga (*third-party advertising cookies*) atau cookie pemasaran. Sesi autentikasi dasar dan preferensi tema aplikasi disimpan menggunakan media penyimpanan browser lokal (localStorage).
              </p>
            </div>
          </section>

          {/* 16. LAYANAN PIHAK KETIGA */}
          <section
            id="pihak-ketiga"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <ExternalLink className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                16. Layanan Pihak Ketiga
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Layanan pihak ketiga yang benar-benar dihubungkan ke aplikasi Re:PING saat ini hanyalah:
              </p>
              <div className="p-3 bg-background border border-borderColor rounded-2xl flex items-center gap-3">
                <span className="font-extrabold text-text-primary text-xs">Google Sign-In (Google OAuth 2.0)</span>
                <span className="text-[11px] text-text-secondary">— Layanan Autentikasi Pengguna</span>
              </div>
              <p className="text-xs text-text-muted">
                Re:PING tidak memasang Google Analytics, Meta Pixel, Firebase Analytics, atau skrip pelacak eksternal lainnya.
              </p>
            </div>
          </section>

          {/* 17. PERUBAHAN KEBIJAKAN */}
          <section
            id="perubahan-kebijakan"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                17. Perubahan Kebijakan Privasi
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-3">
              <p>
                Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu sesuai dengan penguatan fitur atau regulasi yang berlaku. Setiap perubahan akan dicantumkan di halaman ini dengan memperbarui tanggal <em>&quot;Terakhir diperbarui&quot;</em> di bagian atas.
              </p>
            </div>
          </section>

          {/* 18. KONTAK */}
          <section
            id="kontak"
            className="p-6 sm:p-8 bg-white dark:bg-[#1D1E24] border border-borderColor rounded-3xl shadow-soft-sm flex flex-col gap-4 scroll-mt-20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/20 text-primary-dark flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-text-primary">
                18. Kontak & Tim Support
              </h2>
            </div>
            <div className="text-xs sm:text-sm text-text-secondary leading-relaxed flex flex-col gap-4">
              <p>
                Jika Anda memiliki pertanyaan, masukan, atau permintaan terkait Kebijakan Privasi Re:PING, silakan hubungi tim dukungan kami di:
              </p>

              <div className="p-4 bg-background border border-borderColor rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-dark text-white flex items-center justify-center font-bold shrink-0">
                    @
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-text-secondary block uppercase">
                      Email Dukungan Privasi
                    </span>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}`}
                      className="text-xs sm:text-sm font-extrabold text-primary-dark hover:underline"
                    >
                      {SUPPORT_EMAIL}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-12 bg-white dark:bg-[#1A1B20] border-t border-borderColor py-8 transition-colors">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <RePingLogo size="sm" />
            <span className="text-xs text-text-secondary">
              Pengingat jadwal balas chat dan pergantian shift admin.
            </span>
          </div>

          {/* Navigation Links required by prompt */}
          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-text-secondary"
          >
            <Link
              href="/privacy-policy"
              className="text-primary-dark hover:underline font-extrabold"
            >
              Privacy Policy
            </Link>
            <span className="text-borderColor">•</span>
            <Link
              href="/terms"
              className="hover:text-text-primary hover:underline"
            >
              Terms of Service
            </Link>
            <span className="text-borderColor">•</span>
            <Link
              href="/login"
              className="hover:text-text-primary hover:underline"
            >
              Login
            </Link>
            <span className="text-borderColor">•</span>
            <Link
              href="/register"
              className="hover:text-text-primary hover:underline"
            >
              Register
            </Link>
          </nav>
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 mt-6 border-t border-borderColor text-center text-[11px] text-text-muted">
          &copy; {new Date().getFullYear()} Re:PING. Hak cipta dilindungi undang-undang.
        </div>
      </footer>
    </div>
  );
}
