import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type DashboardRequest = {
  id: string;
  contact_name: string;
  company_name: string | null;
  category: string | null;
  urgency: string | null;
  status: string;
  mail_error: string | null;
  created_at: string;
};

type ClassicOrderDashboardRow = {
  id: string;
  order_number: string | null;
  company_name: string | null;
  contact_name: string;
  status: string;
  export_status: string;
  created_at: string;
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

function formatDate(value: string) {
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
  if (status === "exported") return "Exportiert";
  if (status === "done") return "Erledigt";
  if (status === "archived") return "Archiviert";
  return status;
}

function statusClass(status: string) {
  if (status === "new") return "bg-[#071832] text-white";
  if (status === "in_progress") return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
  if (status === "exported") return "bg-purple-50 text-purple-700 ring-1 ring-purple-100";
  if (status === "done") return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  if (status === "archived") return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
}

async function getDashboardData() {
  const fallback = {
    requests: [] as DashboardRequest[],
    classicOrders: [] as ClassicOrderDashboardRow[],
    error: null as string | null,
  };

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      ...fallback,
      error:
        "Supabase ist nicht vollständig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prüfen.",
    };
  }

  const { data: requestsData, error: requestsError } = await supabaseAdmin
    .from("individual_requests")
    .select("id, contact_name, company_name, category, urgency, status, mail_error, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  const { data: classicOrdersData, error: classicOrdersError } = await supabaseAdmin
    .from("classic_orders")
    .select("id, order_number, company_name, contact_name, status, export_status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const errors = [requestsError?.message, classicOrdersError?.message]
    .filter(Boolean)
    .join(" | ");

  return {
    requests: (requestsData ?? []) as DashboardRequest[],
    classicOrders: (classicOrdersData ?? []) as ClassicOrderDashboardRow[],
    error: errors || null,
  };
}

export default async function AdminPage() {
  const { requests, classicOrders, error } = await getDashboardData();

  const totalRequests = requests.length;
  const newRequests = requests.filter((request) => request.status === "new").length;
  const inProgressRequests = requests.filter(
    (request) => request.status === "in_progress"
  ).length;
  const doneRequests = requests.filter((request) => request.status === "done").length;
  const mailErrors = requests.filter((request) => request.mail_error).length;

  const newClassicOrders = classicOrders.filter((order) => order.status === "new").length;
  const openClassicOrders = classicOrders.filter((order) =>
    ["new", "in_progress"].includes(order.status)
  ).length;
  const notExportedClassicOrders = classicOrders.filter(
    (order) => order.export_status !== "exported"
  ).length;
  const latestClassicOrders = classicOrders.slice(0, 4);
  const latestRequests = requests.slice(0, 5);

  const statCards = [
    {
      label: "Neue Anfragen",
      value: newRequests,
      href: "/admin/anfragen?filter=new",
      description: "noch nicht bearbeitet",
      className: "border-slate-200 bg-white text-[#071832]",
    },
    {
      label: "Klassiker neu",
      value: newClassicOrders,
      href: "/admin/klassiker-bestellungen",
      description: "neue Sammelanfragen",
      className: "border-red-100 bg-red-50 text-red-800",
    },
    {
      label: "Klassiker offen",
      value: openClassicOrders,
      href: "/admin/klassiker-bestellungen",
      description: "offen / in Bearbeitung",
      className: "border-blue-100 bg-blue-50 text-blue-800",
    },
    {
      label: "Nicht exportiert",
      value: notExportedClassicOrders,
      href: "/admin/klassiker-bestellungen",
      description: "für Warenwirtschaft",
      className: "border-amber-100 bg-amber-50 text-amber-800",
    },
  ];

  const adminCards = [
    {
      title: "Website-Inhalte bearbeiten",
      description:
        "Texte, Hero-Bereiche, Leistungs-Karten, Klassiker und Technik-Inhalte pflegen.",
      href: "/admin/website-content",
      badge: "Aktiv",
      buttonLabel: "Inhalte öffnen",
    },
    {
      title: "Partner verwalten",
      description:
        "Partnerlogos für den laufenden Partner-Banner auf der Startseite hinzufügen, sortieren, deaktivieren oder löschen.",
      href: "/admin/partner",
      badge: "Startseite",
      buttonLabel: "Partner öffnen",
    },
    {
      title: "Klassiker verwalten",
      description:
        "Klassiker-Produkte, Bilder, Eigenschaften und Preisstaffeln für die öffentliche Seite pflegen.",
      href: "/admin/klassiker",
      badge: "Produkte",
      buttonLabel: "Klassiker öffnen",
    },
    {
      title: "Klassiker-Bestellungen",
      description:
        "Sammelanfragen aus dem Klassiker-Bereich prüfen, Status setzen und CSV für Warenwirtschaft exportieren.",
      href: "/admin/klassiker-bestellungen",
      badge: "Wawi-Export",
      buttonLabel: "Bestellungen öffnen",
    },
    {
      title: "Alle Anfragen",
      description:
        "Alle eingegangenen individuellen Bestellungen und Kundenanfragen anzeigen.",
      href: "/admin/anfragen",
      badge: "Backend",
      buttonLabel: "Anfragen öffnen",
    },
    {
      title: "Neue Anfragen",
      description:
        "Direkt zu den noch unbearbeiteten Anfragen springen und diese abarbeiten.",
      href: "/admin/anfragen?filter=new",
      badge: "Filter",
      buttonLabel: "Neue öffnen",
    },
    {
      title: "Öffentliche Website prüfen",
      description:
        "Startseite in einem neuen Tab öffnen und Änderungen direkt im Live-Layout kontrollieren.",
      href: "/",
      badge: "Website",
      buttonLabel: "Website öffnen",
      external: true,
    },
  ];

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
                Website-Verwaltung
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier steuerst Du die neue BSS-Bestellung.de-Website. Aktuell verwaltest
                Du Website-Inhalte, Partner, Klassiker-Produkte, Klassiker-Bestellungen,
                Kundenanfragen, Status, Notizen und Exportvorbereitung.
              </p>

              {error ? (
                <div className="mt-6 rounded-2xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-100">
                  {error}
                </div>
              ) : null}
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
              <p className="text-sm font-bold text-blue-100">Gesamtübersicht</p>

              <div className="mt-4 grid gap-3">
                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-4xl font-black">{totalRequests}</p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    individuelle Anfragen insgesamt
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-4xl font-black">{classicOrders.length}</p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    Klassiker-Bestellungen insgesamt
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-sm font-black">Admin geschützt</p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    Der Bereich ist über Basic Auth abgesichert.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Live-Zahlen
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Vorgänge auf einen Blick
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/klassiker-bestellungen"
                className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Klassiker-Bestellungen
              </Link>

              <Link
                href="/admin/anfragen"
                className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
              >
                Alle Anfragen öffnen
              </Link>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => (
              <Link
                key={card.href + card.label}
                href={card.href}
                className={`rounded-[2rem] border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200 ${card.className}`}
              >
                <p className="text-xs font-black uppercase tracking-[0.18em] opacity-70">
                  {card.label}
                </p>
                <p className="mt-3 text-5xl font-black">{card.value}</p>
                <p className="mt-2 text-sm font-semibold opacity-75">
                  {card.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="mb-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Schnellzugriff
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Aktive Admin-Bereiche
              </h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {adminCards.map((card) => (
                <article
                  key={card.href}
                  className="flex min-h-[240px] flex-col justify-between rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#AF1B14]">
                      {card.badge}
                    </span>

                    <h3 className="mt-4 text-xl font-black leading-tight text-[#071832]">
                      {card.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {card.description}
                    </p>
                  </div>

                  <Link
                    href={card.href}
                    target={card.external ? "_blank" : undefined}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                  >
                    {card.buttonLabel}
                  </Link>
                </article>
              ))}
            </div>
          </div>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                  Klassiker
                </p>
                <h2 className="mt-1 text-2xl font-black text-[#071832]">
                  Letzte Klassiker-Bestellungen
                </h2>
              </div>

              <Link
                href="/admin/klassiker-bestellungen"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
              >
                Alle
              </Link>
            </div>

            {latestClassicOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm text-slate-600">
                Noch keine Klassiker-Bestellungen vorhanden.
              </div>
            ) : (
              <div className="grid gap-3">
                {latestClassicOrders.map((order) => (
                  <Link
                    key={order.id}
                    href="/admin/klassiker-bestellungen"
                    className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4 transition hover:border-[#AF1B14] hover:bg-white"
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(
                          order.status
                        )}`}
                      >
                        {statusLabel(order.status)}
                      </span>

                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                        {order.export_status === "exported"
                          ? "Exportiert"
                          : "Nicht exportiert"}
                      </span>
                    </div>

                    <p className="font-black text-[#071832]">
                      {order.order_number || "Ohne Nummer"} ·{" "}
                      {order.company_name || order.contact_name}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      {formatDate(order.created_at)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Neueste Vorgänge
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Letzte individuelle Anfragen
              </h2>
            </div>

            <Link
              href="/admin/anfragen"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
            >
              Alle
            </Link>
          </div>

          {latestRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm text-slate-600">
              Noch keine individuellen Anfragen vorhanden.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {latestRequests.map((request) => (
                <Link
                  key={request.id}
                  href={`/admin/anfragen?filter=${request.status}#anfrage-${request.id}`}
                  className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4 transition hover:border-[#AF1B14] hover:bg-white"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(
                        request.status
                      )}`}
                    >
                      {statusLabel(request.status)}
                    </span>

                    {request.urgency ? (
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                        {request.urgency}
                      </span>
                    ) : null}
                  </div>

                  <p className="font-black text-[#071832]">
                    {request.company_name || request.contact_name}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {request.category || "Individuelle Anfrage"}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    {formatDate(request.created_at)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Später vorbereitet
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Nächste Backend-Module
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Diese Bereiche sind noch nicht aktiv, aber als nächste Ausbaustufen sinnvoll.
              So bleibt die Struktur von Anfang an sauber und erweiterbar.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Angebote",
                description:
                  "Später aus einer Anfrage direkt ein Angebot erstellen und per Mail versenden.",
              },
              {
                title: "Bestellungen",
                description:
                  "Später Kundenbestellungen, Nachkäufe und interne Abwicklung verwalten.",
              },
              {
                title: "Kundenbereich",
                description:
                  "Später Kundenkonten, wiederkehrende Bestellungen und Portal-Funktionen anbinden.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[1.5rem] border border-dashed border-slate-300 bg-[#F8FBFD] p-5"
              >
                <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-slate-600">
                  geplant
                </span>

                <h3 className="mt-4 text-lg font-black text-[#071832]">{card.title}</h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}