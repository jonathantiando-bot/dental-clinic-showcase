"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [senderName, setSenderName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: senderName,
          phone,
          email,
          subject,
          content,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue lors de l'envoi.");
        return;
      }
      setSent(true);
      setSenderName("");
      setPhone("");
      setEmail("");
      setSubject("");
      setContent("");
    } catch {
      setError("Impossible d'envoyer le message pour le moment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="card-luxury p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6EFEC] text-[#567C72]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-3xl font-semibold text-[#213A36]">
          Message bien envoyé
        </h3>
        <p className="mt-2 text-sm text-[#5D6E69]">
          Merci pour votre message. Le secrétariat du cabinet vous répondra dans les
          meilleurs délais.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 rounded-full border border-[#D8C9AE] bg-white px-5 py-2.5 text-xs font-semibold text-[#213A36] hover:bg-[#F1EFE8]"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-luxury space-y-5 p-6 sm:p-8" noValidate>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B69A76]">
          Nous écrire
        </p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#213A36]">
          Envoyer un message
        </h2>
      </div>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {error && (
        <div className="rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] px-4 py-3 text-sm text-[#8C362C]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="c_name" className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Nom complet *
          </label>
          <input
            id="c_name"
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="c_phone" className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Téléphone
          </label>
          <input
            id="c_phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="c_email" className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Adresse e-mail *
          </label>
          <input
            id="c_email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="c_subject" className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            Objet *
          </label>
          <input
            id="c_subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Demande d'information"
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="c_content" className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
          Votre message *
        </label>
        <textarea
          id="c_content"
          rows={4}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Comment pouvons-nous vous renseigner ?"
          className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#213A36] px-6 py-3.5 text-sm font-semibold text-[#F8F7F3] transition-colors hover:bg-[#567C72] disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {submitting ? "Envoi..." : "Envoyer le message"}
      </button>
    </form>
  );
}
