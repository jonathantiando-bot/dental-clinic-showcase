import type { Metadata } from "next";
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { getClinicBundle } from "@/lib/clinic-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { CopyAddressButton } from "@/components/public/CopyAddressButton";
import { ContactForm } from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & localisation",
  description:
    "Retrouvez l'adresse, les horaires, le téléphone, WhatsApp et la carte d'accès du cabinet dentaire à Abomey-Calavi.",
};

export default async function ContactPage() {
  const { settings, hours, socials } = await getClinicBundle();
  const todayDow = new Date().getDay();
  const fullAddress = `${settings.address_line}, ${settings.district}, ${settings.city}, ${settings.country}`;
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          Contact
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Nous contacter & nous trouver
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5D6E69]">
          Notre secrétariat est à votre disposition pour répondre à vos questions
          pratiques, vos demandes de renseignements et l&apos;organisation de votre
          venue à {settings.city}.
        </p>
      </div>

      {/* Cartes de coordonnées */}
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="card-luxury p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#567C72]">
            <MapPin className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#213A36]">
            Adresse
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#556662]">{fullAddress}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <CopyAddressButton address={fullAddress} />
          </div>
        </div>

        <div className="card-luxury p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#567C72]">
            <Phone className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#213A36]">
            Téléphone & WhatsApp
          </h2>
          <a
            href={`tel:${settings.phone.replace(/\s+/g, "")}`}
            className="mt-2 block text-base font-semibold text-[#213A36] hover:text-[#567C72]"
          >
            {settings.phone}
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#567C72] px-4 py-2 text-xs font-semibold text-white hover:bg-[#213A36]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Écrire sur WhatsApp
          </a>
        </div>

        <div className="card-luxury p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#567C72]">
            <Mail className="h-5 w-5" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#213A36]">
            E-mail & réseaux
          </h2>
          <a
            href={`mailto:${settings.email}`}
            className="mt-2 block text-sm font-semibold text-[#213A36] hover:text-[#567C72]"
          >
            {settings.email}
          </a>
          {socials.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#D8C9AE] px-3 py-1 text-xs font-medium text-[#213A36] hover:bg-[#F1EFE8]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Formulaire & Horaires */}
      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="card-luxury p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-[#B69A76]" />
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                Horaires d&apos;ouverture
              </h2>
            </div>
            <ul className="mt-5 space-y-2 text-sm">
              {hours.map((h) => {
                const isToday = h.day_of_week === todayDow;
                return (
                  <li
                    key={h.id}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 ${
                      isToday
                        ? "border border-[#567C72]/30 bg-[#E6EFEC] font-semibold text-[#213A36]"
                        : "text-[#4D5E59]"
                    }`}
                  >
                    <span>
                      {h.day_label}
                      {isToday && (
                        <span className="ml-2 text-[10px] uppercase tracking-[0.1em] text-[#567C72]">
                          Aujourd&apos;hui
                        </span>
                      )}
                    </span>
                    <span>
                      {h.is_closed === 1
                        ? "Fermé"
                        : [
                            h.open_morning && h.close_morning
                              ? `${h.open_morning}–${h.close_morning}`
                              : "",
                            h.open_afternoon && h.close_afternoon
                              ? `${h.open_afternoon}–${h.close_afternoon}`
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" / ") || "Sur RDV"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-[#6B7B76]">{settings.closed_days_note}</p>
          </div>

          <div className="card-luxury overflow-hidden p-2">
            <iframe
              title={`Carte de localisation ${settings.clinic_name}`}
              src={settings.maps_embed_url}
              className="h-72 w-full rounded-xl border-0"
              loading="lazy"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
              <span className="text-xs text-[#5D6E69]">
                Coordonnées : {settings.latitude}, {settings.longitude}
              </span>
              <a
                href={settings.maps_directions_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#213A36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#567C72]"
              >
                Obtenir l&apos;itinéraire
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
