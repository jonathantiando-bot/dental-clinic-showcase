import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { testimonialSchema, verifySameOrigin } from "@/lib/validation";
import type { TestimonialItem } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const items = await query<TestimonialItem[]>(
    "SELECT * FROM testimonials ORDER BY display_order ASC, created_at DESC"
  );
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = testimonialSchema.safeParse(body);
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
          "Le consentement explicite du patient doit être vérifié avant la publication d'un avis.",
      },
      { status: 400 }
    );
  }

  const result = await query<QueryResultHeader>(
    `INSERT INTO testimonials (
      patient_name, rating, content, service_label, consent_verified, is_published, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      parsed.data.patient_name,
      parsed.data.rating ?? null,
      parsed.data.content,
      parsed.data.service_label || null,
      consent,
      isPublished,
      parsed.data.display_order ?? 0,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "ajout_avis_patient",
    entityType: "testimonials",
    entityId: result.insertId,
    details: `${parsed.data.patient_name} (publié: ${isPublished ? "oui" : "non"})`,
  });

  const rows = await query<TestimonialItem[]>(
    "SELECT * FROM testimonials WHERE id = ? LIMIT 1",
    [result.insertId]
  );
  return NextResponse.json({ ok: true, item: rows[0] }, { status: 201 });
}
