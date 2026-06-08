import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type CashRegisterBrand = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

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
  created_at: string;
  updated_at: string;
};

const CASH_REGISTER_IMAGE_BUCKET = "cash-register-images";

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
  return Number.isNaN(parsed) ? 100 : parsed;
}

function parseList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function stringifyList(value: string[] | null) {
  if (!value || value.length === 0) return "";
  return value.join("\n");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replaceAll("Ã¤", "ae")
    .replaceAll("Ã¶", "oe")
    .replaceAll("Ã¼", "ue")
    .replaceAll("ÃŸ", "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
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

  return cleaned || "kassensystem";
}

async function uploadCashRegisterImage({
  supabaseAdmin,
  file,
  folderName,
}: {
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
  file: File;
  folderName: string;
}) {
  if (!file || file.size <= 0) {
    return null;
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Bitte nur PNG, JPG, WEBP oder SVG hochladen.");
  }

  if (file.size > 900 * 1024) {
    throw new Error(
      "Das Bild darf aktuell maximal 900 KB groÃŸ sein. FÃ¼r grÃ¶ÃŸere Uploads mÃ¼ssten wir das Server-Action-Limit erhÃ¶hen."
    );
  }

  const safeFolder = sanitizeFileName(folderName);
  const safeFile = sanitizeFileName(file.name);
  const path = `${safeFolder}/${Date.now()}-${safeFile}`;

  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(CASH_REGISTER_IMAGE_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabaseAdmin.storage
    .from(CASH_REGISTER_IMAGE_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

async function getPageData() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      brands: [] as CashRegisterBrand[],
      systemTypes: [] as CashRegisterSystemType[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const [
    { data: brandsData, error: brandsError },
    { data: systemTypesData, error: systemTypesError },
  ] = await Promise.all([
    supabaseAdmin
      .from("cash_register_brands")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabaseAdmin
      .from("cash_register_system_types")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const errors = [brandsError?.message, systemTypesError?.message]
    .filter(Boolean)
    .join(" | ");

  return {
    brands: (brandsData ?? []) as CashRegisterBrand[],
    systemTypes: (systemTypesData ?? []) as CashRegisterSystemType[],
    error: errors || null,
  };
}

async function createBrand(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const manualLogoUrl = clean(formData.get("logo_url"));
  const websiteUrl = clean(formData.get("website_url"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const logoFile = formData.get("logo_file");

  if (!name) {
    throw new Error("Markenname fehlt.");
  }

  let uploadedLogoUrl: string | null = null;

  if (logoFile instanceof File && logoFile.size > 0) {
    uploadedLogoUrl = await uploadCashRegisterImage({
      supabaseAdmin,
      file: logoFile,
      folderName: name,
    });
  }

  const { error } = await supabaseAdmin.from("cash_register_brands").insert({
    name,
    description: description || null,
    logo_url: uploadedLogoUrl || manualLogoUrl || null,
    website_url: websiteUrl || null,
    sort_order: sortOrder,
    is_active: isActive,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
}

async function updateBrand(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const name = clean(formData.get("name"));
  const description = clean(formData.get("description"));
  const manualLogoUrl = clean(formData.get("logo_url"));
  const websiteUrl = clean(formData.get("website_url"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const logoFile = formData.get("logo_file");

  if (!id) {
    throw new Error("Marken-ID fehlt.");
  }

  if (!name) {
    throw new Error("Markenname fehlt.");
  }

  let nextLogoUrl = manualLogoUrl || null;

  if (logoFile instanceof File && logoFile.size > 0) {
    const uploadedLogoUrl = await uploadCashRegisterImage({
      supabaseAdmin,
      file: logoFile,
      folderName: name,
    });

    if (uploadedLogoUrl) {
      nextLogoUrl = uploadedLogoUrl;
    }
  }

  const { error } = await supabaseAdmin
    .from("cash_register_brands")
    .update({
      name,
      description: description || null,
      logo_url: nextLogoUrl,
      website_url: websiteUrl || null,
      sort_order: sortOrder,
      is_active: isActive,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
}

async function deleteBrand(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Marken-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("cash_register_brands")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
}

async function createSystemType(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const title = clean(formData.get("title"));
  const subtitle = clean(formData.get("subtitle"));
  const description = clean(formData.get("description"));
  const suitableFor = parseList(clean(formData.get("suitable_for")));
  const highlights = parseList(clean(formData.get("highlights")));
  const manualImageUrl = clean(formData.get("image_url"));
  const imageNote = clean(formData.get("image_note"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  if (!title) {
    throw new Error("Titel der Kassenart fehlt.");
  }

  const slug = slugify(`${title}-${Date.now()}`);

  let uploadedImageUrl: string | null = null;

  if (imageFile instanceof File && imageFile.size > 0) {
    uploadedImageUrl = await uploadCashRegisterImage({
      supabaseAdmin,
      file: imageFile,
      folderName: title,
    });
  }

  const { error } = await supabaseAdmin
    .from("cash_register_system_types")
    .insert({
      slug,
      title,
      subtitle: subtitle || null,
      description: description || null,
      suitable_for: suitableFor,
      highlights,
      image_url: uploadedImageUrl || manualImageUrl || null,
      image_note: imageNote || null,
      sort_order: sortOrder,
      is_active: isActive,
    });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
}

async function updateSystemType(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const title = clean(formData.get("title"));
  const subtitle = clean(formData.get("subtitle"));
  const description = clean(formData.get("description"));
  const suitableFor = parseList(clean(formData.get("suitable_for")));
  const highlights = parseList(clean(formData.get("highlights")));
  const manualImageUrl = clean(formData.get("image_url"));
  const imageNote = clean(formData.get("image_note"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  if (!id) {
    throw new Error("Kassenart-ID fehlt.");
  }

  if (!title) {
    throw new Error("Titel der Kassenart fehlt.");
  }

  let nextImageUrl = manualImageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    const uploadedImageUrl = await uploadCashRegisterImage({
      supabaseAdmin,
      file: imageFile,
      folderName: title,
    });

    if (uploadedImageUrl) {
      nextImageUrl = uploadedImageUrl;
    }
  }

  const { error } = await supabaseAdmin
    .from("cash_register_system_types")
    .update({
      title,
      subtitle: subtitle || null,
      description: description || null,
      suitable_for: suitableFor,
      highlights,
      image_url: nextImageUrl,
      image_note: imageNote || null,
      sort_order: sortOrder,
      is_active: isActive,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
}

async function deleteSystemType(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Kassenart-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("cash_register_system_types")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/kassensysteme");
  revalidatePath("/admin/kassensysteme");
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

function TextAreaField({
  label,
  name,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      <textarea
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        rows={rows}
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
        Erlaubt: PNG, JPG, WEBP oder SVG. Aktuell maximal 900 KB.
      </p>
    </label>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  if (active) {
    return (
      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
        Aktiv
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
      Inaktiv
    </span>
  );
}

function BrandLogoPreview({ brand }: { brand: CashRegisterBrand }) {
  const isMultiData = brand.name.trim().toLowerCase() === "multi data";

  return (
    <div className="flex min-h-[120px] items-center justify-center rounded-2xl border border-[#D6DEE6] bg-[#F8FBFD] p-5">
      {brand.logo_url ? (
        <img
          src={brand.logo_url}
          alt={brand.name}
          className="max-h-16 w-full object-contain"
          style={
            isMultiData
              ? {
                  filter:
                    "drop-shadow(0 0 0.35px rgba(7,24,50,0.95)) drop-shadow(0 0 0.8px rgba(7,24,50,0.45))",
                }
              : undefined
          }
        />
      ) : (
        <p className="text-center text-2xl font-black text-[#071832]">{brand.name}</p>
      )}
    </div>
  );
}

function SystemTypePreview({ item }: { item: CashRegisterSystemType }) {
  return (
    <div className="rounded-2xl border border-[#D6DEE6] bg-[#F8FBFD] p-5">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#AF1B14]">
        {item.subtitle || "Kassensystem"}
      </p>
      <h3 className="mt-3 text-xl font-black text-[#071832]">{item.title}</h3>
      {item.description ? (
        <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
      ) : null}
    </div>
  );
}

export default async function AdminKassensystemePage() {
  const { brands, systemTypes, error } = await getPageData();

  const activeBrands = brands.filter((brand) => brand.is_active).length;
  const activeSystemTypes = systemTypes.filter((item) => item.is_active).length;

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
                Kassensysteme verwalten
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier pflegst Du Kassenmarken, Logos, Kassenarten, Highlights und
                Inhalte fÃ¼r die Ã¶ffentliche Kassensysteme-Seite.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktive Marken</p>
                <p className="mt-2 text-4xl font-black">{activeBrands}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktive Kassenarten</p>
                <p className="mt-2 text-4xl font-black">{activeSystemTypes}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Kassenmodul
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Marken und Kassenarten bearbeiten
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
              href="/kassensysteme"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Seite prÃ¼fen
            </Link>

            <Link
              href="/admin/kassen-anfragen"
              className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
            >
              Kassen-Anfragen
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
              Neue Marke
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Kassenanbieter hinzufÃ¼gen
            </h2>
          </div>

          <form action={createBrand} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Name" name="name" placeholder="z. B. Olympia" required />
              <Field label="Sortierung" name="sort_order" type="number" defaultValue={100} />
              <Field label="Website-URL" name="website_url" placeholder="Optional" />
              <Field label="Logo-URL" name="logo_url" placeholder="Optional, wenn kein Upload" />
            </div>

            <TextAreaField
              label="Beschreibung"
              name="description"
              placeholder="Kurzer Hinweis zur Marke..."
              rows={3}
            />

            <FileField label="Logo hochladen" name="logo_file" />

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-5 w-5 rounded border-slate-300"
              />
              <span className="text-sm font-bold text-slate-700">Aktiv</span>
            </label>

            <div>
              <button
                type="submit"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Marke hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {brands.map((brand) => (
            <article
              key={brand.id}
              className="grid gap-5 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[280px_1fr]"
            >
              <div>
                <BrandLogoPreview brand={brand} />

                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge active={brand.is_active} />
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                    Sortierung {brand.sort_order}
                  </span>
                </div>
              </div>

              <div className="grid gap-5">
                <form action={updateBrand} className="grid gap-4">
                  <input type="hidden" name="id" value={brand.id} />

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <Field label="Name" name="name" defaultValue={brand.name} required />
                    <Field
                      label="Sortierung"
                      name="sort_order"
                      type="number"
                      defaultValue={brand.sort_order}
                    />
                    <Field label="Website-URL" name="website_url" defaultValue={brand.website_url} />
                    <Field label="Logo-URL" name="logo_url" defaultValue={brand.logo_url} />
                  </div>

                  <TextAreaField
                    label="Beschreibung"
                    name="description"
                    defaultValue={brand.description}
                    rows={3}
                  />

                  <FileField label="Neues Logo hochladen" name="logo_file" />

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={brand.is_active}
                      className="h-5 w-5 rounded border-slate-300"
                    />
                    <span className="text-sm font-bold text-slate-700">Aktiv</span>
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                    >
                      Marke speichern
                    </button>

                    {brand.logo_url ? (
                      <a
                        href={brand.logo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                      >
                        Logo Ã¶ffnen
                      </a>
                    ) : null}
                  </div>
                </form>

                <form action={deleteBrand}>
                  <input type="hidden" name="id" value={brand.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                  >
                    Marke lÃ¶schen
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Neue Kassenart
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Kassenart hinzufÃ¼gen
            </h2>
          </div>

          <form action={createSystemType} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Titel" name="title" placeholder="z. B. Digitale Kasse" required />
              <Field label="Untertitel" name="subtitle" placeholder="Kurze Einordnung" />
              <Field label="Sortierung" name="sort_order" type="number" defaultValue={100} />
              <Field label="Bild-URL" name="image_url" placeholder="Optional" />
            </div>

            <TextAreaField label="Beschreibung" name="description" rows={4} />

            <TextAreaField
              label="Geeignet fÃ¼r"
              name="suitable_for"
              placeholder={"Eine Zeile pro Punkt\nEinzelhandel\nGastronomie"}
              rows={5}
            />

            <TextAreaField
              label="Highlights"
              name="highlights"
              placeholder={"Eine Zeile pro Highlight\nschneller Support\nmoderne Bedienung"}
              rows={5}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FileField label="Bild hochladen" name="image_file" />
              <Field label="Bild-Hinweis" name="image_note" placeholder="z. B. Musterbild" />
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-5 w-5 rounded border-slate-300"
              />
              <span className="text-sm font-bold text-slate-700">Aktiv</span>
            </label>

            <div>
              <button
                type="submit"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Kassenart hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {systemTypes.map((item) => (
            <article
              key={item.id}
              className="grid gap-5 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[280px_1fr]"
            >
              <div>
                <SystemTypePreview item={item} />

                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge active={item.is_active} />
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                    Sortierung {item.sort_order}
                  </span>
                </div>
              </div>

              <div className="grid gap-5">
                <form action={updateSystemType} className="grid gap-4">
                  <input type="hidden" name="id" value={item.id} />

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <Field label="Titel" name="title" defaultValue={item.title} required />
                    <Field label="Untertitel" name="subtitle" defaultValue={item.subtitle} />
                    <Field
                      label="Sortierung"
                      name="sort_order"
                      type="number"
                      defaultValue={item.sort_order}
                    />
                    <Field label="Bild-URL" name="image_url" defaultValue={item.image_url} />
                  </div>

                  <TextAreaField
                    label="Beschreibung"
                    name="description"
                    defaultValue={item.description}
                    rows={4}
                  />

                  <TextAreaField
                    label="Geeignet fÃ¼r"
                    name="suitable_for"
                    defaultValue={stringifyList(item.suitable_for)}
                    rows={5}
                  />

                  <TextAreaField
                    label="Highlights"
                    name="highlights"
                    defaultValue={stringifyList(item.highlights)}
                    rows={5}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <FileField label="Neues Bild hochladen" name="image_file" />
                    <Field label="Bild-Hinweis" name="image_note" defaultValue={item.image_note} />
                  </div>

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={item.is_active}
                      className="h-5 w-5 rounded border-slate-300"
                    />
                    <span className="text-sm font-bold text-slate-700">Aktiv</span>
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                    >
                      Kassenart speichern
                    </button>

                    {item.image_url ? (
                      <a
                        href={item.image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                      >
                        Bild Ã¶ffnen
                      </a>
                    ) : null}
                  </div>
                </form>

                <form action={deleteSystemType}>
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                  >
                    Kassenart lÃ¶schen
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

