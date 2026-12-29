import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactMessageSchema, verifySameOrigin } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`msg:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Trop de messages envoyés. Veuillez patienter ${limit.retryAfterSec} secondes.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Veuillez vérifier les champs du formulaire.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, message: "Votre message a bien été transmis." },
      { status: 201 }
    );
  }

  try {
    const result = await query<QueryResultHeader>(
      `INSERT INTO messages (sender_name, phone, email, subject, content, is_read)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [
        parsed.data.sender_name,
        parsed.data.phone || null,
        parsed.data.email,
        parsed.data.subject,
        parsed.data.content,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        id: result.insertId,
        message: "Merci, votre message a bien été transmis au secrétariat du cabinet.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Erreur envoi message :", err);
    return NextResponse.json(
      { error: "Impossible d'envoyer votre message pour le moment." },
      { status: 500 }
    );
  }
}
