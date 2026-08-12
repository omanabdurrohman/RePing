"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { AdminMember } from "@/app/admins/page";
import { LeaveItem } from "@/app/leave/page";
import { findReplacementAdmin, ReplacementResult } from "@/lib/replacement-engine";
import { ArrowRight, UserX, UserCheck, ShieldAlert, Calendar, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const ADMINS_STORAGE_KEY = "reping_admins";
const LEAVES_STORAGE_KEY = "reping_leaves";

export default function ReplacementsPage() {
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [replacementsList, setReplacementsList] = useState<ReplacementResult[]>([]);

  // Load admins & leaves
  useEffect(() => {
    try {
      const savedAdmins = localStorage.getItem(ADMINS_STORAGE_KEY);
      if (savedAdmins) {
        const parsed = JSON.parse(savedAdmins);
        if (Array.isArray(parsed)) setAdmins(parsed);
      }

      const savedLeaves = localStorage.getItem(LEAVES_STORAGE_KEY);
      if (savedLeaves) {
        const parsedLeaves = JSON.parse(savedLeaves);
        if (Array.isArray(parsedLeaves)) setLeaves(parsedLeaves);
      }
    } catch (e) {
      console.error("Error loading replacement page data:", e);
    }
  }, []);

  // Compute replacements dynamically whenever admins, leaves, or selectedDate changes
  useEffect(() => {
    if (admins.length === 0) return;

    // Find all unavailable admins on selectedDate (either Nonaktif or active leave)
    const results: ReplacementResult[] = [];

    admins.forEach((admin) => {
      const rep = findReplacementAdmin(admin.id, selectedDate, admins, leaves);
      if (!rep.isOriginalAvailable) {
        results.push(rep);
      }
    });

    setReplacementsList(results);
  }, [admins, leaves, selectedDate]);

  return (
    <AppShell
      title="Admin Pengganti Otomatis"
      subtitle="Sistem secara cerdas mendeteksi ketidaktersediaan admin dan mengalihkan jadwal ke admin pengganti berdasarkan urutan prioritas."
    >
      <div className="flex flex-col gap-6">
        {/* Visual Workflow Diagram */}
        <Card className="bg-gradient-lavender-blue border-none text-text-primary p-6 shadow-soft-sm">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-text-primary/80 mb-4">
            Alur Penentuan Admin Pengganti Otomatis Re:Ping
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center text-xs font-bold">
            <div className="p-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/40 shadow-soft-sm flex flex-col items-center justify-center gap-1">
              <span className="text-status-danger">1. ADMIN BERHALANGAN</span>
              <span className="text-[10px] text-text-secondary">Cuti / Libur / Nonaktif</span>
            </div>

            <div className="p-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/40 shadow-soft-sm flex flex-col items-center justify-center gap-1">
              <span>2. BUKA JADWAL SHIFT</span>
              <span className="text-[10px] text-text-secondary">Tanggal Terkait</span>
            </div>

            <div className="p-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/40 shadow-soft-sm flex flex-col items-center justify-center gap-1">
              <span>3. CEK KETERSEDIAAN</span>
              <span className="text-[10px] text-text-secondary">Urutan Pengganti</span>
            </div>

            <div className="p-3 bg-white/80 backdrop-blur-sm rounded-2xl border border-white/40 shadow-soft-sm flex flex-col items-center justify-center gap-1">
              <span className="text-primary-dark">4. PILIH ADMIN AKTIF</span>
              <span className="text-[10px] text-text-secondary">Prioritas Tertinggi</span>
            </div>

            <div className="col-span-2 md:col-span-1 p-3 bg-white/90 backdrop-blur-sm rounded-2xl border border-white/40 shadow-soft-sm flex flex-col items-center justify-center gap-1 text-status-success">
              <span>5. STATUS DIALIHKAN ✓</span>
              <span className="text-[10px] text-text-secondary">Notifikasi Realtime</span>
            </div>
          </div>
        </Card>

        {/* Date Selector & Active Replacements List */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h3 className="text-lg font-bold text-text-primary">
              Status Penggantian Realtime per Tanggal
            </h3>

            <div className="flex items-center gap-2 bg-white border border-borderColor rounded-2xl p-1.5 shadow-soft-sm">
              <Calendar className="w-4 h-4 text-primary-dark ml-2" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-bold text-text-primary focus:outline-none"
              />
            </div>
          </div>

          {replacementsList.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {replacementsList.map((item, idx) => (
                <Card
                  key={idx}
                  hoverEffect
                  className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
                >
                  <div className="flex items-center gap-4">
                    <Avatar name={item.originalAdminName} size="lg" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-text-secondary uppercase">
                        Admin Utama
                      </span>
                      <h4 className="text-base font-extrabold text-text-primary">
                        {item.originalAdminName}
                      </h4>
                      <Badge variant="peach" className="mt-1 w-fit">
                        {item.reason || "Cuti / Libur"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-background p-3 rounded-2xl border border-borderColor">
                    <ArrowRight className="w-5 h-5 text-primary-dark" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-text-secondary uppercase">
                        Alasan Penentuan
                      </span>
                      <span className="text-xs font-semibold text-text-primary">
                        {item.status === "Digantikan"
                          ? `Dipilih berdasarkan urutan prioritas pengganti teratas yang tersedia.`
                          : `Seluruh admin pengganti sedang tidak tersedia pada tanggal ini.`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {item.status === "Digantikan" ? (
                      <>
                        <Avatar
                          name={item.replacementAdminName || "Pengganti"}
                          size="lg"
                          status="online"
                        />
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-text-secondary uppercase">
                            Admin Pengganti
                          </span>
                          <h4 className="text-base font-extrabold text-text-primary">
                            {item.replacementAdminName}
                          </h4>
                          <Badge variant="mint" pulseDot className="mt-1 w-fit">
                            Menggantikan
                          </Badge>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-start md:items-end">
                        <span className="text-xs font-bold text-text-secondary uppercase">
                          Status Pengganti
                        </span>
                        <Badge variant="danger" className="mt-1 w-fit">
                          Tidak ada admin pengganti tersedia
                        </Badge>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center justify-center p-12 text-center gap-3 border-dashed">
              <CheckCircle2 className="w-8 h-8 text-status-success" />
              <div>
                <h4 className="text-base font-bold text-text-primary">
                  Semua Admin Utama Tersedia
                </h4>
                <p className="text-xs text-text-secondary mt-0.5">
                  Tidak ada admin yang sedang cuti atau libur pada {selectedDate}. Seluruh jadwal berjalan normal.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
