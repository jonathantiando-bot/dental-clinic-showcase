"use client";

import { useState } from "react";
import { Calendar, Clock, HelpCircle, MapPin, MessageCircle, X } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppWidgetProps {
  clinicName: string;
  whatsappNumber: string;
  defaultMessage: string;
}

export function WhatsAppWidget({
  clinicName,
  whatsappNumber,
  defaultMessage,
}: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);

  const shortcuts = [
    {
      label: "Demander des informations",
      description: "Questions sur nos prestations ou tarifs",
      icon: HelpCircle,
      message: defaultMessage,
    },
    {
      label: "Prendre rendez-vous",
      description: "Échanger avec le secrétariat pour un créneau",
      icon: Calendar,
      message: `Bonjour, je souhaite prendre rendez-vous au cabinet ${clinicName}. Quelles sont vos disponibilités ?`,
    },
    {
      label: "Demander les horaires",
      description: "Vérifier l'ouverture du cabinet",
      icon: Clock,
      message: `Bonjour, pouvez-vous me confirmer les horaires d'ouverture du cabinet ${clinicName} cette semaine ?`,
    },
    {
      label: "Obtenir l'adresse du cabinet",
      description: "Localisation précise à Abomey-Calavi",
      icon: MapPin,
      message: `Bonjour, pouvez-vous m'envoyer l'adresse exacte et la localisation du cabinet ${clinicName} à Abomey-Calavi ?`,
    },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="Raccourcis WhatsApp du cabinet"
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-[#D8C9AE] bg-[#FFFFFF] shadow-[0_24px_50px_-20px_rgba(33,58,54,0.35)]"
        >
          <div className="flex items-start justify-between gap-3 bg-[#213A36] px-5 py-4 text-white">
            <div>
              <p className="font-display text-xl font-medium text-white">
                {clinicName}
              </p>
              <p className="mt-0.5 text-xs text-[#D8C9AE]">
                Échange rapide via WhatsApp avec le secrétariat
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le panneau WhatsApp"
              className="rounded-full p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-2 p-4">
            {shortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={buildWhatsAppUrl(whatsappNumber, item.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-[#E4DFD3] bg-[#F8F7F3] px-3.5 py-3 transition-all hover:border-[#567C72] hover:bg-[#E6EFEC]"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#567C72] shadow-xs transition-colors group-hover:bg-[#567C72] group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-semibold text-[#213A36]">
                      {item.label}
                    </span>
                    <span className="text-xs text-[#5D6E69]">{item.description}</span>
                  </span>
                </a>
              );
            })}
          </div>
          <p className="border-t border-[#E4DFD3] bg-[#F8F7F3] px-4 py-2.5 text-[11px] text-[#5D6E69]">
            Un message prérempli s&apos;ouvrira dans WhatsApp. Aucune donnée médicale
            sensible n&apos;est requise.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Contacter le cabinet sur WhatsApp"
        className="group inline-flex items-center gap-2.5 rounded-full border border-[#D8C9AE]/70 bg-[#567C72] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(33,58,54,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#213A36]"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <MessageCircle className="h-5 w-5 text-[#F8F7F3]" />
        )}
        <span className="hidden sm:inline">WhatsApp</span>
      </button>
    </div>
  );
}
