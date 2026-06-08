import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type WebsitePartner = {
  id: string;
  name: string;
  logo_url: string | null;
  href: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

const PARTNER_LOGO_BUCKET = "website-partner-logos";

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

function parseSortOrder(value: FormDataEntryValue | null) {
  const parsed = Number(clean(value));

  if (Number.isNaN(parsed)) {
    return 100;
  }

  return parsed;
}

function sanitizeFileName(value: string) {
  const cleaned = value
    .toLowerCase()
    .replaceAll("Ã¤", "ae")
    .replaceAll("Ã¶", "oe")
    .replaceAll("Ã¼", "ue")
    .replaceAll("ÃŸ", "ss")
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || "partner-logo";
}

function getFileExtension(fileName: string, fileType: string) {
  const existingExtension = fileName.split(".").pop();

  if (existingExtension && existingExtension !== fileName) {
    return existingExtension.toLowerCase();
  }

  if (fileType === "image/png") return "png";
  if (fileType === "image/jpeg") return "jpg";
  if (fileType === "image/webp") return "webp";
  if (fileType === "image/svg+xml") return "svg";

  return "png";
}

async function uploadPartnerLogo({
  supabaseAdmin,
  file,
  partnerName,
}: {
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
  file: File;
  partnerName: string;
}) {
  if (!file || file.size <= 0) {
    return null;
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Bitte nur PNG, JPG, WEBP oder SVG hochladen.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Das Logo darf maximal 5 MB groÃŸ sein.");
  }

  const extension = getFileExtension(file.name, file.type);
  const safePartnerName = sanitizeFileName(partnerName);
  const timestamp = Date.now();
  const path = `${safePartnerName}/${timestamp}-${sanitizeFileName(file.name)}.${
    sanitizeFileName(file.name).endsWith(`.${extension}`) ? "" : extension
  }`.replace(/\.$/, "");

  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(PARTNER_LOGO_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabaseAdmin.storage
    .from(PARTNER_LOGO_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

async function getPartners() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      partners: [] as WebsitePartner[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("website_partners")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    return {
      partners: [] as WebsitePartner[],
      error: error.message,
    };
  }

  return {
    partners: (data ?? []) as WebsitePartner[],
    error: null,
  };
}

async function createPartner(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const name = clean(formData.get("name"));
  const manualLogoUrl = clean(formData.get("logo_url"));
  const href = clean(formData.get("href"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const logoFile = formData.get("logo_file");

  if (!name) {
    throw new Error("Name fehlt.");
  }

  let uploadedLogoUrl: string | null = null;

  if (logoFile instanceof File && logoFile.size > 0) {
    uploadedLogoUrl = await uploadPartnerLogo({
      supabaseAdmin,
      file: logoFile,
      partnerName: name,
    });
  }

  const { error } = await supabaseAdmin.from("website_partners").insert({
    name,
    logo_url: uploadedLogoUrl || manualLogoUrl || null,
    href: href || null,
    sort_order: sortOrder,
    is_active: isActive,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/partner");
}

async function updatePartner(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const name = clean(formData.get("name"));
  const manualLogoUrl = clean(formData.get("logo_url"));
  const href = clean(formData.get("href"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const logoFile = formData.get("logo_file");

  if (!id) {
    throw new Error("Partner-ID fehlt.");
  }

  if (!name) {
    throw new Error("Name fehlt.");
  }

  let nextLogoUrl = manualLogoUrl || null;

  if (logoFile instanceof File && logoFile.size > 0) {
    const uploadedLogoUrl = await uploadPartnerLogo({
      supabaseAdmin,
      file: logoFile,
      partnerName: name,
    });

    if (uploadedLogoUrl) {
      nextLogoUrl = uploadedLogoUrl;
    }
  }

  const { error } = await supabaseAdmin
    .from("website_partners")
    .update({
      name,
      logo_url: nextLogoUrl,
      href: href || null,
      sort_order: sortOrder,
      is_active: isActive,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/partner");
}

async function deletePartner(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Partner-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("website_partners")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  revalidatePath("/admin/partner");
}

function PartnerPreview({ partner }: { partner: WebsitePartner }) {
  return (
    <div className="flex min-h-[110px] items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-4">
      {partner.logo_url ? (
        <img
          src={partner.logo_url}
          alt={partner.name}
          className="max-h-16 max-w-full object-contain"
        />
      ) : (
        <span className="text-center text-lg font-black text-[#071832]">
          {partner.name}
        </span>
      )}
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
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
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function FileField({ label, name }: { label: string; name: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      <input
        name={name}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="w-full rounded-2xl border border-dashed border-slate-300 bg-[#F8FBFD] px-4 py-3 text-sm text-[#071832] file:mr-4 file:rounded-full file:border-0 file:bg-[#071832] file:px-4 file:py-2 file:text-sm file:font-black file:text-white hover:bg-white"
      />
      <p className="mt-2 text-xs leading-5 text-slate-500">
        Erlaubt: PNG, JPG, WEBP oder SVG. Maximal 5 MB.
      </p>
    </label>
  );
}

export default async function AdminPartnerPage() {
  const { partners, error } = await getPartners();

  const activeCount = partners.filter((partner) => partner.is_active).length;
  const inactiveCount = partners.length - activeCount;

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
                Partner verwalten
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier pflegst Du die Partnerlogos fÃ¼r den laufenden Partner-Banner auf der
                Startseite. Logos kÃ¶nnen direkt hochgeladen, sortiert, verlinkt,
                deaktiviert oder gelÃ¶scht werden.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktiv</p>
                <p className="mt-2 text-4xl font-black">{activeCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Inaktiv</p>
                <p className="mt-2 text-4xl font-black">{inactiveCount}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Startseite
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Partner-Banner bearbeiten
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
              href="/"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Startseite prÃ¼fen
            </Link>
          </div>
        </section>

        {error ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-900">
            {error}
          </section>
        ) : null}

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Neuer Partner
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Partner hinzufÃ¼gen
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Lade ein Logo direkt hoch. Die Logo-URL wird danach automatisch gespeichert.
              Alternativ kannst Du weiterhin eine externe Logo-URL eintragen.
            </p>
          </div>

          <form
            action={createPartner}
            className="grid gap-4"
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <Field
                label="Name"
                name="name"
                placeholder="z. B. Kyocera"
                required
              />

              <Field
                label="Partner-Link"
                name="href"
                placeholder="https://..."
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_1fr_140px_auto] lg:items-start">
              <FileField label="Logo hochladen" name="logo_file" />

              <Field
                label="Logo-URL optional"
                name="logo_url"
                placeholder="Nur nutzen, wenn kein Upload verwendet wird"
              />

              <Field
                label="Sortierung"
                name="sort_order"
                type="number"
                defaultValue={100}
              />

              <label className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3 lg:mt-7">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked
                  className="h-5 w-5 rounded border-slate-300"
                />
                <span className="text-sm font-bold text-slate-700">Aktiv</span>
              </label>
            </div>

            <div>
              <button
                type="submit"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Partner hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {partners.length === 0 ? (
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
              <p className="text-lg font-black text-[#071832]">
                Noch keine Partner angelegt.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Sobald Du oben einen Partner hinzufÃ¼gst, erscheint er hier und auf der
                Startseite im Banner.
              </p>
            </div>
          ) : (
            partners.map((partner) => (
              <article
                key={partner.id}
                className="grid gap-5 overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[260px_1fr]"
              >
                <div>
                  <PartnerPreview partner={partner} />

                  <div className="mt-4 flex flex-wrap gap-2">
                    {partner.is_active ? (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
                        Aktiv
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                        Inaktiv
                      </span>
                    )}

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700 ring-1 ring-blue-100">
                      Reihenfolge {partner.sort_order}
                    </span>
                  </div>
                </div>

                <div className="grid gap-5">
                  <form action={updatePartner} className="grid gap-4">
                    <input type="hidden" name="id" value={partner.id} />

                    <div className="grid gap-4 md:grid-cols-2">
                      <Field
                        label="Name"
                        name="name"
                        defaultValue={partner.name}
                        required
                      />

                      <Field
                        label="Sortierung"
                        name="sort_order"
                        type="number"
                        defaultValue={partner.sort_order}
                      />
                    </div>

                    <Field
                      label="Partner-Link"
                      name="href"
                      defaultValue={partner.href}
                      placeholder="https://..."
                    />

                    <FileField label="Neues Logo hochladen" name="logo_file" />

                    <Field
                      label="Aktuelle/Manuelle Logo-URL"
                      name="logo_url"
                      defaultValue={partner.logo_url}
                      placeholder="Wird bei Upload automatisch ersetzt"
                    />

                    <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={partner.is_active}
                        className="h-5 w-5 rounded border-slate-300"
                      />
                      <span className="text-sm font-bold text-slate-700">
                        Partner ist aktiv und wird im Banner angezeigt
                      </span>
                    </label>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                      >
                        Ã„nderungen speichern
                      </button>

                      {partner.logo_url ? (
                        <a
                          href={partner.logo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                        >
                          Logo Ã¶ffnen
                        </a>
                      ) : null}

                      {partner.href ? (
                        <a
                          href={partner.href}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                        >
                          Partner-Link Ã¶ffnen
                        </a>
                      ) : null}
                    </div>
                  </form>

                  <form action={deletePartner}>
                    <input type="hidden" name="id" value={partner.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                    >
                      Partner lÃ¶schen
                    </button>
                  </form>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

