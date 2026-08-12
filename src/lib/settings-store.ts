export interface AlarmSoundSetting {
  type: "builtin" | "project" | "custom" | "recording";
  id: string;
  name: string;
  url?: string;
}

export interface AppSettings {
  appearance: {
    theme: "light" | "dark" | "system";
  };
  notifications: {
    enabled: boolean;
    reminderMinutes: 5 | 10 | 15 | 30;
    soundEnabled: boolean;
    emailNotifications: boolean;
    alarmSound: AlarmSoundSetting;
    alarmVolume: number; // 0 to 100
  };
  security: {
    twoFactorEnabled: boolean;
    sessionTimeoutMinutes: number;
    rememberDevice: boolean;
  };
}

export const SETTINGS_STORAGE_KEY = "reping_settings";

export const defaultSettings: AppSettings = {
  appearance: {
    theme: "light",
  },
  notifications: {
    enabled: true,
    reminderMinutes: 15,
    soundEnabled: true,
    emailNotifications: true,
    alarmSound: {
      type: "builtin",
      id: "reping-bell",
      name: "RePing Bell",
    },
    alarmVolume: 80,
  },
  security: {
    twoFactorEnabled: false,
    sessionTimeoutMinutes: 30,
    rememberDevice: true,
  },
};

let mediaQueryListener: ((e: MediaQueryListEvent) => void) | null = null;
let mediaQueryList: MediaQueryList | null = null;

/**
 * Read settings safely from localStorage
 */
export function getStoredSettings(): AppSettings {
  if (typeof window === "undefined") return defaultSettings;

  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        return {
          appearance: { ...defaultSettings.appearance, ...(parsed.appearance || {}) },
          notifications: {
            ...defaultSettings.notifications,
            ...(parsed.notifications || {}),
            alarmSound: {
              ...defaultSettings.notifications.alarmSound,
              ...(parsed.notifications?.alarmSound || {}),
            },
          },
          security: { ...defaultSettings.security, ...(parsed.security || {}) },
        };
      }
    }
  } catch (e) {
    console.error("Error reading reping_settings:", e);
  }

  return defaultSettings;
}

/**
 * Apply theme globally to <html> document.documentElement
 * Supports live System prefers-color-scheme media query changes!
 */
export function applyGlobalTheme(theme: "light" | "dark" | "system"): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const root = document.documentElement;

  // Cleanup old media query listener
  if (mediaQueryList && mediaQueryListener) {
    if (mediaQueryList.removeEventListener) {
      mediaQueryList.removeEventListener("change", mediaQueryListener);
    } else if ((mediaQueryList as any).removeListener) {
      (mediaQueryList as any).removeListener(mediaQueryListener);
    }
    mediaQueryListener = null;
    mediaQueryList = null;
  }

  if (theme === "dark") {
    root.classList.add("dark");
  } else if (theme === "light") {
    root.classList.remove("dark");
  } else if (theme === "system") {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQueryList = mql;

    if (mql.matches) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    mediaQueryListener = (e: MediaQueryListEvent) => {
      if (e.matches) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    if (mql.addEventListener) {
      mql.addEventListener("change", mediaQueryListener);
    } else if ((mql as any).addListener) {
      (mql as any).addListener(mediaQueryListener);
    }
  }
}

/**
 * Save settings to localStorage and apply theme globally
 */
export function saveStoredSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    applyGlobalTheme(settings.appearance.theme);
  } catch (e) {
    console.error("Error saving reping_settings:", e);
  }
}
