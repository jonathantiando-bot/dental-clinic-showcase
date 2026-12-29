import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { teamMemberSchema, verifySameOrigin } from "@/lib/validation";
import type { TeamMember } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const items = await query<TeamMember[]>(
    "SELECT * FROM team_members ORDER BY display_order ASC, id ASC"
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

  const parsed = teamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  const result = await query<QueryResultHeader>(
    `INSERT INTO team_members (
      full_name, role_title, category, specialty, qualifications,
      experience_note, bio, photo_url, is_placeholder, is_published, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      parsed.data.is_published === undefined ? 1 : parsed.data.is_published ? 1 : 0,
      parsed.data.display_order ?? 0,
    ]
  );

  await logAdminAction({
    admin: auth.admin,
    action: "ajout_membre_equipe",
    entityType: "team_members",
    entityId: result.insertId,
    details: parsed.data.full_name,
  });

  const rows = await query<TeamMember[]>(
    "SELECT * FROM team_members WHERE id = ? LIMIT 1",
    [result.insertId]
  );
  return NextResponse.json({ ok: true, item: rows[0] }, { status: 201 });
}
