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

type TechInquiryDashboardRow = {
  id: string;
  inquiry_number: string | null;
  company_name: string | null;
  contact_name: string;
  status: string;
  created_at: string;
};

type TechProductDashboardRow = {
  id: string;
  title: string;
  availability_status: string;
  is_active: boolean;
};

type CashRegisterInquiryDashboardRow = {
  id: string;
  inquiry_number: string | null;
  company_name: string | null;
  contact_name: string;
  selected_system_type: string | null;
  industry: string | null;
  status: string;
  created_at: string;
};

type CashRegisterBrandDashboardRow = {
  id: string;
  name: string;
  is_active: boolean;
};

type CashRegisterSystemTypeDashboardRow = {
  id: string;
  title: string;
  is_active: boolean;
};

type TechnicianServiceRequestDashboardRow = {
  id: string;
  request_number: string | null;
  company_name: string | null;
  contact_name: string;
  selected_topic: string | null;
  urgency: string | null;
  status: string;
  created_at: string;
};

type TechnicianServiceTopicDashboardRow = {
  id: string;
  title: string;
  is_active: boolean;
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
  if (status === "in_progress") {
    return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
  }
  if (status === "exported") {
    return "bg-purple-50 text-purple-700 ring-1 ring-purple-100";
  }
  if (status === "done") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  }
  if (status === "archived") {
    return "bg-slate-100 text-slate-600 ring-1 ring-slate-200";
  }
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

async function getDashboardData() {
  const fallback = {
    requests: [] as DashboardRequest[],
    classicOrders: [] as ClassicOrderDashboardRow[],
    techInquiries: [] as TechInquiryDashboardRow[],
    techProducts: [] as TechProductDashboardRow[],
    cashRegisterInquiries: [] as CashRegisterInquiryDashboardRow[],
    cashRegisterBrands: [] as CashRegisterBrandDashboardRow[],
    cashRegisterSystemTypes: [] as CashRegisterSystemTypeDashboardRow[],
    technicianServiceRequests: [] as TechnicianServiceRequestDashboardRow[],
    technicianServiceTopics: [] as TechnicianServiceTopicDashboardRow[],
    error: null as string | null,
  };

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      ...fallback,
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const [
    { data: requestsData, error: requestsError },
    { data: classicOrdersData, error: classicOrdersError },
    { data: techInquiriesData, error: techInquiriesError },
    { data: techProductsData, error: techProductsError },
    { data: cashRegisterInquiriesData, error: cashRegisterInquiriesError },
    { data: cashRegisterBrandsData, error: cashRegisterBrandsError },
    { data: cashRegisterSystemTypesData, error: cashRegisterSystemTypesError },
    { data: technicianServiceRequestsData, error: technicianServiceRequestsError },
    { data: technicianServiceTopicsData, error: technicianServiceTopicsError },
  ] = await Promise.all([
    supabaseAdmin
      .from("individual_requests")
      .select(
        "id, contact_name, company_name, category, urgency, status, mail_error, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(300),

    supabaseAdmin
      .from("classic_orders")
      .select(
        "id, order_number, company_name, contact_name, status, export_status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),

    supabaseAdmin
      .from("tech_inquiries")
      .select("id, inquiry_number, company_name, contact_name, status, created_at")
      .order("created_at", { ascending: false })
      .limit(100),

    supabaseAdmin
      .from("tech_products")
      .select("id, title, availability_status, is_active")
      .order("sort_order", { ascending: true })
      .limit(200),

    supabaseAdmin
      .from("cash_register_inquiries")
      .select(
        "id, inquiry_number, company_name, contact_name, selected_system_type, industry, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),

    supabaseAdmin
      .from("cash_register_brands")
      .select("id, name, is_active")
      .order("sort_order", { ascending: true })
      .limit(100),

    supabaseAdmin
      .from("cash_register_system_types")
      .select("id, title, is_active")
      .order("sort_order", { ascending: true })
      .limit(100),

    supabaseAdmin
      .from("technician_service_requests")
      .select(
        "id, request_number, company_name, contact_name, selected_topic, urgency, status, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100),

    supabaseAdmin
      .from("technician_service_topics")
      .select("id, title, is_active")
      .order("sort_order", { ascending: true })
      .limit(100),
  ]);

  const errors = [
    requestsError?.message,
    classicOrdersError?.message,
    techInquiriesError?.message,
    techProductsError?.message,
    cashRegisterInquiriesError?.message,
    cashRegisterBrandsError?.message,
    cashRegisterSystemTypesError?.message,
    technicianServiceRequestsError?.message,
    technicianServiceTopicsError?.message,
  ]
    .filter(Boolean)
    .join(" | ");

  return {
    requests: (requestsData ?? []) as DashboardRequest[],
    classicOrders: (classicOrdersData ?? []) as ClassicOrderDashboardRow[],
    techInquiries: (techInquiriesData ?? []) as TechInquiryDashboardRow[],
    techProducts: (techProductsData ?? []) as TechProductDashboardRow[],
    cashRegisterInquiries:
      (cashRegisterInquiriesData ?? []) as CashRegisterInquiryDashboardRow[],
    cashRegisterBrands:
      (cashRegisterBrandsData ?? []) as CashRegisterBrandDashboardRow[],
    cashRegisterSystemTypes:
      (cashRegisterSystemTypesData ?? []) as CashRegisterSystemTypeDashboardRow[],
    technicianServiceRequests:
      (technicianServiceRequestsData ?? []) as TechnicianServiceRequestDashboardRow[],
    technicianServiceTopics:
      (technicianServiceTopicsData ?? []) as TechnicianServiceTopicDashboardRow[],
    error: errors || null,
  };
}

export default async function AdminPage() {
  const {
    requests,
    classicOrders,
    techInquiries,
    techProducts,
    cashRegisterInquiries,
    cashRegisterBrands,
    cashRegisterSystemTypes,
    technicianServiceRequests,
    technicianServiceTopics,
    error,
  } = await getDashboardData();

  const totalRequests = requests.length;
  const newRequests = requests.filter((request) => request.status === "new").length;

  const newClassicOrders = classicOrders.filter(
    (order) => order.status === "new"
  ).length;
  const notExportedClassicOrders = classicOrders.filter(
    (order) => order.export_status !== "exported"
  ).length;

  const newTechInquiries = techInquiries.filter(
    (inquiry) => inquiry.status === "new"
  ).length;
  const availableTechProducts = techProducts.filter(
    (product) => product.is_active && product.availability_status === "available"
  ).length;

  const newCashRegisterInquiries = cashRegisterInquiries.filter(
    (inquiry) => inquiry.status === "new"
  ).length;
  const openCashRegisterInquiries = cashRegisterInquiries.filter((inquiry) =>
    ["new", "in_progress"].includes(inquiry.status)
  ).length;
  const activeCashRegisterBrands = cashRegisterBrands.filter(
    (brand) => brand.is_active
  ).length;
  const activeCashRegisterSystemTypes = cashRegisterSystemTypes.filter(
    (systemType) => systemType.is_active
  ).length;

  const newTechnicianRequests = technicianServiceRequests.filter(
    (request) => request.status === "new"
  ).length;
  const openTechnicianRequests = technicianServiceRequests.filter((request) =>
    ["new", "in_progress"].includes(request.status)
  ).length;
  const urgentTechnicianRequests = technicianServiceRequests.filter((request) => {
    const normalized = (request.urgency || "").toLowerCase();
    return normalized.includes("dringend") || normalized.includes("ausfall");
  }).length;
  const activeTechnicianTopics = technicianServiceTopics.filter(
    (topic) => topic.is_active
  ).length;

  const latestClassicOrders = classicOrders.slice(0, 4);
  const latestTechInquiries = techInquiries.slice(0, 4);
  const latestCashRegisterInquiries = cashRegisterInquiries.slice(0, 4);
  const latestTechnicianRequests = technicianServiceRequests.slice(0, 4);
  const latestRequests = requests.slice(0, 5);

  const statCards = [
    {
      label: "Neue Anfragen",
      value: newRequests,
      href: "/admin/anfragen?filter=new",
      description: "individuell",
      className: "border-slate-200 bg-white text-[#071832]",
    },
    {
      label: "Klassiker neu",
      value: newClassicOrders,
      href: "/admin/klassiker-bestellungen",
      description: "Sammelanfragen",
      className: "border-red-100 bg-red-50 text-red-800",
    },
    {
      label: "Nicht exportiert",
      value: notExportedClassicOrders,
      href: "/admin/klassiker-bestellungen",
      description: "fÃ¼r Warenwirtschaft",
      className: "border-amber-100 bg-amber-50 text-amber-800",
    },
    {
      label: "Technik neu",
      value: newTechInquiries,
      href: "/admin/technik-anfragen",
      description: "neue Technik-Anfragen",
      className: "border-blue-100 bg-blue-50 text-blue-800",
    },
    {
      label: "Kassen neu",
      value: newCashRegisterInquiries,
      href: "/admin/kassen-anfragen",
      description: "neue Kassen-Anfragen",
      className: "border-purple-100 bg-purple-50 text-purple-800",
    },
    {
      label: "Techniker neu",
      value: newTechnicianRequests,
      href: "/admin/techniker-anfragen",
      description: "neue Service-Anfragen",
      className: "border-orange-100 bg-orange-50 text-orange-800",
    },
    {
      label: "Techniker dringend",
      value: urgentTechnicianRequests,
      href: "/admin/techniker-anfragen",
      description: "dringend / Ausfall",
      className: "border-red-100 bg-red-50 text-red-800",
    },
    {
      label: "Kassen offen",
      value: openCashRegisterInquiries,
      href: "/admin/kassen-anfragen",
      description: "offen / in Bearbeitung",
      className: "border-indigo-100 bg-indigo-50 text-indigo-800",
    },
  ];

  const adminCards = [
    {
      title: "Website-Inhalte bearbeiten",
      description:
        "Texte, Hero-Bereiche, Leistungs-Karten, Klassiker und Technik-Inhalte pflegen.",
      href: "/admin/website-content",
      badge: "Aktiv",
      buttonLabel: "Inhalte Ã¶ffnen",
    },
    {
      title: "Partner verwalten",
      description:
        "Partnerlogos fÃ¼r den laufenden Partner-Banner auf der Startseite hinzufÃ¼gen, sortieren, deaktivieren oder lÃ¶schen.",
      href: "/admin/partner",
      badge: "Startseite",
      buttonLabel: "Partner Ã¶ffnen",
    },
    {
      title: "Klassiker verwalten",
      description:
        "Klassiker-Produkte, Bilder, Eigenschaften, Preisstaffeln und WaWi-Exportdaten pflegen.",
      href: "/admin/klassiker",
      badge: "Produkte",
      buttonLabel: "Klassiker Ã¶ffnen",
    },
    {
      title: "Klassiker-Bestellungen",
      description:
        "Sammelanfragen aus dem Klassiker-Bereich prÃ¼fen, Status setzen und CSV fÃ¼r Warenwirtschaft exportieren.",
      href: "/admin/klassiker-bestellungen",
      badge: "WaWi-Export",
      buttonLabel: "Bestellungen Ã¶ffnen",
    },
    {
      title: "Technik verwalten",
      description:
        "Technikprodukte, Preise, Bilder, Ausstattung, VerfÃ¼gbarkeit und Zusatzleistungen pflegen.",
      href: "/admin/technik",
      badge: "Technik",
      buttonLabel: "Technik Ã¶ffnen",
    },
    {
      title: "Technik-Anfragen",
      description:
        "Gesammelte Technik-Anfragen prÃ¼fen, Status setzen, Notizen speichern, archivieren oder lÃ¶schen.",
      href: "/admin/technik-anfragen",
      badge: "Anfragen",
      buttonLabel: "Technik-Anfragen Ã¶ffnen",
    },
    {
      title: "Kassensysteme verwalten",
      description:
        "Kassenmarken, Logos, Kassenarten, Highlights und Ã¶ffentliche Inhalte fÃ¼r die Kassensysteme-Seite pflegen.",
      href: "/admin/kassensysteme",
      badge: "Kassen",
      buttonLabel: "Kassensysteme Ã¶ffnen",
    },
    {
      title: "Kassen-Anfragen",
      description:
        "Strukturierte Kassensystem-Anfragen aus dem gefÃ¼hrten Fragebogen prÃ¼fen und bearbeiten.",
      href: "/admin/kassen-anfragen",
      badge: "Beratung",
      buttonLabel: "Kassen-Anfragen Ã¶ffnen",
    },
    {
      title: "Techniker-Service verwalten",
      description:
        "Service-Themen, Beispiele, Sortierung und Sichtbarkeit fÃ¼r die Techniker-Service-Seite pflegen.",
      href: "/admin/techniker-service",
      badge: "Service",
      buttonLabel: "Techniker-Service Ã¶ffnen",
    },
    {
      title: "Techniker-Anfragen",
      description:
        "Service-Anfragen inklusive GerÃ¤tedaten, Problembeschreibung, Dringlichkeit und Uploads bearbeiten.",
      href: "/admin/techniker-anfragen",
      badge: "Support",
      buttonLabel: "Techniker-Anfragen Ã¶ffnen",
    },
    {
      title: "Alle Anfragen",
      description:
        "Alle eingegangenen individuellen Bestellungen und Kundenanfragen anzeigen.",
      href: "/admin/anfragen",
      badge: "Backend",
      buttonLabel: "Anfragen Ã¶ffnen",
    },
    {
      title: "Ã–ffentliche Website prÃ¼fen",
      description:
        "Startseite in einem neuen Tab Ã¶ffnen und Ã„nderungen direkt im Live-Layout kontrollieren.",
      href: "/",
      badge: "Website",
      buttonLabel: "Website Ã¶ffnen",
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
                Hier steuerst Du die neue BSS-Bestellung.de-Website. Aktuell
                verwaltest Du Inhalte, Partner, Klassiker, Technikprodukte,
                Kassensysteme, Techniker-Service, Kundenanfragen, Status, Notizen
                und Exportvorbereitung.
              </p>

              {error ? (
                <div className="mt-6 rounded-2xl border border-red-300/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-100">
                  {error}
                </div>
              ) : null}
            </div>

            <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
              <p className="text-sm font-bold text-blue-100">GesamtÃ¼bersicht</p>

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
                  <p className="text-4xl font-black">{techInquiries.length}</p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    Technik-Anfragen insgesamt
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-4xl font-black">
                    {cashRegisterInquiries.length}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    Kassen-Anfragen insgesamt
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-4xl font-black">
                    {technicianServiceRequests.length}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    Techniker-Anfragen insgesamt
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
                VorgÃ¤nge auf einen Blick
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin/techniker-anfragen"
                className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Techniker-Anfragen
              </Link>

              <Link
                href="/admin/kassen-anfragen"
                className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
              >
                Kassen-Anfragen
              </Link>

              <Link
                href="/admin/technik-anfragen"
                className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
              >
                Technik-Anfragen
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

          <div className="grid gap-6">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                    Techniker-Service
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-[#071832]">
                    Letzte Techniker-Anfragen
                  </h2>
                </div>

                <Link
                  href="/admin/techniker-anfragen"
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
                >
                  Alle
                </Link>
              </div>

              {latestTechnicianRequests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm text-slate-600">
                  Noch keine Techniker-Anfragen vorhanden.
                </div>
              ) : (
                <div className="grid gap-3">
                  {latestTechnicianRequests.map((request) => (
                    <Link
                      key={request.id}
                      href="/admin/techniker-anfragen"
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
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-black ${urgencyClass(
                              request.urgency
                            )}`}
                          >
                            {request.urgency}
                          </span>
                        ) : null}
                      </div>

                      <p className="font-black text-[#071832]">
                        {request.request_number || "Ohne Nummer"} Â·{" "}
                        {request.company_name || request.contact_name}
                      </p>

                      <p className="mt-1 text-sm text-slate-600">
                        {request.selected_topic || "Techniker-Service-Anfrage"}
                      </p>

                      <p className="mt-2 text-xs font-semibold text-slate-500">
                        {formatDate(request.created_at)}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                    Service-Modul
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-[#071832]">
                    Modulstatus
                  </h2>
                </div>

                <Link
                  href="/admin/techniker-service"
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
                >
                  Verwalten
                </Link>
              </div>

              <div className="grid gap-3">
                <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
                  <p className="text-sm font-black text-orange-800">
                    Aktive Service-Themen: {activeTechnicianTopics}
                  </p>
                </div>

                <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
                  <p className="text-sm font-black text-red-800">
                    Dringende Techniker-Anfragen: {urgentTechnicianRequests}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
                  <p className="text-sm font-black text-[#071832]">
                    Offene Techniker-Anfragen: {openTechnicianRequests}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pflege erfolgt unter â€žTechniker-Serviceâ€œ und â€žTechniker-Anfragenâ€œ.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                  Kassensysteme
                </p>
                <h2 className="mt-1 text-2xl font-black text-[#071832]">
                  Letzte Kassen-Anfragen
                </h2>
              </div>

              <Link
                href="/admin/kassen-anfragen"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
              >
                Alle
              </Link>
            </div>

            {latestCashRegisterInquiries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm text-slate-600">
                Noch keine Kassen-Anfragen vorhanden.
              </div>
            ) : (
              <div className="grid gap-3">
                {latestCashRegisterInquiries.map((inquiry) => (
                  <Link
                    key={inquiry.id}
                    href="/admin/kassen-anfragen"
                    className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4 transition hover:border-[#AF1B14] hover:bg-white"
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(
                          inquiry.status
                        )}`}
                      >
                        {statusLabel(inquiry.status)}
                      </span>

                      {inquiry.selected_system_type ? (
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                          {inquiry.selected_system_type}
                        </span>
                      ) : null}
                    </div>

                    <p className="font-black text-[#071832]">
                      {inquiry.inquiry_number || "Ohne Nummer"} Â·{" "}
                      {inquiry.company_name || inquiry.contact_name}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {inquiry.industry || "Kassensystem-Anfrage"}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-500">
                      {formatDate(inquiry.created_at)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                  Kassenmodul
                </p>
                <h2 className="mt-1 text-2xl font-black text-[#071832]">
                  Modulstatus
                </h2>
              </div>

              <Link
                href="/admin/kassensysteme"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
              >
                Verwalten
              </Link>
            </div>

            <div className="grid gap-3">
              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
                <p className="text-sm font-black text-purple-800">
                  Aktive Kassenmarken: {activeCashRegisterBrands}
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
                <p className="text-sm font-black text-indigo-800">
                  Aktive Kassenarten: {activeCashRegisterSystemTypes}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
                <p className="text-sm font-black text-[#071832]">
                  Offene Kassen-Anfragen: {openCashRegisterInquiries}
                </p>
              </div>
            </div>
          </section>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Technik
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#071832]">
                Letzte Technik-Anfragen
              </h2>
            </div>

            <Link
              href="/admin/technik-anfragen"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-black text-[#071832] transition hover:bg-slate-50"
            >
              Alle
            </Link>
          </div>

          {latestTechInquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] p-5 text-sm text-slate-600">
              Noch keine Technik-Anfragen vorhanden.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {latestTechInquiries.map((inquiry) => (
                <Link
                  key={inquiry.id}
                  href="/admin/technik-anfragen"
                  className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4 transition hover:border-[#AF1B14] hover:bg-white"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-black ${statusClass(
                        inquiry.status
                      )}`}
                    >
                      {statusLabel(inquiry.status)}
                    </span>
                  </div>

                  <p className="font-black text-[#071832]">
                    {inquiry.inquiry_number || "Ohne Nummer"} Â·{" "}
                    {inquiry.company_name || inquiry.contact_name}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    {formatDate(inquiry.created_at)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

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
            <div className="grid gap-3 md:grid-cols-2">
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
                    {order.order_number || "Ohne Nummer"} Â·{" "}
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

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Neueste VorgÃ¤nge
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
      </div>
    </main>
  );
}

