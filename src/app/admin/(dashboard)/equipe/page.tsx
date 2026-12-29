"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import type { TeamCategory, TeamMember } from "@/lib/types";
import { TEAM_CATEGORY_LABELS } from "@/lib/whatsapp";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

const EMPTY_FORM = {
  full_name: "",
  role_title: "",
  category: "chirurgien_dentiste" as TeamCategory,
  specialty: "",
  qualifications: "",
  experience_note: "",
  bio: "",
  photo_url: "/images/clinic/equipe-portrait.jpg",
  is_placeholder: false,
  is_published: true,
  display_order: 1,
};

export default function AdminTeamPage() {
  const [items, setItems] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TeamMember | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/team");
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

  const openEdit = (m: TeamMember) => {
    setEditing(m);
    setForm({
      full_name: m.full_name,
      role_title: m.role_title,
      category: m.category,
      specialty: m.specialty || "",
      qualifications: m.qualifications || "",
      experience_note: m.experience_note || "",
      bio: m.bio,
      photo_url: m.photo_url,
      is_placeholder: m.is_placeholder === 1,
      is_published: m.is_published === 1,
      display_order: m.display_order,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(
        editing ? `/api/admin/team/${editing.id}` : "/api/admin/team",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erreur.");
        return;
      }
      setModalOpen(false);
      await load();
      flash(editing ? "Profil mis à jour." : "Membre ajouté.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (m: TeamMember) => {
    const res = await fetch(`/api/admin/team/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: m.is_published === 1 ? 0 : 1 }),
    });
    if (res.ok) {
      await load();
      flash(m.is_published === 1 ? "Profil masqué." : "Profil affiché.");
    }
  };

  const handleDelete = async (m: TeamMember) => {
    if (!confirm(`Supprimer le profil « ${m.full_name} » ?`)) return;
    const res = await fetch(`/api/admin/team/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== m.id));
      flash("Profil supprimé.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Gestion de l&apos;équipe
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Publiez uniquement les photographies et informations autorisées par les
            collaborateurs.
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
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#567C72]"
          >
            <Plus className="h-4 w-4" /> Ajouter un professionnel
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-sm text-[#5D6E69]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((m) => (
            <div key={m.id} className="card-luxury flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-[#F1EFE8]">
                <img
                  src={m.photo_url}
                  alt={m.full_name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${
                      m.is_published === 1
                        ? "bg-[#213A36]/90 text-white"
                        : "bg-[#F5EBDC] text-[#8A6434]"
                    }`}
                  >
                    {m.is_published === 1 ? "Visible" : "Masqué"}
                  </span>
                  {m.is_placeholder === 1 && (
                    <span className="rounded-full bg-[#B69A76] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                      Modèle
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B69A76]">
                  {TEAM_CATEGORY_LABELS[m.category] || m.category}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#213A36]">
                  {m.full_name}
                </h2>
                <p className="text-xs font-medium text-[#567C72]">{m.role_title}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#5D6E69]">
                  {m.bio}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#EFECE4] pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(m)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
                  >
                    {m.is_published === 1 ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Masquer
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Afficher
                      </>
                    )}
                  </button>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="rounded-lg p-1.5 text-[#213A36] hover:bg-[#F1EFE8]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
              <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                {editing ? "Modifier le profil" : "Nouveau membre"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#6B7B76]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="mt-4 rounded-xl bg-[#FCF2F0] px-4 py-3 text-sm text-[#8C362C]">
                {error}
              </div>
            )}
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Nom complet *"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Fonction *"
                  value={form.role_title}
                  onChange={(e) => setForm({ ...form, role_title: e.target.value })}
                  className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as TeamCategory })
                  }
                  className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                >
                  <option value="chirurgien_dentiste">Chirurgiens-dentistes</option>
                  <option value="assistant_dentaire">Assistants dentaires</option>
                  <option value="accueil">Personnel d&apos;accueil</option>
                  <option value="autre">Autres professionnels</option>
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder="Ordre"
                  value={form.display_order}
                  onChange={(e) =>
                    setForm({ ...form, display_order: Number(e.target.value) })
                  }
                  className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Spécialité"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Diplômes / qualifications vérifiés"
                value={form.qualifications}
                onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Courte biographie *"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
              />
              <ImageUploadField
                label="Photographie"
                value={form.photo_url}
                onChange={(url) => setForm({ ...form, photo_url: url })}
              />
              <div className="flex flex-wrap gap-6 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm({ ...form, is_published: e.target.checked })
                    }
                  />
                  Affiché sur le site
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.is_placeholder}
                    onChange={(e) =>
                      setForm({ ...form, is_placeholder: e.target.checked })
                    }
                  />
                  Marquer comme profil modèle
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-2.5 text-sm font-semibold text-white"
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
