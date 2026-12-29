"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Loader2, Plus, Star, Trash2 } from "lucide-react";
import type { TestimonialItem } from "@/lib/types";

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientName, setPatientName] = useState("");
  const [serviceLabel, setServiceLabel] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [consentVerified, setConsentVerified] = useState(false);
  const [publishNow, setPublishNow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/testimonials");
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
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: patientName,
          service_label: serviceLabel,
          rating,
          content,
          consent_verified: consentVerified,
          is_published: publishNow,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erreur lors de l'enregistrement.");
        return;
      }
      setPatientName("");
      setServiceLabel("");
      setContent("");
      setConsentVerified(false);
      setPublishNow(false);
      await load();
      flash("Avis enregistré.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (t: TestimonialItem) => {
    const res = await fetch(`/api/admin/testimonials/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: t.is_published === 1 ? 0 : 1 }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Impossible de modifier la publication.");
      return;
    }
    await load();
    flash(t.is_published === 1 ? "Avis masqué." : "Avis publié.");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cet avis ?")) return;
    const res = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== id));
      flash("Avis supprimé.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Avis des patients
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Publiez exclusivement des témoignages authentiques après vérification du
            consentement du patient.
          </p>
        </div>
        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2EFEA] px-3.5 py-2 text-xs font-semibold text-[#2B6656]">
            <Check className="h-3.5 w-3.5" /> {toast}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleAdd} className="card-luxury space-y-4 p-6 lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold text-[#213A36]">
            Ajouter un avis vérifié
          </h2>
          {error && (
            <div className="rounded-xl bg-[#FCF2F0] px-4 py-3 text-xs text-[#8C362C]">
              {error}
            </div>
          )}
          <input
            type="text"
            required
            placeholder="Nom / initiales du patient *"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Prestation (facultatif)"
              value={serviceLabel}
              onChange={(e) => setServiceLabel(e.target.value)}
              className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            >
              <option value={5}>5 / 5</option>
              <option value={4}>4 / 5</option>
              <option value={3}>3 / 5</option>
              <option value={2}>2 / 5</option>
              <option value={1}>1 / 5</option>
            </select>
          </div>
          <textarea
            rows={4}
            required
            placeholder="Témoignage fidèle du patient *"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
          <label className="flex items-start gap-2 text-xs text-[#4C5E5A]">
            <input
              type="checkbox"
              checked={consentVerified}
              onChange={(e) => setConsentVerified(e.target.checked)}
              className="mt-0.5"
            />
            Je confirme avoir obtenu le consentement explicite du patient pour la
            publication de ce témoignage.
          </label>
          <label className="flex items-center gap-2 text-xs text-[#4C5E5A]">
            <input
              type="checkbox"
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
            />
            Publier immédiatement sur la page d&apos;accueil
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#213A36] px-5 py-3 text-sm font-semibold text-white hover:bg-[#567C72]"
          >
            <Plus className="h-4 w-4" /> Enregistrer l&apos;avis
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {loading ? (
            <div className="flex justify-center py-12 text-sm text-[#5D6E69]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Chargement...
            </div>
          ) : items.length === 0 ? (
            <div className="card-luxury p-10 text-center">
              <Star className="mx-auto h-7 w-7 text-[#B69A76]" />
              <p className="mt-3 font-display text-2xl font-semibold text-[#213A36]">
                Aucun avis enregistré pour l&apos;instant.
              </p>
              <p className="mt-1 text-sm text-[#5D6E69]">
                C&apos;est normal : aucun faux témoignage n&apos;a été créé par défaut.
              </p>
            </div>
          ) : (
            items.map((t) => (
              <div key={t.id} className="card-luxury p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#213A36]">{t.patient_name}</p>
                    <p className="text-xs text-[#6B7B76]">
                      {t.service_label || "Patient"} ·{" "}
                      {t.consent_verified === 1
                        ? "Consentement vérifié"
                        : "Consentement non vérifié"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                      t.is_published === 1
                        ? "bg-[#E2EFEA] text-[#2B6656]"
                        : "bg-[#F5EBDC] text-[#8A6434]"
                    }`}
                  >
                    {t.is_published === 1 ? "Publié" : "Masqué"}
                  </span>
                </div>
                <p className="mt-3 text-sm text-[#4C5E5A]">&ldquo;{t.content}&rdquo;</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#EFECE4] pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(t)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#567C72]"
                  >
                    {t.is_published === 1 ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Masquer
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Publier
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
