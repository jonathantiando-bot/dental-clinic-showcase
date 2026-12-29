import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { AdminLog, AppointmentItem } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const [
    apptCounts,
    serviceCounts,
    messageCounts,
    teamCounts,
    galleryCounts,
    testimonialCounts,
    recentAppointments,
    recentLogs,
  ] = await Promise.all([
    query<{ status: string; cnt: number }[]>(
      "SELECT status, COUNT(*) AS cnt FROM appointments GROUP BY status"
    ),
    query<{ total: number; active: number }[]>(
      "SELECT COUNT(*) AS total, COALESCE(SUM(is_published = 1), 0) AS active FROM services"
    ),
    query<{ total: number; unread: number }[]>(
      "SELECT COUNT(*) AS total, COALESCE(SUM(is_read = 0), 0) AS unread FROM messages"
    ),
    query<{ total: number; active: number }[]>(
      "SELECT COUNT(*) AS total, COALESCE(SUM(is_published = 1), 0) AS active FROM team_members"
    ),
    query<{ total: number }[]>("SELECT COUNT(*) AS total FROM gallery"),
    query<{ total: number; published: number }[]>(
      "SELECT COUNT(*) AS total, COALESCE(SUM(is_published = 1 AND consent_verified = 1), 0) AS published FROM testimonials"
    ),
    query<AppointmentItem[]>(
      "SELECT * FROM appointments ORDER BY created_at DESC LIMIT 6"
    ),
    query<AdminLog[]>(
      "SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT 10"
    ),
  ]);

  const byStatus: Record<string, number> = {
    en_attente: 0,
    confirme: 0,
    a_reprogrammer: 0,
    annule: 0,
    termine: 0,
  };
  let totalAppointments = 0;
  for (const row of apptCounts) {
    byStatus[row.status] = Number(row.cnt);
    totalAppointments += Number(row.cnt);
  }

  return NextResponse.json({
    stats: {
      appointments: {
        total: totalAppointments,
        en_attente: byStatus.en_attente,
        confirme: byStatus.confirme,
        a_reprogrammer: byStatus.a_reprogrammer,
        annule: byStatus.annule,
        termine: byStatus.termine,
      },
      services: {
        total: Number(serviceCounts[0]?.total ?? 0),
        active: Number(serviceCounts[0]?.active ?? 0),
      },
      messages: {
        total: Number(messageCounts[0]?.total ?? 0),
        unread: Number(messageCounts[0]?.unread ?? 0),
      },
      team: {
        total: Number(teamCounts[0]?.total ?? 0),
        active: Number(teamCounts[0]?.active ?? 0),
      },
      gallery: {
        total: Number(galleryCounts[0]?.total ?? 0),
      },
      testimonials: {
        total: Number(testimonialCounts[0]?.total ?? 0),
        published: Number(testimonialCounts[0]?.published ?? 0),
      },
    },
    recentAppointments,
    recentLogs,
  });
}
