import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import type { AdminUser, UserRole } from "@/lib/types";

export const SESSION_COOKIE_NAME = "dc_admin_session";
const MAX_SESSION_MS = 8 * 60 * 60 * 1000; // 8 heures max
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes d'inactivité

interface SessionPayload {
  uid: number;
  email: string;
  role: UserRole;
  iat: number;
  lastActive: number;
  exp: number;
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) return secret;
  return crypto
    .createHash("sha256")
    .update(`${process.env.DB_NAME || "dental_clinic_db"}-dev-secret`)
    .digest("hex");
}

function signPayload(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    const now = Date.now();
    if (!parsed.uid || !parsed.exp || parsed.exp < now) return null;
    if (!parsed.lastActive || now - parsed.lastActive > INACTIVITY_TIMEOUT_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createSessionToken(user: {
  id: number;
  email: string;
  role: UserRole;
}): string {
  const now = Date.now();
  return signPayload({
    uid: user.id,
    email: user.email,
    role: user.role,
    iat: now,
    lastActive: now,
    exp: now + MAX_SESSION_MS,
  });
}

export function refreshSessionToken(payload: SessionPayload): string {
  return signPayload({
    ...payload,
    lastActive: Date.now(),
  });
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(MAX_SESSION_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifyToken(token);
  if (!payload) return null;

  const rows = await query<AdminUser[]>(
    "SELECT id, name, email, role, is_active, last_login_at FROM users WHERE id = ? AND is_active = 1 LIMIT 1",
    [payload.uid]
  );
  return rows[0] ?? null;
}

export async function getSessionPayloadFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyToken(token);
}

export async function requireAdmin(): Promise<
  { ok: true; admin: AdminUser } | { ok: false; response: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentification requise. Veuillez vous reconnecter." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, admin };
}

export async function logAdminAction(params: {
  admin: Pick<AdminUser, "id" | "email"> | null;
  fallbackEmail?: string;
  action: string;
  entityType?: string;
  entityId?: string | number;
  details?: string;
}): Promise<void> {
  try {
    await query(
      `INSERT INTO admin_logs (user_id, user_email, action, entity_type, entity_id, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        params.admin?.id ?? null,
        params.admin?.email ?? params.fallbackEmail ?? "inconnu",
        params.action.slice(0, 120),
        params.entityType?.slice(0, 80) ?? null,
        params.entityId !== undefined ? String(params.entityId).slice(0, 60) : null,
        params.details?.slice(0, 500) ?? null,
      ]
    );
  } catch (err) {
    console.error("Erreur journalisation admin_logs :", err);
  }
}
