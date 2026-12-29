import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { gallerySchema, verifySameOrigin } from "@/lib/validation";
import type { GalleryItem } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const items = await query<GalleryItem[]>(
    "SELECT * FROM gallery ORDER BY is_primary DESC, display_order ASC, id ASC"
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

  const parsed = gallerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  const isPrimary = parsed.data.is_primary ? 1 : 0;
  if (isPrimary === 1) {
    await query("UPDATE gallery SET is_primary = 0");
  }

  const result = await query<QueryResultHeader>(
    `INSERT INTO gallery (
      title, caption, category, image_url, is_illustrative, is_primary, is_published, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      parsed.data.title,
      parsed.data.caption || null,
      parsed.data.category,
      parsed.data.image_url,
      parsed.data.is_illustrative ? 1 : 0,
      isPrimary,
      parsed.data.is_published === undefined ? 1 : parsed.data.is_published ? 1 : 0,
      parsed.data.display_order ?? 0,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "ajout_photo_galerie",
    entityType: "gallery",
    entityId: result.insertId,
    details: parsed.data.title,
  });

  const rows = await query<GalleryItem[]>(
    "SELECT * FROM gallery WHERE id = ? LIMIT 1",
    [result.insertId]
  );
  return NextResponse.json({ ok: true, item: rows[0] }, { status: 201 });
}
