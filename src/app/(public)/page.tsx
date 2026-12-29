import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from "lucide-react";
import {
  getClinicBundle,
  getPublishedTeam,
  getPublishedTestimonials,
} from "@/lib/clinic-data";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/public/Reveal";
import { ServiceCard } from "@/components/public/ServiceCard";
import { CopyAddressButton } from "@/components/public/CopyAddressButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings, hours, featuredServices }, team, testimonials] =
    await Promise.all([
      getClinicBundle(),
      getPublishedTeam(),
      getPublishedTestimonials(),
    ]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    name: settings.clinic_name,
    description: settings.short_description,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address_line,
      addressLocality: settings.city,
      addressCountry: "BJ",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: Number(settings.latitude) || 6.4485,
      longitude: Number(settings.longitude) || 2.3557,
    },
    currenciesAccepted: "XOF",
  };

  const todayDow = new Date().getDay();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* SECTION 2 — Hero asymétrique */}
      <section className="relative overflow-hidden border-b border-[#E4DFD3] bg-[#F8F7F3]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D8C9AE]/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-10 h-60 w-60 rounded-full bg-[#567C72]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-14 lg:px-8 lg:py-24">
          <div className="relative z-10 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D8C9AE] bg-white/80 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#567C72] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B69A76]" />
              {settings.hero_eyebrow}
            </div>

            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.06] tracking-[-0.015em] text-[#213A36] sm:text-6xl lg:text-[64px]">
              {settings.hero_title}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#556662] sm:text-[17px]">
              {settings.hero_description}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/rendez-vous"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#213A36] px-7 py-4 text-sm font-semibold text-[#F8F7F3] shadow-[0_14px_30px_-14px_rgba(33,58,54,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#567C72]"
              >
                <Calendar className="h-4 w-4 text-[#D8C9AE]" />
                Prendre rendez-vous
              </Link>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#567C72]/40 bg-white px-6 py-4 text-sm font-semibold text-[#213A36] transition-all duration-200 hover:border-[#567C72] hover:bg-[#E6EFEC]"
              >
                <MessageCircle className="h-4 w-4 text-[#567C72]" />
                Contacter sur WhatsApp
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E4DFD3] pt-6 text-xs font-medium text-[#5D6E69]">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#B69A76]" />
                {settings.hero_reassurance}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#567C72]" />
                {settings.city}, {settings.country}
              </span>
            </div>
          </div>

          {/* Visuel Hero encadré */}
          <div className="relative lg:col-span-6">
            <div className="absolute -bottom-5 -left-5 hidden h-full w-full rounded-[22px] border border-[#D8C9AE] sm:block" />
            <div className="relative overflow-hidden rounded-[22px] border border-[#E4DFD3] bg-[#F1EFE8] shadow-[0_30px_60px_-28px_rgba(33,58,54,0.32)]">
              <div className="aspect-[16/11] w-full">
                <img
                  src={settings.hero_image}
                  alt={`Accueil moderne du cabinet ${settings.clinic_name}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/60 bg-[#F8F7F3]/92 px-5 py-3.5 backdrop-blur-md">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B69A76]">
                    Cabinet dentaire privé
                  </p>
                  <p className="text-sm font-semibold text-[#213A36]">
                    Cadre apaisant, hygiène rigoureuse & écoute attentive
                  </p>
                </div>
                <Link
                  href="/cabinet"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
                >
                  Découvrir
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Présentation rapide du cabinet */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#E4DFD3] bg-[#F1EFE8]">
                <div className="aspect-[4/3]">
                  <img
                    src={settings.presentation_image}
                    alt={`Présentation du cabinet ${settings.clinic_name}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="absolute -bottom-5 right-6 hidden rounded-xl border border-[#D8C9AE] bg-[#213A36] px-5 py-3.5 text-white shadow-lg sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8C9AE]">
                  Localisation
                </p>
                <p className="font-display text-xl font-medium">
                  {settings.city} · {settings.country}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                Le cabinet
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-[#213A36] sm:text-5xl">
                Une dentisterie humaine, calme et exigeante.
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-[#556662]">
                {settings.about_philosophy}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  "Écoute",
                  "Professionnalisme",
                  "Hygiène",
                  "Confort",
                  "Accompagnement",
                  "Prévention",
                ].map((val) => (
                  <div
                    key={val}
                    className="flex items-center gap-2 rounded-xl border border-[#E4DFD3] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#213A36]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#567C72]" />
                    {val}
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/cabinet"
                  className="inline-flex items-center gap-2 rounded-full border border-[#213A36] px-6 py-3 text-sm font-semibold text-[#213A36] transition-colors hover:bg-[#213A36] hover:text-[#F8F7F3]"
                >
                  Découvrir le cabinet
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 4 — Principales spécialités */}
      <section className="border-y border-[#E4DFD3] bg-[#F1EFE8]/65 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                  Nos spécialités
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold text-[#213A36] sm:text-5xl">
                  Des soins pensés pour toute la famille.
                </h2>
                <p className="mt-3 text-[15.5px] leading-relaxed text-[#5D6E69]">
                  Chaque prestation est sélectionnée et administrée directement par le
                  cabinet afin d&apos;afficher uniquement les soins réellement pratiqués.
                </p>
              </div>
              <Link
                href="/soins"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#213A36] underline decoration-[#D8C9AE] underline-offset-4 transition-colors hover:text-[#567C72]"
              >
                Voir tous nos soins
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-4">
            {featuredServices.slice(0, 4).map((service, i) => (
              <Reveal key={service.id} delayMs={i * 70}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — Notre approche & engagements */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                Notre approche
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-[#213A36] sm:text-5xl">
                Ce qui guide chaque consultation.
              </h2>
              <p className="mt-4 text-[15.5px] leading-relaxed text-[#5D6E69]">
                Nous privilégions la clarté et le respect du patient à chaque étape, sans
                promesse excessive ni jargon médical inutile.
              </p>

              <div className="mt-9 space-y-5">
                {[
                  {
                    icon: HeartHandshake,
                    title: "Une écoute attentive",
                    text: "Chaque rendez-vous débute par un temps d'échange pour comprendre vos attentes et éventuelles appréhensions.",
                  },
                  {
                    icon: UserCheck,
                    title: "Un accompagnement personnalisé",
                    text: "Les observations et options de soins sont expliquées simplement avant toute intervention.",
                  },
                  {
                    icon: Sparkles,
                    title: "Un environnement soigné",
                    text: "Une attention particulière portée à la propreté des salles, à l'organisation et aux protocoles d'hygiène.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Une attention portée au confort",
                    text: "Une prise de rendez-vous simplifiée (formulaire ou WhatsApp) et une ambiance apaisante.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-4 rounded-2xl border border-[#E4DFD3] bg-white p-5 transition-colors hover:border-[#D8C9AE]"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#567C72]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#213A36]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#5D6E69]">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="relative overflow-hidden rounded-[22px] border border-[#E4DFD3] bg-[#F1EFE8]">
                <div className="aspect-[4/4.3]">
                  <img
                    src={settings.approach_image}
                    alt="Temps d'échange entre praticiens et patient"
                    loading="lazy"
                    className="clinic-photo h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 6 — Notre équipe */}
      <section className="border-y border-[#E4DFD3] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                  Notre équipe
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold text-[#213A36] sm:text-5xl">
                  Des visages humains au service de votre sourire.
                </h2>
                <p className="mt-3 text-[15.5px] leading-relaxed text-[#5D6E69]">
                  Les profils ci-dessous sont prêts à être personnalisés avec les
                  photographies et qualifications vérifiées des membres du cabinet.
                </p>
              </div>
              <Link
                href="/equipe"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#213A36] underline decoration-[#D8C9AE] underline-offset-4 hover:text-[#567C72]"
              >
                Découvrir l&apos;équipe
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {team.slice(0, 3).map((member, i) => (
              <Reveal key={member.id} delayMs={i * 80}>
                <article className="card-luxury flex h-full flex-col overflow-hidden bg-[#F8F7F3]/50">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F1EFE8]">
                    <img
                      src={member.photo_url}
                      alt={member.full_name}
                      loading="lazy"
                      className="clinic-photo h-full w-full object-cover"
                    />
                    {member.is_placeholder === 1 && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#213A36]/82 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#F8F7F3] backdrop-blur-sm">
                        Profil modèle
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-semibold text-[#213A36]">
                      {member.full_name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#567C72]">
                      {member.role_title}
                    </p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5D6E69]">
                      {member.bio}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 — Bloc de conversion Rendez-vous (Formulaire + WhatsApp) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="overflow-hidden rounded-[26px] border border-[#D8C9AE]/60 bg-[#213A36] p-8 text-[#F8F7F3] shadow-[0_30px_60px_-30px_rgba(33,58,54,0.45)] sm:p-12 lg:p-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8C9AE]">
                  Rendez-vous
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  Faites le premier pas vers une meilleure santé bucco-dentaire.
                </h2>
                <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-[#CFDAD5]">
                  Choisissez le canal qui vous convient le mieux. Aucun rendez-vous
                  n&apos;est considéré comme confirmé avant validation par notre
                  secrétariat.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                <Link
                  href="/rendez-vous"
                  className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-sm transition-all hover:border-[#D8C9AE] hover:bg-white/14"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D8C9AE] text-[#213A36]">
                    <Calendar className="h-5 w-5" />
                  </span>
                  <div className="mt-5">
                    <h3 className="font-display text-2xl font-semibold text-white">
                      Formulaire en ligne
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#CFDAD5]">
                      Envoyez une demande de créneau directement depuis le site, sans
                      créer de compte.
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#D8C9AE]">
                    Remplir le formulaire
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-[#567C72] bg-[#567C72] p-6 transition-all hover:border-[#D8C9AE] hover:bg-[#496A61]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#213A36]">
                    <MessageCircle className="h-5 w-5 text-[#567C72]" />
                  </span>
                  <div className="mt-5">
                    <h3 className="font-display text-2xl font-semibold text-white">
                      WhatsApp direct
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#EAF2EF]">
                      Échangez rapidement avec le secrétariat pour un renseignement ou un
                      rendez-vous.
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-white">
                    Ouvrir WhatsApp
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 8 — Avis authentiques des patients */}
      <section className="border-y border-[#E4DFD3] bg-[#F1EFE8]/60 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                Témoignages
              </p>
              <h2 className="mt-3 font-display text-4xl font-semibold text-[#213A36] sm:text-5xl">
                Avis authentiques des patients
              </h2>
            </div>

            {testimonials.length === 0 ? (
              <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-[#D8C9AE] bg-white px-8 py-10 text-center">
                <Star className="mx-auto h-7 w-7 text-[#B69A76]" />
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#213A36]">
                  Aucun faux avis n&apos;est publié sur ce site.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5D6E69]">
                  Conformément à notre engagement d&apos;authenticité, cette section
                  affichera exclusivement les témoignages réels des patients recueillis
                  avec leur consentement explicite et publiés depuis l&apos;espace
                  d&apos;administration.
                </p>
              </div>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {testimonials.map((t) => (
                  <blockquote key={t.id} className="card-luxury flex h-full flex-col p-7">
                    {t.rating && (
                      <div className="mb-3 flex gap-1 text-[#B69A76]">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-[#B69A76]" />
                        ))}
                      </div>
                    )}
                    <p className="flex-1 text-sm leading-relaxed text-[#3E4F4B]">
                      &ldquo;{t.content}&rdquo;
                    </p>
                    <footer className="mt-5 border-t border-[#EFECE4] pt-4">
                      <p className="text-sm font-semibold text-[#213A36]">
                        {t.patient_name}
                      </p>
                      {t.service_label && (
                        <p className="text-xs text-[#6B7B76]">{t.service_label}</p>
                      )}
                    </footer>
                  </blockquote>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* SECTION 9 — Localisation & horaires */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
                  Nous trouver
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold text-[#213A36] sm:text-5xl">
                  Votre cabinet à {settings.city}
                </h2>
              </div>

              <div className="card-luxury space-y-5 p-6">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#567C72]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6B7B76]">
                      Adresse
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#213A36]">
                      {settings.address_line}
                    </p>
                    <p className="text-sm text-[#5D6E69]">
                      {settings.district}, {settings.city} — {settings.country}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <CopyAddressButton
                        address={`${settings.address_line}, ${settings.city}, ${settings.country}`}
                      />
                      <a
                        href={settings.maps_directions_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#213A36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#567C72]"
                      >
                        Obtenir l&apos;itinéraire
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#EFECE4] pt-4">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#567C72]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6B7B76]">
                      Téléphone & WhatsApp
                    </p>
                    <a
                      href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                      className="mt-0.5 block text-sm font-semibold text-[#213A36] hover:text-[#567C72]"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#EFECE4] pt-4">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#567C72]" />
                  <div className="w-full">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6B7B76]">
                      Horaires d&apos;ouverture
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm">
                      {hours.map((h) => {
                        const isToday = h.day_of_week === todayDow;
                        return (
                          <li
                            key={h.id}
                            className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                              isToday ? "bg-[#E6EFEC] font-semibold text-[#213A36]" : "text-[#4D5E59]"
                            }`}
                          >
                            <span>{h.day_label}</span>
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
                                    .join(" · ") || "Sur RDV"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="card-luxury h-full min-h-[380px] overflow-hidden p-2">
                <iframe
                  title={`Localisation de ${settings.clinic_name} à ${settings.city}`}
                  src={settings.maps_embed_url}
                  className="h-full min-h-[364px] w-full rounded-xl border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
