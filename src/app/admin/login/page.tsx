"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { BrandMark } from "@/components/public/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Identifiants invalides.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1EFE8] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandMark className="h-11 w-11" />
            <div className="text-left">
              <p className="font-display text-2xl font-semibold tracking-[0.05em] text-[#213A36]">
                DENTAL CLINIC
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#6B7B76]">
                Administration privée
              </p>
            </div>
          </Link>
        </div>

        <div className="card-luxury p-8 sm:p-10">
          <div className="flex items-center gap-2.5 text-[#567C72]">
            <Lock className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Accès réservé
            </span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#213A36]">
            Connexion
          </h1>
          <p className="mt-1.5 text-sm text-[#5D6E69]">
            Connectez-vous pour gérer les rendez-vous et le contenu du site.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] px-4 py-3 text-sm font-medium text-[#8C362C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="admin_email"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
              >
                Adresse e-mail
              </label>
              <input
                id="admin_email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@dentalclinic.bj"
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin_password"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
              >
                Mot de passe
              </label>
              <input
                id="admin_password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#213A36] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#567C72] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-[#E4DFD3] bg-[#F8F7F3] p-4 text-xs text-[#5D6E69]">
            <p className="font-semibold text-[#213A36]">
              Accès de démonstration local :
            </p>
            <p className="mt-1">
              E-mail : <code className="text-[#213A36]">admin@dentalclinic.bj</code>
            </p>
            <p>
              Mot de passe : <code className="text-[#213A36]">DentalAdmin2026!</code>
            </p>
            <p className="mt-1.5 text-[11px] text-[#7A8782]">
              À modifier immédiatement après connexion dans Paramètres.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour au site public
          </Link>
        </div>
      </div>
    </div>
  );
}
