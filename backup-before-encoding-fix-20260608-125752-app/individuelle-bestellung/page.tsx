"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type FormState = {
  customerType: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  urgency: string;
  message: string;
};

type SubmitState = "idle" | "loading" | "success" | "error";

const initialFormState: FormState = {
  customerType: "firma",
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  category: "BÃ¼robedarf / Klassiker",
  urgency: "Normal",
  message: "",
};

const categories = [
  "BÃ¼robedarf / Klassiker",
  "Technik auf Lager",
  "Drucker / Kopierer / Verbrauchsmaterial",
  "Kassensysteme",
  "Techniker-Service",
  "Individuelle Anfrage",
];

const urgencies = ["Normal", "Zeitnah", "Dringend", "Nur Beratung"];

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label} {required ? <span className="text-[#AF1B14]">*</span> : null}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function IndividuelleBestellungPage() {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(() => {
  return (
    form.contactName.trim().length > 1 &&
    form.email.trim().length > 3 &&
    form.email.includes("@") &&
    form.message.trim().length >= 3
  );
}, [form]);

  function updateField<Key extends keyof FormState>(key: Key, value: FormState[Key]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.contactName.trim()) {
  setSubmitState("error");
  setMessage("Bitte gib Deinen Namen oder Ansprechpartner ein.");
  return;
}

if (!form.email.trim() || !form.email.includes("@")) {
  setSubmitState("error");
  setMessage("Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.");
  return;
}

if (form.message.trim().length < 3) {
  setSubmitState("error");
  setMessage("Bitte beschreibe Deine Anfrage kurz mit mindestens 3 Zeichen.");
  return;
}

    setSubmitState("loading");
    setMessage("");

    try {
      const response = await fetch("/api/individuelle-bestellung", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.message || "Die Anfrage konnte nicht gesendet werden.");
      }

      setSubmitState("success");
      setMessage(
        "Deine Anfrage wurde erfolgreich gesendet. Wir melden uns schnellstmÃ¶glich bei Dir."
      );
      setForm(initialFormState);
    } catch (error) {
      setSubmitState("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Beim Senden ist ein unbekannter Fehler aufgetreten."
      );
    }
  }

  return (
    <main className="bg-[#F3F6F9] text-[#071832]">
      <section className="relative overflow-hidden bg-[#071832]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(175,27,20,0.28),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(92,110,132,0.34),transparent_40%)]" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
          <div>
            <p className="mb-4 text-xs font-black uppercase tracking-[0.24em] text-red-200">
              Individuelle Bestellung
            </p>

            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-white md:text-6xl">
              Du brauchst etwas Bestimmtes? Wir kÃ¼mmern uns darum.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100 md:text-lg">
              Ob BÃ¼robedarf, Technik, Verbrauchsmaterial, Kassensystem oder eine spezielle
              Anfrage: Beschreibe kurz, was Du brauchst. BSS prÃ¼ft Deine Anfrage und meldet
              sich mit einer passenden LÃ¶sung.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#anfrage"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#90140F]"
              >
                Anfrage starten
              </a>

              <Link
                href="/technik-auf-lager"
                className="rounded-full border border-white/25 px-6 py-3 text-sm font-black text-white transition hover:bg-white/10"
              >
                Technik ansehen
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/10 p-5 text-white backdrop-blur">
            <p className="text-sm font-black text-blue-100">So lÃ¤uft es ab</p>

            <div className="mt-5 grid gap-3">
              {[
                {
                  title: "1. Anfrage senden",
                  text: "Du beschreibst kurz, was Du brauchst.",
                },
                {
                  title: "2. Wir prÃ¼fen die beste LÃ¶sung",
                  text: "BSS schaut, ob der Artikel verfÃ¼gbar ist oder sinnvoll beschafft werden kann.",
                },
                {
                  title: "3. RÃ¼ckmeldung erhalten",
                  text: "Du bekommst eine Antwort mit Preis, VerfÃ¼gbarkeit oder nÃ¤chstem Schritt.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl bg-white/10 p-4">
                  <p className="font-black">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-blue-100">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="anfrage" className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:px-8 lg:grid-cols-[0.78fr_1.22fr]">
        <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            FÃ¼r wen ist das?
          </p>

          <h2 className="mt-2 text-2xl font-black text-[#071832]">
            Ideal fÃ¼r alles, was nicht sofort im Standardbereich passt.
          </h2>

          <div className="mt-6 grid gap-3">
            {[
              "spezielle BÃ¼roartikel",
              "Technik oder ZubehÃ¶r",
              "Verbrauchsmaterial fÃ¼r Drucker/Kopierer",
              "Kassensysteme und Servicefragen",
              "wiederkehrende Firmenbestellungen",
              "individuelle BeschaffungswÃ¼nsche",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3 text-sm font-bold text-slate-700"
              >
                {item}
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-blue-50 p-4">
            <p className="text-sm font-black text-[#071832]">Hinweis</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Je genauer Deine Beschreibung ist, desto schneller kann BSS die Anfrage
              einschÃ¤tzen. Artikelnummern, Hersteller, Menge oder Fotos kÃ¶nnen spÃ¤ter
              problemlos ergÃ¤nzt werden.
            </p>
          </div>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6"
        >
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Anfrageformular
            </p>
            <h2 className="mt-2 text-2xl font-black text-[#071832]">
              Was mÃ¶chtest Du bestellen oder anfragen?
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Die Anfrage wird direkt an BSS gesendet. Pflichtfelder sind markiert.
            </p>
          </div>

          <div className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                  Kundentyp
                </span>
                <select
                  value={form.customerType}
                  onChange={(event) => updateField("customerType", event.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                >
                  <option value="firma">Firma / Einrichtung</option>
                  <option value="privat">Privatkunde</option>
                  <option value="schule">Schule / Verein / Organisation</option>
                </select>
              </label>

              <Field
                label="Firma / Einrichtung"
                value={form.companyName}
                onChange={(value) => updateField("companyName", value)}
                placeholder="Optional"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Ansprechpartner"
                value={form.contactName}
                onChange={(value) => updateField("contactName", value)}
                placeholder="Dein Name"
                required
              />

              <Field
                label="E-Mail"
                type="email"
                value={form.email}
                onChange={(value) => updateField("email", value)}
                placeholder="name@beispiel.de"
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field
                label="Telefon"
                value={form.phone}
                onChange={(value) => updateField("phone", value)}
                placeholder="Optional fÃ¼r RÃ¼ckfragen"
              />

              <SelectField
                label="Bereich"
                value={form.category}
                onChange={(value) => updateField("category", value)}
                options={categories}
              />
            </div>

            <SelectField
              label="Dringlichkeit"
              value={form.urgency}
              onChange={(value) => updateField("urgency", value)}
              options={urgencies}
            />

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Deine Anfrage <span className="text-[#AF1B14]">*</span>
              </span>
              <textarea
                value={form.message}
                onChange={(event) => updateField("message", event.target.value)}
                rows={8}
                placeholder="Beschreibe hier bitte, was Du brauchst: Artikel, Menge, Marke, vorhandene GerÃ¤tenummer, Einsatzzweck oder sonstige Hinweise."
                required
                className="w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
              />
            </label>

            {message ? (
              <div
                className={
                  submitState === "success"
                    ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                    : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900"
                }
              >
                {message}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-500">
                Mit dem Absenden erklÃ¤rst Du Dich einverstanden, dass BSS Deine Angaben zur
                Bearbeitung der Anfrage verwendet.
              </p>

              <button
                type="submit"
                disabled={submitState === "loading"}
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#90140F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitState === "loading" ? "Wird gesendet..." : "Anfrage senden"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}

