import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { query, type QueryResultHeader } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { appointmentRequestSchema, verifySameOrigin } from "@/lib/validation";
import { buildWhatsAppUrl, formatDateFr, formatPeriodLabel } from "@/lib/whatsapp";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`appt:${ip}`, 10, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Trop de demandes envoyées. Veuillez patienter ${limit.retryAfterSec} secondes.`,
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

  const parsed = appointmentRequestSchema.safeParse(body);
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

  // Honeypot anti-spam
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        reference_code: "RDV-2026-0000",
        status: "en_attente",
        message: "Votre demande a bien été enregistrée.",
      },
      { status: 201 }
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  if (parsed.data.requested_date < today) {
    return NextResponse.json(
      { error: "Veuillez sélectionner une date aujourd'hui ou ultérieure." },
      { status: 400 }
    );
  }

  let resolvedServiceId: number | null = null;
  let resolvedServiceLabel = parsed.data.service_label || "Consultation dentaire";

  if (parsed.data.service_id) {
    const rows = await query<{ id: number; title: string }[]>(
      "SELECT id, title FROM services WHERE id = ? AND is_published = 1 LIMIT 1",
      [parsed.data.service_id]
    );
    if (rows[0]) {
      resolvedServiceId = rows[0].id;
      resolvedServiceLabel = rows[0].title;
    }
  }

  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  const referenceCode = `RDV-${year}-${suffix}`;

  try {
    const result = await query<QueryResultHeader>(
      `INSERT INTO appointments (
        reference_code, patient_name, phone, email, service_id, service_label,
        requested_date, requested_period, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`,
      [
        referenceCode,
        parsed.data.patient_name,
        parsed.data.phone,
        parsed.data.email || null,
        resolvedServiceId,
        resolvedServiceLabel,
        parsed.data.requested_date,
        parsed.data.requested_period,
        parsed.data.message || null,
      ]
    );

    const settingsRows = await query<{ clinic_name: string; whatsapp_number: string }[]>(
      "SELECT clinic_name, whatsapp_number FROM clinic_settings WHERE id = 1 LIMIT 1"
    );
    const clinicName = settingsRows[0]?.clinic_name || "DENTAL CLINIC";
    const waNumber = settingsRows[0]?.whatsapp_number || "2290197000000";

    const waMessage =
      `Bonjour, je viens d'envoyer une demande de rendez-vous sur le site de ${clinicName}.\n` +
      `Référence : ${referenceCode}\n` +
      `Nom : ${parsed.data.patient_name}\n` +
      `Motif : ${resolvedServiceLabel}\n` +
      `Date souhaitée : ${formatDateFr(parsed.data.requested_date)} (${formatPeriodLabel(parsed.data.requested_period)})`;

    return NextResponse.json(
      {
        ok: true,
        id: result.insertId,
        reference_code: referenceCode,
        status: "en_attente",
        service_label: resolvedServiceLabel,
        requested_date: parsed.data.requested_date,
        requested_period: parsed.data.requested_period,
        whatsapp_url: buildWhatsAppUrl(waNumber, waMessage),
        message:
          "Votre demande de rendez-vous a bien été enregistrée. Elle reste en attente de confirmation par le secrétariat du cabinet.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Erreur création rendez-vous :", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre demande pour le moment." },
      { status: 500 }
    );
  }
}
