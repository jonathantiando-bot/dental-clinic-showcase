import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { teamMemberSchema, verifySameOrigin } from "@/lib/validation";
import type { TeamMember } from "@/lib/types";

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

  const existing = await query<TeamMember[]>(
    "SELECT * FROM team_members WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!existing[0]) {
    return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
  }
  const cur = existing[0];

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = teamMemberSchema.safeParse({
    full_name: typeof body.full_name === "string" ? body.full_name : cur.full_name,
    role_title: typeof body.role_title === "string" ? body.role_title : cur.role_title,
    category: typeof body.category === "string" ? body.category : cur.category,
    specialty: body.specialty !== undefined ? body.specialty : cur.specialty,
    qualifications:
      body.qualifications !== undefined ? body.qualifications : cur.qualifications,
    experience_note:
      body.experience_note !== undefined ? body.experience_note : cur.experience_note,
    bio: typeof body.bio === "string" ? body.bio : cur.bio,
    photo_url: typeof body.photo_url === "string" ? body.photo_url : cur.photo_url,
    is_placeholder:
      body.is_placeholder !== undefined ? body.is_placeholder : cur.is_placeholder,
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

  await query(
    `UPDATE team_members SET
      full_name = ?, role_title = ?, category = ?, specialty = ?, qualifications = ?,
      experience_note = ?, bio = ?, photo_url = ?, is_placeholder = ?, is_published = ?, display_order = ?
     WHERE id = ?`,
    [
      parsed.data.full_name,
      parsed.data.role_title,
      parsed.data.category,
      parsed.data.specialty || null,
      parsed.data.qualifications || null,
      parsed.data.experience_note || null,
      parsed.data.bio,
      parsed.data.photo_url,
      parsed.data.is_placeholder ? 1 : 0,
      parsed.data.is_published ? 1 : 0,
      parsed.data.display_order ?? cur.display_order,
      numId,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "modification_membre_equipe",
    entityType: "team_members",
    entityId: numId,
    details: parsed.data.full_name,
  });

  const rows = await query<TeamMember[]>(
    "SELECT * FROM team_members WHERE id = ? LIMIT 1",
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
    "DELETE FROM team_members WHERE id = ?",
    [numId]
  );
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_membre_equipe",
    entityType: "team_members",
    entityId: numId,
    details: `Profil #${numId} supprimé.`,
  });

  return NextResponse.json({ ok: true });
}
