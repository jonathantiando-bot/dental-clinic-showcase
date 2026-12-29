import type { Metadata } from "next";
import { Info } from "lucide-react";
import { getPublishedGallery } from "@/lib/clinic-data";
import { GalleryGrid } from "@/components/public/GalleryGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galerie",
  description:
    "Découvrez en images l'accueil, les salles de soins, les équipements et l'ambiance du cabinet dentaire.",
};

export default async function GaleriePage() {
  const items = await getPublishedGallery();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B69A76]">
          En images
        </p>
        <h1 className="mt-3 font-display text-5xl font-semibold text-[#213A36] sm:text-6xl">
          Galerie du cabinet
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#5D6E69]">
          Cliquez sur une photographie pour l&apos;agrandir et naviguer librement entre
          les différentes vues de l&apos;établissement.
        </p>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#D8C9AE] bg-[#F1EFE8] p-5 text-sm text-[#4A5B57]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B69A76]" />
        <p className="leading-relaxed">
          Les photographies portant la mention <strong>Illustration</strong> sont des
          visuels d&apos;ambiance temporaires. Elles ne sont pas présentées comme des
          preuves des installations réelles et sont remplaçables directement depuis
          l&apos;administration.
        </p>
      </div>

      <div className="mt-10">
        <GalleryGrid items={items} />
      </div>
    </div>
  );
}
