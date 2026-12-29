import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { ContactMessage } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const items = await query<ContactMessage[]>(
    "SELECT * FROM messages ORDER BY created_at DESC LIMIT 200"
  );
  return NextResponse.json({ items });
}
