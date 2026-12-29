import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { gallerySchema, verifySameOrigin } from "@/lib/validation";
import type { GalleryItem } from "@/lib/types";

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

  const existing = await query<GalleryItem[]>(
    "SELECT * FROM gallery WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }
  const cur = existing[0];

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = gallerySchema.safeParse({
    title: typeof body.title === "string" ? body.title : cur.title,
    caption: body.caption !== undefined ? body.caption : cur.caption,
    category: typeof body.category === "string" ? body.category : cur.category,
    image_url: typeof body.image_url === "string" ? body.image_url : cur.image_url,
    is_illustrative:
      body.is_illustrative !== undefined ? body.is_illustrative : cur.is_illustrative,
    is_primary: body.is_primary !== undefined ? body.is_primary : cur.is_primary,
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

  const isPrimary = parsed.data.is_primary ? 1 : 0;
  if (isPrimary === 1) {
    await query("UPDATE gallery SET is_primary = 0 WHERE id <> ?", [numId]);
  }

  await query(
    `UPDATE gallery SET
      title = ?, caption = ?, category = ?, image_url = ?,
      is_illustrative = ?, is_primary = ?, is_published = ?, display_order = ?
     WHERE id = ?`,
    [
      parsed.data.title,
      parsed.data.caption || null,
      parsed.data.category,
      parsed.data.image_url,
      parsed.data.is_illustrative ? 1 : 0,
      isPrimary,
      parsed.data.is_published ? 1 : 0,
      parsed.data.display_order ?? cur.display_order,
      numId,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "modification_photo_galerie",
    entityType: "gallery",
    entityId: numId,
    details: parsed.data.title,
  });

  const rows = await query<GalleryItem[]>(
    "SELECT * FROM gallery WHERE id = ? LIMIT 1",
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

  const result = await query<QueryResultHeader>("DELETE FROM gallery WHERE id = ?", [
    numId,
  ]);
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Photo introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_photo_galerie",
    entityType: "gallery",
    entityId: numId,
    details: `Photo #${numId} supprimée.`,
  });

  return NextResponse.json({ ok: true });
}
