import type { Metadata } from "next";
import { getClinicSettings } from "@/lib/clinic-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
};

export default async function ConfidentialitePage() {
  const settings = await getClinicSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
        Protection des données
      </p>
      <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36]">
        Politique de confidentialité
      </h1>

      <div className="card-luxury mt-10 space-y-8 p-8 text-sm leading-relaxed text-[#4C5E5A] sm:p-10">
        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            1. Données collectées et principe de minimisation
          </h2>
          <p className="mt-2">
            Dans le cadre d&apos;une demande de rendez-vous ou d&apos;un message via le
            formulaire de contact, <strong>{settings.clinic_name}</strong> collecte
            uniquement les données strictement nécessaires au traitement de votre
            demande : nom et prénom, numéro de téléphone / WhatsApp, adresse e-mail
            (facultative pour les rendez-vous), motif général, date et période
            souhaitées.
          </p>
          <p className="mt-2">
            Aucune donnée médicale sensible (antécédents, diagnostics, radiographies) ne
            doit être transmise via les formulaires publics de ce site.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            2. Finalité du traitement
          </h2>
          <p className="mt-2">
            Les données recueillies sont exclusivement utilisées par le personnel
            habilité du cabinet pour gérer les demandes de rendez-vous, répondre aux
            messages et recontacter les patients afin de confirmer ou reprogrammer un
            créneau.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            3. Sécurité & durée de conservation
          </h2>
          <p className="mt-2">
            L&apos;espace d&apos;administration est protégé par authentification
            sécurisée, mots de passe hachés, protection contre les accès non autorisés
            et déconnexion automatique après inactivité. Les données sont conservées
            pendant une durée proportionnée au suivi administratif des demandes et des
            rendez-vous.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            4. Vos droits (République du Bénin)
          </h2>
          <p className="mt-2">
            Conformément à la réglementation applicable en matière de protection des
            données personnelles en République du Bénin (notamment sous le contrôle de
            l&apos;Autorité de Protection des Données Personnelles — APDP), vous
            disposez d&apos;un droit d&apos;accès, de rectification et de suppression de
            vos données personnelles.
          </p>
          <p className="mt-2">
            Pour exercer ces droits, vous pouvez contacter le cabinet à l&apos;adresse
            suivante : <strong>{settings.email}</strong> ou par téléphone au{" "}
            <strong>{settings.phone}</strong>.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            5. Témoignages & photographies de l&apos;équipe
          </h2>
          <p className="mt-2">
            Aucun avis patient ni portrait nominatif n&apos;est publié sans le
            consentement explicite et vérifié de la personne concernée.
          </p>
        </section>
      </div>
    </div>
  );
}
