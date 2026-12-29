"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Save } from "lucide-react";
import type { ClinicSettings, OpeningHour, SocialLink } from "@/lib/types";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function AdminClinicSettingsPage() {
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [hours, setHours] = useState<OpeningHour[]>([]);
  const [socials, setSocials] = useState<SocialLink[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => {
        setSettings(json.settings);
        setHours(json.hours || []);
        setSocials(json.socials || []);
      });
  }, []);

  const updateField = <K extends keyof ClinicSettings>(
    key: K,
    value: ClinicSettings[K]
  ) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, hours, socials }),
      });
      if (res.ok) {
        const json = await res.json();
        setSettings(json.settings);
        setHours(json.hours);
        setSocials(json.socials);
        setSavedMsg("Informations enregistrées et publiées sur le site.");
        setTimeout(() => setSavedMsg(null), 3500);
      }
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="flex justify-center py-16 text-sm text-[#5D6E69]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Informations du cabinet
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Remplacez l&apos;identité temporaire « DENTAL CLINIC » et les textes par vos
            informations réelles.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-3 text-sm font-semibold text-white hover:bg-[#567C72] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Enregistrer les modifications
        </button>
      </div>

      {savedMsg && (
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E2EFEA] px-4 py-2 text-xs font-semibold text-[#2B6656]">
          <Check className="h-4 w-4" /> {savedMsg}
        </div>
      )}

      {/* Identité */}
      <section className="card-luxury space-y-5 p-6">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Identité & bandeau vitrine
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              Nom officiel du cabinet
            </label>
            <input
              type="text"
              value={settings.clinic_name}
              onChange={(e) => updateField("clinic_name", e.target.value)}
              className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              Slogan
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => updateField("tagline", e.target.value)}
              className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Description courte
          </label>
          <textarea
            rows={2}
            value={settings.short_description}
            onChange={(e) => updateField("short_description", e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-[#4C5E5A]">
          <input
            type="checkbox"
            checked={settings.is_demo_notice_visible === 1}
            onChange={(e) =>
              updateField("is_demo_notice_visible", e.target.checked ? 1 : 0)
            }
          />
          Afficher le bandeau discret « Version vitrine configurable » en haut du site
          public
        </label>
      </section>

      {/* Coordonnées & WhatsApp */}
      <section className="card-luxury space-y-5 p-6">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Coordonnées, WhatsApp & carte
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              Téléphone affiché
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              Numéro WhatsApp (format international sans +)
            </label>
            <input
              type="text"
              value={settings.whatsapp_number}
              onChange={(e) => updateField("whatsapp_number", e.target.value)}
              className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              E-mail de contact
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
              Quartier / Ville
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={settings.district}
                onChange={(e) => updateField("district", e.target.value)}
                className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm"
              />
              <input
                type="text"
                value={settings.city}
                onChange={(e) => updateField("city", e.target.value)}
                className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Adresse complète
          </label>
          <input
            type="text"
            value={settings.address_line}
            onChange={(e) => updateField("address_line", e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Message WhatsApp prérempli par défaut
          </label>
          <textarea
            rows={2}
            value={settings.whatsapp_default_message}
            onChange={(e) => updateField("whatsapp_default_message", e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* Textes d'accueil & images */}
      <section className="card-luxury space-y-5 p-6">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Page d&apos;accueil & visuels principaux
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Sur-titre Hero"
            value={settings.hero_eyebrow}
            onChange={(e) => updateField("hero_eyebrow", e.target.value)}
            className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Titre Hero"
            value={settings.hero_title}
            onChange={(e) => updateField("hero_title", e.target.value)}
            className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
          />
        </div>
        <textarea
          rows={2}
          value={settings.hero_description}
          onChange={(e) => updateField("hero_description", e.target.value)}
          className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ImageUploadField
            label="Photo Hero"
            value={settings.hero_image}
            onChange={(url) => updateField("hero_image", url)}
          />
          <ImageUploadField
            label="Photo Présentation du cabinet"
            value={settings.presentation_image}
            onChange={(url) => updateField("presentation_image", url)}
          />
        </div>
      </section>

      {/* Horaires */}
      <section className="card-luxury space-y-4 p-6">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Horaires d&apos;ouverture
        </h2>
        <div className="space-y-2.5">
          {hours.map((h, idx) => (
            <div
              key={h.id}
              className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[#EFECE4] bg-[#F8F7F3] p-3 text-sm sm:grid-cols-12"
            >
              <span className="font-semibold text-[#213A36] sm:col-span-2">
                {h.day_label}
              </span>
              <label className="inline-flex items-center gap-1.5 text-xs sm:col-span-2">
                <input
                  type="checkbox"
                  checked={h.is_closed === 1}
                  onChange={(e) => {
                    const next = [...hours];
                    next[idx] = { ...h, is_closed: e.target.checked ? 1 : 0 };
                    setHours(next);
                  }}
                />
                Fermé
              </label>
              <div className="flex items-center gap-1.5 sm:col-span-4">
                <input
                  type="text"
                  disabled={h.is_closed === 1}
                  placeholder="08:30"
                  value={h.open_morning || ""}
                  onChange={(e) => {
                    const next = [...hours];
                    next[idx] = { ...h, open_morning: e.target.value };
                    setHours(next);
                  }}
                  className="w-full rounded-lg border border-[#DCD6C7] bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                />
                <span>–</span>
                <input
                  type="text"
                  disabled={h.is_closed === 1}
                  placeholder="13:00"
                  value={h.close_morning || ""}
                  onChange={(e) => {
                    const next = [...hours];
                    next[idx] = { ...h, close_morning: e.target.value };
                    setHours(next);
                  }}
                  className="w-full rounded-lg border border-[#DCD6C7] bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                />
              </div>
              <div className="flex items-center gap-1.5 sm:col-span-4">
                <input
                  type="text"
                  disabled={h.is_closed === 1}
                  placeholder="14:00"
                  value={h.open_afternoon || ""}
                  onChange={(e) => {
                    const next = [...hours];
                    next[idx] = { ...h, open_afternoon: e.target.value };
                    setHours(next);
                  }}
                  className="w-full rounded-lg border border-[#DCD6C7] bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                />
                <span>–</span>
                <input
                  type="text"
                  disabled={h.is_closed === 1}
                  placeholder="18:30"
                  value={h.close_afternoon || ""}
                  onChange={(e) => {
                    const next = [...hours];
                    next[idx] = { ...h, close_afternoon: e.target.value };
                    setHours(next);
                  }}
                  className="w-full rounded-lg border border-[#DCD6C7] bg-white px-2.5 py-1.5 text-xs disabled:opacity-50"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Réseaux sociaux */}
      <section className="card-luxury space-y-4 p-6">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Réseaux sociaux
        </h2>
        <div className="space-y-3">
          {socials.map((soc, idx) => (
            <div key={soc.id} className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="inline-flex w-36 shrink-0 items-center gap-2 text-sm font-medium text-[#213A36]">
                <input
                  type="checkbox"
                  checked={soc.is_active === 1}
                  onChange={(e) => {
                    const next = [...socials];
                    next[idx] = { ...soc, is_active: e.target.checked ? 1 : 0 };
                    setSocials(next);
                  }}
                />
                {soc.label}
              </label>
              <input
                type="url"
                value={soc.url || ""}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...soc, url: e.target.value };
                  setSocials(next);
                }}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
