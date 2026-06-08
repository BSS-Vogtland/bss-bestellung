"use client";

import { useEffect, useMemo, useState } from "react";

type CashRegisterSystemType = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  suitable_for: string[];
  highlights: string[];
  image_url: string | null;
  image_note: string | null;
  sort_order: number;
  is_active: boolean;
};

type CashRegisterInquiryFormProps = {
  systemTypes: CashRegisterSystemType[];
};

const INDUSTRIES = [
  "Einzelhandel",
  "Gastronomie",
  "Beauty / Friseur / Kosmetik",
  "Dienstleistung",
  "Verein",
  "mobiler Verkauf",
  "sonstiges",
];

const USAGE_LOCATIONS = ["stationÃ¤r", "mobil", "beides", "noch offen"];

const REGISTER_COUNTS = ["1", "2â€“3", "4 oder mehr", "noch offen"];

const YES_NO_UNSURE = ["ja", "nein", "unsicher"];

const CARD_PAYMENT_OPTIONS = ["ja", "nein", "bereits vorhanden", "unsicher"];

const INVENTORY_OPTIONS = ["ja", "nein", "spÃ¤ter vielleicht"];

const TIMEFRAMES = [
  "sofort",
  "innerhalb 2 Wochen",
  "innerhalb 1â€“2 Monate",
  "nur Beratung",
];

const BUDGET_RANGES = [
  "mÃ¶glichst gÃ¼nstig",
  "mittleres Budget",
  "hochwertige LÃ¶sung",
  "noch offen",
];

const GASTRONOMY_FEATURES = [
  "Tischverwaltung",
  "KÃ¼chenbon",
  "Kellnerverwaltung",
  "AuÃŸer-Haus-Verkauf",
  "getrennte Rechnungen",
  "nicht relevant",
];

const SUPPORT_NEEDS = [
  "einmalige Einrichtung",
  "laufender Support",
  "Schulung",
  "Notfallhilfe",
  "Systemwechsel",
  "DatenÃ¼bernahme",
  "noch offen",
];

function getSystemDisplayValue(system: CashRegisterSystemType) {
  return system.title;
}

function RadioCard({
  value,
  selected,
  onSelect,
  title,
  text,
}: {
  value: string;
  selected: string;
  onSelect: (value: string) => void;
  title: string;
  text?: string | null;
}) {
  const active = selected === value;

  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={
        active
          ? "rounded-[24px] border-2 border-[#AF1B14] bg-red-50 p-5 text-left shadow-[0_18px_45px_rgba(175,27,20,0.12)] transition"
          : "rounded-[24px] border border-[#D6DEE6] bg-white p-5 text-left shadow-[0_18px_45px_rgba(7,24,50,0.04)] transition hover:-translate-y-0.5 hover:border-[#AF1B14]"
      }
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-black text-[#071832]">{title}</p>
          {text ? (
            <p className="mt-2 text-sm leading-6 text-[#5B6672]">{text}</p>
          ) : null}
        </div>

        <span
          className={
            active
              ? "mt-1 h-5 w-5 rounded-full border-4 border-[#AF1B14] bg-white"
              : "mt-1 h-5 w-5 rounded-full border-2 border-slate-300 bg-white"
          }
        />
      </div>
    </button>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Bitte auswÃ¤hlen",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label} {required ? <span className="text-[#AF1B14]">*</span> : null}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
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
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label} {required ? <span className="text-[#AF1B14]">*</span> : null}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function CheckboxGroup({
  label,
  values,
  selected,
  onChange,
}: {
  label: string;
  values: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  function toggle(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
      return;
    }

    if (value === "nicht relevant") {
      onChange(["nicht relevant"]);
      return;
    }

    if (value === "noch offen") {
      onChange(["noch offen"]);
      return;
    }

    onChange(
      [...selected.filter((item) => !["nicht relevant", "noch offen"].includes(item)), value]
    );
  }

  return (
    <div>
      <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {values.map((value) => {
          const checked = selected.includes(value);

          return (
            <label
              key={value}
              className={
                checked
                  ? "flex cursor-pointer items-center gap-3 rounded-2xl border border-[#AF1B14] bg-red-50 px-4 py-3 text-sm font-bold text-[#071832]"
                  : "flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] transition hover:border-[#AF1B14]"
              }
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(value)}
                className="h-5 w-5 rounded border-slate-300"
              />
              {value}
            </label>
          );
        })}
      </div>
    </div>
  );
}

function FormSection({
  step,
  title,
  text,
  children,
}: {
  step: string;
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[30px] border border-[#D6DEE6] bg-white p-5 shadow-[0_18px_45px_rgba(7,24,50,0.05)] sm:p-7">
      <div className="mb-6">
        <div className="inline-flex rounded-full bg-[#071832] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-white">
          {step}
        </div>
        <h2 className="mt-4 text-2xl font-black tracking-[-0.02em] text-[#071832]">
          {title}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5B6672]">
          {text}
        </p>
      </div>

      <div className="grid gap-4">{children}</div>
    </section>
  );
}

export default function CashRegisterInquiryForm({
  systemTypes,
}: CashRegisterInquiryFormProps) {
  const sortedSystemTypes = useMemo(() => {
    return [...systemTypes].sort((a, b) => a.sort_order - b.sort_order);
  }, [systemTypes]);

  const [selectedSystemType, setSelectedSystemType] = useState(
    sortedSystemTypes[0] ? getSystemDisplayValue(sortedSystemTypes[0]) : ""
  );

  const [industry, setIndustry] = useState("");
  const [usageLocation, setUsageLocation] = useState("");
  const [registerCount, setRegisterCount] = useState("");

  const [existingSystem, setExistingSystem] = useState("");
  const [existingSystemName, setExistingSystemName] = useState("");
  const [timeframe, setTimeframe] = useState("");
  const [budgetRange, setBudgetRange] = useState("");

  const [tseStatus, setTseStatus] = useState("");
  const [receiptPrinterNeeded, setReceiptPrinterNeeded] = useState("");
  const [customerDisplayNeeded, setCustomerDisplayNeeded] = useState("");
  const [cardPaymentNeeded, setCardPaymentNeeded] = useState("");
  const [inventoryNeeded, setInventoryNeeded] = useState("");
  const [cloudAccessNeeded, setCloudAccessNeeded] = useState("");
  const [onsiteSetupNeeded, setOnsiteSetupNeeded] = useState("");

  const [gastronomyFeatures, setGastronomyFeatures] = useState<string[]>([]);
  const [supportNeeds, setSupportNeeds] = useState<string[]>([]);

  const [customerType, setCustomerType] = useState("Firma / Einrichtung");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locationText, setLocationText] = useState("");
  const [customerMessage, setCustomerMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultType, setResultType] = useState<"success" | "error" | "">("");

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const selectedSlug = searchParams.get("kassenart");

    if (!selectedSlug) return;

    const matchingSystem = sortedSystemTypes.find(
      (system) => system.slug === selectedSlug
    );

    if (!matchingSystem) return;

    setSelectedSystemType(getSystemDisplayValue(matchingSystem));
  }, [sortedSystemTypes]);

  function selectSystemAndScroll(system: CashRegisterSystemType) {
  const displayValue = getSystemDisplayValue(system);

  setSelectedSystemType(displayValue);

  const url = new URL(window.location.href);
  url.searchParams.set("kassenart", system.slug);
  url.hash = "kassenformular";
  window.history.replaceState({}, "", url.toString());

  window.requestAnimationFrame(() => {
    document.getElementById("kassenformular")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
}

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setResultMessage("");
    setResultType("");

    if (!selectedSystemType) {
      window.alert("Bitte wÃ¤hle eine Kassenart aus oder wÃ¤hle â€žnoch unsicherâ€œ.");
      return;
    }

    if (!industry && !usageLocation) {
      window.alert("Bitte gib mindestens Branche oder Einsatzort an.");
      return;
    }

    if (!contactName.trim()) {
      window.alert("Bitte gib einen Ansprechpartner ein.");
      return;
    }

    if (!email.trim() || !email.includes("@") || !email.includes(".")) {
      window.alert("Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/cash-register-inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerType,
          companyName,
          contactName,
          email,
          phone,
          locationText,

          selectedSystemType,
          industry,
          usageLocation,
          registerCount,

          existingSystem,
          existingSystemName,

          tseStatus,
          receiptPrinterNeeded,
          customerDisplayNeeded,
          cardPaymentNeeded,
          inventoryNeeded,
          cloudAccessNeeded,
          onsiteSetupNeeded,

          gastronomyFeatures,
          supportNeeds,

          timeframe,
          budgetRange,

          customerMessage,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Die Kassensystem-Anfrage konnte nicht gesendet werden."
        );
      }

      setResultType("success");
      setResultMessage(
        data?.inquiryNumber
          ? `Deine Kassensystem-Anfrage wurde gesendet. Vorgangsnummer: ${data.inquiryNumber}`
          : "Deine Kassensystem-Anfrage wurde gesendet."
      );

      setCustomerMessage("");
    } catch (error) {
      setResultType("error");
      setResultMessage(
        error instanceof Error
          ? error.message
          : "Beim Senden ist ein unbekannter Fehler aufgetreten."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {sortedSystemTypes.length > 0 ? (
          <section className="mb-10 rounded-[30px] border border-[#D6DEE6] bg-[#F8FBFD] p-5 shadow-[0_18px_45px_rgba(7,24,50,0.04)] sm:p-7">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
                Kassenarten
              </p>
              <h2 className="mt-3 max-w-4xl text-3xl font-black tracking-[-0.03em] text-[#071832] sm:text-4xl">
                Welche Kassenart passt zu Dir?
              </h2>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672]">
                WÃ¤hle eine Richtung. Die Auswahl wird direkt in den Fragebogen Ã¼bernommen.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {sortedSystemTypes.map((system) => {
                const isActive =
                  selectedSystemType === getSystemDisplayValue(system);

                return (
                  <article
                    key={system.id}
                    className={
                      isActive
                        ? "flex min-h-[420px] flex-col justify-between rounded-[30px] border-2 border-[#AF1B14] bg-red-50 p-6 shadow-[0_18px_45px_rgba(175,27,20,0.12)]"
                        : "flex min-h-[420px] flex-col justify-between rounded-[30px] border border-[#D6DEE6] bg-white p-6 shadow-[0_18px_45px_rgba(7,24,50,0.05)]"
                    }
                  >
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#AF1B14]">
                        {system.subtitle || "Kassensystem"}
                      </p>

                      <h3 className="mt-4 text-2xl font-black text-[#071832]">
                        {system.title}
                      </h3>

                      {system.description ? (
                        <p className="mt-4 text-sm leading-7 text-[#5B6672]">
                          {system.description}
                        </p>
                      ) : null}

                      {system.suitable_for.length > 0 ? (
                        <div className="mt-5">
                          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                            Geeignet fÃ¼r
                          </p>

                          <div className="grid gap-2">
                            {system.suitable_for.map((item) => (
                              <div
                                key={item}
                                className="rounded-2xl border border-[#D6DEE6] bg-white px-4 py-2 text-sm font-semibold text-[#374B64]"
                              >
                                {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {system.highlights.length > 0 ? (
                        <div className="mt-5">
                          <p className="mb-3 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                            Highlights
                          </p>

                          <div className="grid gap-2">
                            {system.highlights.map((item) => (
                              <div
                                key={item}
                                className="text-sm font-semibold text-[#071832]"
                              >
                                âœ“ {item}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectSystemAndScroll(system)}
                      className={
                        isActive
                          ? "mt-6 inline-flex items-center justify-center rounded-2xl bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
                          : "mt-6 inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#AF1B14]"
                      }
                    >
                      {isActive ? "AusgewÃ¤hlt" : "Bedarf prÃ¼fen"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        <div id="kassenformular" className="mb-10 scroll-mt-28">
  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
    Kassenbedarf prÃ¼fen
  </p>
          <h2 className="mt-4 max-w-4xl text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
            Beantworte ein paar Fragen â€“ BSS meldet sich mit einer passenden EinschÃ¤tzung.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672] sm:text-base">
            Du musst nicht wissen, welches System technisch perfekt passt. Der Fragebogen
            hilft, Deinen Bedarf sauber einzuordnen.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6">
          <FormSection
            step="Schritt 1"
            title="Welche Kassenart klingt passend?"
            text="Die Auswahl oben wird hier Ã¼bernommen. Du kannst sie hier jederzeit nochmal Ã¤ndern."
          >
            <div className="grid gap-4 lg:grid-cols-3">
              {sortedSystemTypes.map((system) => (
                <RadioCard
                  key={system.id}
                  value={getSystemDisplayValue(system)}
                  selected={selectedSystemType}
                  onSelect={setSelectedSystemType}
                  title={system.title}
                  text={system.subtitle || system.description}
                />
              ))}
            </div>
          </FormSection>

          <FormSection
            step="Schritt 2"
            title="Dein Betrieb"
            text="Diese Angaben helfen, die passende Kassenrichtung schneller einzugrenzen."
          >
            <div className="grid gap-4 md:grid-cols-3">
              <SelectField
                label="Branche"
                value={industry}
                onChange={setIndustry}
                options={INDUSTRIES}
                required
              />
              <SelectField
                label="Einsatzort"
                value={usageLocation}
                onChange={setUsageLocation}
                options={USAGE_LOCATIONS}
                required
              />
              <SelectField
                label="Anzahl KassenplÃ¤tze"
                value={registerCount}
                onChange={setRegisterCount}
                options={REGISTER_COUNTS}
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 3"
            title="Bestehende Situation"
            text="Falls bereits ein Kassensystem vorhanden ist, kann BSS besser einschÃ¤tzen, ob Wechsel, Erweiterung oder Support sinnvoll ist."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Bestehendes Kassensystem vorhanden?"
                value={existingSystem}
                onChange={setExistingSystem}
                options={YES_NO_UNSURE}
              />
              <InputField
                label="Welches System?"
                value={existingSystemName}
                onChange={setExistingSystemName}
                placeholder="z. B. Olympia, Quorion, MULTI DATA, anderes System..."
              />
              <SelectField
                label="Zeitrahmen"
                value={timeframe}
                onChange={setTimeframe}
                options={TIMEFRAMES}
              />
              <SelectField
                label="Budgetrahmen"
                value={budgetRange}
                onChange={setBudgetRange}
                options={BUDGET_RANGES}
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 4"
            title="Technische Anforderungen"
            text="Kein Problem, wenn Du etwas nicht weiÃŸt. â€žUnsicherâ€œ ist besser als falsche Angaben."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <SelectField
                label="TSE vorhanden?"
                value={tseStatus}
                onChange={setTseStatus}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Bondrucker nÃ¶tig?"
                value={receiptPrinterNeeded}
                onChange={setReceiptPrinterNeeded}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Kundendisplay nÃ¶tig?"
                value={customerDisplayNeeded}
                onChange={setCustomerDisplayNeeded}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Kartenzahlung gewÃ¼nscht?"
                value={cardPaymentNeeded}
                onChange={setCardPaymentNeeded}
                options={CARD_PAYMENT_OPTIONS}
              />
              <SelectField
                label="Warenwirtschaft / Lager relevant?"
                value={inventoryNeeded}
                onChange={setInventoryNeeded}
                options={INVENTORY_OPTIONS}
              />
              <SelectField
                label="Cloud-/Online-Zugriff gewÃ¼nscht?"
                value={cloudAccessNeeded}
                onChange={setCloudAccessNeeded}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Einrichtung vor Ort gewÃ¼nscht?"
                value={onsiteSetupNeeded}
                onChange={setOnsiteSetupNeeded}
                options={YES_NO_UNSURE}
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 5"
            title="Funktionen & Support"
            text="WÃ¤hle aus, was relevant sein kÃ¶nnte. BSS prÃ¼ft spÃ¤ter, was wirklich gebraucht wird."
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <CheckboxGroup
                label="Gastronomie-Funktionen"
                values={GASTRONOMY_FEATURES}
                selected={gastronomyFeatures}
                onChange={setGastronomyFeatures}
              />
              <CheckboxGroup
                label="Supportbedarf"
                values={SUPPORT_NEEDS}
                selected={supportNeeds}
                onChange={setSupportNeeds}
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 6"
            title="Kontakt"
            text="BSS meldet sich mit RÃ¼ckfragen, EinschÃ¤tzung oder einem passenden nÃ¤chsten Schritt."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Kundentyp"
                value={customerType}
                onChange={setCustomerType}
                options={[
                  "Firma / Einrichtung",
                  "Einzelunternehmen",
                  "Privat / GrÃ¼ndung",
                  "Verein",
                  "sonstiges",
                ]}
              />
              <InputField
                label="Firma / Einrichtung"
                value={companyName}
                onChange={setCompanyName}
              />
              <InputField
                label="Ansprechpartner"
                value={contactName}
                onChange={setContactName}
                required
              />
              <InputField
                label="E-Mail"
                value={email}
                onChange={setEmail}
                type="email"
                required
              />
              <InputField label="Telefon" value={phone} onChange={setPhone} />
              <InputField
                label="Ort / Region"
                value={locationText}
                onChange={setLocationText}
                placeholder="z. B. Plauen / Vogtland"
              />
            </div>

            <TextAreaField
              label="Nachricht / Besonderheiten"
              value={customerMessage}
              onChange={setCustomerMessage}
              rows={5}
              placeholder="Was sollte BSS noch wissen?"
            />

            {resultMessage ? (
              <div
                className={
                  resultType === "success"
                    ? "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
                    : "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900"
                }
              >
                {resultMessage}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-[#AF1B14] px-6 py-4 text-sm font-black text-white transition hover:bg-[#90140F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sendet..." : "Kassensystem-Anfrage senden"}
            </button>

            <p className="text-xs leading-5 text-slate-500">
              Die Anfrage ist keine Bestellung. BSS prÃ¼ft Deinen Bedarf und meldet sich
              mit einer passenden EinschÃ¤tzung.
            </p>
          </FormSection>
        </form>
      </div>
    </section>
  );
}

