"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, X } from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { GALLERY_CATEGORY_LABELS } from "@/lib/whatsapp";

interface GalleryGridProps {
  items: GalleryItem[];
}

const FILTER_TABS: Array<{ key: "all" | GalleryCategory; label: string }> = [
  { key: "all", label: "Toutes les photos" },
  { key: "accueil", label: "Accueil & réception" },
  { key: "salles_soins", label: "Salles de soins" },
  { key: "equipements", label: "Équipements" },
  { key: "equipe", label: "Équipe" },
  { key: "ambiance", label: "Ambiance" },
];

export function GalleryGrid({ items }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | GalleryCategory>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, filtered.length]);

  const currentItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <div>
      {/* Filtres */}
      <div className="mb-10 flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveCategory(tab.key);
                setLightboxIndex(null);
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold tracking-[0.03em] transition-all ${
                active
                  ? "bg-[#213A36] text-[#F8F7F3]"
                  : "border border-[#D8C9AE] bg-white text-[#4A5B57] hover:bg-[#F1EFE8] hover:text-[#213A36]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <p className="font-display text-2xl text-[#213A36]">
            Aucune photographie dans cette catégorie pour le moment.
          </p>
          <p className="mt-2 text-sm text-[#5D6E69]">
            Vous pouvez ajouter des photos depuis l&apos;espace d&apos;administration.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group card-luxury overflow-hidden text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C9AE]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F1EFE8]">
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  className="clinic-photo h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#213A36]/0 transition-colors duration-300 group-hover:bg-[#213A36]/30">
                  <span className="inline-flex h-11 w-11 scale-90 items-center justify-center rounded-full bg-white/95 text-[#213A36] opacity-0 shadow-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                    <Eye className="h-5 w-5" />
                  </span>
                </div>
                {item.is_illustrative === 1 && (
                  <span className="absolute right-3 top-3 rounded-full bg-[#213A36]/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#F8F7F3] backdrop-blur-sm">
                    Illustration
                  </span>
                )}
              </div>
              <div className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B69A76]">
                  {GALLERY_CATEGORY_LABELS[item.category] || item.category}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#213A36]">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5D6E69]">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {currentItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#172A27]/92 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Fermer l'agrandissement"
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Photo précédente"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label="Photo suivante"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % filtered.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="max-h-[88vh] max-w-4xl overflow-hidden rounded-2xl border border-[#D8C9AE]/30 bg-[#213A36] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentItem.image_url}
              alt={currentItem.title}
              className="max-h-[68vh] w-full object-contain bg-[#172A27]"
            />
            <div className="flex flex-col justify-between gap-2 px-6 py-4 text-white sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D8C9AE]">
                  {GALLERY_CATEGORY_LABELS[currentItem.category] || currentItem.category}
                  {currentItem.is_illustrative === 1 ? " · Visuel d'illustration" : ""}
                </p>
                <h3 className="font-display text-2xl font-medium text-white">
                  {currentItem.title}
                </h3>
                {currentItem.caption && (
                  <p className="mt-1 text-xs text-[#D7E0DC]">{currentItem.caption}</p>
                )}
              </div>
              <span className="shrink-0 text-xs text-[#AFC0BA]">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
