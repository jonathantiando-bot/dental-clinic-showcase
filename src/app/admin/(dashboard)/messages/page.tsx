"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Mail, MessageCircle, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export default function AdminMessagesPage() {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/messages");
    if (res.ok) {
      const json = await res.json();
      setItems(json.items || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRead = async (msg: ContactMessage) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: msg.is_read === 1 ? 0 : 1 }),
    });
    if (res.ok) {
      const json = await res.json();
      setItems((prev) => prev.map((it) => (it.id === msg.id ? json.item : it)));
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce message ?")) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#213A36]">
          Messages de contact
        </h1>
        <p className="mt-1 text-sm text-[#5D6E69]">
          Messages reçus depuis le formulaire de la page Contact.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16 text-sm text-[#5D6E69]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Chargement...
        </div>
      ) : items.length === 0 ? (
        <div className="card-luxury p-12 text-center">
          <Mail className="mx-auto h-7 w-7 text-[#B69A76]" />
          <p className="mt-3 font-display text-2xl font-semibold text-[#213A36]">
            Aucun message reçu pour le moment.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((msg) => (
            <article
              key={msg.id}
              className={`card-luxury p-6 ${
                msg.is_read === 0 ? "border-l-4 border-l-[#567C72]" : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-semibold text-[#213A36]">
                      {msg.subject}
                    </h2>
                    {msg.is_read === 0 && (
                      <span className="rounded-full bg-[#E6EFEC] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#213A36]">
                        Nouveau
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#5D6E69]">
                    De <strong className="text-[#213A36]">{msg.sender_name}</strong> ·{" "}
                    {msg.email} {msg.phone ? `· ${msg.phone}` : ""} · {msg.created_at}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(msg)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D8C9AE] px-3 py-1.5 text-xs font-semibold text-[#213A36] hover:bg-[#F1EFE8]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#567C72]" />
                    {msg.is_read === 1 ? "Marquer non lu" : "Marquer lu"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#4C5E5A]">
                {msg.content}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EFECE4] pt-3">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#213A36] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#567C72]"
                >
                  <Mail className="h-3.5 w-3.5" /> Répondre par e-mail
                </a>
                {msg.phone && (
                  <a
                    href={buildWhatsAppUrl(
                      msg.phone,
                      `Bonjour ${msg.sender_name}, suite à votre message concernant « ${msg.subject} », `
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#567C72] bg-[#E6EFEC] px-4 py-1.5 text-xs font-semibold text-[#213A36]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
