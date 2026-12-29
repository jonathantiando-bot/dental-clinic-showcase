import { z } from "zod";

export function verifySameOrigin(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;

  const origin = request.headers.get("origin");
  if (!origin) return true; // Requêtes serveur / curl sans Origin

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return true;

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export const appointmentRequestSchema = z.object({
  patient_name: z
    .string()
    .trim()
    .min(2, "Veuillez indiquer votre nom et prénom.")
    .max(140, "Nom trop long."),
  phone: z
    .string()
    .trim()
    .min(7, "Veuillez indiquer un numéro de téléphone ou WhatsApp valide.")
    .max(40, "Numéro trop long."),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide.")
    .max(160)
    .optional()
    .or(z.literal("")),
  service_id: z.coerce.number().int().positive().nullable().optional(),
  service_label: z.string().trim().min(2).max(160).optional(),
  requested_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Veuillez choisir une date valide."),
  requested_period: z.enum(["matin", "apres_midi", "indifferent"]).default("matin"),
  message: z.string().trim().max(800, "Message trop long.").optional().or(z.literal("")),
  website: z.string().optional(), // honeypot anti-spam
});

export const contactMessageSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, "Veuillez indiquer votre nom complet.")
    .max(140),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z.string().trim().email("Adresse e-mail invalide.").max(160),
  subject: z.string().trim().min(2, "Veuillez indiquer l'objet du message.").max(180),
  content: z
    .string()
    .trim()
    .min(10, "Votre message doit contenir au moins 10 caractères.")
    .max(2000),
  website: z.string().optional(), // honeypot anti-spam
});

export const loginSchema = z.object({
  email: z.string().trim().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Veuillez saisir votre mot de passe."),
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, "Mot de passe actuel requis."),
  new_password: z
    .string()
    .min(10, "Le nouveau mot de passe doit comporter au moins 10 caractères.")
    .max(128),
});

export const serviceSchema = z.object({
  slug: z.string().trim().max(140).optional(),
  title: z.string().trim().min(2, "Titre requis.").max(160),
  category: z.string().trim().min(2, "Catégorie requise.").max(100),
  short_description: z.string().trim().min(10).max(320),
  full_description: z.string().trim().min(10).max(4000),
  when_to_consult: z.string().trim().min(5).max(2000),
  care_process: z.string().trim().min(5).max(2000),
  practical_info: z.string().trim().min(5).max(2000),
  indicative_duration: z.string().trim().max(80).optional().nullable(),
  indicative_price: z.string().trim().max(80).optional().nullable(),
  image_url: z.string().trim().min(1).max(255),
  is_featured: z.union([z.boolean(), z.number()]).optional(),
  is_published: z.union([z.boolean(), z.number()]).optional(),
  display_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const teamMemberSchema = z.object({
  full_name: z.string().trim().min(2).max(160),
  role_title: z.string().trim().min(2).max(160),
  category: z.enum(["chirurgien_dentiste", "assistant_dentaire", "accueil", "autre"]),
  specialty: z.string().trim().max(180).optional().nullable(),
  qualifications: z.string().trim().max(255).optional().nullable(),
  experience_note: z.string().trim().max(180).optional().nullable(),
  bio: z.string().trim().min(5).max(2000),
  photo_url: z.string().trim().min(1).max(255),
  is_placeholder: z.union([z.boolean(), z.number()]).optional(),
  is_published: z.union([z.boolean(), z.number()]).optional(),
  display_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(160),
  caption: z.string().trim().max(300).optional().nullable(),
  category: z.enum(["accueil", "salles_soins", "equipements", "equipe", "ambiance"]),
  image_url: z.string().trim().min(1).max(255),
  is_illustrative: z.union([z.boolean(), z.number()]).optional(),
  is_primary: z.union([z.boolean(), z.number()]).optional(),
  is_published: z.union([z.boolean(), z.number()]).optional(),
  display_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const testimonialSchema = z.object({
  patient_name: z.string().trim().min(2).max(140),
  rating: z.coerce.number().int().min(1).max(5).optional().nullable(),
  content: z.string().trim().min(10).max(1200),
  service_label: z.string().trim().max(140).optional().nullable(),
  consent_verified: z.union([z.boolean(), z.number()]),
  is_published: z.union([z.boolean(), z.number()]).optional(),
  display_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(["en_attente", "confirme", "a_reprogrammer", "annule", "termine"]).optional(),
  proposed_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  proposed_period: z
    .enum(["matin", "apres_midi", "indifferent"])
    .optional()
    .nullable()
    .or(z.literal("")),
  admin_note: z.string().trim().max(1200).optional().nullable(),
});
