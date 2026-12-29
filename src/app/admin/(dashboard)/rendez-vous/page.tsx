"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { AppointmentItem, AppointmentPeriod, AppointmentStatus } from "@/lib/types";
import {
  buildAppointmentReplyWhatsAppUrl,
  formatDateFr,
  formatPeriodLabel,
  formatStatusLabel,
} from "@/lib/whatsapp";

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  en_attente: "bg-[#F5EBDC] text-[#8A6434]",
  confirme: "bg-[#E2EFEA] text-[#2B6656]",
  a_reprogrammer: "bg-[#EDE8F5] text-[#5B4782]",
  annule: "bg-[#F7E5E3] text-[#8C362C]",
  termine: "bg-[#E8ECEB] text-[#465753]",
};

export default function AdminAppointmentsPage() {
  const [items, setItems] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AppointmentItem | null>(null);

  const [editStatus, setEditStatus] = useState<AppointmentStatus>("en_attente");
  const [editProposedDate, setEditProposedDate] = useState("");
  const [editProposedPeriod, setEditProposedPeriod] = useState<AppointmentPeriod>("matin");
  const [editNote, setEditNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (dateFilter) params.set("date", dateFilter);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/appointments?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setItems(json.items || []);
    }
    setLoading(false);
  }, [statusFilter, dateFilter, search]);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchItems();
    }, 180);
    return () => clearTimeout(t);
  }, [fetchItems]);

  const openEditor = (item: AppointmentItem) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditProposedDate(item.proposed_date ? item.proposed_date.slice(0, 10) : "");
    setEditProposedPeriod(item.proposed_period || item.requested_period || "matin");
    setEditNote(item.admin_note || "");
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/appointments/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          proposed_date: editProposedDate || null,
          proposed_period: editProposedDate ? editProposedPeriod : null,
          admin_note: editNote,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setSelected(json.item);
        setItems((prev) => prev.map((it) => (it.id === json.item.id ? json.item : it)));
        setToast("Rendez-vous mis à jour.");
        setTimeout(() => setToast(null), 2600);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer définitivement cette demande de rendez-vous ?")) return;
    const res = await fetch(`/api/admin/appointments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((it) => it.id !== id));
      if (selected?.id === id) setSelected(null);
      setToast("Demande supprimée.");
      setTimeout(() => setToast(null), 2600);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[#213A36]">
            Gestion des rendez-vous
          </h1>
          <p className="mt-1 text-sm text-[#5D6E69]">
            Consultez les demandes, confirmez un créneau ou proposez une autre date.
          </p>
        </div>
        {toast && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E2EFEA] px-4 py-2 text-xs font-semibold text-[#2B6656]">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </div>
        )}
      </div>

      {/* Filtres */}
      <div className="card-luxury grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8782]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, téléphone, référence..."
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] py-2.5 pl-10 pr-3 text-sm focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm md:col-span-4"
        >
          <option value="">Tous les statuts</option>
          <option value="en_attente">En attente</option>
          <option value="confirme">Confirmé</option>
          <option value="a_reprogrammer">À reprogrammer</option>
          <option value="annule">Annulé</option>
          <option value="termine">Terminé</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm md:col-span-3"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Liste */}
        <div className={`card-luxury overflow-hidden ${selected ? "xl:col-span-7" : "xl:col-span-12"}`}>
          {loading ? (
            <div className="flex items-center justify-center py-14 text-sm text-[#5D6E69]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Chargement...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#6B7B76]">
              Aucune demande de rendez-vous ne correspond à vos critères.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[#EFECE4] bg-[#F8F7F3] text-xs uppercase tracking-[0.06em] text-[#6B7B76]">
                  <tr>
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-5 py-3">Motif</th>
                    <th className="px-5 py-3">Date souhaitée</th>
                    <th className="px-5 py-3">Statut</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE4]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => openEditor(item)}
                      className={`cursor-pointer transition-colors hover:bg-[#F8F7F3] ${
                        selected?.id === item.id ? "bg-[#E6EFEC]/50" : ""
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#213A36]">{item.patient_name}</p>
                        <p className="text-xs text-[#6B7B76]">
                          {item.phone} · {item.reference_code}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4C5E5A]">
                        {item.service_label}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4C5E5A]">
                        {formatDateFr(item.requested_date)} ·{" "}
                        {formatPeriodLabel(item.requested_period)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {formatStatusLabel(item.status)}
                        </span>
                      </td>
                      <td
                        className="px-5 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label="Supprimer"
                          className="rounded-lg p-1.5 text-[#8C362C] hover:bg-[#F7E5E3]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Panneau de détail */}
        {selected && (
          <aside className="card-luxury space-y-5 p-6 xl:col-span-5">
            <div className="flex items-start justify-between gap-2 border-b border-[#EFECE4] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#B69A76]">
                  {selected.reference_code}
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#213A36]">
                  {selected.patient_name}
                </h2>
                <p className="text-xs text-[#5D6E69]">
                  {selected.phone} {selected.email ? `· ${selected.email}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#6B7B76] hover:bg-[#F1EFE8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F8F7F3] p-4 text-xs text-[#4C5E5A] space-y-1">
              <p>
                <strong className="text-[#213A36]">Motif :</strong> {selected.service_label}
              </p>
              <p>
                <strong className="text-[#213A36]">Souhait initial :</strong>{" "}
                {formatDateFr(selected.requested_date)} (
                {formatPeriodLabel(selected.requested_period)})
              </p>
              {selected.message && (
                <p>
                  <strong className="text-[#213A36]">Message :</strong> {selected.message}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                  Statut
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AppointmentStatus)}
                  className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                >
                  <option value="en_attente">En attente</option>
                  <option value="confirme">Confirmé</option>
                  <option value="a_reprogrammer">À reprogrammer</option>
                  <option value="annule">Annulé</option>
                  <option value="termine">Terminé</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Date proposée
                  </label>
                  <input
                    type="date"
                    value={editProposedDate}
                    onChange={(e) => setEditProposedDate(e.target.value)}
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                    Moment
                  </label>
                  <select
                    value={editProposedPeriod}
                    onChange={(e) =>
                      setEditProposedPeriod(e.target.value as AppointmentPeriod)
                    }
                    className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm"
                  >
                    <option value="matin">Matin</option>
                    <option value="apres_midi">Après-midi</option>
                    <option value="indifferent">Indifférent</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
                  Note interne secrétariat
                </label>
                <textarea
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Note administrative interne..."
                  className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#213A36] px-5 py-3 text-sm font-semibold text-white hover:bg-[#567C72] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Enregistrer la mise à jour
                </button>
                <a
                  href={buildAppointmentReplyWhatsAppUrl("DENTAL CLINIC", {
                    ...selected,
                    status: editStatus,
                    proposed_date: editProposedDate || null,
                    proposed_period: editProposedDate ? editProposedPeriod : null,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#567C72] bg-[#E6EFEC] px-5 py-3 text-sm font-semibold text-[#213A36] hover:bg-[#567C72] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Répondre au patient via WhatsApp
                </a>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
