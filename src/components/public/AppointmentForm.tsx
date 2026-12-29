"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Clock, Loader2, MessageCircle, ShieldCheck } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { formatDateFr, formatPeriodLabel } from "@/lib/whatsapp";

interface AppointmentFormProps {
  services: ServiceItem[];
  initialServiceSlug?: string;
}

interface SubmissionSuccess {
  reference_code: string;
  service_label: string;
  requested_date: string;
  requested_period: "matin" | "apres_midi" | "indifferent";
  whatsapp_url: string;
  message: string;
}

export function AppointmentForm({
  services,
  initialServiceSlug,
}: AppointmentFormProps) {
  const preselected = initialServiceSlug
    ? services.find((s) => s.slug === initialServiceSlug)
    : undefined;

  const tomorrow = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  })();

  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceId, setServiceId] = useState<string>(
    preselected ? String(preselected.id) : services[0] ? String(services[0].id) : ""
  );
  const [requestedDate, setRequestedDate] = useState(tomorrow);
  const [requestedPeriod, setRequestedPeriod] = useState<"matin" | "apres_midi" | "indifferent">("matin");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const selectedService = services.find((s) => String(s.id) === serviceId);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient_name: patientName,
          phone,
          email,
          service_id: selectedService ? selectedService.id : null,
          service_label: selectedService?.title || "Consultation dentaire",
          requested_date: requestedDate,
          requested_period: requestedPeriod,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue. Veuillez réessayer.");
        return;
      }

      setSuccess({
        reference_code: data.reference_code,
        service_label: data.service_label,
        requested_date: data.requested_date,
        requested_period: data.requested_period,
        whatsapp_url: data.whatsapp_url,
        message: data.message,
      });
    } catch {
      setError("Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="card-luxury p-8 sm:p-10">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#E6EFEC] text-[#567C72]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#B69A76]">
          Demande enregistrée · En attente de confirmation
        </p>
        <h3 className="mt-2 font-display text-3xl font-semibold text-[#213A36]">
          Merci, votre demande a bien été transmise.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[#5D6E69]">
          {success.message} Le créneau ci-dessous ne sera définitif qu&apos;après validation
          par notre secrétariat.
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-[#E4DFD3] bg-[#F8F7F3] p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-[#6C7C77]">Référence</dt>
            <dd className="mt-0.5 font-semibold text-[#213A36]">{success.reference_code}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6C7C77]">Statut</dt>
            <dd className="mt-0.5 inline-flex rounded-full bg-[#F5EBDC] px-2.5 py-0.5 text-xs font-semibold text-[#8A6434]">
              En attente de confirmation
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6C7C77]">Motif</dt>
            <dd className="mt-0.5 font-medium text-[#213A36]">{success.service_label}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#6C7C77]">Date & période souhaitées</dt>
            <dd className="mt-0.5 font-medium text-[#213A36]">
              {formatDateFr(success.requested_date)} ·{" "}
              {formatPeriodLabel(success.requested_period)}
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href={success.whatsapp_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#567C72] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#213A36]"
          >
            <MessageCircle className="h-4 w-4" />
            Envoyer aussi sur WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setPatientName("");
              setPhone("");
              setEmail("");
              setMessage("");
            }}
            className="inline-flex items-center justify-center rounded-full border border-[#D8C9AE] bg-white px-6 py-3.5 text-sm font-semibold text-[#213A36] transition-colors hover:bg-[#F1EFE8]"
          >
            Nouvelle demande
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-luxury space-y-6 p-6 sm:p-10" noValidate>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69A76]">
          Formulaire patient sans création de compte
        </p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-[#213A36]">
          Demander un rendez-vous
        </h2>
        <p className="mt-2 text-sm text-[#5D6E69]">
          Indiquez vos préférences ci-dessous. Notre secrétariat vous recontactera pour
          confirmer le créneau ou vous en proposer un autre.
        </p>
      </div>

      {/* Honeypot anti-spam */}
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
        <div
          role="alert"
          className="rounded-xl border border-[#DFB9B3] bg-[#FCF2F0] px-4 py-3 text-sm font-medium text-[#8C362C]"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="patient_name"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
          >
            Nom et prénom *
          </label>
          <input
            id="patient_name"
            type="text"
            required
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Ex. : Aminata K."
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] placeholder:text-[#96A29E] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="phone"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
          >
            Téléphone / WhatsApp *
          </label>
          <input
            id="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+229 01 XX XX XX XX"
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] placeholder:text-[#96A29E] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="service_id"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
          >
            Motif du rendez-vous *
          </label>
          <select
            id="service_id"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          >
            {services.map((svc) => (
              <option key={svc.id} value={String(svc.id)}>
                {svc.title}
              </option>
            ))}
            <option value="">Autre demande de renseignement</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
          >
            E-mail (facultatif)
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] placeholder:text-[#96A29E] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="requested_date"
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#B69A76]" />
            Date souhaitée *
          </label>
          <input
            id="requested_date"
            type="date"
            required
            min={new Date().toISOString().slice(0, 10)}
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
            className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] focus:border-[#567C72] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]">
            <Clock className="h-3.5 w-3.5 text-[#B69A76]" />
            Moment souhaité *
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "matin", label: "Matin" },
                { value: "apres_midi", label: "Après-midi" },
                { value: "indifferent", label: "Flexible" },
              ] as const
            ).map((opt) => {
              const active = requestedPeriod === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRequestedPeriod(opt.value)}
                  className={`rounded-xl border px-3 py-3 text-xs font-semibold transition-all ${
                    active
                      ? "border-[#213A36] bg-[#213A36] text-white"
                      : "border-[#DCD6C7] bg-[#FCFBF8] text-[#4C5E5A] hover:border-[#567C72] hover:bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="message"
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#213A36]"
        >
          Précisions pratiques (facultatif)
        </label>
        <textarea
          id="message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ex. : disponibilité préférée, première visite..."
          className="w-full rounded-xl border border-[#DCD6C7] bg-[#FCFBF8] px-4 py-3 text-sm text-[#213A36] placeholder:text-[#96A29E] focus:border-[#567C72] focus:bg-white focus:outline-none"
        />
        <p className="flex items-start gap-1.5 text-[11px] text-[#6C7C77]">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#567C72]" />
          Pour protéger votre confidentialité, merci de ne pas saisir d&apos;informations
          médicales détaillées dans ce formulaire.
        </p>
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#213A36] px-7 py-3.5 text-sm font-semibold text-[#F8F7F3] shadow-sm transition-all hover:bg-[#567C72] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Envoi en cours..." : "Envoyer ma demande"}
        </button>
        <span className="text-xs text-[#6C7C77]">
          Une demande n&apos;est confirmée qu&apos;après validation du cabinet.
        </span>
      </div>
    </form>
  );
}
