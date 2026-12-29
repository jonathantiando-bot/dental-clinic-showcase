import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Info } from "lucide-react";
import { getPublishedTeam } from "@/lib/clinic-data";
import { TEAM_CATEGORY_LABELS } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notre équipe",
  description:
    "Découvrez les professionnels du cabinet dentaire : chirurgiens-dentistes, assistants dentaires et accueil.",
};

const CATEGORY_ORDER = [
  "chirurgien_dentiste",
  "assistant_dentaire",
  "accueil",
  "autre",
] as const;

export default async function EquipePage() {
  const members = await getPublishedTeam();

  const grouped = CATEGORY_ORDER.map((cat) => ({
    key: cat,
    label: TEAM_CATEGORY_LABELS[cat],
    items: members.filter((m) => m.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          L&apos;équipe
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Les professionnels à votre écoute
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5D6E69]">
          Une équipe dédiée à l&apos;accueil, à l&apos;accompagnement et au confort de
          chaque patient.
        </p>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#D8C9AE] bg-[#F1EFE8] p-5 text-sm text-[#4A5B57]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B69A76]" />
        <p className="leading-relaxed">
          Conformément aux exigences d&apos;authenticité, aucun nom, diplôme ou parcours
          fictif n&apos;est affiché. Les fiches marquées « Profil modèle » sont à
          compléter depuis l&apos;espace d&apos;administration avec le consentement de
          chaque membre.
        </p>
      </div>

      <div className="mt-14 space-y-16">
        {grouped.map((group) => (
          <section key={group.key}>
            <h2 className="border-b border-[#E4DFD3] pb-3 font-display text-3xl font-semibold text-[#213A36]">
              {group.label}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {group.items.map((member) => (
                <article
                  key={member.id}
                  className="card-luxury flex h-full flex-col overflow-hidden"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F1EFE8]">
                    <img
                      src={member.photo_url}
                      alt={member.full_name}
                      className="clinic-photo h-full w-full object-cover"
                    />
                    {member.is_placeholder === 1 && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#213A36]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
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
                    {member.specialty && (
                      <p className="mt-3 text-xs text-[#4C5E5A]">
                        <strong className="font-semibold text-[#213A36]">
                          Spécialité :
                        </strong>{" "}
                        {member.specialty}
                      </p>
                    )}
                    {member.qualifications && (
                      <p className="mt-1 text-xs text-[#4C5E5A]">
                        <strong className="font-semibold text-[#213A36]">
                          Qualifications :
                        </strong>{" "}
                        {member.qualifications}
                      </p>
                    )}
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5D6E69]">
                      {member.bio}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-16 rounded-2xl border border-[#E4DFD3] bg-white p-8 text-center">
        <h2 className="font-display text-3xl font-semibold text-[#213A36]">
          Souhaitez-vous planifier une consultation ?
        </h2>
        <div className="mt-5">
          <Link
            href="/rendez-vous"
            className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#567C72]"
          >
            <Calendar className="h-4 w-4 text-[#D8C9AE]" />
            Prendre rendez-vous
          </Link>
        </div>
      </div>
    </div>
  );
}
