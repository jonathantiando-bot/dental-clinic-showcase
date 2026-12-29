import type { AppointmentItem, AppointmentPeriod, AppointmentStatus } from "@/lib/types";

export function normalizeWhatsAppDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatPeriodLabel(period: AppointmentPeriod | null | undefined): string {
  if (period === "matin") return "Matin";
  if (period === "apres_midi") return "Après-midi";
  return "Indifférent";
}

export function formatStatusLabel(status: AppointmentStatus): string {
  switch (status) {
    case "en_attente":
      return "En attente";
    case "confirme":
      return "Confirmé";
    case "a_reprogrammer":
      return "À reprogrammer";
    case "annule":
      return "Annulé";
    case "termine":
      return "Terminé";
  }
}

export function formatDateFr(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const parts = dateStr.slice(0, 10).split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function buildAppointmentReplyWhatsAppUrl(
  clinicName: string,
  appointment: AppointmentItem
): string {
  const dateTxt = formatDateFr(appointment.proposed_date || appointment.requested_date);
  const periodTxt = formatPeriodLabel(
    appointment.proposed_period || appointment.requested_period
  );

  let text = `Bonjour ${appointment.patient_name}, suite à votre demande de rendez-vous (${appointment.reference_code}) au cabinet ${clinicName} pour « ${appointment.service_label} », `;

  if (appointment.status === "confirme") {
    text += `nous vous confirmons votre rendez-vous le ${dateTxt} (${periodTxt}). À très bientôt.`;
  } else if (appointment.status === "a_reprogrammer") {
    text += `nous souhaitons vous proposer un autre créneau le ${dateTxt} (${periodTxt}). Ce créneau vous convient-il ?`;
  } else if (appointment.status === "annule") {
    text += `nous vous informons que la demande a été annulée. N'hésitez pas à nous contacter pour reprogrammer une consultation.`;
  } else {
    text += `nous avons bien reçu votre demande pour le ${dateTxt} (${periodTxt}) et revenons vers vous très rapidement pour confirmer le créneau.`;
  }

  return buildWhatsAppUrl(appointment.phone, text);
}

export const TEAM_CATEGORY_LABELS: Record<string, string> = {
  chirurgien_dentiste: "Chirurgiens-dentistes",
  assistant_dentaire: "Assistants dentaires",
  accueil: "Personnel d'accueil",
  autre: "Autres professionnels",
};

export const GALLERY_CATEGORY_LABELS: Record<string, string> = {
  accueil: "Accueil & réception",
  salles_soins: "Salles de soins",
  equipements: "Équipements",
  equipe: "Équipe",
  ambiance: "Ambiance générale",
};
