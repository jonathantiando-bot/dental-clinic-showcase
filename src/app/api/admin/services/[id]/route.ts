import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { sanitizeSlug, serviceSchema, verifySameOrigin } from "@/lib/validation";
import type { ServiceItem } from "@/lib/types";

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

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const existing = await query<ServiceItem[]>(
    "SELECT * FROM services WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: "Prestation introuvable." }, { status: 404 });
  }
  const cur = existing[0];

  const merged = {
    slug: typeof body.slug === "string" ? body.slug : cur.slug,
    title: typeof body.title === "string" ? body.title : cur.title,
    category: typeof body.category === "string" ? body.category : cur.category,
    short_description:
      typeof body.short_description === "string"
        ? body.short_description
        : cur.short_description,
    full_description:
      typeof body.full_description === "string"
        ? body.full_description
        : cur.full_description,
    when_to_consult:
      typeof body.when_to_consult === "string"
        ? body.when_to_consult
        : cur.when_to_consult,
    care_process:
      typeof body.care_process === "string" ? body.care_process : cur.care_process,
    practical_info:
      typeof body.practical_info === "string"
        ? body.practical_info
        : cur.practical_info,
    indicative_duration:
      body.indicative_duration !== undefined
        ? (body.indicative_duration as string | null)
        : cur.indicative_duration,
    indicative_price:
      body.indicative_price !== undefined
        ? (body.indicative_price as string | null)
        : cur.indicative_price,
    image_url: typeof body.image_url === "string" ? body.image_url : cur.image_url,
    is_featured: body.is_featured !== undefined ? body.is_featured : cur.is_featured,
    is_published:
      body.is_published !== undefined ? body.is_published : cur.is_published,
    display_order:
      body.display_order !== undefined ? body.display_order : cur.display_order,
  };

  const parsed = serviceSchema.safeParse(merged);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  let slug = sanitizeSlug(parsed.data.slug || parsed.data.title) || cur.slug;
  if (slug !== cur.slug) {
    const clash = await query<{ id: number }[]>(
      "SELECT id FROM services WHERE slug = ? AND id <> ? LIMIT 1",
      [slug, numId]
    );
    if (clash.length > 0) slug = `${slug}-${numId}`;
  }

  await query(
    `UPDATE services SET
      slug = ?, title = ?, category = ?, short_description = ?, full_description = ?,
      when_to_consult = ?, care_process = ?, practical_info = ?,
      indicative_duration = ?, indicative_price = ?, image_url = ?,
      is_featured = ?, is_published = ?, display_order = ?
     WHERE id = ?`,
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
      parsed.data.is_featured ? 1 : 0,
      parsed.data.is_published ? 1 : 0,
      parsed.data.display_order ?? cur.display_order,
      numId,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "modification_prestation",
    entityType: "services",
    entityId: numId,
    details: `${parsed.data.title} (publiée: ${parsed.data.is_published ? "oui" : "non"})`,
  });

  const rows = await query<ServiceItem[]>(
    "SELECT * FROM services WHERE id = ? LIMIT 1",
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

  const result = await query<QueryResultHeader>("DELETE FROM services WHERE id = ?", [
    numId,
  ]);
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Prestation introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_prestation",
    entityType: "services",
    entityId: numId,
    details: `Prestation #${numId} supprimée.`,
  });

  return NextResponse.json({ ok: true });
}
