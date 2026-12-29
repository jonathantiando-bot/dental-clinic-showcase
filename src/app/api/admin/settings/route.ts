import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { logAdminAction, requireAdmin } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/validation";
import type { ClinicSettings, OpeningHour, SocialLink } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const [settingsRows, hours, socials] = await Promise.all([
    query<ClinicSettings[]>("SELECT * FROM clinic_settings WHERE id = 1 LIMIT 1"),
    query<OpeningHour[]>("SELECT * FROM opening_hours ORDER BY display_order ASC"),
    query<SocialLink[]>("SELECT * FROM social_links ORDER BY display_order ASC"),
  ]);

  return NextResponse.json({
    settings: settingsRows[0] ?? null,
    hours,
    socials,
  });
}

export async function PUT(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Requête non autorisée." }, { status: 403 });
  }

  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  let body: {
    settings?: Partial<ClinicSettings>;
    hours?: Array<Partial<OpeningHour>>;
    socials?: Array<Partial<SocialLink>>;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Données JSON invalides." }, { status: 400 });
  }

  if (body.settings) {
    const s = body.settings;
    const rows = await query<ClinicSettings[]>(
      "SELECT * FROM clinic_settings WHERE id = 1 LIMIT 1"
    );
    const cur = rows[0];
    if (!cur) {
      return NextResponse.json(
        { error: "Paramètres du cabinet introuvables." },
        { status: 404 }
      );
    }

    const pickStr = (val: unknown, fallback: string, max = 4000) =>
      typeof val === "string" ? val.trim().slice(0, max) : fallback;
    const pickOpt = (val: unknown, fallback: string | null, max = 400) =>
      val === null
        ? null
        : typeof val === "string"
        ? val.trim().slice(0, max) || null
        : fallback;

    await query(
      `UPDATE clinic_settings SET
        clinic_name = ?, tagline = ?, short_description = ?,
        about_story = ?, about_philosophy = ?, about_environment = ?,
        hero_eyebrow = ?, hero_title = ?, hero_description = ?, hero_reassurance = ?,
        hero_image = ?, presentation_image = ?, approach_image = ?, logo_url = ?,
        address_line = ?, district = ?, city = ?, country = ?, currency = ?,
        phone = ?, whatsapp_number = ?, email = ?,
        maps_embed_url = ?, maps_directions_url = ?, latitude = ?, longitude = ?,
        closed_days_note = ?, google_business_url = ?, whatsapp_default_message = ?,
        is_demo_notice_visible = ?
       WHERE id = 1`,
      [
        pickStr(s.clinic_name, cur.clinic_name, 140),
        pickStr(s.tagline, cur.tagline, 220),
        pickStr(s.short_description, cur.short_description, 1200),
        pickStr(s.about_story, cur.about_story, 4000),
        pickStr(s.about_philosophy, cur.about_philosophy, 4000),
        pickStr(s.about_environment, cur.about_environment, 4000),
        pickStr(s.hero_eyebrow, cur.hero_eyebrow, 120),
        pickStr(s.hero_title, cur.hero_title, 200),
        pickStr(s.hero_description, cur.hero_description, 1000),
        pickStr(s.hero_reassurance, cur.hero_reassurance, 200),
        pickStr(s.hero_image, cur.hero_image, 255),
        pickStr(s.presentation_image, cur.presentation_image, 255),
        pickStr(s.approach_image, cur.approach_image, 255),
        pickOpt(s.logo_url, cur.logo_url, 255),
        pickStr(s.address_line, cur.address_line, 220),
        pickStr(s.district, cur.district, 120),
        pickStr(s.city, cur.city, 120),
        pickStr(s.country, cur.country, 100),
        pickStr(s.currency, cur.currency, 20),
        pickStr(s.phone, cur.phone, 60),
        pickStr(s.whatsapp_number, cur.whatsapp_number, 40),
        pickStr(s.email, cur.email, 160),
        pickStr(s.maps_embed_url, cur.maps_embed_url, 1000),
        pickStr(s.maps_directions_url, cur.maps_directions_url, 1000),
        pickStr(s.latitude, cur.latitude, 30),
        pickStr(s.longitude, cur.longitude, 30),
        pickStr(s.closed_days_note, cur.closed_days_note, 180),
        pickOpt(s.google_business_url, cur.google_business_url, 255),
        pickStr(s.whatsapp_default_message, cur.whatsapp_default_message, 600),
        s.is_demo_notice_visible !== undefined
          ? s.is_demo_notice_visible
            ? 1
            : 0
          : cur.is_demo_notice_visible,
      ]
    );
  }

  if (Array.isArray(body.hours)) {
    for (const h of body.hours) {
      if (!Number.isInteger(h.id)) continue;
      await query(
        `UPDATE opening_hours SET
          is_closed = ?, open_morning = ?, close_morning = ?,
          open_afternoon = ?, close_afternoon = ?
         WHERE id = ?`,
        [
          h.is_closed ? 1 : 0,
          h.open_morning?.trim() || null,
          h.close_morning?.trim() || null,
          h.open_afternoon?.trim() || null,
          h.close_afternoon?.trim() || null,
          h.id,
        ]
      );
    }
  }

  if (Array.isArray(body.socials)) {
    for (const soc of body.socials) {
      if (!Number.isInteger(soc.id)) continue;
      await query(
        "UPDATE social_links SET url = ?, is_active = ? WHERE id = ?",
        [soc.url?.trim() || null, soc.is_active ? 1 : 0, soc.id]
      );
    }
  }

  await logAdminAction({
    admin: auth.admin,
    action: "mise_a_jour_parametres_cabinet",
    entityType: "clinic_settings",
    entityId: 1,
    details: "Informations du cabinet, horaires et/ou réseaux sociaux mis à jour.",
  });

  const [settingsRows, hours, socials] = await Promise.all([
    query<ClinicSettings[]>("SELECT * FROM clinic_settings WHERE id = 1 LIMIT 1"),
    query<OpeningHour[]>("SELECT * FROM opening_hours ORDER BY display_order ASC"),
    query<SocialLink[]>("SELECT * FROM social_links ORDER BY display_order ASC"),
  ]);

  return NextResponse.json({
    ok: true,
    settings: settingsRows[0],
    hours,
    socials,
  });
}
