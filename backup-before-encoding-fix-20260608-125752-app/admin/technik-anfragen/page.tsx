import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type TechInquiryItem = {
  id: string;
  product_id: string | null;
  product_slug: string | null;
  product_title: string;
  category: string | null;
  condition_label: string | null;
  quantity: number;
  price_label: string | null;
  original_price_label: string | null;
  item_note: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type TechInquiry = {
  id: string;
  inquiry_number: string | null;
  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  customer_note: string | null;
  internal_note: string | null;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
  tech_inquiry_items: TechInquiryItem[];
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

function getInquiryTitle(inquiry: TechInquiry) {
  return inquiry.company_name || inquiry.contact_name;
}

async function getInquiries() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      inquiries: [] as TechInquiry[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("tech_inquiries")
    .select(
      `
        *,
        tech_inquiry_items (
          id,
          product_id,
          product_slug,
          product_title,
          category,
          condition_label,
          quantity,
          price_label,
          original_price_label,
          item_note,
          sort_order,
          created_at,
          updated_at
        )
      `
    )
    .order("created_at", { ascending: false })
    .order("sort_order", {
      ascending: true,
      referencedTable: "tech_inquiry_items",
    })
    .limit(200);

  if (error) {
    return {
      inquiries: [] as TechInquiry[],
      error: error.message,
    };
  }

  return {
    inquiries: (data ?? []) as TechInquiry[],
    error: null,
  };
}

async function updateTechInquiry(formData: FormData) {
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
    .from("tech_inquiries")
    .update({
      status,
      internal_note: internalNote || null,
      archived_at: status === "archived" ? new Date().toISOString() : null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/technik-anfragen");
  revalidatePath("/admin");
}

async function archiveTechInquiry(formData: FormData) {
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
    .from("tech_inquiries")
    .update({
      status: "archived",
      archived_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/technik-anfragen");
  revalidatePath("/admin");
}

async function deleteTechInquiry(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Anfrage-ID fehlt.");
  }

  const { error } = await supabaseAdmin.from("tech_inquiries").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/technik-anfragen");
  revalidatePath("/admin");
}

function InquiryItemCard({ item }: { item: TechInquiryItem }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-base font-black text-[#071832]">{item.product_title}</p>

          <p className="mt-1 text-sm text-slate-600">
            {item.category || "Technik"}
            {item.condition_label ? ` Â· ${item.condition_label}` : ""}
          </p>
        </div>

        <div className="rounded-full bg-white px-3 py-1 text-sm font-black text-[#071832] ring-1 ring-slate-200">
          Menge: {item.quantity}
        </div>
      </div>

      {item.price_label || item.original_price_label ? (
        <div className="mt-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-[#AF1B14]">
          {[item.price_label, item.original_price_label].filter(Boolean).join(" Â· ")}
        </div>
      ) : null}

      {item.item_note ? (
        <div className="mt-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900">
          <span className="font-black">Positionshinweis:</span> {item.item_note}
        </div>
      ) : null}
    </div>
  );
}

export default async function AdminTechnikAnfragenPage() {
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
                Technik-Anfragen
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier siehst Du gesammelte Technik-Anfragen von der Ã¶ffentlichen Technik-auf-Lager-Seite.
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
              Technik-Anfragen prÃ¼fen
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/admin" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50">
              ZurÃ¼ck zum Admin
            </Link>

            <Link href="/admin/technik" className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]">
              Technik verwalten
            </Link>

            <Link href="/technik-auf-lager" target="_blank" className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]">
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
              Noch keine Technik-Anfragen vorhanden.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Sobald ein Kunde Technikprodukte sammelt und absendet, erscheinen die VorgÃ¤nge hier.
            </p>
          </section>
        ) : null}

        {!error && inquiries.length > 0 ? (
          <section className="grid gap-5">
            {inquiries.map((inquiry) => (
              <article
                key={inquiry.id}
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
                          {inquiry.tech_inquiry_items.length} Position
                          {inquiry.tech_inquiry_items.length === 1 ? "" : "en"}
                        </span>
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
                          `RÃ¼ckfrage zu Deiner Technik-Anfrage ${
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
                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Kundendaten
                    </p>

                    <div className="grid gap-3 text-sm">
                      <div>
                        <p className="font-black text-[#071832]">Ansprechpartner</p>
                        <p className="text-slate-600">{inquiry.contact_name}</p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Firma / Einrichtung</p>
                        <p className="text-slate-600">
                          {inquiry.company_name || "Nicht angegeben"}
                        </p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">E-Mail</p>
                        <a
                          href={`mailto:${inquiry.email}`}
                          className="break-all text-[#AF1B14] underline-offset-4 hover:underline"
                        >
                          {inquiry.email}
                        </a>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Telefon</p>
                        {inquiry.phone ? (
                          <a
                            href={`tel:${inquiry.phone}`}
                            className="text-[#AF1B14] underline-offset-4 hover:underline"
                          >
                            {inquiry.phone}
                          </a>
                        ) : (
                          <p className="text-slate-600">Nicht angegeben</p>
                        )}
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Kundentyp</p>
                        <p className="text-slate-600">
                          {inquiry.customer_type || "Nicht angegeben"}
                        </p>
                      </div>

                      {inquiry.customer_note ? (
                        <div>
                          <p className="font-black text-[#071832]">Kundenhinweis</p>
                          <p className="whitespace-pre-wrap text-slate-600">
                            {inquiry.customer_note}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Angefragte Technik
                    </p>

                    <div className="grid gap-3">
                      {inquiry.tech_inquiry_items.map((item) => (
                        <InquiryItemCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Bearbeitung
                    </p>

                    <form action={updateTechInquiry} className="grid gap-4">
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
                          rows={7}
                          placeholder="Interne Hinweise, RÃ¼ckfragen, VerfÃ¼gbarkeit..."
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
                      <form action={archiveTechInquiry}>
                        <input type="hidden" name="id" value={inquiry.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
                        >
                          Archivieren
                        </button>
                      </form>

                      <form action={deleteTechInquiry}>
                        <input type="hidden" name="id" value={inquiry.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                        >
                          EndgÃ¼ltig lÃ¶schen
                        </button>
                      </form>

                      <p className="rounded-2xl border border-red-100 bg-white px-4 py-3 text-xs leading-5 text-red-700">
                        FÃ¼r echte Kundenanfragen besser archivieren. LÃ¶schen nur fÃ¼r Tests oder Fehleingaben verwenden.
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

