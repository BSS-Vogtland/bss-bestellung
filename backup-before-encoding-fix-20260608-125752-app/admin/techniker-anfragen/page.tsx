import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type TechnicianServiceRequestFile = {
  id: string;
  request_id: string;
  file_url: string;
  file_name: string | null;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
};

type TechnicianServiceRequest = {
  id: string;
  request_number: string | null;

  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  location_text: string | null;

  selected_topic: string | null;
  selected_topic_slug: string | null;

  device_type: string | null;
  manufacturer: string | null;
  model: string | null;
  serial_number: string | null;

  urgency: string | null;
  service_location: string | null;
  preferred_contact: string | null;

  problem_description: string;
  has_error_message: string | null;
  error_message_text: string | null;

  remote_support_possible: string | null;
  onsite_service_needed: string | null;
  data_backup_needed: string | null;

  customer_message: string | null;
  internal_note: string | null;

  status: string;
  source: string;

  created_at: string;
  updated_at: string;
  archived_at: string | null;

  technician_service_request_files: TechnicianServiceRequestFile[];
};

function getSupabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function clean(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function formatDate(value: string | null) {
  if (!value) return "Nicht gesetzt";

  try {
    return new Intl.DateTimeFormat("de-DE", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function formatFileSize(value: number | null) {
  if (!value || value <= 0) return "GrÃ¶ÃŸe unbekannt";

  const mb = value / 1024 / 1024;

  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }

  return `${(value / 1024).toFixed(0)} KB`;
}

function displayValue(value: string | null | undefined) {
  if (!value) return "Nicht angegeben";
  return value;
}

function statusLabel(status: string) {
  if (status === "new") return "Neu";
  if (status === "in_progress") return "In Bearbeitung";
  if (status === "done") return "Erledigt";
  if (status === "archived") return "Archiviert";
  return status;
}

function statusClass(status: string) {
  if (status === "new") return "bg-[#071832] text-white";
  if (status === "in_progress") return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
  if (status === "done") return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  if (status === "archived") return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
}

function urgencyClass(value: string | null) {
  const normalized = (value || "").toLowerCase();

  if (normalized.includes("ausfall") || normalized.includes("betrieb steht")) {
    return "bg-red-50 text-red-700 ring-1 ring-red-100";
  }

  if (normalized.includes("dringend")) {
    return "bg-amber-50 text-amber-700 ring-1 ring-amber-100";
  }

  if (normalized.includes("zeitnah")) {
    return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
  }

  return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
}

function getRequestTitle(request: TechnicianServiceRequest) {
  return request.company_name || request.contact_name;
}

async function getRequests() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      requests: [] as TechnicianServiceRequest[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("technician_service_requests")
    .select(
      `
        *,
        technician_service_request_files (
          id,
          request_id,
          file_url,
          file_name,
          file_type,
          file_size,
          created_at
        )
      `
    )
    .order("created_at", { ascending: false })
    .order("created_at", {
      ascending: true,
      referencedTable: "technician_service_request_files",
    })
    .limit(300);

  if (error) {
    return {
      requests: [] as TechnicianServiceRequest[],
      error: error.message,
    };
  }

  return {
    requests: (data ?? []) as TechnicianServiceRequest[],
    error: null,
  };
}

async function updateTechnicianRequest(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const status = clean(formData.get("status"));
  const internalNote = clean(formData.get("internal_note"));

  if (!id) {
    throw new Error("Anfrage-ID fehlt.");
  }

  const allowedStatus = ["new", "in_progress", "done", "archived"];

  if (!allowedStatus.includes(status)) {
    throw new Error("UngÃ¼ltiger Status.");
  }

  const { error } = await supabaseAdmin
    .from("technician_service_requests")
    .update({
      status,
      internal_note: internalNote || null,
      archived_at: status === "archived" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/techniker-anfragen");
  revalidatePath("/admin");
}

async function archiveTechnicianRequest(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Anfrage-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("technician_service_requests")
    .update({
      status: "archived",
      archived_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/techniker-anfragen");
  revalidatePath("/admin");
}

async function deleteTechnicianRequest(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Anfrage-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("technician_service_requests")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/techniker-anfragen");
  revalidatePath("/admin");
}

function DetailBlock({
  title,
  rows,
}: {
  title: string;
  rows: Array<[string, string]>;
}) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
      <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {title}
      </p>

      <div className="grid gap-3">
        {rows.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-slate-200">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">
              {label}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm font-semibold leading-6 text-[#071832]">
              {value || "Nicht angegeben"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FileList({ files }: { files: TechnicianServiceRequestFile[] }) {
  return (
    <section className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
      <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        Uploads
      </p>

      {files.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm font-semibold text-slate-500">
          Keine Dateien hochgeladen.
        </div>
      ) : (
        <div className="grid gap-3">
          {files.map((file) => (
            <a
              key={file.id}
              href={file.file_url}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 transition hover:border-[#AF1B14] hover:bg-red-50"
            >
              <p className="text-sm font-black text-[#071832]">
                {file.file_name || "Datei Ã¶ffnen"}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                {file.file_type || "Dateityp unbekannt"} Â· {formatFileSize(file.file_size)}
              </p>
              <p className="mt-2 text-xs font-black text-[#AF1B14]">
                Datei Ã¶ffnen
              </p>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}

export default async function AdminTechnikerAnfragenPage() {
  const { requests, error } = await getRequests();

  const newCount = requests.filter((request) => request.status === "new").length;
  const progressCount = requests.filter(
    (request) => request.status === "in_progress"
  ).length;
  const doneCount = requests.filter((request) => request.status === "done").length;
  const archivedCount = requests.filter(
    (request) => request.status === "archived"
  ).length;
  const urgentCount = requests.filter((request) => {
    const normalized = (request.urgency || "").toLowerCase();
    return normalized.includes("dringend") || normalized.includes("ausfall");
  }).length;

  return (
    <main className="min-h-screen bg-[#F3F6F9] px-4 py-8 text-[#071832] md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8">
        <section className="overflow-hidden rounded-[2rem] bg-[#071832] shadow-2xl shadow-slate-300">
          <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-8">
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.24em] text-red-200">
                BSS Admin
              </p>

              <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
                Techniker-Anfragen
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier siehst Du strukturierte Service-Anfragen aus der
                Techniker-Service-Seite inklusive GerÃ¤tedaten, Problembeschreibung,
                Dringlichkeit und Uploads.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Neu</p>
                <p className="mt-2 text-4xl font-black">{newCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">In Bearbeitung</p>
                <p className="mt-2 text-4xl font-black">{progressCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Dringend/Ausfall</p>
                <p className="mt-2 text-4xl font-black">{urgentCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Archiviert</p>
                <p className="mt-2 text-4xl font-black">{archivedCount}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Anfragebearbeitung
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Service-Anfragen prÃ¼fen
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
            >
              ZurÃ¼ck zum Admin
            </Link>

            <Link
              href="/admin/techniker-service"
              className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
            >
              Service-Themen verwalten
            </Link>

            <Link
              href="/techniker-service"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Seite Ã¶ffnen
            </Link>
          </div>
        </section>

        {error ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-900">
            {error}
          </section>
        ) : null}

        {!error && requests.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-[#071832]">
              Noch keine Techniker-Anfragen vorhanden.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Sobald ein Kunde die Techniker-Service-Anfrage absendet, erscheint der
              Vorgang hier.
            </p>
          </section>
        ) : null}

        {!error && requests.length > 0 ? (
          <section className="grid gap-5">
            {requests.map((request) => (
              <article
                key={request.id}
                id={`techniker-anfrage-${request.id}`}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-200 bg-[#F8FBFD] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="mb-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${statusClass(
                            request.status
                          )}`}
                        >
                          {statusLabel(request.status)}
                        </span>

                        {request.urgency ? (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${urgencyClass(
                              request.urgency
                            )}`}
                          >
                            {request.urgency}
                          </span>
                        ) : null}

                        {request.selected_topic ? (
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                            {request.selected_topic}
                          </span>
                        ) : null}

                        {request.technician_service_request_files.length > 0 ? (
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                            {request.technician_service_request_files.length} Upload
                            {request.technician_service_request_files.length === 1 ? "" : "s"}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="text-2xl font-black text-[#071832]">
                        {request.request_number || "Ohne Nummer"} Â·{" "}
                        {getRequestTitle(request)}
                      </h3>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        Eingegangen am {formatDate(request.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`mailto:${request.email}?subject=${encodeURIComponent(
                          `RÃ¼ckfrage zu Deiner Techniker-Service-Anfrage ${
                            request.request_number || ""
                          }`
                        )}`}
                        className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                      >
                        Mail antworten
                      </a>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 p-5 xl:grid-cols-[0.72fr_1fr_0.82fr]">
                  <div className="grid gap-5">
                    <DetailBlock
                      title="Kundendaten"
                      rows={[
                        ["Ansprechpartner", request.contact_name],
                        ["Firma / Einrichtung", displayValue(request.company_name)],
                        ["Kundentyp", displayValue(request.customer_type)],
                        ["E-Mail", request.email],
                        ["Telefon", displayValue(request.phone)],
                        ["Ort / Region", displayValue(request.location_text)],
                        ["Bevorzugter Kontakt", displayValue(request.preferred_contact)],
                      ]}
                    />

                    <FileList files={request.technician_service_request_files} />

                    {request.customer_message ? (
                      <section className="rounded-[1.5rem] border border-blue-100 bg-blue-50 p-4">
                        <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-blue-700">
                          ZusÃ¤tzlicher Hinweis
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-blue-950">
                          {request.customer_message}
                        </p>
                      </section>
                    ) : null}
                  </div>

                  <div className="grid gap-5">
                    <DetailBlock
                      title="Service-Thema"
                      rows={[
                        ["Thema", displayValue(request.selected_topic)],
                        ["Themen-SchlÃ¼ssel", displayValue(request.selected_topic_slug)],
                      ]}
                    />

                    <DetailBlock
                      title="GerÃ¤t / Umgebung"
                      rows={[
                        ["GerÃ¤tetyp", displayValue(request.device_type)],
                        ["Hersteller", displayValue(request.manufacturer)],
                        ["Modell", displayValue(request.model)],
                        ["Seriennummer", displayValue(request.serial_number)],
                      ]}
                    />

                    <DetailBlock
                      title="Servicebedarf"
                      rows={[
                        ["Dringlichkeit", displayValue(request.urgency)],
                        ["Serviceort", displayValue(request.service_location)],
                        [
                          "Remote-Support mÃ¶glich?",
                          displayValue(request.remote_support_possible),
                        ],
                        [
                          "Vor-Ort-Service nÃ¶tig?",
                          displayValue(request.onsite_service_needed),
                        ],
                        [
                          "Datensicherung nÃ¶tig?",
                          displayValue(request.data_backup_needed),
                        ],
                      ]}
                    />

                    <section className="rounded-[1.5rem] border border-red-100 bg-red-50 p-4">
                      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-red-700">
                        Problembeschreibung
                      </p>
                      <p className="whitespace-pre-wrap text-sm leading-7 text-red-950">
                        {request.problem_description}
                      </p>
                    </section>

                    <DetailBlock
                      title="Fehlermeldung"
                      rows={[
                        [
                          "Fehlermeldung vorhanden?",
                          displayValue(request.has_error_message),
                        ],
                        [
                          "Fehlermeldung / Fehlercode",
                          displayValue(request.error_message_text),
                        ],
                      ]}
                    />
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Bearbeitung
                    </p>

                    <form action={updateTechnicianRequest} className="grid gap-4">
                      <input type="hidden" name="id" value={request.id} />

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                          Status
                        </span>
                        <select
                          name="status"
                          defaultValue={request.status}
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                        >
                          <option value="new">Neu</option>
                          <option value="in_progress">In Bearbeitung</option>
                          <option value="done">Erledigt</option>
                          <option value="archived">Archiviert</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                          Interne Notiz
                        </span>
                        <textarea
                          name="internal_note"
                          defaultValue={request.internal_note ?? ""}
                          rows={12}
                          placeholder="Interne Hinweise, RÃ¼ckfragen, Techniker-EinschÃ¤tzung, nÃ¤chster Schritt..."
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                        />
                      </label>

                      <button
                        type="submit"
                        className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                      >
                        Speichern
                      </button>
                    </form>

                    <div className="mt-3 grid gap-3">
                      <form action={archiveTechnicianRequest}>
                        <input type="hidden" name="id" value={request.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
                        >
                          Archivieren
                        </button>
                      </form>

                      <form action={deleteTechnicianRequest}>
                        <input type="hidden" name="id" value={request.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                        >
                          EndgÃ¼ltig lÃ¶schen
                        </button>
                      </form>

                      <p className="rounded-2xl border border-red-100 bg-white px-4 py-3 text-xs leading-5 text-red-700">
                        FÃ¼r echte Kundenanfragen besser archivieren. LÃ¶schen nur fÃ¼r
                        Tests oder Fehleingaben verwenden.
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </main>
  );
}

