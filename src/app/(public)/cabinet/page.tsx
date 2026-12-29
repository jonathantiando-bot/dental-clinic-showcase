import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, HeartHandshake, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { getClinicSettings } from "@/lib/clinic-data";
import { Reveal } from "@/components/public/Reveal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Le cabinet",
  description:
    "Découvrez la philosophie, les engagements et les installations du cabinet dentaire à Abomey-Calavi.",
};

export default async function CabinetPage() {
  const settings = await getClinicSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          À propos
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Le cabinet {settings.clinic_name}
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#5D6E69] sm:text-lg">
          {settings.short_description}
        </p>
      </div>

      {/* Grande photo */}
      <div className="mt-12 overflow-hidden rounded-[24px] border border-[#E4DFD3] bg-[#F1EFE8]">
        <div className="aspect-[16/8]">
          <img
            src={settings.presentation_image}
            alt={`Intérieur du cabinet ${settings.clinic_name}`}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Histoire & Philosophie */}
      <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2">
        <Reveal>
          <div className="card-luxury h-full p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69A76]">
              Notre histoire
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#213A36]">
              Une identité en construction autour de valeurs réelles.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#556662]">
              {settings.about_story}
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="card-luxury h-full p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69A76]">
              Notre philosophie
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#213A36]">
              L&apos;humain et le confort avant tout.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#556662]">
              {settings.about_philosophy}
            </p>
          </div>
        </Reveal>
      </div>

      {/* Engagements */}
      <section className="mt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          Nos engagements
        </p>
        <h2 className="mt-2 font-display text-4xl font-semibold text-[#213A36]">
          Quatre piliers pour votre sérénité.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: HeartHandshake,
              title: "Accueil",
              text: "Une réception chaleureuse et un interlocuteur disponible pour répondre simplement à vos questions.",
            },
            {
              icon: Stethoscope,
              title: "Qualité des soins",
              text: "Des bilans attentifs et des explications claires afin de vous permettre de décider en toute confiance.",
            },
            {
              icon: ShieldCheck,
              title: "Hygiène",
              text: "Respect rigoureux des protocoles de propreté et de préparation entre chaque patient.",
            },
            {
              icon: Sparkles,
              title: "Suivi",
              text: "Des recommandations préventives personnalisées et un accompagnement adapté dans la durée.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card-luxury p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#567C72]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-[#213A36]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5D6E69]">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Installations & environnement */}
      <section className="mt-20 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
            Nos installations & notre environnement
          </p>
          <h2 className="mt-2 font-display text-4xl font-semibold text-[#213A36]">
            Des espaces lumineux pensés pour apaiser.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#556662]">
            {settings.about_environment}
          </p>
          <p className="mt-3 text-xs italic text-[#768580]">
            Note : les photographies actuelles servent de visuels d&apos;illustration en
            attente des prises de vue définitives des locaux.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/galerie"
              className="inline-flex items-center gap-2 rounded-full border border-[#213A36] px-6 py-3 text-sm font-semibold text-[#213A36] hover:bg-[#213A36] hover:text-white"
            >
              Voir la galerie
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rendez-vous"
              className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-3 text-sm font-semibold text-white hover:bg-[#567C72]"
            >
              <Calendar className="h-4 w-4 text-[#D8C9AE]" />
              Prendre rendez-vous
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-[#E4DFD3]">
            <img
              src="/images/clinic/salle-soins.jpg"
              alt="Salle de soins (illustration)"
              className="clinic-photo aspect-[4/3] h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#E4DFD3]">
            <img
              src="/images/clinic/equipements.jpg"
              alt="Équipements dentaires (illustration)"
              className="clinic-photo aspect-[4/3] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
