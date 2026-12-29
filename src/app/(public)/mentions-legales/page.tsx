import type { Metadata } from "next";
import { getClinicSettings } from "@/lib/clinic-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mentions légales",
};

export default async function MentionsLegalesPage() {
  const settings = await getClinicSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
        Informations légales
      </p>
      <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36]">
        Mentions légales
      </h1>

      <div className="card-luxury mt-10 space-y-8 p-8 text-sm leading-relaxed text-[#4C5E5A] sm:p-10">
        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            1. Éditeur du site
          </h2>
          <p className="mt-2">
            Le présent site vitrine est édité pour le cabinet dentaire{" "}
            <strong>{settings.clinic_name}</strong> (dénomination de travail modifiable
            dans l&apos;administration).
          </p>
          <p className="mt-2">
            Adresse : {settings.address_line}, {settings.district}, {settings.city},{" "}
            {settings.country}.
            <br />
            Téléphone : {settings.phone}
            <br />
            E-mail : {settings.email}
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            2. Responsable de la publication & validation médicale
          </h2>
          <p className="mt-2">
            Les contenus présentés sur ce site ont une vocation exclusivement
            informative. L&apos;identité du directeur de publication, les informations
            d&apos;enregistrement professionnel et la validation finale des textes
            médicaux doivent être complétées par la direction du cabinet avant mise en
            ligne définitive.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            3. Nature des informations médicales
          </h2>
          <p className="mt-2">
            Les fiches de soins publiées ne constituent en aucun cas un avis médical
            personnalisé, un diagnostic ou une prescription. Seule une consultation au
            cabinet auprès d&apos;un chirurgien-dentiste permet d&apos;évaluer votre
            situation bucco-dentaire.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            4. Propriété intellectuelle & visuels
          </h2>
          <p className="mt-2">
            La structure, les textes et éléments graphiques du site sont protégés par les
            lois en vigueur. Les images portant la mention « Illustration » sont des
            visuels temporaires destinés à être remplacés par les photographies
            authentiques du cabinet.
          </p>
        </section>
      </div>
    </div>
  );
}
