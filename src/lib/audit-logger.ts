export interface AuditLogItem {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action:
    | "CREATE"
    | "UPDATE"
    | "DELETE"
    | "ACTIVATE"
    | "DEACTIVATE"
    | "LOGIN"
    | "LOGOUT"
    | "LOGOUT_SUCCESS"
    | "LOGIN_SUCCESS"
    | "LOGIN_FAILED"
    | "GOOGLE_LOGIN_SUCCESS"
    | "GOOGLE_LOGIN_FAILED"
    | "ACCOUNT_CREATED";
  module:
    | "ADMIN"
    | "CHAT_SCHEDULE"
    | "SHIFT"
    | "LEAVE"
    | "REMINDER"
    | "REPLACEMENT"
    | "SETTINGS"
    | "PROFILE"
    | "AUTHENTICATION";
  description: string;
  targetId?: string;
  status: "Success" | "Failed";
}

export const AUDIT_LOGS_STORAGE_KEY = "reping_audit_logs";

export const defaultAuditLogs: AuditLogItem[] = [
  {
    id: "log-seed-1",
    timestamp: "2026-08-11T09:42:00.000Z",
    userId: "usr-admin-1",
    userName: "Sarah Williams",
    action: "UPDATE",
    module: "CHAT_SCHEDULE",
    description: "Mengubah jadwal shift balas chat pagi dari 08:00 ke 09:00 WIB",
    targetId: "sched-seed-1",
    status: "Success",
  },
  {
    id: "log-seed-2",
    timestamp: "2026-08-11T09:35:00.000Z",
    userId: "usr-admin-2",
    userName: "Michael Chen",
    action: "CREATE",
    module: "CHAT_SCHEDULE",
    description: "Menambahkan jadwal shift respons cepat baru",
    targetId: "sched-seed-2",
    status: "Success",
  },
  {
    id: "log-seed-3",
    timestamp: "2026-08-11T09:10:00.000Z",
    userId: "usr-admin-3",
    userName: "Jessica Tan",
    action: "CREATE",
    module: "LEAVE",
    description: "Mengajukan cuti sakit tanggal 20-21 Agustus 2026",
    targetId: "leave-seed-3",
    status: "Success",
  },
  {
    id: "log-seed-4",
    timestamp: "2026-08-11T08:55:00.000Z",
    userId: "usr-sys",
    userName: "System Re:Ping",
    action: "UPDATE",
    module: "REPLACEMENT",
    description: "Mengalihkan jadwal shift Sarah ke Michael Chen secara otomatis karena Cuti",
    targetId: "rep-auto-1",
    status: "Success",
  },
];

/**
 * Reusable Centralized Logger for Re:Ping Audit Logs
 */
export function logActivity(params: {
  action: AuditLogItem["action"];
  module: AuditLogItem["module"];
  description: string;
  targetId?: string;
  status?: "Success" | "Failed";
  userId?: string;
  userName?: string;
}): void {
  if (typeof window === "undefined") return;

  let sessionUserId: string = params.userId || "";
  let sessionUserName: string = params.userName || "";

  // Resolve from current active session if not provided
  if (!sessionUserId || !sessionUserName) {
    try {
      const SESSION_KEY = "reping_session";
      const sessionRaw = typeof window !== "undefined" ? localStorage.getItem(SESSION_KEY) : null;
      if (sessionRaw) {
        const session = JSON.parse(sessionRaw);
        if (!sessionUserId) sessionUserId = session?.id || "sys";
        if (!sessionUserName) sessionUserName = session?.nama || "System Re:PING";
      } else {
        if (!sessionUserId) sessionUserId = "sys";
        if (!sessionUserName) sessionUserName = "System Re:PING";
      }
    } catch {
      if (!sessionUserId) sessionUserId = "sys";
      if (!sessionUserName) sessionUserName = "System Re:PING";
    }
  }

  const newLog: AuditLogItem = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    userId: sessionUserId,
    userName: sessionUserName,
    action: params.action,
    module: params.module,
    description: params.description,
    targetId: params.targetId || "",
    status: params.status || "Success",
  };

  try {
    let existingLogs: AuditLogItem[] = [];
    const saved = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        existingLogs = parsed;
      }
    } else {
      existingLogs = defaultAuditLogs;
    }

    const updatedLogs = [newLog, ...existingLogs];
    localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(updatedLogs));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("reping-data-updated"));
    }
  } catch (e) {
    console.error("Error logging activity to localStorage:", e);
  }
}
