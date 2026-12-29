import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { sanitizeSlug, serviceSchema, verifySameOrigin } from "@/lib/validation";
import type { ServiceItem } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const items = await query<ServiceItem[]>(
    "SELECT * FROM services ORDER BY display_order ASC, id ASC"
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

  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  const baseSlug = sanitizeSlug(parsed.data.slug || parsed.data.title) || "soin";
  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const exists = await query<{ id: number }[]>(
      "SELECT id FROM services WHERE slug = ? LIMIT 1",
      [slug]
    );
    if (exists.length === 0) break;
    counter += 1;
    slug = `${baseSlug}-${counter}`;
  }

  const isFeatured = parsed.data.is_featured ? 1 : 0;
  const isPublished = parsed.data.is_published === undefined ? 1 : parsed.data.is_published ? 1 : 0;

  const result = await query<QueryResultHeader>(
    `INSERT INTO services (
      slug, title, category, short_description, full_description,
      when_to_consult, care_process, practical_info,
      indicative_duration, indicative_price, image_url,
      is_featured, is_published, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      parsed.data.title,
      parsed.data.category,
      parsed.data.short_description,
      parsed.data.full_description,
      parsed.data.when_to_consult,
      parsed.data.care_process,
      parsed.data.practical_info,
      parsed.data.indicative_duration || null,
      parsed.data.indicative_price || null,
      parsed.data.image_url,
      isFeatured,
      isPublished,
      parsed.data.display_order ?? 0,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "creation_prestation",
    entityType: "services",
    entityId: result.insertId,
    details: parsed.data.title,
  });

  const rows = await query<ServiceItem[]>(
    "SELECT * FROM services WHERE id = ? LIMIT 1",
    [result.insertId]
  );
  return NextResponse.json({ ok: true, item: rows[0] }, { status: 201 });
}
