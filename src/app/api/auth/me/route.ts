import { NextResponse } from "next/server";
import {
  getCurrentAdmin,
  getSessionPayloadFromCookies,
  refreshSessionToken,
  setSessionCookie,
} from "@/lib/auth";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const payload = await getSessionPayloadFromCookies();
  const response = NextResponse.json({
    authenticated: true,
    user: admin,
  });

  if (payload) {
    setSessionCookie(response, refreshSessionToken(payload));
  }
  return response;
}
