"use client";

import { useState } from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";

export default function AdminSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError("La confirmation du nouveau mot de passe ne correspond pas.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Erreur lors de la mise à jour.");
        return;
      }
      setSuccess(json.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#213A36]">
          Paramètres & sécurité
        </h1>
        <p className="mt-1 text-sm text-[#5D6E69]">
          Modifiez votre mot de passe administrateur et consultez les règles de sécurité
          actives.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-luxury space-y-5 p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-[#213A36]">
          Changer le mot de passe
        </h2>
        {error && (
          <div className="rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] px-4 py-3 text-sm text-[#8C362C]">
            {error}
          </div>
        )}
        {success && (
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#E2EFEA] px-4 py-3 text-sm font-semibold text-[#2B6656]">
            <Check className="h-4 w-4" /> {success}
          </div>
        )}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Mot de passe actuel
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Nouveau mot de passe (10 caractères min.)
          </label>
          <input
            type="password"
            required
            minLength={10}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Confirmer le nouveau mot de passe
          </label>
          <input
            type="password"
            required
            minLength={10}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#213A36] px-6 py-3 text-sm font-semibold text-white hover:bg-[#567C72] disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Mettre à jour le mot de passe
        </button>
      </form>

      <div className="card-luxury space-y-3 p-6 text-sm text-[#4C5E5A]">
        <div className="flex items-center gap-2 text-[#213A36]">
          <ShieldCheck className="h-5 w-5 text-[#567C72]" />
          <h3 className="font-display text-2xl font-semibold">Protections actives</h3>
        </div>
        <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
          <li>Mots de passe hachés avec bcrypt (aucun stockage en clair).</li>
          <li>Cookie de session HttpOnly signé HMAC-SHA256.</li>
          <li>Déconnexion automatique après 30 minutes d&apos;inactivité (max 8 h).</li>
          <li>Limitation des tentatives de connexion et des envois de formulaires.</li>
          <li>Requêtes SQL paramétrées (protection contre les injections SQL).</li>
          <li>Vérification stricte des types MIME et magic bytes lors des uploads.</li>
          <li>Journalisation des actions administratives dans <code>admin_logs</code>.</li>
        </ul>
      </div>
    </div>
  );
}
