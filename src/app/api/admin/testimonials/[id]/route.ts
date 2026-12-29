import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { testimonialSchema, verifySameOrigin } from "@/lib/validation";
import type { TestimonialItem } from "@/lib/types";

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

  const existing = await query<TestimonialItem[]>(
    "SELECT * FROM testimonials WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  }
  const cur = existing[0];

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = testimonialSchema.safeParse({
    patient_name:
      typeof body.patient_name === "string" ? body.patient_name : cur.patient_name,
    rating: body.rating !== undefined ? body.rating : cur.rating,
    content: typeof body.content === "string" ? body.content : cur.content,
    service_label:
      body.service_label !== undefined ? body.service_label : cur.service_label,
    consent_verified:
      body.consent_verified !== undefined
        ? body.consent_verified
        : cur.consent_verified,
    is_published:
      body.is_published !== undefined ? body.is_published : cur.is_published,
    display_order:
      body.display_order !== undefined ? body.display_order : cur.display_order,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  const consent = parsed.data.consent_verified ? 1 : 0;
  const isPublished = parsed.data.is_published ? 1 : 0;
  if (isPublished === 1 && consent !== 1) {
    return NextResponse.json(
      {
        error:
          "Le consentement explicite du patient doit être vérifié avant la publication.",
      },
      { status: 400 }
    );
  }

  await query(
    `UPDATE testimonials SET
      patient_name = ?, rating = ?, content = ?, service_label = ?,
      consent_verified = ?, is_published = ?, display_order = ?
     WHERE id = ?`,
    [
      parsed.data.patient_name,
      parsed.data.rating ?? null,
      parsed.data.content,
      parsed.data.service_label || null,
      consent,
      isPublished,
      parsed.data.display_order ?? cur.display_order,
      numId,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "modification_avis_patient",
    entityType: "testimonials",
    entityId: numId,
    details: `${parsed.data.patient_name} (publié: ${isPublished ? "oui" : "non"})`,
  });

  const rows = await query<TestimonialItem[]>(
    "SELECT * FROM testimonials WHERE id = ? LIMIT 1",
    [numId]
  );
  return NextResponse.json({ ok: true, item: rows[0] });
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
    "DELETE FROM testimonials WHERE id = ?",
    [numId]
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_avis_patient",
    entityType: "testimonials",
    entityId: numId,
    details: `Avis #${numId} supprimé.`,
  });

  return NextResponse.json({ ok: true });
}
