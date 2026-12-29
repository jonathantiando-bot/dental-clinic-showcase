"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { GALLERY_CATEGORY_LABELS } from "@/lib/whatsapp";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("accueil");
  const [imageUrl, setImageUrl] = useState("");
  const [isIllustrative, setIsIllustrative] = useState(false);
  const [isPrimary, setIsPrimary] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/gallery");
    if (res.ok) {
      const json = await res.json();
      setItems(json.items || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          caption,
          category,
          image_url: imageUrl,
          is_illustrative: isIllustrative,
          is_primary: isPrimary,
          is_published: true,
        }),
      });
      if (res.ok) {
        setModalOpen(false);
        setTitle("");
        setCaption("");
        setImageUrl("");
        setIsIllustrative(false);
        setIsPrimary(false);
        await load();
        flash("Photo ajoutée à la galerie.");
      }
    } finally {
      setSaving(false);
    }
  };

  const setPrimaryPhoto = async (item: GalleryItem) => {
    const res = await fetch(`/api/admin/gallery/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_primary: 1 }),
    });
    if (res.ok) {
      await load();
      flash("Image principale mise à jour.");
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!confirm(`Supprimer « ${item.title} » de la galerie ?`)) return;
    const res = await fetch(`/api/admin/gallery/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      flash("Photo supprimée.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Gestion de la galerie
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Remplacez les visuels illustratifs par les photographies réelles du cabinet.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2EFEA] px-3.5 py-2 text-xs font-semibold text-[#2B6656]">
              <Check className="h-3.5 w-3.5" /> {toast}
            </span>
          )}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#567C72]"
          >
            <Plus className="h-4 w-4" /> Ajouter une photo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-sm text-[#5D6E69]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="card-luxury overflow-hidden">
              <div className="relative aspect-[4/3] bg-[#F1EFE8]">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  {item.is_primary === 1 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#B69A76] px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
                      <Star className="h-3 w-3 fill-white" /> Principale
                    </span>
                  )}
                  {item.is_illustrative === 1 && (
                    <span className="rounded-full bg-[#213A36]/85 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
                      Illustration
                    </span>
                  )}
                </div>
              </div>
              <div className="p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B69A76]">
                  {GALLERY_CATEGORY_LABELS[item.category]}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-semibold text-[#213A36]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 line-clamp-2 text-xs text-[#5D6E69]">{item.caption}</p>
                )}
                <div className="mt-3 flex items-center justify-between border-t border-[#EFECE4] pt-3">
                  {item.is_primary === 0 ? (
                    <button
                      type="button"
                      onClick={() => setPrimaryPhoto(item)}
                      className="text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
                    >
                      Définir principale
                    </button>
                  ) : (
                    <span className="text-xs text-[#7A8782]">Photo principale</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                Ajouter une photographie
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6B7B76]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="mt-5 space-y-4">
              <input
                type="text"
                required
                placeholder="Titre *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              >
                <option value="accueil">Accueil & réception</option>
                <option value="salles_soins">Salles de soins</option>
                <option value="equipements">Équipements</option>
                <option value="equipe">Équipe</option>
                <option value="ambiance">Ambiance générale</option>
              </select>
              <textarea
                rows={2}
                placeholder="Légende (facultatif)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              />
              <ImageUploadField
                label="Image *"
                value={imageUrl}
                onChange={setImageUrl}
              />
              <div className="flex flex-wrap gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isIllustrative}
                    onChange={(e) => setIsIllustrative(e.target.checked)}
                  />
                  Visuel d&apos;illustration
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                  />
                  Définir comme principale
                </label>
              </div>
              <div className="flex justify-end gap-3 border-t border-[#EFECE4] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#D8C9AE] px-5 py-2.5 text-sm font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || !imageUrl}
                  className="rounded-full bg-[#213A36] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {saving ? "Ajout..." : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
