import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { AppointmentItem } from "@/lib/types";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status")?.trim() || "";
  const search = searchParams.get("search")?.trim() || "";
  const date = searchParams.get("date")?.trim() || "";

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (
    status &&
    ["en_attente", "confirme", "a_reprogrammer", "annule", "termine"].includes(status)
  ) {
    conditions.push("status = ?");
    params.push(status);
  }

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    conditions.push("(requested_date = ? OR proposed_date = ?)");
    params.push(date, date);
  }

  if (search) {
    const like = `%${search}%`;
    conditions.push(
      "(patient_name LIKE ? OR phone LIKE ? OR reference_code LIKE ? OR service_label LIKE ?)"
    );
    params.push(like, like, like, like);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const items = await query<AppointmentItem[]>(
    `SELECT * FROM appointments ${where} ORDER BY created_at DESC LIMIT 250`,
    params
  );

  return NextResponse.json({ items });
}
