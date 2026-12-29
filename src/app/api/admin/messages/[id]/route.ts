import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/validation";
import type { ContactMessage } from "@/lib/types";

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

  let body: { is_read?: boolean | number };
  try {
    body = (await request.json()) as { is_read?: boolean | number };
  } catch {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const isRead = body.is_read ? 1 : 0;
  await query("UPDATE messages SET is_read = ? WHERE id = ?", [isRead, numId]);

  const rows = await query<ContactMessage[]>(
    "SELECT * FROM messages WHERE id = ? LIMIT 1",
    [numId]
  );
  if (!rows[0]) {
    return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
  }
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

  const result = await query<QueryResultHeader>("DELETE FROM messages WHERE id = ?", [
    numId,
  ]);
  if (result.affectedRows === 0) {
    return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
  }

  await logAdminAction({
    admin: auth.admin,
    action: "suppression_message",
    entityType: "messages",
    entityId: numId,
    details: `Message #${numId} supprimé.`,
  });

  return NextResponse.json({ ok: true });
}
