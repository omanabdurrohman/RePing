import { logActivity } from "./audit-logger";
import { getStoredSettings } from "./settings-store";
import { getCustomAudioById } from "./audio-storage";

export interface ReminderItem {
  id: string;
  title: string;
  admin: string;
  shiftDetail: string;
  time: string; // e.g. "08:00 WIB"
  day: string;
  triggerTime: string; // ISO String or YYYY-MM-DDTHH:mm
  endTime?: string;
  status: "UPCOMING" | "RINGING" | "ACKNOWLEDGED" | "SNOOZED" | "COMPLETED" | "OVERDUE";
  category: "balas" | "cuti" | "shift";
  snoozeUntil?: string;
  acknowledgedAt?: string;
  createdAt: string;
}

export const REMINDERS_STORAGE_KEY = "reping_reminders";

export const defaultReminders: ReminderItem[] = [
  {
    id: "rem-seed-1",
    title: "Mulai Shift Balas Chat Pagi",
    shiftDetail: "Shift Pagi — Layanan Pelanggan (08:00–16:00)",
    time: "08:00 WIB",
    day: "Senin",
    triggerTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    status: "RINGING",
    category: "balas",
    admin: "Sarah Williams",
    createdAt: new Date().toISOString(),
  },
  {
    id: "rem-seed-2",
    title: "Serah Terima Shift Siang",
    shiftDetail: "Shift Siang — Pesan Utama (10:00–18:00)",
    time: "10:00 WIB",
    day: "Selasa",
    triggerTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    status: "UPCOMING",
    category: "shift",
    admin: "Michael Chen",
    createdAt: new Date().toISOString(),
  },
  {
    id: "rem-seed-3",
    title: "Pemeriksaan Pesan Belum Terbalas",
    shiftDetail: "Shift Sore — Respons Cepat (14:00–22:00)",
    time: "14:00 WIB",
    day: "Rabu",
    triggerTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    status: "COMPLETED",
    category: "balas",
    admin: "Jessica Tan",
    createdAt: new Date().toISOString(),
  },
];

let audioCtx: AudioContext | null = null;
let soundIntervalId: any = null;
let customAudioEl: HTMLAudioElement | null = null;
let previewAudioEl: HTMLAudioElement | null = null;
const notifiedIds = new Set<string>();

const BUILTIN_FREQUENCIES: { [key: string]: number } = {
  "reping-bell": 880,
  "soft-bell": 660,
  "digital-alarm": 1046,
  "gentle-reminder": 523,
  "classic-alarm": 784,
};

/**
 * Stop any running preview audio
 */
export function stopPreviewAudio() {
  if (previewAudioEl) {
    try {
      previewAudioEl.pause();
      previewAudioEl.currentTime = 0;
    } catch (e) {}
    previewAudioEl = null;
  }
}

/**
 * Play preview audio for ringtone selection
 */
export async function playPreviewAudio(
  soundType: "builtin" | "project" | "custom" | "recording",
  soundId: string,
  dataUrlOrPath?: string,
  volumePercent: number = 80
) {
  stopPreviewAudio();

  const volume = Math.max(0, Math.min(1, volumePercent / 100));

  if (soundType === "builtin") {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const previewCtx = new AudioContextClass();
        const freq = BUILTIN_FREQUENCIES[soundId] || 880;

        const osc = previewCtx.createOscillator();
        const gain = previewCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, previewCtx.currentTime);
        gain.gain.setValueAtTime(volume * 0.2, previewCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, previewCtx.currentTime + 0.8);

        osc.connect(gain);
        gain.connect(previewCtx.destination);

        osc.start();
        osc.stop(previewCtx.currentTime + 0.8);
      }
    } catch (e) {
      console.warn("Preview Web Audio error:", e);
    }
  } else if (soundType === "project") {
    if (dataUrlOrPath) {
      previewAudioEl = new Audio(dataUrlOrPath);
      previewAudioEl.volume = volume;
      previewAudioEl.play().catch((e) => console.warn("Project Audio Preview error:", e));
    }
  } else {
    // Custom / Recording Audio
    let urlToPlay = dataUrlOrPath;
    if (!urlToPlay) {
      const item = await getCustomAudioById(soundId);
      if (item) urlToPlay = item.dataUrl;
    }

    if (urlToPlay) {
      previewAudioEl = new Audio(urlToPlay);
      previewAudioEl.volume = volume;
      previewAudioEl.play().catch((e) => console.warn("Preview HTML5 Audio error:", e));
    }
  }
}

/**
 * Play alarm chime sound loop according to user settings
 */
export async function startAlarmChimeSound() {
  if (typeof window === "undefined") return;

  const settings = getStoredSettings();
  if (!settings.notifications.soundEnabled) return;

  const alarmSound = settings.notifications.alarmSound || {
    type: "builtin",
    id: "reping-bell",
  };
  const volume = Math.max(0, Math.min(1, (settings.notifications.alarmVolume || 80) / 100));

  if (alarmSound.type === "builtin") {
    if (customAudioEl) {
      customAudioEl.pause();
      customAudioEl.currentTime = 0;
      customAudioEl = null;
    }

    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }

      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      if (!soundIntervalId && audioCtx) {
        const freq = BUILTIN_FREQUENCIES[alarmSound.id] || 880;

        soundIntervalId = setInterval(() => {
          try {
            if (!audioCtx || audioCtx.state !== "running") return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gain.gain.setValueAtTime(volume * 0.2, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

            osc.connect(gain);
            gain.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + 0.5);
          } catch (e) {
            // ignore sound playback restriction errors
          }
        }, 1000);
      }
    } catch (e) {
      console.warn("Audio Context playback prevented by browser policy:", e);
    }
  } else if (alarmSound.type === "project") {
    if (soundIntervalId) {
      clearInterval(soundIntervalId);
      soundIntervalId = null;
    }

    if (!customAudioEl && alarmSound.url) {
      customAudioEl = new Audio(alarmSound.url);
      customAudioEl.loop = true;
      customAudioEl.volume = volume;
      customAudioEl.play().catch((e) => console.warn("Project custom audio playback error:", e));
    }
  } else {
    // Custom or Recording Audio from IndexedDB
    if (soundIntervalId) {
      clearInterval(soundIntervalId);
      soundIntervalId = null;
    }

    if (!customAudioEl) {
      const customItem = await getCustomAudioById(alarmSound.id);
      if (customItem && customItem.dataUrl) {
        customAudioEl = new Audio(customItem.dataUrl);
        customAudioEl.loop = true;
        customAudioEl.volume = volume;
        customAudioEl.play().catch((e) => console.warn("Custom audio autoplay error:", e));
      }
    }
  }
}

/**
 * Stop alarm chime sound
 */
export function stopAlarmChimeSound() {
  if (soundIntervalId) {
    clearInterval(soundIntervalId);
    soundIntervalId = null;
  }
  if (audioCtx) {
    try {
      audioCtx.suspend();
    } catch (e) {}
  }
  if (customAudioEl) {
    try {
      customAudioEl.pause();
      customAudioEl.currentTime = 0;
    } catch (e) {}
    customAudioEl = null;
  }
}

/**
 * Global Alarm Audio Controller Object
 */
export const AlarmAudioController = {
  startAlarm: () => startAlarmChimeSound(),
  stopAlarm: () => stopAlarmChimeSound(),
  pauseAlarm: () => stopAlarmChimeSound(),
  resumeAlarm: () => startAlarmChimeSound(),
  playPreview: (soundType: any, soundId: any, dataUrlOrPath?: any, volumePercent?: any) =>
    playPreviewAudio(soundType, soundId, dataUrlOrPath, volumePercent),
  stopPreview: () => stopPreviewAudio(),
};

/**
 * Get all stored reminders from localStorage safely
 */
export function getStoredReminders(): ReminderItem[] {
  if (typeof window === "undefined") return defaultReminders;

  try {
    const saved = localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error("Error reading reping_reminders:", e);
  }

  return defaultReminders;
}

/**
 * Save reminders to localStorage safely
 */
export function saveStoredReminders(reminders: ReminderItem[]): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    window.dispatchEvent(new Event("reping-data-updated"));
  } catch (e) {
    console.error("Error saving reping_reminders:", e);
  }
}

/**
 * Trigger Browser Notification API
 */
export function sendBrowserNotification(id: string, title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (notifiedIds.has(id)) return; // Prevent duplicates

  if (Notification.permission === "granted") {
    try {
      notifiedIds.add(id);
      const notification = new Notification(`RePing — ${title}`, {
        body: `${body} — Buka aplikasi RePing untuk menghentikan alarm.`,
        icon: "/favicon.ico",
        tag: `reping-reminder-${id}`,
      });

      notification.onclick = () => {
        window.focus();
      };
    } catch (e) {
      console.warn("Error triggering Notification:", e);
    }
  }
}

/**
 * Request Browser Notification Permission safely
 */
export function requestNotificationPermission() {
  if (typeof window !== "undefined" && "Notification" in window) {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }
}

/**
 * Main Alarm Evaluator Engine
 */
export function evaluateAlarms(): {
  updatedList: ReminderItem[];
  hasRingingAlarms: boolean;
  ringingList: ReminderItem[];
} {
  const list = getStoredReminders();
  const now = new Date();
  let listChanged = false;

  const ringingList: ReminderItem[] = [];

  const updatedList = list.map((item) => {
    // Check if snooze expired
    if (item.status === "SNOOZED" && item.snoozeUntil) {
      const snoozeTime = new Date(item.snoozeUntil);
      if (now >= snoozeTime) {
        listChanged = true;
        sendBrowserNotification(item.id, item.title, "Waktu penundaan telah selesai.");
        const newItem = { ...item, status: "RINGING" as const };
        ringingList.push(newItem);
        return newItem;
      }
    }

    if (item.status === "UPCOMING") {
      const trigger = new Date(item.triggerTime);
      if (now >= trigger) {
        listChanged = true;
        sendBrowserNotification(item.id, item.title, `Mulai ${item.shiftDetail}`);
        const newItem = { ...item, status: "RINGING" as const };
        ringingList.push(newItem);
        return newItem;
      }
    }

    if (item.status === "RINGING") {
      ringingList.push(item);
    }

    return item;
  });

  if (listChanged) {
    saveStoredReminders(updatedList);
  }

  const hasRinging = ringingList.length > 0;

  if (hasRinging) {
    startAlarmChimeSound();
  } else {
    stopAlarmChimeSound();
  }

  return { updatedList, hasRingingAlarms: hasRinging, ringingList };
}

/**
 * Application Open / Focus Acknowledgement Engine
 */
export function acknowledgeActiveRingingAlarms(): {
  acknowledgedCount: number;
  updatedList: ReminderItem[];
} {
  const list = getStoredReminders();
  const ringingReminders = list.filter((r) => r.status === "RINGING");

  if (ringingReminders.length === 0) {
    return { acknowledgedCount: 0, updatedList: list };
  }

  const nowIso = new Date().toISOString();

  const updatedList = list.map((item) => {
    if (item.status === "RINGING") {
      logActivity({
        action: "UPDATE",
        module: "CHAT_SCHEDULE",
        description: `Pengingat '${item.title}' dikonfirmasi dan alarm dihentikan oleh user.`,
        targetId: item.id,
      });

      return {
        ...item,
        status: "ACKNOWLEDGED" as const,
        acknowledgedAt: nowIso,
      };
    }
    return item;
  });

  saveStoredReminders(updatedList);
  stopAlarmChimeSound();

  return {
    acknowledgedCount: ringingReminders.length,
    updatedList,
  };
}
