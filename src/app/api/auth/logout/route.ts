import { NextResponse } from "next/server";
import {
  clearSessionCookie,
  getCurrentAdmin,
  logAdminAction,
} from "@/lib/auth";
import { verifySameOrigin } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const admin = await getCurrentAdmin();
  if (admin) {
    await logAdminAction({
      admin,
      action: "deconnexion",
      entityType: "auth",
      details: "Déconnexion manuelle de l'administration.",
    });
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
