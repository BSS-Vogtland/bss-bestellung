"use client";

import { useMemo, useState } from "react";

type TechnicianServiceTopic = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  examples: string[];
  sort_order: number;
  is_active: boolean;
};

type TechnicianServiceRequestFormProps = {
  topics: TechnicianServiceTopic[];
};

const DEVICE_TYPES = [
  "Drucker / MFC",
  "Plotter",
  "PC / Arbeitsplatz",
  "Notebook",
  "Tablet",
  "NAS / Server",
  "Netzwerk",
  "Software / Windows",
  "MS-Office / Outlook",
  "sonstiges GerÃ¤t",
];

const URGENCY_OPTIONS = [
  "normal",
  "zeitnah",
  "dringend",
  "Ausfall / Betrieb steht",
  "nur Beratung",
];

const SERVICE_LOCATION_OPTIONS = [
  "bei uns vor Ort",
  "bei BSS / Werkstatt",
  "Remote mÃ¶glich",
  "noch offen",
];

const CONTACT_OPTIONS = ["Telefon", "E-Mail", "WhatsApp", "egal"];

const YES_NO_UNSURE = ["ja", "nein", "unsicher"];

function getTopicDisplayValue(topic: TechnicianServiceTopic) {
  return topic.title;
}

function TopicCard({
  topic,
  selectedTopic,
  onSelect,
}: {
  topic: TechnicianServiceTopic;
  selectedTopic: string;
  onSelect: (topic: TechnicianServiceTopic) => void;
}) {
  const active = selectedTopic === getTopicDisplayValue(topic);

  return (
    <button
      type="button"
      onClick={() => onSelect(topic)}
      className={
        active
          ? "rounded-[26px] border-2 border-[#AF1B14] bg-red-50 p-5 text-left shadow-[0_18px_45px_rgba(175,27,20,0.12)] transition"
          : "rounded-[26px] border border-[#D6DEE6] bg-white p-5 text-left shadow-[0_18px_45px_rgba(7,24,50,0.04)] transition hover:-translate-y-0.5 hover:border-[#AF1B14]"
      }
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-black text-[#071832]">{topic.title}</p>

          {topic.subtitle ? (
            <p className="mt-1 text-sm font-bold text-[#AF1B14]">
              {topic.subtitle}
            </p>
          ) : null}

          {topic.description ? (
            <p className="mt-3 text-sm leading-6 text-[#5B6672]">
              {topic.description}
            </p>
          ) : null}

          {topic.examples.length > 0 ? (
            <div className="mt-4 grid gap-2">
              {topic.examples.slice(0, 3).map((example) => (
                <div
                  key={example}
                  className="rounded-2xl border border-[#D6DEE6] bg-white px-3 py-2 text-xs font-semibold text-[#374B64]"
                >
                  {example}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <span
          className={
            active
              ? "mt-1 h-5 w-5 shrink-0 rounded-full border-4 border-[#AF1B14] bg-white"
              : "mt-1 h-5 w-5 shrink-0 rounded-full border-2 border-slate-300 bg-white"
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
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label} {required ? <span className="text-[#AF1B14]">*</span> : null}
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

export default function TechnicianServiceRequestForm({
  topics,
}: TechnicianServiceRequestFormProps) {
  const sortedTopics = useMemo(() => {
    return [...topics].sort((a, b) => a.sort_order - b.sort_order);
  }, [topics]);

  const [selectedTopic, setSelectedTopic] = useState(
    sortedTopics[0] ? getTopicDisplayValue(sortedTopics[0]) : ""
  );
  const [selectedTopicSlug, setSelectedTopicSlug] = useState(
    sortedTopics[0]?.slug || ""
  );

  const [deviceType, setDeviceType] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");

  const [urgency, setUrgency] = useState("");
  const [serviceLocation, setServiceLocation] = useState("");
  const [preferredContact, setPreferredContact] = useState("");

  const [problemDescription, setProblemDescription] = useState("");

  const [hasErrorMessage, setHasErrorMessage] = useState("");
  const [errorMessageText, setErrorMessageText] = useState("");

  const [remoteSupportPossible, setRemoteSupportPossible] = useState("");
  const [onsiteServiceNeeded, setOnsiteServiceNeeded] = useState("");
  const [dataBackupNeeded, setDataBackupNeeded] = useState("");

  const [customerType, setCustomerType] = useState("Firma / Einrichtung");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locationText, setLocationText] = useState("");
  const [customerMessage, setCustomerMessage] = useState("");

  const [files, setFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultType, setResultType] = useState<"success" | "error" | "">("");

  function selectTopicAndScroll(topic: TechnicianServiceTopic) {
    setSelectedTopic(getTopicDisplayValue(topic));
    setSelectedTopicSlug(topic.slug);

    window.requestAnimationFrame(() => {
      document.getElementById("techniker-formular")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function handleFilesChange(fileList: FileList | null) {
    if (!fileList) {
      setFiles([]);
      return;
    }

    const nextFiles = Array.from(fileList).slice(0, 5);
    setFiles(nextFiles);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setResultMessage("");
    setResultType("");

    if (!selectedTopic) {
      window.alert("Bitte wÃ¤hle ein Service-Thema aus.");
      return;
    }

    if (!problemDescription.trim()) {
      window.alert("Bitte beschreibe das Problem oder Deinen Servicewunsch.");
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

    const formData = new FormData();

    formData.append("customerType", customerType);
    formData.append("companyName", companyName);
    formData.append("contactName", contactName);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("locationText", locationText);

    formData.append("selectedTopic", selectedTopic);
    formData.append("selectedTopicSlug", selectedTopicSlug);

    formData.append("deviceType", deviceType);
    formData.append("manufacturer", manufacturer);
    formData.append("model", model);
    formData.append("serialNumber", serialNumber);

    formData.append("urgency", urgency);
    formData.append("serviceLocation", serviceLocation);
    formData.append("preferredContact", preferredContact);

    formData.append("problemDescription", problemDescription);

    formData.append("hasErrorMessage", hasErrorMessage);
    formData.append("errorMessageText", errorMessageText);

    formData.append("remoteSupportPossible", remoteSupportPossible);
    formData.append("onsiteServiceNeeded", onsiteServiceNeeded);
    formData.append("dataBackupNeeded", dataBackupNeeded);

    formData.append("customerMessage", customerMessage);

    for (const file of files) {
      formData.append("files", file);
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/technician-service-requests", {
        method: "POST",
        body: formData,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Die Techniker-Service-Anfrage konnte nicht gesendet werden."
        );
      }

      setResultType("success");
      setResultMessage(
        data?.requestNumber
          ? `Deine Techniker-Service-Anfrage wurde gesendet. Vorgangsnummer: ${data.requestNumber}`
          : "Deine Techniker-Service-Anfrage wurde gesendet."
      );

      setProblemDescription("");
      setErrorMessageText("");
      setCustomerMessage("");
      setFiles([]);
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
        {sortedTopics.length > 0 ? (
          <section className="mb-10 rounded-[30px] border border-[#D6DEE6] bg-[#F8FBFD] p-5 shadow-[0_18px_45px_rgba(7,24,50,0.04)] sm:p-7">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
                Service-Thema wÃ¤hlen
              </p>
              <h2 className="mt-3 max-w-4xl text-3xl font-black tracking-[-0.03em] text-[#071832] sm:text-4xl">
                Worum geht es bei Deiner Anfrage?
              </h2>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672]">
                WÃ¤hle das passende Thema. Die Auswahl wird direkt in die Anfrage Ã¼bernommen.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {sortedTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  selectedTopic={selectedTopic}
                  onSelect={selectTopicAndScroll}
                />
              ))}
            </div>
          </section>
        ) : null}

        <div id="techniker-formular" className="mb-10 scroll-mt-28">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
            Techniker-Service anfragen
          </p>
          <h2 className="mt-4 max-w-4xl text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
            Beschreibe kurz Dein Problem â€“ BSS meldet sich mit dem passenden nÃ¤chsten Schritt.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5B6672] sm:text-base">
            Je genauer GerÃ¤t, Fehlermeldung und Dringlichkeit beschrieben sind, desto schneller kann BSS einschÃ¤tzen, was zu tun ist.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6">
          <FormSection
            step="Schritt 1"
            title="Service-Thema"
            text="Die Auswahl aus den Karten wird hier Ã¼bernommen. Du kannst sie hier nochmal prÃ¼fen."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="AusgewÃ¤hltes Thema"
                value={selectedTopic}
                onChange={setSelectedTopic}
                required
              />
              <InputField
                label="Interner Themen-SchlÃ¼ssel"
                value={selectedTopicSlug}
                onChange={setSelectedTopicSlug}
                placeholder="wird automatisch gesetzt"
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 2"
            title="GerÃ¤t / Umgebung"
            text="Diese Angaben helfen, GerÃ¤t und Fehler schneller einzugrenzen."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <SelectField
                label="GerÃ¤tetyp"
                value={deviceType}
                onChange={setDeviceType}
                options={DEVICE_TYPES}
              />
              <InputField
                label="Hersteller"
                value={manufacturer}
                onChange={setManufacturer}
                placeholder="z. B. HP, Kyocera, Brother..."
              />
              <InputField
                label="Modell"
                value={model}
                onChange={setModel}
                placeholder="z. B. MFC-L..."
              />
              <InputField
                label="Seriennummer"
                value={serialNumber}
                onChange={setSerialNumber}
                placeholder="falls vorhanden"
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 3"
            title="Servicebedarf"
            text="Dringlichkeit und Serviceort helfen bei der Priorisierung."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <SelectField
                label="Dringlichkeit"
                value={urgency}
                onChange={setUrgency}
                options={URGENCY_OPTIONS}
              />
              <SelectField
                label="Serviceort"
                value={serviceLocation}
                onChange={setServiceLocation}
                options={SERVICE_LOCATION_OPTIONS}
              />
              <SelectField
                label="Bevorzugter Kontakt"
                value={preferredContact}
                onChange={setPreferredContact}
                options={CONTACT_OPTIONS}
              />
              <SelectField
                label="Remote-Support mÃ¶glich?"
                value={remoteSupportPossible}
                onChange={setRemoteSupportPossible}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Vor-Ort-Service nÃ¶tig?"
                value={onsiteServiceNeeded}
                onChange={setOnsiteServiceNeeded}
                options={YES_NO_UNSURE}
              />
              <SelectField
                label="Datensicherung nÃ¶tig?"
                value={dataBackupNeeded}
                onChange={setDataBackupNeeded}
                options={YES_NO_UNSURE}
              />
            </div>
          </FormSection>

          <FormSection
            step="Schritt 4"
            title="Problem beschreiben"
            text="Beschreibe, was passiert, seit wann es auftritt und was bereits versucht wurde."
          >
            <TextAreaField
              label="Problembeschreibung"
              value={problemDescription}
              onChange={setProblemDescription}
              rows={6}
              required
              placeholder="z. B. Drucker druckt nicht mehr, Fehlermeldung XY, seit heute Morgen..."
            />

            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Fehlermeldung vorhanden?"
                value={hasErrorMessage}
                onChange={setHasErrorMessage}
                options={YES_NO_UNSURE}
              />
              <TextAreaField
                label="Fehlermeldung / Fehlercode"
                value={errorMessageText}
                onChange={setErrorMessageText}
                rows={4}
                placeholder="Fehlercode oder Text vom GerÃ¤t / Bildschirm..."
              />
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                Foto / Screenshot / PDF hochladen
              </span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(event) => handleFilesChange(event.target.files)}
                className="w-full rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] px-4 py-3 text-sm text-[#071832] file:mr-4 file:rounded-full file:border-0 file:bg-[#071832] file:px-4 file:py-2 file:text-sm file:font-black file:text-white hover:bg-white"
              />
              <p className="mt-2 text-xs leading-5 text-slate-500">
                Maximal 5 Dateien. Erlaubt: PNG, JPG, WEBP oder PDF. Je Datei maximal 10 MB.
              </p>

              {files.length > 0 ? (
                <div className="mt-3 grid gap-2">
                  {files.map((file) => (
                    <div
                      key={`${file.name}-${file.size}`}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
                    >
                      {file.name} Â· {(file.size / 1024 / 1024).toFixed(2)} MB
                    </div>
                  ))}
                </div>
              ) : null}
            </label>
          </FormSection>

          <FormSection
            step="Schritt 5"
            title="Kontakt"
            text="BSS meldet sich mit RÃ¼ckfragen oder einem passenden nÃ¤chsten Schritt."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Kundentyp"
                value={customerType}
                onChange={setCustomerType}
                options={[
                  "Firma / Einrichtung",
                  "Privatkunde",
                  "Schule / Verwaltung",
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
              label="ZusÃ¤tzlicher Hinweis"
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
              {submitting ? "Sendet..." : "Techniker-Service-Anfrage senden"}
            </button>

            <p className="text-xs leading-5 text-slate-500">
              Die Anfrage ist keine automatische Terminbuchung. BSS prÃ¼ft Deine Angaben und meldet sich.
            </p>
          </FormSection>
        </form>
      </div>
    </section>
  );
}

