"use client";

import React, { useState, useEffect, useRef } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import {
  AppSettings,
  SETTINGS_STORAGE_KEY,
  defaultSettings,
  getStoredSettings,
  saveStoredSettings,
  applyGlobalTheme,
  AlarmSoundSetting,
} from "@/lib/settings-store";
import {
  playPreviewAudio,
  stopPreviewAudio,
} from "@/lib/alarm-engine";
import {
  saveCustomAudio,
  getCustomAudios,
  deleteCustomAudio,
  CustomAudioItem,
} from "@/lib/audio-storage";
import { logActivity } from "@/lib/audit-logger";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Monitor,
  Bell,
  Shield,
  Sliders,
  CheckCircle2,
  Volume2,
  VolumeX,
  Mail,
  Lock,
  Key,
  RotateCcw,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  Play,
  Square,
  Upload,
  Mic,
  Trash2,
  Check,
  Music,
  FileMusic,
  FileAudio,
} from "lucide-react";

interface ProjectAudioItem {
  id: string;
  name: string;
  url: string;
  type: string;
}

const BUILTIN_TONES = [
  { id: "reping-bell", name: "RePing Bell (Default Soft)" },
  { id: "soft-bell", name: "Soft Bell (Nada Lembut)" },
  { id: "digital-alarm", name: "Digital Alarm (Double Beep)" },
  { id: "gentle-reminder", name: "Gentle Reminder (Harmonis)" },
  { id: "classic-alarm", name: "Classic Alarm (Pulsa Klasik)" },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("tampilan");

  // Settings State
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  // Custom Audio State (IndexedDB & Project Files)
  const [customAudios, setCustomAudios] = useState<CustomAudioItem[]>([]);
  const [projectAudios, setProjectAudios] = useState<ProjectAudioItem[]>([]);
  const [playingPreviewId, setPlayingPreviewId] = useState<string | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Recorder State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete Confirm Modal State
  const [deleteTargetItem, setDeleteTargetItem] = useState<CustomAudioItem | null>(null);

  // Reset Confirmation Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<{ [key: string]: string }>({});

  // Initial Load from localStorage, IndexedDB, and Next.js API
  useEffect(() => {
    const loaded = getStoredSettings();
    setSettings(loaded);
    applyGlobalTheme(loaded.appearance.theme);

    // Load custom audios from IndexedDB (reping_audio)
    getCustomAudios().then((list) => {
      setCustomAudios(list);
    });

    // Fetch project audio files from GET /api/custom-sounds
    fetch("/api/custom-sounds")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProjectAudios(data);
      })
      .catch((err) => console.warn("Error loading project custom sounds:", err));

    return () => {
      stopPreviewAudio();
      stopRecordingCleanup();
    };
  }, []);

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Theme Change Handler
  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    const updated: AppSettings = {
      ...settings,
      appearance: {
        ...settings.appearance,
        theme: newTheme,
      },
    };
    setSettings(updated);
    applyGlobalTheme(newTheme);
  };

  // Preview Tone Handler
  const handleTogglePreview = (
    soundType: "builtin" | "project" | "custom" | "recording",
    soundId: string,
    dataUrlOrPath?: string
  ) => {
    if (playingPreviewId === soundId) {
      stopPreviewAudio();
      setPlayingPreviewId(null);
    } else {
      stopPreviewAudio();
      setPlayingPreviewId(soundId);
      playPreviewAudio(
        soundType,
        soundId,
        dataUrlOrPath,
        settings.notifications.alarmVolume || 80
      );
    }
  };

  // Select Ringtone Handler
  const handleSelectSound = (sound: AlarmSoundSetting) => {
    const updated: AppSettings = {
      ...settings,
      notifications: {
        ...settings.notifications,
        alarmSound: sound,
      },
    };
    setSettings(updated);
    saveStoredSettings(updated);

    logActivity({
      action: "UPDATE",
      module: "SETTINGS",
      description: `User mengubah nada alarm pengingat ke '${sound.name}'`,
    });

    showToast(`Nada alarm diubah ke ${sound.name}.`);
  };

  // Handle File Upload from Device
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setAudioError("Ukuran file maksimal 10 MB.");
      return;
    }

    // Check mime type
    if (!file.type.startsWith("audio/")) {
      setAudioError("File yang dipilih bukan file audio yang valid.");
      return;
    }

    setAudioError(null);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = reader.result as string;
      const newId = `custom-audio-${Date.now()}`;
      const newItem: CustomAudioItem = {
        id: newId,
        name: file.name,
        type: "custom",
        mimeType: file.type,
        size: file.size,
        dataUrl,
        createdAt: new Date().toISOString(),
      };

      await saveCustomAudio(newItem);
      const updatedList = await getCustomAudios();
      setCustomAudios(updatedList);

      // Automatically select the new uploaded sound
      handleSelectSound({
        type: "custom",
        id: newId,
        name: file.name,
      });

      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  // Cleanup Microphone Stream
  const stopRecordingCleanup = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  // Start Microphone Recording
  const handleStartRecording = async () => {
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setAudioError("Browser ini tidak mendukung perekaman audio.");
      return;
    }

    try {
      setAudioError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      let mimeType = "audio/webm";
      if (typeof MediaRecorder !== "undefined") {
        if (MediaRecorder.isTypeSupported("audio/webm")) mimeType = "audio/webm";
        else if (MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";
        else if (MediaRecorder.isTypeSupported("audio/ogg")) mimeType = "audio/ogg";
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUrl = reader.result as string;
          const newId = `recording-${Date.now()}`;
          const currentCount = customAudios.filter((a) => a.type === "recording").length + 1;
          const name = `Rekaman Saya ${currentCount}`;

          const newItem: CustomAudioItem = {
            id: newId,
            name,
            type: "recording",
            mimeType,
            size: audioBlob.size,
            dataUrl,
            createdAt: new Date().toISOString(),
          };

          await saveCustomAudio(newItem);
          const updatedList = await getCustomAudios();
          setCustomAudios(updatedList);

          handleSelectSound({
            type: "recording",
            id: newId,
            name,
          });

          logActivity({
            action: "CREATE",
            module: "SETTINGS",
            description: `User merekam nada alarm baru '${name}'`,
          });
        };
        reader.readAsDataURL(audioBlob);
        stopRecordingCleanup();
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      stopRecordingCleanup();
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setAudioError("Izin mikrofon diperlukan untuk merekam nada alarm.");
      } else if (err.name === "NotFoundError") {
        setAudioError("Perangkat mikrofon tidak ditemukan.");
      } else {
        setAudioError("Mikrofon tidak dapat diakses saat ini.");
      }
    }
  };

  // Stop Recording
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        stopRecordingCleanup();
      }
    }
  };

  // Confirm Delete Custom Audio Item
  const handleConfirmDeleteCustomAudio = async () => {
    if (!deleteTargetItem) return;
    const targetId = deleteTargetItem.id;
    const targetName = deleteTargetItem.name;

    await deleteCustomAudio(targetId);
    const updatedList = await getCustomAudios();
    setCustomAudios(updatedList);

    if (settings.notifications.alarmSound?.id === targetId) {
      handleSelectSound({
        type: "builtin",
        id: "reping-bell",
        name: "RePing Bell",
      });
    }

    logActivity({
      action: "DELETE",
      module: "SETTINGS",
      description: `User menghapus nada alarm custom '${targetName}'`,
    });

    setDeleteTargetItem(null);
    showToast("Nada custom berhasil dihapus.");
  };

  // Format Recording Seconds
  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Save Appearance Settings
  const handleSaveAppearance = () => {
    saveStoredSettings(settings);
    logActivity({
      action: "UPDATE",
      module: "SETTINGS",
      description: `User memperbarui tema tampilan ke ${settings.appearance.theme}`,
    });
    showToast("Pengaturan tampilan berhasil disimpan.");
  };

  // Save Notification Settings
  const handleSaveNotifications = () => {
    saveStoredSettings(settings);
    logActivity({
      action: "UPDATE",
      module: "SETTINGS",
      description: `User memperbarui pengingat shift ke ${settings.notifications.reminderMinutes} menit`,
    });
    showToast("Pengaturan notifikasi berhasil disimpan.");
  };

  // Save Security Settings
  const handleSaveSecurity = () => {
    saveStoredSettings(settings);
    logActivity({
      action: "UPDATE",
      module: "SETTINGS",
      description: "User memperbarui pengaturan keamanan",
    });
    showToast("Pengaturan keamanan berhasil disimpan.");
  };

  // Reset Settings Handler
  const handleConfirmResetSettings = () => {
    setSettings(defaultSettings);
    saveStoredSettings(defaultSettings);
    applyGlobalTheme(defaultSettings.appearance.theme);
    setIsResetModalOpen(false);

    logActivity({
      action: "UPDATE",
      module: "SETTINGS",
      description: "User mereset seluruh pengaturan ke default",
    });
    showToast("Pengaturan berhasil dikembalikan ke default.");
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

  // Save Password Handler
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
      module: "SETTINGS",
      description: "User mengubah password dari menu Pengaturan Keamanan",
    });

    showToast("Password berhasil diperbarui.");
  };

  const activeSoundName =
    settings.notifications.alarmSound?.name || "RePing Bell";
  const activeSoundId = settings.notifications.alarmSound?.id || "reping-bell";
  const activeSoundType =
    settings.notifications.alarmSound?.type || "builtin";
  const activeSoundUrl = settings.notifications.alarmSound?.url;

  return (
    <AppShell
      title="Pengaturan Re:Ping"
      subtitle="Atur preferensi tampilan, nada alarm pengingat, jeda pengingat tim, dan keamanan akun."
    >
      <div className="flex flex-col gap-6 relative">
        {/* Toast Alert Banner */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 bg-text-primary text-white px-4 py-3 rounded-2xl shadow-soft-lg flex items-center gap-2 text-xs font-bold animate-fade-in border border-borderColor/20">
            <CheckCircle2 className="w-4 h-4 text-status-success" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <Tabs
          options={[
            { id: "tampilan", label: "Tampilan & Tema" },
            { id: "notifikasi", label: "Notifikasi & Pengingat" },
            { id: "keamanan", label: "Keamanan" },
          ]}
          activeId={activeTab}
          onChange={setActiveTab}
        />

        {/* TAB 1: TAMPILAN & TEMA */}
        {activeTab === "tampilan" && (
          <Card className="flex flex-col gap-6">
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Tema & Mode Tampilan
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Pilih tema antarmuka Re:Ping yang nyaman bagi mata kamu.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => handleThemeChange("light")}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all cursor-pointer ${
                  settings.appearance.theme === "light"
                    ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                    : "border-borderColor bg-white hover:bg-background"
                }`}
              >
                <Sun className="w-6 h-6 text-primary-dark" />
                <span className="text-xs">Light Mode (Default Soft)</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange("dark")}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all cursor-pointer ${
                  settings.appearance.theme === "dark"
                    ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                    : "border-borderColor bg-white hover:bg-background"
                }`}
              >
                <Moon className="w-6 h-6 text-lavender" />
                <span className="text-xs">Dark Mode</span>
              </button>

              <button
                type="button"
                onClick={() => handleThemeChange("system")}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all cursor-pointer ${
                  settings.appearance.theme === "system"
                    ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                    : "border-borderColor bg-white hover:bg-background"
                }`}
              >
                <Monitor className="w-6 h-6 text-text-secondary" />
                <span className="text-xs">Ikuti Perangkat</span>
              </button>
            </div>

            <div className="pt-4 border-t border-borderColor flex items-center justify-between">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsResetModalOpen(true)}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Reset Pengaturan
              </Button>

              <Button variant="primary" onClick={handleSaveAppearance}>
                Simpan Pengaturan
              </Button>
            </div>
          </Card>
        )}

        {/* TAB 2: NOTIFIKASI & PENGINGAT */}
        {activeTab === "notifikasi" && (
          <div className="flex flex-col gap-6">
            {/* 1. Waktu Pengingat Sebelum Shift Card */}
            <Card className="flex flex-col gap-6">
              <div>
                <h3 className="text-base font-bold text-text-primary">
                  Waktu Pengingat Sebelum Shift
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Kapan pengingat balas chat harus dikirimkan ke admin sebelum shift dimulai.
                </p>
              </div>

              {/* Reminder Time Options */}
              <div className="flex flex-wrap items-center gap-3">
                {([5, 10, 15, 30] as const).map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          reminderMinutes: minutes,
                        },
                      })
                    }
                    className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                      settings.notifications.reminderMinutes === minutes
                        ? "bg-gradient-pink-lavender text-text-primary border-transparent shadow-soft-sm"
                        : "bg-white border-borderColor text-text-secondary hover:bg-background"
                    }`}
                  >
                    {minutes} Menit Sebelum Shift
                  </button>
                ))}
              </div>

              {/* Notification Switches */}
              <div className="flex flex-col gap-4 pt-4 border-t border-borderColor">
                <h4 className="text-xs font-extrabold uppercase text-text-secondary tracking-wider">
                  Kanal & Suara Notifikasi
                </h4>

                <div className="flex items-center justify-between py-2 border-b border-borderColor">
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-primary-dark" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-text-primary">
                        Aktifkan Pengingat Shift
                      </span>
                      <span className="text-[10px] text-text-secondary">
                        Kirimkan notifikasi pengingat balas chat sesuai jadwal.
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          enabled: !settings.notifications.enabled,
                        },
                      })
                    }
                    className="cursor-pointer"
                  >
                    {settings.notifications.enabled ? (
                      <ToggleRight className="w-8 h-8 text-status-success" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-text-secondary" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-borderColor">
                  <div className="flex items-center gap-3">
                    {settings.notifications.soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-primary-dark" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-text-secondary" />
                    )}
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-text-primary">
                        Suara Pengingat Chat
                      </span>
                      <span className="text-[10px] text-text-secondary">
                        Putar audio nada saat pengingat waktu balas chat tiba.
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        notifications: {
                          ...settings.notifications,
                          soundEnabled: !settings.notifications.soundEnabled,
                        },
                      })
                    }
                    className="cursor-pointer"
                  >
                    {settings.notifications.soundEnabled ? (
                      <ToggleRight className="w-8 h-8 text-status-success" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-text-secondary" />
                    )}
                  </button>
                </div>
              </div>
            </Card>

            {/* 2. SECTION FITUR BARU — 🔔 CUSTOM NADA DERING */}
            <Card className="flex flex-col gap-6">
              <div>
                <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary-dark" />
                  🔔 CUSTOM NADA DERING PENGINGAT
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Gunakan nada bawaan RePing, tambahkan file nada sendiri, atau rekam suara untuk digunakan sebagai alarm.
                </p>
              </div>

              {audioError && (
                <div className="p-3 bg-status-danger/10 border border-status-danger/30 rounded-2xl flex items-center gap-2 text-xs font-bold text-status-danger">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{audioError}</span>
                </div>
              )}

              {/* A. NADA DERING SAAT INI (Aktif Card) */}
              <div className="p-4 bg-background border border-borderColor rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-soft-sm">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-pink-lavender rounded-2xl text-text-primary">
                    <Music className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-extrabold uppercase text-text-secondary tracking-wider">
                      NADA DERING SAAT INI
                    </span>
                    <h4 className="text-sm font-extrabold text-text-primary flex items-center gap-2">
                      {activeSoundName}
                      <Badge variant="mint">✓ AKTIF</Badge>
                    </h4>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleTogglePreview(activeSoundType, activeSoundId, activeSoundUrl)
                  }
                  className="px-4 py-2 rounded-xl bg-white border border-borderColor text-text-primary hover:bg-background transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-soft-sm"
                >
                  {playingPreviewId === activeSoundId ? (
                    <>
                      <Square className="w-3.5 h-3.5 text-status-danger" />
                      ⏹ Berhenti
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-primary-dark" />
                      ▶ Putar
                    </>
                  )}
                </button>
              </div>

              {/* B. TAMBAHKAN NADA */}
              <div className="flex flex-col gap-3 pt-2">
                <h4 className="text-xs font-extrabold uppercase text-text-secondary tracking-wider">
                  TAMBAHKAN NADA DERING
                </h4>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileMusic className="w-4 h-4 mr-2" />
                    📁 TAMBAH DARI FILE SAYA
                  </Button>

                  {!isRecording ? (
                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleStartRecording}
                    >
                      <Mic className="w-4 h-4 mr-2" />
                      🎙 REKAM NADA
                    </Button>
                  ) : (
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold text-status-danger animate-pulse flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-status-danger" />
                        🔴 Sedang Merekam ({formatTimer(recordingSeconds)})
                      </span>
                      <Button
                        type="button"
                        variant="danger"
                        onClick={handleStopRecording}
                      >
                        <Square className="w-3.5 h-3.5 mr-1.5" />
                        ⏹ Berhenti
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* C. NADA BAWAAN REPING */}
              <div className="flex flex-col gap-3 pt-4 border-t border-borderColor">
                <h4 className="text-xs font-extrabold uppercase text-text-secondary tracking-wider">
                  NADA BAWAAN REPING
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BUILTIN_TONES.map((tone) => {
                    const isSelected = activeSoundId === tone.id;
                    const isPreviewing = playingPreviewId === tone.id;

                    return (
                      <div
                        key={tone.id}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                          isSelected
                            ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                            : "border-borderColor bg-white hover:bg-background"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Music className="w-4 h-4 text-primary-dark" />
                          <span className="text-xs font-bold text-text-primary">
                            {tone.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleTogglePreview("builtin", tone.id)
                            }
                            className="p-2 rounded-xl bg-background border border-borderColor text-text-secondary hover:text-text-primary transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {isPreviewing ? (
                              <>
                                <Square className="w-3.5 h-3.5 text-status-danger" />
                                ⏹
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 text-primary-dark" />
                                ▶
                              </>
                            )}
                          </button>

                          {!isSelected ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                handleSelectSound({
                                  type: "builtin",
                                  id: tone.id,
                                  name: tone.name,
                                })
                              }
                            >
                              Gunakan
                            </Button>
                          ) : (
                            <Badge variant="mint">✓ AKTIF</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* D. NADA DARI PROJECT */}
              <div className="flex flex-col gap-3 pt-4 border-t border-borderColor">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold uppercase text-text-secondary tracking-wider">
                    NADA DARI PROJECT (/public/sounds/custom/)
                  </h4>
                  <span className="text-[10px] text-text-secondary">
                    {projectAudios.length} File Terdeteksi
                  </span>
                </div>

                {projectAudios.length === 0 ? (
                  <div className="p-4 bg-background border border-dashed border-borderColor rounded-2xl text-xs text-text-secondary">
                    Belum ada file nada di folder <code className="font-bold text-primary-dark">public/sounds/custom/</code>. Taruh file .mp3, .wav, atau .m4a ke folder tersebut untuk menggunakannya.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {projectAudios.map((item) => {
                      const isSelected = activeSoundId === item.id;
                      const isPreviewing = playingPreviewId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                            isSelected
                              ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                              : "border-borderColor bg-white hover:bg-background"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileAudio className="w-4 h-4 text-primary-dark shrink-0" />
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-bold text-text-primary truncate">
                                {item.name}
                              </span>
                              <span className="text-[10px] text-text-secondary">
                                {item.url}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleTogglePreview(
                                  "project",
                                  item.id,
                                  item.url
                                )
                              }
                              className="p-2 rounded-xl bg-background border border-borderColor text-text-secondary hover:text-text-primary transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              {isPreviewing ? (
                                <>
                                  <Square className="w-3.5 h-3.5 text-status-danger" />
                                  ⏹
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5 text-primary-dark" />
                                  ▶
                                </>
                              )}
                            </button>

                            {!isSelected ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  handleSelectSound({
                                    type: "project",
                                    id: item.id,
                                    name: item.name,
                                    url: item.url,
                                  })
                                }
                              >
                                Gunakan
                              </Button>
                            ) : (
                              <Badge variant="mint">✓ AKTIF</Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* E. NADA SAYA (Upload & Rekaman User) */}
              <div className="flex flex-col gap-3 pt-4 border-t border-borderColor">
                <h4 className="text-xs font-extrabold uppercase text-text-secondary tracking-wider">
                  NADA SAYA (File Saya & Rekaman)
                </h4>

                {customAudios.length === 0 ? (
                  <div className="p-4 bg-background border border-dashed border-borderColor rounded-2xl text-xs text-text-secondary">
                    Belum ada nada dari upload perangkat atau rekaman mikrofon. Klik tombol di atas untuk membuatnya.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {customAudios.map((item) => {
                      const isSelected = activeSoundId === item.id;
                      const isPreviewing = playingPreviewId === item.id;

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                            isSelected
                              ? "border-primary-dark bg-primary/10 shadow-soft-sm font-bold"
                              : "border-borderColor bg-white hover:bg-background"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 bg-gradient-pink-lavender rounded-xl text-text-primary shrink-0">
                              {item.type === "recording" ? (
                                <Mic className="w-4 h-4" />
                              ) : (
                                <Music className="w-4 h-4" />
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-xs font-extrabold text-text-primary truncate">
                                {item.name}
                              </span>
                              <span className="text-[10px] text-text-secondary">
                                {(item.size / (1024 * 1024)).toFixed(2)} MB •{" "}
                                {item.mimeType}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleTogglePreview(
                                  item.type,
                                  item.id,
                                  item.dataUrl
                                )
                              }
                              className="p-2 rounded-xl bg-background border border-borderColor text-text-secondary hover:text-text-primary transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              {isPreviewing ? (
                                <>
                                  <Square className="w-3.5 h-3.5 text-status-danger" />
                                  ⏹
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5 text-primary-dark" />
                                  ▶
                                </>
                              )}
                            </button>

                            {!isSelected ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  handleSelectSound({
                                    type: item.type,
                                    id: item.id,
                                    name: item.name,
                                  })
                                }
                              >
                                Gunakan
                              </Button>
                            ) : (
                              <Badge variant="mint">✓ AKTIF</Badge>
                            )}

                            <button
                              type="button"
                              onClick={() => setDeleteTargetItem(item)}
                              title="Hapus Nada Custom"
                              className="p-2 rounded-xl hover:bg-status-danger/10 text-status-danger transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* F. VOLUME ALARM */}
              <div className="flex flex-col gap-2 p-4 bg-background border border-borderColor rounded-2xl pt-4 border-t">
                <div className="flex items-center justify-between text-xs font-bold text-text-primary">
                  <span className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-primary-dark" />
                    VOLUME ALARM PENGINGAT
                  </span>
                  <span className="text-primary-dark font-extrabold">
                    {settings.notifications.alarmVolume || 80}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={settings.notifications.alarmVolume || 80}
                  onChange={(e) => {
                    const vol = Number(e.target.value);
                    const updated = {
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        alarmVolume: vol,
                      },
                    };
                    setSettings(updated);
                    saveStoredSettings(updated);
                  }}
                  className="w-full accent-primary-dark cursor-pointer h-2 bg-borderColor rounded-lg"
                />
              </div>

              <div className="pt-4 border-t border-borderColor flex items-center justify-between">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsResetModalOpen(true)}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Reset Pengaturan
                </Button>

                <Button variant="primary" onClick={handleSaveNotifications}>
                  Simpan Pengaturan Notifikasi
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: KEAMANAN */}
        {activeTab === "keamanan" && (
          <Card className="flex flex-col gap-6">
            <div>
              <h3 className="text-base font-bold text-text-primary">
                Keamanan & Sesi Akun
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Kelola batas waktu sesi aktif, ingat perangkat, dan otentikasi.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between py-2 border-b border-borderColor">
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-primary-dark" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-text-primary">
                      Tenggat Waktu Sesi (Session Timeout)
                    </span>
                    <span className="text-[10px] text-text-secondary">
                      Kunci aplikasi jika tidak ada aktivitas dalam waktu tertentu.
                    </span>
                  </div>
                </div>

                <select
                  value={settings.security.sessionTimeoutMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        sessionTimeoutMinutes: Number(e.target.value),
                      },
                    })
                  }
                  className="h-10 px-3 bg-white border border-borderColor rounded-xl text-xs font-bold text-text-primary focus:outline-none"
                >
                  <option value={15}>15 Menit</option>
                  <option value={30}>30 Menit</option>
                  <option value={60}>60 Menit</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-borderColor">
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-primary-dark" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-text-primary">
                      Ingat Perangkat Ini
                    </span>
                    <span className="text-[10px] text-text-secondary">
                      Simpan sesi login aman pada browser lokal pengguna.
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        rememberDevice: !settings.security.rememberDevice,
                      },
                    })
                  }
                  className="cursor-pointer"
                >
                  {settings.security.rememberDevice ? (
                    <ToggleRight className="w-8 h-8 text-status-success" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-text-secondary" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-borderColor">
                <div className="flex items-center gap-3">
                  <Key className="w-4 h-4 text-primary-dark" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-text-primary">
                      Otentikasi Dua Faktor (2FA)
                    </span>
                    <span className="text-[10px] text-text-secondary">
                      Minta kode verifikasi tambahan saat masuk ke aplikasi.
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        twoFactorEnabled: !settings.security.twoFactorEnabled,
                      },
                    })
                  }
                  className="cursor-pointer"
                >
                  {settings.security.twoFactorEnabled ? (
                    <ToggleRight className="w-8 h-8 text-status-success" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-text-secondary" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-borderColor">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-text-primary">
                    Ubah Password Akun
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    Perbarui kata sandi akun secara berkala untuk menjaga keamanan.
                  </span>
                </div>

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
                  <Key className="w-3.5 h-3.5 mr-1.5" />
                  Ubah Password
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t border-borderColor flex items-center justify-between">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsResetModalOpen(true)}
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Reset Pengaturan
              </Button>

              <Button variant="primary" onClick={handleSaveSecurity}>
                Simpan Pengaturan Keamanan
              </Button>
            </div>
          </Card>
        )}

        {/* MODAL CONFIRM DELETE CUSTOM AUDIO */}
        <Modal
          isOpen={!!deleteTargetItem}
          onClose={() => setDeleteTargetItem(null)}
          title="Hapus Nada Custom"
          subtitle={`Apakah Anda yakin ingin menghapus nada '${deleteTargetItem?.name}'?`}
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              File nada ini akan dihapus dari penyimpanan IndexedDB. Jika nada ini sedang aktif, nada alarm akan kembali ke RePing Bell.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setDeleteTargetItem(null)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmDeleteCustomAudio}>
                Hapus
              </Button>
            </div>
          </div>
        </Modal>

        {/* MODAL CONFIRM RESET SETTINGS */}
        <Modal
          isOpen={isResetModalOpen}
          onClose={() => setIsResetModalOpen(false)}
          title="Reset Pengaturan"
          subtitle="Apakah Anda yakin ingin mengembalikan seluruh pengaturan ke default?"
          maxWidth="sm"
        >
          <div className="flex flex-col gap-4">
            <p className="text-xs text-text-secondary">
              Semua preferensi tema, nada alarm, durasi pengingat, dan opsi keamanan akan dikembalikan ke nilai awal. Data admin dan jadwal tidak akan terpengaruh.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-borderColor">
              <Button
                variant="secondary"
                onClick={() => setIsResetModalOpen(false)}
              >
                Batal
              </Button>
              <Button variant="danger" onClick={handleConfirmResetSettings}>
                Reset Ke Default
              </Button>
            </div>
          </div>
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
      </div>
    </AppShell>
  );
}
