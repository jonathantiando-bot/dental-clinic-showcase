import Link from "next/link";
import { Clock, Lock, Mail, MapPin, Phone } from "lucide-react";
import { BrandMark } from "@/components/public/BrandMark";
import type { ClinicSettings, OpeningHour, ServiceItem, SocialLink } from "@/lib/types";

interface FooterProps {
  settings: ClinicSettings;
  hours: OpeningHour[];
  socials: SocialLink[];
  services: ServiceItem[];
}

function summarizeHours(hours: OpeningHour[]): string[] {
  const openDays = hours.filter((h) => h.is_closed === 0);
  if (openDays.length === 0) return ["Horaires à confirmer"];
  const weekdays = openDays.filter((h) => h.day_of_week >= 1 && h.day_of_week <= 5);
  const sat = openDays.find((h) => h.day_of_week === 6);
  const lines: string[] = [];
  if (weekdays.length > 0) {
    const sample = weekdays[0];
    const morning =
      sample.open_morning && sample.close_morning
        ? `${sample.open_morning}–${sample.close_morning}`
        : "";
    const afternoon =
      sample.open_afternoon && sample.close_afternoon
        ? `${sample.open_afternoon}–${sample.close_afternoon}`
        : "";
    lines.push(
      `Lun – Ven : ${[morning, afternoon].filter(Boolean).join(" / ") || "Sur rendez-vous"}`
    );
  }
  if (sat && sat.open_morning && sat.close_morning) {
    lines.push(`Samedi : ${sat.open_morning}–${sat.close_morning}`);
  }
  lines.push("Dimanche : Fermé");
  return lines;
}

export function Footer({ settings, hours, socials, services }: FooterProps) {
  const hourSummary = summarizeHours(hours);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-[#2E4B46] bg-[#213A36] text-[#ECEAE2]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Colonne 1 : Identité */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-10 w-10" light />
              <div>
                <p className="font-display text-2xl font-semibold tracking-[0.05em] text-white">
                  {settings.clinic_name}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#D8C9AE]">
                  {settings.city}, {settings.country}
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#CFD9D5]">
              {settings.short_description}
            </p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-[#ECEAE2] transition-colors hover:border-[#D8C9AE] hover:text-[#D8C9AE]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Colonne 2 : Navigation */}
          <div>
            <h3 className="font-display text-xl font-medium text-[#D8C9AE]">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D7E0DC]">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Accueil
                </Link>
              </li>
              <li>
                <Link href="/cabinet" className="transition-colors hover:text-white">
                  Le cabinet
                </Link>
              </li>
              <li>
                <Link href="/soins" className="transition-colors hover:text-white">
                  Nos soins
                </Link>
              </li>
              <li>
                <Link href="/equipe" className="transition-colors hover:text-white">
                  Notre équipe
                </Link>
              </li>
              <li>
                <Link href="/galerie" className="transition-colors hover:text-white">
                  Galerie
                </Link>
              </li>
              <li>
                <Link href="/rendez-vous" className="transition-colors hover:text-white">
                  Prendre rendez-vous
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact & localisation
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Prestations */}
          <div>
            <h3 className="font-display text-xl font-medium text-[#D8C9AE]">Nos soins</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D7E0DC]">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <Link
                    href={`/soins/${svc.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
              {services.length > 6 && (
                <li>
                  <Link
                    href="/soins"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D8C9AE] hover:text-white"
                  >
                    Voir tous nos soins →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Colonne 4 : Coordonnées & horaires */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-medium text-[#D8C9AE]">
              Coordonnées
            </h3>
            <ul className="space-y-3 text-sm text-[#D7E0DC]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B69A76]" />
                <span>
                  {settings.address_line} — {settings.city}, {settings.country}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#B69A76]" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B69A76]" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B69A76]" />
                <div className="space-y-0.5">
                  {hourSummary.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#AFC0BA] md:flex-row md:items-center">
          <p>
            © {year} {settings.clinic_name}. Tous droits réservés. Les informations
            publiées ne remplacent pas une consultation médicale.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/mentions-legales" className="hover:text-white">
              Mentions légales
            </Link>
            <Link href="/politique-de-confidentialite" className="hover:text-white">
              Politique de confidentialité
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-[#D8C9AE] hover:text-white"
            >
              <Lock className="h-3 w-3" />
              Administration
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
