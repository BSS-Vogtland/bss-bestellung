import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type CashRegisterInquiry = {
  id: string;
  inquiry_number: string | null;

  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  location_text: string | null;

  selected_system_type: string | null;
  industry: string | null;
  usage_location: string | null;
  register_count: string | null;

  existing_system: string | null;
  existing_system_name: string | null;

  tse_status: string | null;
  receipt_printer_needed: string | null;
  customer_display_needed: string | null;
  card_payment_needed: string | null;
  inventory_needed: string | null;
  cloud_access_needed: string | null;
  onsite_setup_needed: string | null;

  gastronomy_features: string[] | null;
  support_needs: string[] | null;

  timeframe: string | null;
  budget_range: string | null;

  customer_message: string | null;
  internal_note: string | null;

  status: string;
  source: string;

  created_at: string;
  updated_at: string;
  archived_at: string | null;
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

function normalizeList(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return [] as string[];
}

function formatList(value: string[] | null) {
  const items = normalizeList(value);

  if (items.length === 0) {
    return "Nicht angegeben";
  }

  return items.join(", ");
}

function displayValue(value: string | null | undefined) {
  if (!value) return "Nicht angegeben";
  return value;
}

function getInquiryTitle(inquiry: CashRegisterInquiry) {
  return inquiry.company_name || inquiry.contact_name;
}

async function getInquiries() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      inquiries: [] as CashRegisterInquiry[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("cash_register_inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) {
    return {
      inquiries: [] as CashRegisterInquiry[],
      error: error.message,
    };
  }

  return {
    inquiries: (data ?? []).map((item) => ({
      ...item,
      gastronomy_features: normalizeList(item.gastronomy_features),
      support_needs: normalizeList(item.support_needs),
    })) as CashRegisterInquiry[],
    error: null,
  };
}

async function updateCashRegisterInquiry(formData: FormData) {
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
    .from("cash_register_inquiries")
    .update({
      status,
      internal_note: internalNote || null,
      archived_at: status === "archived" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/kassen-anfragen");
  revalidatePath("/admin");
}

async function archiveCashRegisterInquiry(formData: FormData) {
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
    .from("cash_register_inquiries")
    .update({
      status: "archived",
      archived_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/kassen-anfragen");
  revalidatePath("/admin");
}

async function deleteCashRegisterInquiry(formData: FormData) {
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
    .from("cash_register_inquiries")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/kassen-anfragen");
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

export default async function AdminKassenAnfragenPage() {
  const { inquiries, error } = await getInquiries();

  const newCount = inquiries.filter((inquiry) => inquiry.status === "new").length;
  const progressCount = inquiries.filter(
    (inquiry) => inquiry.status === "in_progress"
  ).length;
  const doneCount = inquiries.filter((inquiry) => inquiry.status === "done").length;
  const archivedCount = inquiries.filter(
    (inquiry) => inquiry.status === "archived"
  ).length;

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
                Kassen-Anfragen
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier siehst Du strukturierte Kassensystem-Anfragen aus dem
                gefÃ¼hrten Fragebogen der Ã¶ffentlichen Kassensysteme-Seite.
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
              Kassenbedarf prÃ¼fen und bearbeiten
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
              href="/admin/kassensysteme"
              className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
            >
              Kassensysteme verwalten
            </Link>

            <Link
              href="/kassensysteme"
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

        {!error && inquiries.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-[#071832]">
              Noch keine Kassen-Anfragen vorhanden.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Sobald ein Kunde den Kassensysteme-Fragebogen absendet, erscheint der
              Vorgang hier.
            </p>
          </section>
        ) : null}

        {!error && inquiries.length > 0 ? (
          <section className="grid gap-5">
            {inquiries.map((inquiry) => (
              <article
                key={inquiry.id}
                id={`kassen-anfrage-${inquiry.id}`}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-200 bg-[#F8FBFD] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="mb-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${statusClass(
                            inquiry.status
                          )}`}
                        >
                          {statusLabel(inquiry.status)}
                        </span>

                        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                          {displayValue(inquiry.selected_system_type)}
                        </span>

                        {inquiry.industry ? (
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                            {inquiry.industry}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="text-2xl font-black text-[#071832]">
                        {inquiry.inquiry_number || "Ohne Nummer"} Â·{" "}
                        {getInquiryTitle(inquiry)}
                      </h3>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        Eingegangen am {formatDate(inquiry.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`mailto:${inquiry.email}?subject=${encodeURIComponent(
                          `RÃ¼ckfrage zu Deiner Kassensystem-Anfrage ${
                            inquiry.inquiry_number || ""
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
                        ["Ansprechpartner", inquiry.contact_name],
                        ["Firma / Einrichtung", displayValue(inquiry.company_name)],
                        ["Kundentyp", displayValue(inquiry.customer_type)],
                        ["E-Mail", inquiry.email],
                        ["Telefon", displayValue(inquiry.phone)],
                        ["Ort / Region", displayValue(inquiry.location_text)],
                      ]}
                    />

                    {inquiry.customer_message ? (
                      <section className="rounded-[1.5rem] border border-blue-100 bg-blue-50 p-4">
                        <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-blue-700">
                          Nachricht / Besonderheiten
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-blue-950">
                          {inquiry.customer_message}
                        </p>
                      </section>
                    ) : null}
                  </div>

                  <div className="grid gap-5">
                    <DetailBlock
                      title="Grundbedarf"
                      rows={[
                        ["Kassenart", displayValue(inquiry.selected_system_type)],
                        ["Branche", displayValue(inquiry.industry)],
                        ["Einsatzort", displayValue(inquiry.usage_location)],
                        ["Anzahl KassenplÃ¤tze", displayValue(inquiry.register_count)],
                        ["Zeitrahmen", displayValue(inquiry.timeframe)],
                        ["Budgetrahmen", displayValue(inquiry.budget_range)],
                      ]}
                    />

                    <DetailBlock
                      title="Bestehende Situation"
                      rows={[
                        ["Bestehendes Kassensystem", displayValue(inquiry.existing_system)],
                        ["Systemname", displayValue(inquiry.existing_system_name)],
                      ]}
                    />

                    <DetailBlock
                      title="Technische Anforderungen"
                      rows={[
                        ["TSE vorhanden?", displayValue(inquiry.tse_status)],
                        ["Bondrucker nÃ¶tig?", displayValue(inquiry.receipt_printer_needed)],
                        [
                          "Kundendisplay nÃ¶tig?",
                          displayValue(inquiry.customer_display_needed),
                        ],
                        ["Kartenzahlung", displayValue(inquiry.card_payment_needed)],
                        [
                          "Warenwirtschaft / Lager",
                          displayValue(inquiry.inventory_needed),
                        ],
                        ["Cloud-/Online-Zugriff", displayValue(inquiry.cloud_access_needed)],
                        ["Einrichtung vor Ort", displayValue(inquiry.onsite_setup_needed)],
                      ]}
                    />

                    <DetailBlock
                      title="Funktionen & Support"
                      rows={[
                        ["Gastronomie-Funktionen", formatList(inquiry.gastronomy_features)],
                        ["Supportbedarf", formatList(inquiry.support_needs)],
                      ]}
                    />
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Bearbeitung
                    </p>

                    <form action={updateCashRegisterInquiry} className="grid gap-4">
                      <input type="hidden" name="id" value={inquiry.id} />

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                          Status
                        </span>
                        <select
                          name="status"
                          defaultValue={inquiry.status}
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
                          defaultValue={inquiry.internal_note ?? ""}
                          rows={10}
                          placeholder="Interne Hinweise, RÃ¼ckfragen, Empfehlung, nÃ¤chster Schritt..."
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
                      <form action={archiveCashRegisterInquiry}>
                        <input type="hidden" name="id" value={inquiry.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
                        >
                          Archivieren
                        </button>
                      </form>

                      <form action={deleteCashRegisterInquiry}>
                        <input type="hidden" name="id" value={inquiry.id} />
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

