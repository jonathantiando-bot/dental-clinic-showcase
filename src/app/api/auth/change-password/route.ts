import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { changePasswordSchema, verifySameOrigin } from "@/lib/validation";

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
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Champs invalides." },
      { status: 400 }
    );
  }

  const rows = await query<{ password_hash: string }[]>(
    "SELECT password_hash FROM users WHERE id = ? LIMIT 1",
    [auth.admin.id]
  );
  if (!rows[0]) {
    return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  const valid = await bcrypt.compare(
    parsed.data.current_password,
    rows[0].password_hash
  );
  if (!valid) {
    return NextResponse.json(
      { error: "Le mot de passe actuel est incorrect." },
      { status: 400 }
    );
  }

  const newHash = await bcrypt.hash(parsed.data.new_password, 10);
  await query("UPDATE users SET password_hash = ? WHERE id = ?", [
    newHash,
    auth.admin.id,
  ]);

  await logAdminAction({
    admin: auth.admin,
    action: "changement_mot_de_passe",
    entityType: "users",
    entityId: auth.admin.id,
    details: "Mot de passe administrateur mis à jour.",
  });

  return NextResponse.json({
    ok: true,
    message: "Votre mot de passe a été modifié avec succès.",
  });
}
