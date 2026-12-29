import type { Metadata } from "next";
import { Info } from "lucide-react";
import { getPublishedServices } from "@/lib/clinic-data";
import { ServicesCatalog } from "@/components/public/ServicesCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nos soins",
  description:
    "Consultez le catalogue des soins dentaires proposés : bilan, détartrage, soins des caries, orthodontie, prothèses, esthétique et pédiatrie.",
};

export default async function SoinsPage() {
  const services = await getPublishedServices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          Catalogue des prestations
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Nos soins dentaires
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5D6E69]">
          Découvrez les principales prestations présentées par le cabinet. Chaque fiche
          précise le déroulement général de la prise en charge et les situations dans
          lesquelles une consultation peut être utile.
        </p>
      </div>

      <div className="mt-10">
        <ServicesCatalog services={services} />
      </div>

      <div className="mt-14 flex items-start gap-3 rounded-2xl border border-[#D8C9AE] bg-[#F1EFE8] p-6 text-sm text-[#4A5B57]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B69A76]" />
        <p className="leading-relaxed">
          Les informations présentées sur cette page sont fournies à titre purement
          informatif et doivent être relues par un professionnel dentaire avant mise en
          ligne définitive. Elles ne remplacent en aucun cas une consultation clinique ni
          un diagnostic personnalisé.
        </p>
      </div>
    </div>
  );
}
