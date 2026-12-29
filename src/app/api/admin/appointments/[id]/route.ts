import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { appointmentUpdateSchema, verifySameOrigin } from "@/lib/validation";
import type { AppointmentItem } from "@/lib/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = appointmentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données de mise à jour invalides." },
      { status: 400 }
    );
  }

  const existing = await query<AppointmentItem[]>(
    "SELECT * FROM appointments WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
  }

  const current = existing[0];
  const nextStatus = parsed.data.status ?? current.status;
  const nextProposedDate =
    parsed.data.proposed_date !== undefined
      ? parsed.data.proposed_date || null
      : current.proposed_date;
  const nextProposedPeriod =
    parsed.data.proposed_period !== undefined
      ? parsed.data.proposed_period || null
      : current.proposed_period;
  const nextNote =
    parsed.data.admin_note !== undefined
      ? parsed.data.admin_note || null
      : current.admin_note;

  await query(
    `UPDATE appointments
     SET status = ?, proposed_date = ?, proposed_period = ?, admin_note = ?
     WHERE id = ?`,
    [nextStatus, nextProposedDate, nextProposedPeriod, nextNote, numId]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "mise_a_jour_rendez_vous",
    entityType: "appointments",
    entityId: numId,
    details: `${current.reference_code} (${current.patient_name}) -> ${nextStatus}`,
  });

  const updated = await query<AppointmentItem[]>(
    "SELECT * FROM appointments WHERE id = ? LIMIT 1",
    [numId]
  );
  return NextResponse.json({ ok: true, item: updated[0] });
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  const result = await query<QueryResultHeader>(
    "DELETE FROM appointments WHERE id = ?",
    [numId]
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_rendez_vous",
    entityType: "appointments",
    entityId: numId,
    details: `Demande #${numId} supprimée.`,
  });

  return NextResponse.json({ ok: true });
}
