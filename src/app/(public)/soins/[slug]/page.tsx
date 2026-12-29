import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Info,
  MessageCircle,
  Wallet,
} from "lucide-react";
import {
  getClinicSettings,
  getPublishedServices,
  getServiceBySlug,
} from "@/lib/clinic-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ServiceCard } from "@/components/public/ServiceCard";

export const dynamic = "force-dynamic";

interface ServiceDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ServiceDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Soin introuvable" };
  return {
    title: service.title,
    description: service.short_description,
  };
}

export default async function ServiceDetailPage({ params }: ServiceDetailProps) {
  const { slug } = await params;
  const [service, allServices, settings] = await Promise.all([
    getServiceBySlug(slug),
    getPublishedServices(),
    getClinicSettings(),
  ]);

  if (!service) {
    notFound();
  }

  const related = allServices.filter((s) => s.id !== service.id).slice(0, 3);
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Bonjour, je souhaite obtenir des informations concernant la prestation « ${service.title} » au cabinet ${settings.clinic_name}.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Link
        href="/soins"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#567C72] transition-colors hover:text-[#213A36]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux soins
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-flex rounded-full border border-[#D8C9AE] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#567C72]">
            {service.category}
          </span>
          <h1 className="mt-4 font-display text-5xl font-semibold leading-tight text-[#213A36] sm:text-6xl">
            {service.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#4E5F5B] sm:text-[17px]">
            {service.full_description}
          </p>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#E4DFD3] bg-[#F1EFE8]">
            <img
              src={service.image_url}
              alt={service.title}
              className="clinic-photo aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="mt-10 space-y-6">
            <section className="card-luxury p-7">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                Quand consulter ?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#556662]">
                {service.when_to_consult}
              </p>
            </section>

            <section className="card-luxury p-7">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                Déroulement général de la prise en charge
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#556662]">
                {service.care_process}
              </p>
            </section>

            <section className="card-luxury p-7">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                Informations pratiques
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#556662]">
                {service.practical_info}
              </p>
            </section>
          </div>
        </div>

        {/* Colonne latérale de conversion */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 space-y-5">
            <div className="card-luxury space-y-5 p-7">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                En bref
              </h2>

              <div className="space-y-3 border-y border-[#EFECE4] py-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#5D6E69]">
                    <Clock className="h-4 w-4 text-[#B69A76]" />
                    Durée indicative
                  </span>
                  <span className="font-semibold text-[#213A36]">
                    {service.indicative_duration || "Sur consultation"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#5D6E69]">
                    <Wallet className="h-4 w-4 text-[#B69A76]" />
                    Tarification
                  </span>
                  <span className="font-semibold text-[#213A36]">
                    {service.indicative_price || `Sur devis (${settings.currency})`}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <Link
                  href={`/rendez-vous?soin=${service.slug}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#213A36] px-6 py-4 text-sm font-semibold text-[#F8F7F3] transition-colors hover:bg-[#567C72]"
                >
                  <Calendar className="h-4 w-4 text-[#D8C9AE]" />
                  Prendre rendez-vous pour ce soin
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#567C72]/40 bg-white px-6 py-3.5 text-sm font-semibold text-[#213A36] transition-colors hover:bg-[#E6EFEC]"
                >
                  <MessageCircle className="h-4 w-4 text-[#567C72]" />
                  Poser une question sur WhatsApp
                </a>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-[#D8C9AE] bg-[#F1EFE8] p-5 text-xs leading-relaxed text-[#4E5F5B]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B69A76]" />
              <p>
                Fiche informative générale à faire valider par le chirurgien-dentiste.
                Seule une consultation au cabinet permet d&apos;établir un diagnostic et
                un plan de traitement adapté.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Autres soins */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#E4DFD3] pt-14">
          <h2 className="font-display text-4xl font-semibold text-[#213A36]">
            Autres prestations du cabinet
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-3">
            {related.map((item) => (
              <ServiceCard key={item.id} service={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
