"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "Prévention",
  short_description: "",
  full_description: "",
  when_to_consult: "",
  care_process: "",
  practical_info: "",
  indicative_duration: "30 à 45 min",
  indicative_price: "Sur demande (FCFA)",
  image_url: "/images/clinic/soin-consultation.jpg",
  is_featured: false,
  is_published: true,
  display_order: 10,
};

export default function AdminServicesPage() {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/services");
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

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, display_order: items.length + 1 });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (svc: ServiceItem) => {
    setEditing(svc);
    setForm({
      title: svc.title,
      slug: svc.slug,
      category: svc.category,
      short_description: svc.short_description,
      full_description: svc.full_description,
      when_to_consult: svc.when_to_consult,
      care_process: svc.care_process,
      practical_info: svc.practical_info,
      indicative_duration: svc.indicative_duration || "",
      indicative_price: svc.indicative_price || "",
      image_url: svc.image_url,
      is_featured: svc.is_featured === 1,
      is_published: svc.is_published === 1,
      display_order: svc.display_order,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = editing ? `/api/admin/services/${editing.id}` : "/api/admin/services";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erreur lors de l'enregistrement.");
        return;
      }
      setModalOpen(false);
      await load();
      flash(editing ? "Prestation mise à jour." : "Prestation créée.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (svc: ServiceItem) => {
    const res = await fetch(`/api/admin/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: svc.is_published === 1 ? 0 : 1 }),
    });
    if (res.ok) {
      await load();
      flash(svc.is_published === 1 ? "Prestation masquée." : "Prestation publiée.");
    }
  };

  const handleDelete = async (svc: ServiceItem) => {
    if (!confirm(`Supprimer la prestation « ${svc.title} » ?`)) return;
    const res = await fetch(`/api/admin/services/${svc.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== svc.id));
      flash("Prestation supprimée.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Prestations dentaires
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Activez uniquement les soins réellement pratiqués au cabinet.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2EFEA] px-3.5 py-2 text-xs font-semibold text-[#2B6656]">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#567C72]"
          >
            <Plus className="h-4 w-4" />
            Ajouter une prestation
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-sm text-[#5D6E69]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((svc) => (
            <div key={svc.id} className="card-luxury flex flex-col overflow-hidden">
              <div className="relative aspect-[16/9] bg-[#F1EFE8]">
                <img
                  src={svc.image_url}
                  alt={svc.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                      svc.is_published === 1
                        ? "bg-[#213A36]/90 text-white"
                        : "bg-[#F5EBDC] text-[#8A6434]"
                    }`}
                  >
                    {svc.is_published === 1 ? "Publiée" : "Désactivée"}
                  </span>
                  {svc.is_featured === 1 && (
                    <span className="rounded-full bg-[#B69A76] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                      Accueil
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B69A76]">
                  Ordre #{svc.display_order} · {svc.category}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#213A36]">
                  {svc.title}
                </h2>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#5D6E69]">
                  {svc.short_description}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EFECE4] pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(svc)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
                  >
                    {svc.is_published === 1 ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Masquer
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publier
                      </>
                    )}
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      className="rounded-lg p-1.5 text-[#213A36] hover:bg-[#F1EFE8]"
                      aria-label="Modifier"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(svc)}
                      className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal édition / création */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                {editing ? "Modifier la prestation" : "Nouvelle prestation"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6B7B76] hover:bg-[#F1EFE8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] px-4 py-3 text-sm text-[#8C362C]">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Titre *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Catégorie *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                  Description courte (carte) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({ ...form, short_description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                  Présentation complète *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.full_description}
                  onChange={(e) =>
                    setForm({ ...form, full_description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Quand consulter ? *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.when_to_consult}
                    onChange={(e) =>
                      setForm({ ...form, when_to_consult: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Déroulement *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.care_process}
                    onChange={(e) =>
                      setForm({ ...form, care_process: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                  Informations pratiques *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.practical_info}
                  onChange={(e) =>
                    setForm({ ...form, practical_info: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Durée indicative
                  </label>
                  <input
                    type="text"
                    value={form.indicative_duration}
                    onChange={(e) =>
                      setForm({ ...form, indicative_duration: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Tarif (FCFA)
                  </label>
                  <input
                    type="text"
                    value={form.indicative_price}
                    onChange={(e) =>
                      setForm({ ...form, indicative_price: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Ordre
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.display_order}
                    onChange={(e) =>
                      setForm({ ...form, display_order: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Photographie illustrative"
                value={form.image_url}
                onChange={(url) => setForm({ ...form, image_url: url })}
              />

              <div className="flex flex-wrap gap-6 pt-2 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm({ ...form, is_published: e.target.checked })
                    }
                  />
                  Publiée sur le site public
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                  />
                  Mise en avant sur l&apos;accueil
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#EFECE4] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#D8C9AE] px-5 py-2.5 text-sm font-semibold text-[#213A36]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#567C72] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
