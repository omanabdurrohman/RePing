import { AdminMember } from "@/app/admins/page";
import { LeaveItem } from "@/app/leave/page";

export interface ReplacementResult {
  originalAdminId: string;
  originalAdminName: string;
  isOriginalAvailable: boolean;
  replacementAdminId: string | null;
  replacementAdminName: string | null;
  date: string;
  reason: string | null;
  status: "Bertugas" | "Cuti" | "Digantikan" | "Tidak ada pengganti";
}

const ADMINS_STORAGE_KEY = "reping_admins";
const LEAVES_STORAGE_KEY = "reping_leaves";

/**
 * Check if a specific admin is available on a given date (YYYY-MM-DD)
 */
export function isAdminAvailable(
  adminId: string,
  dateStr: string,
  admins: AdminMember[],
  leaves: LeaveItem[]
): { available: boolean; reason: string | null } {
  const admin = admins.find((a) => a.id === adminId);

  // 1. Check if admin exists & active
  if (!admin) {
    return { available: false, reason: "Admin tidak ditemukan" };
  }

  if (admin.status !== "Aktif") {
    return { available: false, reason: "Status admin Nonaktif" };
  }

  // 2. Check active leaves covering dateStr
  const activeLeave = leaves.find(
    (l) =>
      l.adminId === adminId &&
      l.status === "Aktif" &&
      dateStr >= l.tanggalMulai &&
      dateStr <= l.tanggalSelesai
  );

  if (activeLeave) {
    return {
      available: false,
      reason: `Admin sedang ${activeLeave.jenis} (${activeLeave.alasan || activeLeave.jenis})`,
    };
  }

  return { available: true, reason: null };
}

/**
 * Find replacement admin automatically based on replacementOrder
 */
export function findReplacementAdmin(
  originalAdminId: string,
  dateStr: string,
  adminsList?: AdminMember[],
  leavesList?: LeaveItem[]
): ReplacementResult {
  // Load data from localStorage if not provided
  let admins: AdminMember[] = adminsList || [];
  let leaves: LeaveItem[] = leavesList || [];

  if (typeof window !== "undefined") {
    if (!adminsList) {
      try {
        const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
        if (savedAdmins) admins = JSON.parse(savedAdmins);
      } catch (e) {
        console.error("Error reading admins in replacement engine:", e);
      }
    }

    if (!leavesList) {
      try {
        const savedLeaves = localStorage.getItem(LEAVES_STORAGE_KEY);
        if (savedLeaves) leaves = JSON.parse(savedLeaves);
      } catch (e) {
        console.error("Error reading leaves in replacement engine:", e);
      }
    }
  }

  const originalAdmin = admins.find((a) => a.id === originalAdminId);
  const originalAdminName = originalAdmin ? originalAdmin.name : "Admin Utama";

  // Check original admin availability
  const originalCheck = isAdminAvailable(originalAdminId, dateStr, admins, leaves);

  if (originalCheck.available) {
    return {
      originalAdminId,
      originalAdminName,
      isOriginalAvailable: true,
      replacementAdminId: null,
      replacementAdminName: null,
      date: dateStr,
      reason: null,
      status: "Bertugas",
    };
  }

  // Original Admin is NOT available -> Find Replacement Candidate
  // Candidate rules:
  // 1. Must be active status
  // 2. Must not be originalAdminId
  // 3. Must be available on dateStr (no active leaves/holidays)
  // 4. Sorted by replacementOrder ascending (1, 2, 3, ...)

  const candidates = admins
    .filter((a) => a.id !== originalAdminId)
    .filter((a) => {
      const check = isAdminAvailable(a.id, dateStr, admins, leaves);
      return check.available;
    })
    .sort((a, b) => (a.replacementOrder || 99) - (b.replacementOrder || 99));

  if (candidates.length > 0) {
    const selectedReplacement = candidates[0];
    return {
      originalAdminId,
      originalAdminName,
      isOriginalAvailable: false,
      replacementAdminId: selectedReplacement.id,
      replacementAdminName: selectedReplacement.name,
      date: dateStr,
      reason: originalCheck.reason,
      status: "Digantikan",
    };
  }

  // No candidates available
  return {
    originalAdminId,
    originalAdminName,
    isOriginalAvailable: false,
    replacementAdminId: null,
    replacementAdminName: null,
    date: dateStr,
    reason: originalCheck.reason,
    status: "Tidak ada pengganti",
  };
}
