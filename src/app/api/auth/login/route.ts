import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import {
  createSessionToken,
  logAdminAction,
  setSessionCookie,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema, verifySameOrigin } from "@/lib/validation";
import type { UserRole } from "@/lib/types";

interface DbUserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: number;
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Trop de tentatives de connexion. Réessayez dans ${Math.ceil(limit.retryAfterSec / 60)} min.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Veuillez saisir une adresse e-mail et un mot de passe valides." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const rows = await query<DbUserRow[]>(
    "SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  const user = rows[0];
  if (!user || user.is_active !== 1) {
    await logAdminAction({
      admin: null,
      fallbackEmail: email,
      action: "connexion_refusee",
      entityType: "auth",
      details: "Identifiant inconnu ou compte désactivé.",
    });
    return NextResponse.json(
      { error: "Identifiants incorrects." },
      { status: 401 }
    );
  }

  const valid = await bcrypt.compare(parsed.data.password, user.password_hash);
  if (!valid) {
    await logAdminAction({
      admin: { id: user.id, email: user.email },
      action: "connexion_refusee",
      entityType: "auth",
      details: "Mot de passe incorrect.",
    });
    return NextResponse.json(
      { error: "Identifiants incorrects." },
      { status: 401 }
    );
  }

  await query("UPDATE users SET last_login_at = NOW() WHERE id = ?", [user.id]);
  await logAdminAction({
    admin: { id: user.id, email: user.email },
    action: "connexion_reussie",
    entityType: "auth",
    details: "Connexion à l'espace d'administration.",
  });

  const token = createSessionToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const response = NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
  setSessionCookie(response, token);
  return response;
}
