export type UserRole = "admin" | "secretaire";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: number;
  last_login_at: string | null;
}

export interface ClinicSettings {
  id: number;
  clinic_name: string;
  tagline: string;
  short_description: string;
  about_story: string;
  about_philosophy: string;
  about_environment: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  hero_reassurance: string;
  hero_image: string;
  presentation_image: string;
  approach_image: string;
  logo_url: string | null;
  address_line: string;
  district: string;
  city: string;
  country: string;
  currency: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  maps_embed_url: string;
  maps_directions_url: string;
  latitude: string;
  longitude: string;
  closed_days_note: string;
  google_business_url: string | null;
  whatsapp_default_message: string;
  is_demo_notice_visible: number;
  updated_at: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  short_description: string;
  full_description: string;
  when_to_consult: string;
  care_process: string;
  practical_info: string;
  indicative_duration: string | null;
  indicative_price: string | null;
  image_url: string;
  is_featured: number;
  is_published: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type TeamCategory =
  | "chirurgien_dentiste"
  | "assistant_dentaire"
  | "accueil"
  | "autre";

export interface TeamMember {
  id: number;
  full_name: string;
  role_title: string;
  category: TeamCategory;
  specialty: string | null;
  qualifications: string | null;
  experience_note: string | null;
  bio: string;
  photo_url: string;
  is_placeholder: number;
  is_published: number;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type AppointmentPeriod = "matin" | "apres_midi" | "indifferent";

export type AppointmentStatus =
  | "en_attente"
  | "confirme"
  | "a_reprogrammer"
  | "annule"
  | "termine";

export interface AppointmentItem {
  id: number;
  reference_code: string;
  patient_name: string;
  phone: string;
  email: string | null;
  service_id: number | null;
  service_label: string;
  requested_date: string;
  requested_period: AppointmentPeriod;
  proposed_date: string | null;
  proposed_period: AppointmentPeriod | null;
  message: string | null;
  status: AppointmentStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export type GalleryCategory =
  | "accueil"
  | "salles_soins"
  | "equipements"
  | "equipe"
  | "ambiance";

export interface GalleryItem {
  id: number;
  title: string;
  caption: string | null;
  category: GalleryCategory;
  image_url: string;
  is_illustrative: number;
  is_primary: number;
  is_published: number;
  display_order: number;
  created_at: string;
}

export interface TestimonialItem {
  id: number;
  patient_name: string;
  rating: number | null;
  content: string;
  service_label: string | null;
  consent_verified: number;
  is_published: number;
  display_order: number;
  created_at: string;
}

export interface OpeningHour {
  id: number;
  day_of_week: number;
  day_label: string;
  is_closed: number;
  open_morning: string | null;
  close_morning: string | null;
  open_afternoon: string | null;
  close_afternoon: string | null;
  display_order: number;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  phone: string | null;
  email: string;
  subject: string;
  content: string;
  is_read: number;
  created_at: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string | null;
  is_active: number;
  display_order: number;
}

export interface AdminLog {
  id: number;
  user_id: number | null;
  user_email: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: string | null;
  created_at: string;
}

export interface ClinicBundle {
  settings: ClinicSettings;
  hours: OpeningHour[];
  socials: SocialLink[];
  featuredServices: ServiceItem[];
  publishedServices: ServiceItem[];
}
