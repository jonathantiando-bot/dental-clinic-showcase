"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  Loader2,
  Mail,
  Stethoscope,
  Users,
} from "lucide-react";
import type { AdminLog, AppointmentItem } from "@/lib/types";
import { formatDateFr, formatPeriodLabel, formatStatusLabel } from "@/lib/whatsapp";

interface DashboardPayload {
  stats: {
    appointments: {
      total: number;
      en_attente: number;
      confirme: number;
      a_reprogrammer: number;
      annule: number;
      termine: number;
    };
    services: { total: number; active: number };
    messages: { total: number; unread: number };
    team: { total: number; active: number };
    gallery: { total: number };
    testimonials: { total: number; published: number };
  };
  recentAppointments: AppointmentItem[];
  recentLogs: AdminLog[];
}

const STATUS_BADGE: Record<string, string> = {
  en_attente: "bg-[#F5EBDC] text-[#8A6434]",
  confirme: "bg-[#E2EFEA] text-[#2B6656]",
  a_reprogrammer: "bg-[#EDE8F5] text-[#5B4782]",
  annule: "bg-[#F7E5E3] text-[#8C362C]",
  termine: "bg-[#E8ECEB] text-[#465753]",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async (res) => {
        if (!res.ok) throw new Error("Impossible de charger le tableau de bord.");
        return res.json();
      })
      .then((json: DashboardPayload) => setData(json))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] p-6 text-sm text-[#8C362C]">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-[#5D6E69]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#567C72]" />
        Chargement des données réelles...
      </div>
    );
  }

  const cards = [
    {
      label: "Demandes en attente",
      value: data.stats.appointments.en_attente,
      sub: `${data.stats.appointments.total} au total`,
      icon: CalendarClock,
      href: "/admin/rendez-vous?status=en_attente",
      accent: "text-[#8A6434] bg-[#F5EBDC]",
    },
    {
      label: "Rendez-vous confirmés",
      value: data.stats.appointments.confirme,
      sub: `${data.stats.appointments.annule} annulé(s)`,
      icon: CalendarCheck2,
      href: "/admin/rendez-vous?status=confirme",
      accent: "text-[#2B6656] bg-[#E2EFEA]",
    },
    {
      label: "Prestations actives",
      value: data.stats.services.active,
      sub: `sur ${data.stats.services.total} enregistrées`,
      icon: Stethoscope,
      href: "/admin/prestations",
      accent: "text-[#213A36] bg-[#EBE3D3]",
    },
    {
      label: "Messages reçus",
      value: data.stats.messages.total,
      sub: `${data.stats.messages.unread} non lu(s)`,
      icon: Mail,
      href: "/admin/messages",
      accent: "text-[#567C72] bg-[#E6EFEC]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-[#213A36]">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-[#5D6E69]">
          Données en direct issues de la base MySQL du cabinet.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="card-luxury flex flex-col justify-between p-6 transition-all hover:-translate-y-0.5 hover:border-[#D8C9AE]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#6B7B76]">
                  {card.label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-4 font-display text-4xl font-semibold text-[#213A36]">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#6B7B76]">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Aperçu secondaire */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link href="/admin/equipe" className="card-luxury flex items-center justify-between p-5 hover:border-[#D8C9AE]">
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-[#567C72]" />
            <div>
              <p className="text-xs font-semibold text-[#6B7B76]">Équipe publiée</p>
              <p className="text-lg font-bold text-[#213A36]">
                {data.stats.team.active} / {data.stats.team.total}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-[#B69A76]" />
        </Link>
        <Link href="/admin/galerie" className="card-luxury flex items-center justify-between p-5 hover:border-[#D8C9AE]">
          <div>
            <p className="text-xs font-semibold text-[#6B7B76]">Photos en galerie</p>
            <p className="text-lg font-bold text-[#213A36]">{data.stats.gallery.total}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#B69A76]" />
        </Link>
        <Link href="/admin/avis" className="card-luxury flex items-center justify-between p-5 hover:border-[#D8C9AE]">
          <div>
            <p className="text-xs font-semibold text-[#6B7B76]">Avis publiés</p>
            <p className="text-lg font-bold text-[#213A36]">
              {data.stats.testimonials.published} / {data.stats.testimonials.total}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#B69A76]" />
        </Link>
      </div>

      {/* Dernières demandes & journal */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="card-luxury overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#EFECE4] px-6 py-4">
            <h2 className="font-display text-2xl font-semibold text-[#213A36]">
              Dernières demandes de rendez-vous
            </h2>
            <Link
              href="/admin/rendez-vous"
              className="text-xs font-semibold text-[#567C72] hover:text-[#213A36]"
            >
              Tout gérer →
            </Link>
          </div>

          {data.recentAppointments.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7B76]">
              Aucune demande de rendez-vous reçue pour le moment.
            </div>
          ) : (
            <div className="divide-y divide-[#EFECE4]">
              {data.recentAppointments.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#213A36]">
                      {a.patient_name}{" "}
                      <span className="text-xs font-normal text-[#7A8782]">
                        ({a.reference_code})
                      </span>
                    </p>
                    <p className="text-xs text-[#5D6E69]">
                      {a.service_label} · {formatDateFr(a.requested_date)} (
                      {formatPeriodLabel(a.requested_period)})
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      STATUS_BADGE[a.status] || "bg-[#F1EFE8] text-[#213A36]"
                    }`}
                  >
                    {formatStatusLabel(a.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-luxury overflow-hidden xl:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#EFECE4] px-6 py-4">
            <Activity className="h-4 w-4 text-[#B69A76]" />
            <h2 className="font-display text-2xl font-semibold text-[#213A36]">
              Activité récente
            </h2>
          </div>

          {data.recentLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7B76]">
              Aucune action enregistrée.
            </div>
          ) : (
            <div className="divide-y divide-[#EFECE4]">
              {data.recentLogs.map((log) => (
                <div key={log.id} className="px-6 py-3.5 text-xs">
                  <p className="font-semibold text-[#213A36]">{log.action}</p>
                  <p className="mt-0.5 text-[#5D6E69]">{log.details || log.user_email}</p>
                  <p className="mt-0.5 text-[11px] text-[#8B9793]">
                    {log.user_email} · {log.created_at}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
