import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import AdminRequestEditor from "@/app/components/AdminRequestEditor";

export const dynamic = "force-dynamic";

type IndividualRequest = {
  id: string;
  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  category: string | null;
  urgency: string | null;
  message: string;
  status: string;
  mail_sent: boolean;
  mail_error: string | null;
  source: string;
  internal_note: string | null;
  status_updated_at: string | null;
  status_updated_by: string | null;
  created_at: string;
  updated_at: string;
};

type FilterKey = "all" | "new" | "in_progress" | "done" | "archived" | "mail_error";

type AdminAnfragenPageProps = {
  searchParams?: Promise<{
    filter?: string;
  }>;
};

const filterOptions: {
  key: FilterKey;
  label: string;
  description: string;
}[] = [
  {
    key: "all",
    label: "Alle",
    description: "Alle Anfragen",
  },
  {
    key: "new",
    label: "Neu",
    description: "Noch nicht bearbeitet",
  },
  {
    key: "in_progress",
    label: "In Bearbeitung",
    description: "Aktive VorgÃ¤nge",
  },
  {
    key: "done",
    label: "Erledigt",
    description: "Abgeschlossen",
  },
  {
    key: "archived",
    label: "Archiviert",
    description: "Abgelegt",
  },
  {
    key: "mail_error",
    label: "Mailfehler",
    description: "Versand prÃ¼fen",
  },
];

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

function urgencyClass(urgency: string | null) {
  if (urgency === "Dringend") {
    return "bg-red-50 text-red-700 ring-red-100";
  }

  if (urgency === "Zeitnah") {
    return "bg-amber-50 text-amber-700 ring-amber-100";
  }

  if (urgency === "Nur Beratung") {
    return "bg-blue-50 text-blue-700 ring-blue-100";
  }

  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function normalizeFilter(value: string | undefined): FilterKey {
  if (value === "new") return "new";
  if (value === "in_progress") return "in_progress";
  if (value === "done") return "done";
  if (value === "archived") return "archived";
  if (value === "mail_error") return "mail_error";
  return "all";
}

function getMailtoHref(request: IndividualRequest) {
  const subject = encodeURIComponent("Antwort zu Deiner Anfrage bei BSS-Bestellung.de");
  const greetingName = request.contact_name || "Guten Tag";

  const body = encodeURIComponent(
    `${greetingName},\n\nvielen Dank fÃ¼r Deine Anfrage Ã¼ber BSS-Bestellung.de.\n\nWir haben Deine Anfrage geprÃ¼ft und melden uns dazu mit folgender RÃ¼ckmeldung:\n\n\n\nMit freundlichen GrÃ¼ÃŸen\nBSS`
  );

  return `mailto:${request.email}?subject=${subject}&body=${body}`;
}

function getFilterHref(filter: FilterKey) {
  if (filter === "all") return "/admin/anfragen";
  return `/admin/anfragen?filter=${filter}`;
}

async function getRequests() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      requests: [] as IndividualRequest[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("individual_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return {
      requests: [] as IndividualRequest[],
      error: error.message,
    };
  }

  return {
    requests: (data ?? []) as IndividualRequest[],
    error: null,
  };
}

export default async function AdminAnfragenPage({
  searchParams,
}: AdminAnfragenPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const activeFilter = normalizeFilter(resolvedSearchParams.filter);

  const { requests, error } = await getRequests();

  const allCount = requests.length;
  const newCount = requests.filter((request) => request.status === "new").length;
  const progressCount = requests.filter(
    (request) => request.status === "in_progress"
  ).length;
  const doneCount = requests.filter((request) => request.status === "done").length;
  const archivedCount = requests.filter((request) => request.status === "archived").length;
  const mailErrorCount = requests.filter((request) => request.mail_error).length;

  const filteredRequests = requests.filter((request) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "mail_error") return Boolean(request.mail_error);
    return request.status === activeFilter;
  });

  const countByFilter: Record<FilterKey, number> = {
    all: allCount,
    new: newCount,
    in_progress: progressCount,
    done: doneCount,
    archived: archivedCount,
    mail_error: mailErrorCount,
  };

  const activeFilterLabel =
    filterOptions.find((option) => option.key === activeFilter)?.label ?? "Alle";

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
                Individuelle Anfragen
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier siehst und bearbeitest Du die Anfragen, die Ã¼ber das Formular
                â€žIndividuelle Bestellungâ€œ eingegangen sind. Status, interne Notizen,
                schnelle Mailantworten und LÃ¶schfunktion sind direkt im Backend mÃ¶glich.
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
                <p className="text-sm font-bold text-blue-100">Erledigt</p>
                <p className="mt-2 text-4xl font-black">{doneCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Mailfehler</p>
                <p className="mt-2 text-4xl font-black">{mailErrorCount}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Filter
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Aktive Ansicht: {activeFilterLabel}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {filteredRequests.length} von {allCount} Anfragen werden angezeigt.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
              >
                ZurÃ¼ck zum Admin
              </Link>

              <Link
                href="/individuelle-bestellung"
                target="_blank"
                className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Formular testen
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {filterOptions.map((option) => {
              const isActive = option.key === activeFilter;

              return (
                <Link
                  key={option.key}
                  href={getFilterHref(option.key)}
                  className={
                    isActive
                      ? "rounded-2xl bg-[#071832] px-4 py-4 text-white shadow-sm"
                      : "rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-4 text-[#071832] transition hover:border-[#AF1B14] hover:bg-white"
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-black">{option.label}</p>
                      <p
                        className={
                          isActive
                            ? "mt-1 text-xs font-semibold text-blue-100"
                            : "mt-1 text-xs font-semibold text-slate-500"
                        }
                      >
                        {option.description}
                      </p>
                    </div>

                    <span
                      className={
                        isActive
                          ? "rounded-full bg-white px-2 py-1 text-xs font-black text-[#071832]"
                          : "rounded-full bg-white px-2 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200"
                      }
                    >
                      {countByFilter[option.key]}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {error ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-900">
            {error}
          </section>
        ) : null}

        {!error && filteredRequests.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-[#071832]">
              FÃ¼r diesen Filter gibt es aktuell keine Anfragen.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Wechsle den Filter oder sende eine Testanfrage Ã¼ber das Formular.
            </p>
          </section>
        ) : null}

        {!error && filteredRequests.length > 0 ? (
          <section className="grid gap-5">
            {filteredRequests.map((request) => (
              <article
                id={`anfrage-${request.id}`}
                key={request.id}
                className="scroll-mt-28 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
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

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ring-1 ${urgencyClass(
                            request.urgency
                          )}`}
                        >
                          {request.urgency || "Normal"}
                        </span>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                          {request.category || "Individuelle Anfrage"}
                        </span>

                        {request.mail_sent ? (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100">
                            Mail gesendet
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-100">
                            Mail nicht bestÃ¤tigt
                          </span>
                        )}
                      </div>

                      <h3 className="text-2xl font-black text-[#071832]">
                        {request.company_name || request.contact_name}
                      </h3>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        Eingegangen am {formatDate(request.created_at)}
                      </p>

                      {request.status_updated_at ? (
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          Status zuletzt geÃ¤ndert am{" "}
                          {formatDate(request.status_updated_at)}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={getMailtoHref(request)}
                        className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
                      >
                        Per Mail antworten
                      </a>

                      <button
                        type="button"
                        disabled
                        title="SpÃ¤terer Ausbauschritt"
                        className="cursor-not-allowed rounded-full border border-slate-200 bg-slate-100 px-5 py-3 text-sm font-black text-slate-400"
                      >
                        Angebot erstellen
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 p-5 xl:grid-cols-[0.68fr_1fr_0.82fr]">
                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Kontaktdaten
                    </p>

                    <div className="grid gap-3 text-sm">
                      <div>
                        <p className="font-black text-[#071832]">Ansprechpartner</p>
                        <p className="text-slate-600">{request.contact_name}</p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">E-Mail</p>
                        <a
                          href={`mailto:${request.email}`}
                          className="break-all text-[#AF1B14] underline-offset-4 hover:underline"
                        >
                          {request.email}
                        </a>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Telefon</p>
                        {request.phone ? (
                          <a
                            href={`tel:${request.phone}`}
                            className="text-[#AF1B14] underline-offset-4 hover:underline"
                          >
                            {request.phone}
                          </a>
                        ) : (
                          <p className="text-slate-600">Nicht angegeben</p>
                        )}
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Firma / Einrichtung</p>
                        <p className="text-slate-600">
                          {request.company_name || "Nicht angegeben"}
                        </p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Kundentyp</p>
                        <p className="text-slate-600">
                          {request.customer_type || "Nicht angegeben"}
                        </p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Quelle</p>
                        <p className="text-slate-600">{request.source}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Anfrage
                    </p>

                    <div className="whitespace-pre-wrap rounded-2xl bg-[#F8FBFD] p-4 text-sm leading-7 text-slate-700 ring-1 ring-slate-200">
                      {request.message}
                    </div>

                    <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                        Mailstatus
                      </p>

                      <p className="mt-2 text-sm font-bold text-slate-700">
                        {request.mail_sent
                          ? "Mail wurde erfolgreich versendet."
                          : "Mailversand nicht bestÃ¤tigt."}
                      </p>

                      {request.mail_error ? (
                        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-900">
                          Mailfehler: {request.mail_error}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <AdminRequestEditor
                    requestId={request.id}
                    initialStatus={request.status}
                    initialInternalNote={request.internal_note}
                  />
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </main>
  );
}

