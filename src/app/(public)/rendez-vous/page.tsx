import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getClinicBundle } from "@/lib/clinic-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AppointmentForm } from "@/components/public/AppointmentForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prendre rendez-vous",
  description:
    "Envoyez une demande de rendez-vous en ligne sans création de compte ou contactez directement le secrétariat sur WhatsApp.",
};

interface RendezVousPageProps {
  searchParams: Promise<{ soin?: string }>;
}

export default async function RendezVousPage({ searchParams }: RendezVousPageProps) {
  const { soin } = await searchParams;
  const { settings, publishedServices } = await getClinicBundle();

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Bonjour, je souhaite prendre rendez-vous au cabinet ${settings.clinic_name}. Pouvez-vous me proposer un créneau ?`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          Prise de rendez-vous
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Planifiez votre visite
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5D6E69]">
          Choisissez entre le formulaire en ligne et WhatsApp. Votre demande est enregistrée
          immédiatement puis confirmée par notre secrétariat.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <AppointmentForm services={publishedServices} initialServiceSlug={soin} />
        </div>

        <aside className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-[#567C72] bg-[#213A36] p-7 text-white">
            <MessageCircle className="h-7 w-7 text-[#D8C9AE]" />
            <h2 className="mt-4 font-display text-3xl font-semibold text-white">
              Préférez-vous WhatsApp ?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#CFDAD5]">
              Écrivez directement au secrétariat pour vérifier nos disponibilités ou poser
              une question pratique.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#567C72] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#496A61]"
            >
              <MessageCircle className="h-4 w-4" />
              Ouvrir WhatsApp
            </a>
          </div>

          <div className="card-luxury space-y-4 p-6 text-sm">
            <h3 className="font-display text-2xl font-semibold text-[#213A36]">
              Comment ça fonctionne ?
            </h3>
            <ol className="space-y-3 text-xs leading-relaxed text-[#556662]">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6EFEC] text-[11px] font-bold text-[#213A36]">
                  1
                </span>
                Vous envoyez votre souhait de date, de moment et de motif.
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6EFEC] text-[11px] font-bold text-[#213A36]">
                  2
                </span>
                Votre demande passe au statut <strong>En attente</strong> dans notre
                tableau de bord.
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6EFEC] text-[11px] font-bold text-[#213A36]">
                  3
                </span>
                Le secrétariat vous confirme le créneau ou vous en propose un autre.
              </li>
            </ol>

            <div className="space-y-2.5 border-t border-[#EFECE4] pt-4 text-xs text-[#4D5E59]">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#B69A76]" />
                {settings.phone}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B69A76]" />
                {settings.address_line}, {settings.city}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#B69A76]" />
                {settings.closed_days_note}
              </p>
              <p className="flex items-start gap-2 pt-1 text-[#567C72]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Confidentialité : aucune donnée médicale sensible demandée en ligne.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
