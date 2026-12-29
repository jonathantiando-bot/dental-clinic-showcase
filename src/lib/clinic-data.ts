import { query } from "@/lib/db";
import type {
  ClinicBundle,
  ClinicSettings,
  GalleryItem,
  OpeningHour,
  ServiceItem,
  SocialLink,
  TeamMember,
  TestimonialItem,
} from "@/lib/types";

export async function getClinicSettings(): Promise<ClinicSettings> {
  const rows = await query<ClinicSettings[]>(
    "SELECT * FROM clinic_settings WHERE id = 1 LIMIT 1"
  );
  if (!rows[0]) {
    throw new Error(
      "Paramètres du cabinet introuvables. Veuillez exécuter 'npm run db:setup'."
    );
  }
  return rows[0];
}

export async function getOpeningHours(): Promise<OpeningHour[]> {
  return query<OpeningHour[]>(
    "SELECT * FROM opening_hours ORDER BY display_order ASC, id ASC"
  );
}

export async function getSocialLinks(activeOnly = false): Promise<SocialLink[]> {
  if (activeOnly) {
    return query<SocialLink[]>(
      "SELECT * FROM social_links WHERE is_active = 1 ORDER BY display_order ASC"
    );
  }
  return query<SocialLink[]>(
    "SELECT * FROM social_links ORDER BY display_order ASC"
  );
}

export async function getPublishedServices(): Promise<ServiceItem[]> {
  return query<ServiceItem[]>(
    "SELECT * FROM services WHERE is_published = 1 ORDER BY display_order ASC, id ASC"
  );
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  const rows = await query<ServiceItem[]>(
    "SELECT * FROM services WHERE slug = ? AND is_published = 1 LIMIT 1",
    [slug]
  );
  return rows[0] ?? null;
}

export async function getPublishedTeam(): Promise<TeamMember[]> {
  return query<TeamMember[]>(
    "SELECT * FROM team_members WHERE is_published = 1 ORDER BY display_order ASC, id ASC"
  );
}

export async function getPublishedGallery(): Promise<GalleryItem[]> {
  return query<GalleryItem[]>(
    "SELECT * FROM gallery WHERE is_published = 1 ORDER BY is_primary DESC, display_order ASC, id ASC"
  );
}

export async function getPublishedTestimonials(): Promise<TestimonialItem[]> {
  return query<TestimonialItem[]>(
    "SELECT * FROM testimonials WHERE is_published = 1 AND consent_verified = 1 ORDER BY display_order ASC, created_at DESC"
  );
}

export async function getClinicBundle(): Promise<ClinicBundle> {
  const [settings, hours, socials, publishedServices] = await Promise.all([
    getClinicSettings(),
    getOpeningHours(),
    getSocialLinks(true),
    getPublishedServices(),
  ]);
  const featuredServices = publishedServices.filter((s) => s.is_featured === 1);
  return {
    settings,
    hours,
    socials,
    publishedServices,
    featuredServices:
      featuredServices.length > 0 ? featuredServices : publishedServices.slice(0, 4),
  };
}
