import { logActivity } from "./audit-logger";

export interface AuthUser {
  id: string;
  nama: string;
  username?: string;
  email: string;
  nomorWhatsApp?: string;
  role: "Super Admin" | "Admin";
  avatar?: string;
  provider?: "email" | "google";
  googleSub?: string;
  createdAt: string;
}

export const ADMINS_STORAGE_KEY = "reping_admins";
export const PROFILE_STORAGE_KEY = "reping_current_profile";
export const SESSION_STORAGE_KEY = "reping_session";

export const defaultAdminsList = [
  {
    id: "admin-seed-1",
    name: "Sarah Williams",
    role: "Admin",
    status: "Aktif",
    email: "sarah@reping.id",
    phone: "+62 812 3456 7890",
    replacementOrder: 1,
    assignedShift: "Shift Pagi (08:00–16:00)",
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
  },
  {
    id: "usr-admin-1",
    name: "Ilham Pratama",
    role: "Super Admin",
    status: "Aktif",
    email: "ilham@reping.id",
    phone: "+62 812 9988 7766",
    replacementOrder: 3,
    assignedShift: "Shift Sore (14:00–22:00)",
  },
];

/**
 * Get stored admins safely from localStorage
 */
export function getStoredAdmins() {
  if (typeof window === "undefined") return defaultAdminsList;
  try {
    const saved = localStorage.getItem(ADMINS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error("Error reading reping_admins:", e);
  }
  return defaultAdminsList;
}

/**
 * Save admins list safely to localStorage
 */
export function saveStoredAdmins(list: any[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMINS_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Error saving reping_admins:", e);
  }
}

/**
 * Get current session user safely
 */
export function getCurrentSession(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const session = localStorage.getItem(SESSION_STORAGE_KEY);
    if (session) return JSON.parse(session);
  } catch (e) {
    console.error("Error reading session:", e);
  }
  return null;
}

/**
 * Save current active session
 */
export function saveCurrentSession(user: AuthUser) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({
        id: user.id,
        nama: user.nama,
        email: user.email,
        nomorWhatsApp: user.nomorWhatsApp || "+62 812 9988 7766",
        role: user.role,
        avatar: user.avatar || "",
        provider: user.provider || "email",
        googleSub: user.googleSub,
        createdAt: user.createdAt,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch (e) {
    console.error("Error saving current session:", e);
  }
}

/**
 * Process verified Google user, match/link with reping_admins or register new user
 */
export function loginGoogleUser(googleUser: {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}): { success: boolean; user?: AuthUser; message?: string } {
  const admins = getStoredAdmins();
  const cleanEmail = googleUser.email.trim().toLowerCase();

  // 1. Check if an admin exists matching googleSub
  let found = admins.find((a: any) => a.googleSub === googleUser.sub);

  // 2. If not found by googleSub, match by email
  if (!found) {
    found = admins.find(
      (a: any) => (a.email || "").trim().toLowerCase() === cleanEmail
    );

    if (found) {
      // Link Google account to existing user
      found.googleSub = googleUser.sub;
      found.provider = "google";
      if (googleUser.picture && !found.avatar) {
        found.avatar = googleUser.picture;
      }
      saveStoredAdmins(admins);
    }
  }

  // 3. If user doesn't exist, create new Re:PING user
  if (!found) {
    const newAdmin = {
      id: `usr-google-${Date.now()}`,
      name: googleUser.name || cleanEmail.split("@")[0],
      email: cleanEmail,
      phone: "+62 812 0000 0000",
      role: "Admin",
      status: "Aktif",
      provider: "google",
      googleSub: googleUser.sub,
      avatar: googleUser.picture || "",
      replacementOrder: admins.length + 1,
      assignedShift: "Shift Siang (10:00–18:00)",
    };

    admins.push(newAdmin);
    saveStoredAdmins(admins);
    found = newAdmin;
  }

  // 4. Check if account is inactive
  if (
    found.status === "Nonaktif" ||
    found.status === "nonaktif" ||
    found.status === "inactive"
  ) {
    logActivity({
      action: "GOOGLE_LOGIN_FAILED",
      module: "AUTHENTICATION",
      description: `Login Google ditolak karena akun '${found.name}' (${found.email}) berstatus nonaktif.`,
    });
    return {
      success: false,
      message: "Akun Anda tidak aktif. Hubungi administrator.",
    };
  }

  // 5. Create Session
  const authUser: AuthUser = {
    id: found.id,
    nama: found.name,
    email: found.email,
    nomorWhatsApp: found.phone || "+62 812 9988 7766",
    role: found.role || "Admin",
    avatar: found.avatar || googleUser.picture || "",
    provider: "google",
    googleSub: found.googleSub,
    createdAt: found.createdAt || new Date().toISOString(),
  };

  saveCurrentSession(authUser);

  logActivity({
    action: "GOOGLE_LOGIN_SUCCESS",
    module: "AUTHENTICATION",
    description: `User '${found.name}' (${found.email}) berhasil masuk dengan Google.`,
  });

  return { success: true, user: authUser };
}

/**
 * Login user via Email/Username + Password against reping_admins
 */
export function loginUser(
  emailOrUsername: string,
  _password: string
): { success: boolean; user?: AuthUser; message?: string } {
  const query = emailOrUsername.trim().toLowerCase();
  const admins = getStoredAdmins();

  const found = admins.find((a: any) => {
    const adminEmail = (a.email || "").toLowerCase();
    const adminName = (a.name || "").toLowerCase().replace(/\s+/g, "");
    const username = (a.username || adminName).toLowerCase();
    return query === adminEmail || query === username || query === (a.name || "").toLowerCase();
  });

  if (!found) {
    logActivity({
      action: "LOGIN_FAILED",
      module: "AUTHENTICATION",
      description: `Percobaan login gagal untuk '${emailOrUsername}'`,
    });
    return {
      success: false,
      message: "Email / Username atau Password tidak ditemukan.",
    };
  }

  if (found.status === "Nonaktif") {
    logActivity({
      action: "LOGIN_FAILED",
      module: "AUTHENTICATION",
      description: `Login ditolak karena akun '${found.name}' berstatus nonaktif.`,
    });
    return {
      success: false,
      message: "Akun Anda tidak aktif. Hubungi administrator.",
    };
  }

  const authUser: AuthUser = {
    id: found.id,
    nama: found.name,
    email: found.email,
    nomorWhatsApp: found.phone || "+62 812 9988 7766",
    role: found.role || "Admin",
    provider: "email",
    createdAt: new Date().toISOString(),
  };

  saveCurrentSession(authUser);

  logActivity({
    action: "LOGIN_SUCCESS",
    module: "AUTHENTICATION",
    description: `User '${found.name}' berhasil masuk ke aplikasi RePing.`,
  });

  return { success: true, user: authUser };
}

/**
 * Register new user into reping_admins & current session
 */
export function registerUser(data: {
  nama: string;
  username: string;
  email: string;
  phone?: string;
  password: string;
}): { success: boolean; user?: AuthUser; message?: string } {
  const admins = getStoredAdmins();
  const cleanEmail = data.email.trim().toLowerCase();
  const cleanUsername = data.username.trim().toLowerCase();

  // Check email or username uniqueness
  const exists = admins.some((a: any) => {
    const adminEmail = (a.email || "").toLowerCase();
    const adminUsername = (a.username || a.name || "").toLowerCase().replace(/\s+/g, "");
    return adminEmail === cleanEmail || adminUsername === cleanUsername;
  });

  if (exists) {
    return {
      success: false,
      message: "Email atau Username sudah terdaftar pada sistem RePing.",
    };
  }

  const newAdmin = {
    id: `usr-reg-${Date.now()}`,
    name: data.nama,
    username: cleanUsername,
    email: cleanEmail,
    phone: data.phone || "+62 812 0000 0000",
    role: "Admin",
    status: "Aktif",
    replacementOrder: admins.length + 1,
    assignedShift: "Shift Siang (10:00–18:00)",
  };

  const updatedAdmins = [...admins, newAdmin];
  saveStoredAdmins(updatedAdmins);

  const authUser: AuthUser = {
    id: newAdmin.id,
    nama: newAdmin.name,
    username: newAdmin.username,
    email: newAdmin.email,
    nomorWhatsApp: newAdmin.phone,
    role: "Admin",
    provider: "email",
    createdAt: new Date().toISOString(),
  };

  logActivity({
    action: "ACCOUNT_CREATED",
    module: "AUTHENTICATION",
    description: `User baru '${data.nama}' (${cleanEmail}) berhasil mendaftar ke RePing.`,
  });

  return { success: true, user: authUser };
}

/**
 * Logout current session
 */
export function logoutUser() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch (e) {
    console.error("Error clearing session:", e);
  }
}

