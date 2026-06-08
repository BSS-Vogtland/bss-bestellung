import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type TechProduct = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  condition_label: string | null;
  manufacturer: string | null;
  model: string | null;
  short_description: string | null;
  description: string | null;
  price_label: string | null;
  original_price_label: string | null;
  vat_hint: string | null;
  availability_status: string;
  availability_note: string | null;
  image_url: string | null;
  image_note: string | null;
  features: string[];
  included_services: string[];
  optional_services: string[];
  request_hint: string | null;
  sort_order: number;
  is_active: boolean;
  internal_note: string | null;
  created_at: string;
  updated_at: string;
};

const TECH_IMAGE_BUCKET = "tech-product-images";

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

  return cleaned || "technik-produkt";
}

async function uploadTechImage({
  supabaseAdmin,
  file,
  productName,
}: {
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
  file: File;
  productName: string;
}) {
  if (!file || file.size <= 0) {
    return null;
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Bitte nur PNG, JPG, WEBP oder SVG hochladen.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Das Bild darf maximal 5 MB groÃŸ sein.");
  }

  const safeName = sanitizeFileName(productName);
  const safeFile = sanitizeFileName(file.name);
  const path = `${safeName}/${Date.now()}-${safeFile}`;

  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(TECH_IMAGE_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabaseAdmin.storage.from(TECH_IMAGE_BUCKET).getPublicUrl(path);

  return data.publicUrl;
}

async function getProducts() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      products: [] as TechProduct[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("tech_products")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      products: [] as TechProduct[],
      error: error.message,
    };
  }

  return {
    products: (data ?? []) as TechProduct[],
    error: null,
  };
}

async function createProduct(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const title = clean(formData.get("title"));
  const category = clean(formData.get("category"));
  const conditionLabel = clean(formData.get("condition_label"));
  const manufacturer = clean(formData.get("manufacturer"));
  const model = clean(formData.get("model"));
  const shortDescription = clean(formData.get("short_description"));
  const description = clean(formData.get("description"));
  const priceLabel = clean(formData.get("price_label"));
  const originalPriceLabel = clean(formData.get("original_price_label"));
  const vatHint = clean(formData.get("vat_hint")) || "inkl. MwSt.";
  const availabilityStatus = clean(formData.get("availability_status")) || "available";
  const availabilityNote = clean(formData.get("availability_note"));
  const manualImageUrl = clean(formData.get("image_url"));
  const imageNote = clean(formData.get("image_note"));
  const features = parseList(clean(formData.get("features")));
  const includedServices = parseList(clean(formData.get("included_services")));
  const optionalServices = parseList(clean(formData.get("optional_services")));
  const requestHint = clean(formData.get("request_hint"));
  const internalNote = clean(formData.get("internal_note"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  if (!title) {
    throw new Error("Produkttitel fehlt.");
  }

  const slug = slugify(`${manufacturer || "technik"}-${model || title}-${Date.now()}`);

  let uploadedImageUrl: string | null = null;

  if (imageFile instanceof File && imageFile.size > 0) {
    uploadedImageUrl = await uploadTechImage({
      supabaseAdmin,
      file: imageFile,
      productName: title,
    });
  }

  const { error } = await supabaseAdmin.from("tech_products").insert({
    slug,
    title,
    category: category || null,
    condition_label: conditionLabel || null,
    manufacturer: manufacturer || null,
    model: model || null,
    short_description: shortDescription || null,
    description: description || null,
    price_label: priceLabel || null,
    original_price_label: originalPriceLabel || null,
    vat_hint: vatHint,
    availability_status: availabilityStatus,
    availability_note: availabilityNote || null,
    image_url: uploadedImageUrl || manualImageUrl || null,
    image_note: imageNote || null,
    features,
    included_services: includedServices,
    optional_services: optionalServices,
    request_hint: requestHint || null,
    sort_order: sortOrder,
    is_active: isActive,
    internal_note: internalNote || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/technik-auf-lager");
  revalidatePath("/admin/technik");
}

async function updateProduct(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const title = clean(formData.get("title"));
  const category = clean(formData.get("category"));
  const conditionLabel = clean(formData.get("condition_label"));
  const manufacturer = clean(formData.get("manufacturer"));
  const model = clean(formData.get("model"));
  const shortDescription = clean(formData.get("short_description"));
  const description = clean(formData.get("description"));
  const priceLabel = clean(formData.get("price_label"));
  const originalPriceLabel = clean(formData.get("original_price_label"));
  const vatHint = clean(formData.get("vat_hint")) || "inkl. MwSt.";
  const availabilityStatus = clean(formData.get("availability_status")) || "available";
  const availabilityNote = clean(formData.get("availability_note"));
  const manualImageUrl = clean(formData.get("image_url"));
  const imageNote = clean(formData.get("image_note"));
  const features = parseList(clean(formData.get("features")));
  const includedServices = parseList(clean(formData.get("included_services")));
  const optionalServices = parseList(clean(formData.get("optional_services")));
  const requestHint = clean(formData.get("request_hint"));
  const internalNote = clean(formData.get("internal_note"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  if (!id) {
    throw new Error("Produkt-ID fehlt.");
  }

  if (!title) {
    throw new Error("Produkttitel fehlt.");
  }

  let nextImageUrl = manualImageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    const uploadedImageUrl = await uploadTechImage({
      supabaseAdmin,
      file: imageFile,
      productName: title,
    });

    if (uploadedImageUrl) {
      nextImageUrl = uploadedImageUrl;
    }
  }

  const { error } = await supabaseAdmin
    .from("tech_products")
    .update({
      title,
      category: category || null,
      condition_label: conditionLabel || null,
      manufacturer: manufacturer || null,
      model: model || null,
      short_description: shortDescription || null,
      description: description || null,
      price_label: priceLabel || null,
      original_price_label: originalPriceLabel || null,
      vat_hint: vatHint,
      availability_status: availabilityStatus,
      availability_note: availabilityNote || null,
      image_url: nextImageUrl,
      image_note: imageNote || null,
      features,
      included_services: includedServices,
      optional_services: optionalServices,
      request_hint: requestHint || null,
      sort_order: sortOrder,
      is_active: isActive,
      internal_note: internalNote || null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/technik-auf-lager");
  revalidatePath("/admin/technik");
}

async function deleteProduct(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Produkt-ID fehlt.");
  }

  const { error } = await supabaseAdmin.from("tech_products").delete().eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/technik-auf-lager");
  revalidatePath("/admin/technik");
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
        Erlaubt: PNG, JPG, WEBP oder SVG. Maximal 5 MB.
      </p>
    </label>
  );
}

function ProductPreview({ product }: { product: TechProduct }) {
  return (
    <div className="flex min-h-[180px] items-center justify-center overflow-hidden rounded-2xl border border-[#D6DEE6] bg-white">
      {product.image_url ? (
        <img
          src={product.image_url}
          alt={product.title}
          className="h-full max-h-[180px] w-full object-cover"
        />
      ) : (
        <span className="p-5 text-center text-lg font-black text-[#071832]">
          {product.title}
        </span>
      )}
    </div>
  );
}

function availabilityLabel(status: string) {
  if (status === "available") return "VerfÃ¼gbar";
  if (status === "reserved") return "Reserviert";
  if (status === "sold") return "Verkauft";
  if (status === "on_request") return "Auf Anfrage";
  return status;
}

function availabilityClass(status: string) {
  if (status === "available") return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  if (status === "reserved") return "bg-amber-50 text-amber-700 ring-1 ring-amber-100";
  if (status === "sold") return "bg-red-50 text-red-700 ring-1 ring-red-100";
  return "bg-blue-50 text-blue-700 ring-1 ring-blue-100";
}

export default async function AdminTechnikPage() {
  const { products, error } = await getProducts();

  const activeCount = products.filter((product) => product.is_active).length;
  const availableCount = products.filter(
    (product) => product.availability_status === "available"
  ).length;
  const soldCount = products.filter((product) => product.availability_status === "sold").length;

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
                Technik auf Lager verwalten
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier pflegst Du Technikprodukte, Preise, Bilder, Ausstattung, VerfÃ¼gbarkeit und Hinweise fÃ¼r die Ã¶ffentliche Technik-auf-Lager-Seite.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktiv</p>
                <p className="mt-2 text-4xl font-black">{activeCount}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">VerfÃ¼gbar</p>
                <p className="mt-2 text-4xl font-black">{availableCount}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Verkauft</p>
                <p className="mt-2 text-4xl font-black">{soldCount}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Produktpflege
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Technikprodukte bearbeiten
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/admin" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50">
              ZurÃ¼ck zum Admin
            </Link>
            <Link href="/technik-auf-lager" target="_blank" className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]">
              Seite prÃ¼fen
            </Link>
            <Link href="/admin/technik-anfragen" className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]">
              Technik-Anfragen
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
              Neues GerÃ¤t
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Technikprodukt hinzufÃ¼gen
            </h2>
          </div>

          <form action={createProduct} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field label="Titel" name="title" placeholder="z. B. HP Probook 650 G8" required />
              <Field label="Kategorie" name="category" placeholder="z. B. Notebook" />
              <Field label="Zustand" name="condition_label" placeholder="z. B. LeasingrÃ¼cklÃ¤ufer" />
              <Field label="Sortierung" name="sort_order" type="number" defaultValue={100} />
              <Field label="Hersteller" name="manufacturer" placeholder="z. B. HP" />
              <Field label="Modell" name="model" placeholder="z. B. Probook 650 G8" />
              <Field label="Preis" name="price_label" placeholder="z. B. 469 â‚¬" />
              <Field label="Neupreis/Referenz" name="original_price_label" placeholder="z. B. Neupreis 999 â‚¬" />
              <Field label="MwSt.-Hinweis" name="vat_hint" defaultValue="inkl. MwSt." />
            </div>

            <label className="block">
              <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                VerfÃ¼gbarkeit
              </span>
              <select
                name="availability_status"
                defaultValue="available"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
              >
                <option value="available">VerfÃ¼gbar</option>
                <option value="reserved">Reserviert</option>
                <option value="sold">Verkauft</option>
                <option value="on_request">Auf Anfrage</option>
              </select>
            </label>

            <TextAreaField label="Kurzbeschreibung" name="short_description" rows={3} />
            <TextAreaField label="Beschreibung" name="description" rows={4} />
            <TextAreaField label="Ausstattung / Features" name="features" placeholder={"Eine Zeile pro Feature\ni5 CPU\n16 GB RAM\n512 GB SSD"} rows={6} />
            <TextAreaField label="Inklusive Leistungen" name="included_services" placeholder={"Eine Zeile pro Leistung\nWindows 11 Pro\n1 Jahr Garantie"} rows={5} />
            <TextAreaField label="Optionale Leistungen" name="optional_services" placeholder={"Eine Zeile pro Option\nOfficepaket optional\nEinrichtung vor Ort"} rows={5} />

            <div className="grid gap-4 md:grid-cols-2">
              <FileField label="Produktbild hochladen" name="image_file" />
              <Field label="Bild-URL optional" name="image_url" placeholder="Nur nutzen, wenn kein Upload verwendet wird" />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Bild-Hinweis" name="image_note" placeholder="z. B. Musterbild" />
              <Field label="VerfÃ¼gbarkeitshinweis" name="availability_note" placeholder="z. B. VerfÃ¼gbarkeit bitte anfragen." />
            </div>

            <TextAreaField label="Anfragehinweis" name="request_hint" rows={3} />
            <TextAreaField label="Interne Notiz" name="internal_note" rows={3} />

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
              <input type="checkbox" name="is_active" defaultChecked className="h-5 w-5 rounded border-slate-300" />
              <span className="text-sm font-bold text-slate-700">Aktiv</span>
            </label>

            <div>
              <button type="submit" className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]">
                Technikprodukt hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {products.map((product) => (
            <article key={product.id} className="grid gap-5 overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[280px_1fr]">
              <div>
                <ProductPreview product={product} />
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-black ${availabilityClass(product.availability_status)}`}>
                    {availabilityLabel(product.availability_status)}
                  </span>
                  {product.is_active ? (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
                      Aktiv
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                      Inaktiv
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-5">
                <form action={updateProduct} className="grid gap-4">
                  <input type="hidden" name="id" value={product.id} />

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <Field label="Titel" name="title" defaultValue={product.title} required />
                    <Field label="Kategorie" name="category" defaultValue={product.category} />
                    <Field label="Zustand" name="condition_label" defaultValue={product.condition_label} />
                    <Field label="Sortierung" name="sort_order" type="number" defaultValue={product.sort_order} />
                    <Field label="Hersteller" name="manufacturer" defaultValue={product.manufacturer} />
                    <Field label="Modell" name="model" defaultValue={product.model} />
                    <Field label="Preis" name="price_label" defaultValue={product.price_label} />
                    <Field label="Neupreis/Referenz" name="original_price_label" defaultValue={product.original_price_label} />
                    <Field label="MwSt.-Hinweis" name="vat_hint" defaultValue={product.vat_hint ?? "inkl. MwSt."} />
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      VerfÃ¼gbarkeit
                    </span>
                    <select
                      name="availability_status"
                      defaultValue={product.availability_status}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                    >
                      <option value="available">VerfÃ¼gbar</option>
                      <option value="reserved">Reserviert</option>
                      <option value="sold">Verkauft</option>
                      <option value="on_request">Auf Anfrage</option>
                    </select>
                  </label>

                  <TextAreaField label="Kurzbeschreibung" name="short_description" defaultValue={product.short_description} rows={3} />
                  <TextAreaField label="Beschreibung" name="description" defaultValue={product.description} rows={4} />
                  <TextAreaField label="Ausstattung / Features" name="features" defaultValue={stringifyList(product.features)} rows={6} />
                  <TextAreaField label="Inklusive Leistungen" name="included_services" defaultValue={stringifyList(product.included_services)} rows={5} />
                  <TextAreaField label="Optionale Leistungen" name="optional_services" defaultValue={stringifyList(product.optional_services)} rows={5} />

                  <div className="grid gap-4 md:grid-cols-2">
                    <FileField label="Neues Produktbild hochladen" name="image_file" />
                    <Field label="Aktuelle/Manuelle Bild-URL" name="image_url" defaultValue={product.image_url} />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Bild-Hinweis" name="image_note" defaultValue={product.image_note} />
                    <Field label="VerfÃ¼gbarkeitshinweis" name="availability_note" defaultValue={product.availability_note} />
                  </div>

                  <TextAreaField label="Anfragehinweis" name="request_hint" defaultValue={product.request_hint} rows={3} />
                  <TextAreaField label="Interne Notiz" name="internal_note" defaultValue={product.internal_note} rows={3} />

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
                    <input type="checkbox" name="is_active" defaultChecked={product.is_active} className="h-5 w-5 rounded border-slate-300" />
                    <span className="text-sm font-bold text-slate-700">Aktiv</span>
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button type="submit" className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]">
                      Ã„nderungen speichern
                    </button>

                    {product.image_url ? (
                      <a href={product.image_url} target="_blank" rel="noreferrer" className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50">
                        Bild Ã¶ffnen
                      </a>
                    ) : null}
                  </div>
                </form>

                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={product.id} />
                  <button type="submit" className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100">
                    Technikprodukt lÃ¶schen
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

