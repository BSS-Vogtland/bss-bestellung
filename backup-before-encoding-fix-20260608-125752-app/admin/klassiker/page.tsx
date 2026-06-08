import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type ClassicPriceTier = {
  id: string;
  quantity_label: string;
  price_label: string;
  sort_order: number;
};

type ClassicProduct = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: string | null;
  description: string | null;
  image_url: string | null;
  features: string[];
  product_kind: string;
  unit_label: string | null;
  request_hint: string | null;
  sort_order: number;
  is_active: boolean;

  article_number: string | null;
  ean: string | null;
  supplier_sku: string | null;
  wawi_match_key: string | null;
  vat_rate: number | null;
  export_unit: string | null;
  export_account: string | null;

  created_at: string;
  updated_at: string;
  classic_product_price_tiers: ClassicPriceTier[];
};

const CLASSIC_IMAGE_BUCKET = "classic-product-images";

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

function parseVatRate(value: FormDataEntryValue | null) {
  const raw = clean(value).replace(",", ".");
  const parsed = Number(raw);

  if (Number.isNaN(parsed) || parsed < 0) {
    return 19;
  }

  return parsed;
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

function parseFeatures(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function stringifyFeatures(features: string[] | null) {
  if (!features || features.length === 0) return "";
  return features.join("\n");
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

  return cleaned || "classic-product";
}

async function uploadClassicProductImage({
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
    .from(CLASSIC_IMAGE_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabaseAdmin.storage
    .from(CLASSIC_IMAGE_BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}

async function getProducts() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      products: [] as ClassicProduct[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("classic_products")
    .select(
      `
        *,
        classic_product_price_tiers (
          id,
          quantity_label,
          price_label,
          sort_order
        )
      `
    )
    .order("sort_order", { ascending: true })
    .order("sort_order", {
      ascending: true,
      referencedTable: "classic_product_price_tiers",
    });

  if (error) {
    return {
      products: [] as ClassicProduct[],
      error: error.message,
    };
  }

  return {
    products: (data ?? []) as ClassicProduct[],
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
  const subtitle = clean(formData.get("subtitle"));
  const category = clean(formData.get("category"));
  const description = clean(formData.get("description"));
  const manualImageUrl = clean(formData.get("image_url"));
  const features = parseFeatures(clean(formData.get("features")));
  const productKind = clean(formData.get("product_kind")) || "priced";
  const unitLabel = clean(formData.get("unit_label"));
  const requestHint = clean(formData.get("request_hint"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  const articleNumber = clean(formData.get("article_number"));
  const ean = clean(formData.get("ean"));
  const supplierSku = clean(formData.get("supplier_sku"));
  const wawiMatchKey = clean(formData.get("wawi_match_key"));
  const vatRate = parseVatRate(formData.get("vat_rate"));
  const exportUnit = clean(formData.get("export_unit"));
  const exportAccount = clean(formData.get("export_account"));

  if (!title) {
    throw new Error("Produkttitel fehlt.");
  }

  const slug = slugify(`${title}-${subtitle || category || Date.now()}`);

  let uploadedImageUrl: string | null = null;

  if (imageFile instanceof File && imageFile.size > 0) {
    uploadedImageUrl = await uploadClassicProductImage({
      supabaseAdmin,
      file: imageFile,
      productName: title,
    });
  }

  const { error } = await supabaseAdmin.from("classic_products").insert({
    slug,
    title,
    subtitle: subtitle || null,
    category: category || null,
    description: description || null,
    image_url: uploadedImageUrl || manualImageUrl || null,
    features,
    product_kind: productKind,
    unit_label: unitLabel || null,
    request_hint: requestHint || null,
    sort_order: sortOrder,
    is_active: isActive,

    article_number: articleNumber || null,
    ean: ean || null,
    supplier_sku: supplierSku || null,
    wawi_match_key: wawiMatchKey || null,
    vat_rate: vatRate,
    export_unit: exportUnit || null,
    export_account: exportAccount || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/klassiker");
  revalidatePath("/admin/klassiker");
}

async function updateProduct(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const title = clean(formData.get("title"));
  const subtitle = clean(formData.get("subtitle"));
  const category = clean(formData.get("category"));
  const description = clean(formData.get("description"));
  const manualImageUrl = clean(formData.get("image_url"));
  const features = parseFeatures(clean(formData.get("features")));
  const productKind = clean(formData.get("product_kind")) || "priced";
  const unitLabel = clean(formData.get("unit_label"));
  const requestHint = clean(formData.get("request_hint"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";
  const imageFile = formData.get("image_file");

  const articleNumber = clean(formData.get("article_number"));
  const ean = clean(formData.get("ean"));
  const supplierSku = clean(formData.get("supplier_sku"));
  const wawiMatchKey = clean(formData.get("wawi_match_key"));
  const vatRate = parseVatRate(formData.get("vat_rate"));
  const exportUnit = clean(formData.get("export_unit"));
  const exportAccount = clean(formData.get("export_account"));

  if (!id) {
    throw new Error("Produkt-ID fehlt.");
  }

  if (!title) {
    throw new Error("Produkttitel fehlt.");
  }

  let nextImageUrl = manualImageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    const uploadedImageUrl = await uploadClassicProductImage({
      supabaseAdmin,
      file: imageFile,
      productName: title,
    });

    if (uploadedImageUrl) {
      nextImageUrl = uploadedImageUrl;
    }
  }

  const { error } = await supabaseAdmin
    .from("classic_products")
    .update({
      title,
      subtitle: subtitle || null,
      category: category || null,
      description: description || null,
      image_url: nextImageUrl,
      features,
      product_kind: productKind,
      unit_label: unitLabel || null,
      request_hint: requestHint || null,
      sort_order: sortOrder,
      is_active: isActive,

      article_number: articleNumber || null,
      ean: ean || null,
      supplier_sku: supplierSku || null,
      wawi_match_key: wawiMatchKey || null,
      vat_rate: vatRate,
      export_unit: exportUnit || null,
      export_account: exportAccount || null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/klassiker");
  revalidatePath("/admin/klassiker");
  revalidatePath("/admin/klassiker-bestellungen");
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

  const { error } = await supabaseAdmin
    .from("classic_products")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/klassiker");
  revalidatePath("/admin/klassiker");
}

async function createPriceTier(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const productId = clean(formData.get("product_id"));
  const quantityLabel = clean(formData.get("quantity_label"));
  const priceLabel = clean(formData.get("price_label"));
  const sortOrder = parseSortOrder(formData.get("sort_order"));

  if (!productId || !quantityLabel || !priceLabel) {
    throw new Error("Preisstaffel ist unvollstÃ¤ndig.");
  }

  const { error } = await supabaseAdmin.from("classic_product_price_tiers").insert({
    product_id: productId,
    quantity_label: quantityLabel,
    price_label: priceLabel,
    sort_order: sortOrder,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/klassiker");
  revalidatePath("/admin/klassiker");
}

async function deletePriceTier(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Preisstaffel-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("classic_product_price_tiers")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/klassiker");
  revalidatePath("/admin/klassiker");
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

function ProductPreview({ product }: { product: ClassicProduct }) {
  return (
    <div className="flex min-h-[170px] items-center justify-center overflow-hidden rounded-2xl border border-[#D6DEE6] bg-white">
      {product.image_url ? (
        <img
          src={product.image_url}
          alt={product.subtitle ? `${product.title} ${product.subtitle}` : product.title}
          className="h-full max-h-[170px] w-full object-cover"
        />
      ) : (
        <span className="p-5 text-center text-lg font-black text-[#071832]">
          {product.title}
        </span>
      )}
    </div>
  );
}

function ExportDataSummary({ product }: { product: ClassicProduct }) {
  const exportFields = [
    product.article_number,
    product.ean,
    product.supplier_sku,
    product.wawi_match_key,
    product.export_unit,
    product.export_account,
  ].filter(Boolean);

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        WaWi-Daten
      </p>

      {exportFields.length === 0 ? (
        <p className="mt-2 text-sm leading-6 text-amber-700">
          Noch keine Artikel-/Exportdaten gepflegt.
        </p>
      ) : (
        <div className="mt-3 grid gap-2 text-sm">
          {product.article_number ? (
            <p>
              <span className="font-black text-[#071832]">Artikelnummer:</span>{" "}
              {product.article_number}
            </p>
          ) : null}
          {product.ean ? (
            <p>
              <span className="font-black text-[#071832]">EAN:</span>{" "}
              {product.ean}
            </p>
          ) : null}
          {product.supplier_sku ? (
            <p>
              <span className="font-black text-[#071832]">Lieferant:</span>{" "}
              {product.supplier_sku}
            </p>
          ) : null}
          {product.wawi_match_key ? (
            <p>
              <span className="font-black text-[#071832]">WaWi-Key:</span>{" "}
              {product.wawi_match_key}
            </p>
          ) : null}
          <p>
            <span className="font-black text-[#071832]">Steuersatz:</span>{" "}
            {product.vat_rate ?? 19} %
          </p>
          {product.export_unit ? (
            <p>
              <span className="font-black text-[#071832]">Export-Einheit:</span>{" "}
              {product.export_unit}
            </p>
          ) : null}
          {product.export_account ? (
            <p>
              <span className="font-black text-[#071832]">Exportkonto:</span>{" "}
              {product.export_account}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default async function AdminKlassikerPage() {
  const { products, error } = await getProducts();

  const activeCount = products.filter((product) => product.is_active).length;
  const inactiveCount = products.length - activeCount;
  const missingExportDataCount = products.filter(
    (product) => !product.article_number && !product.ean && !product.wawi_match_key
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
                Klassiker verwalten
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier pflegst Du Produkte, Bilder, Eigenschaften, Preisstaffeln und
                Warenwirtschafts-/Exportdaten fÃ¼r die Ã¶ffentliche Klassiker-Seite.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktiv</p>
                <p className="mt-2 text-4xl font-black">{activeCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Inaktiv</p>
                <p className="mt-2 text-4xl font-black">{inactiveCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">WaWi offen</p>
                <p className="mt-2 text-4xl font-black">{missingExportDataCount}</p>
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
              Klassiker-Produkte bearbeiten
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
              href="/klassiker"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Klassiker prÃ¼fen
            </Link>

            <Link
              href="/admin/klassiker-bestellungen"
              className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
            >
              Bestellungen Ã¶ffnen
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
              Neues Produkt
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Klassiker hinzufÃ¼gen
            </h2>
          </div>

          <form action={createProduct} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Titel" name="title" placeholder="z. B. Kopierpapier" required />
              <Field label="Untertitel" name="subtitle" placeholder="z. B. der Allrounder" />
              <Field label="Kategorie" name="category" placeholder="z. B. Kopierpapier" />
              <Field label="Sortierung" name="sort_order" type="number" defaultValue={100} />
            </div>

            <TextAreaField
              label="Beschreibung"
              name="description"
              placeholder="Produktbeschreibung..."
              rows={4}
            />

            <TextAreaField
              label="Eigenschaften"
              name="features"
              placeholder={"Eine Eigenschaft pro Zeile\nDIN A4\n80 g/qm\nDuplex-Druck"}
              rows={6}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FileField label="Produktbild hochladen" name="image_file" />
              <Field
                label="Bild-URL optional"
                name="image_url"
                placeholder="Nur nutzen, wenn kein Upload verwendet wird"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                  Produkttyp
                </span>
                <select
                  name="product_kind"
                  defaultValue="priced"
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                >
                  <option value="priced">Mit Preisstaffeln</option>
                  <option value="request">Anfrageprodukt</option>
                </select>
              </label>

              <Field label="Einheit" name="unit_label" placeholder="z. B. Pack" />

              <label className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3 md:mt-7">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked
                  className="h-5 w-5 rounded border-slate-300"
                />
                <span className="text-sm font-bold text-slate-700">Aktiv</span>
              </label>
            </div>

            <TextAreaField
              label="Anfragehinweis"
              name="request_hint"
              placeholder="z. B. Preis auf Anfrage â€“ bitte GerÃ¤tename angeben."
              rows={3}
            />

            <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-5">
              <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                Warenwirtschaft / Export
              </p>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Field label="Artikelnummer" name="article_number" placeholder="Interne Artikelnummer" />
                <Field label="EAN" name="ean" placeholder="Barcode / EAN" />
                <Field label="Lieferantenartikelnummer" name="supplier_sku" placeholder="Optional" />
                <Field label="WaWi-Match-Key" name="wawi_match_key" placeholder="Eindeutiger Import-SchlÃ¼ssel" />
                <Field label="Steuersatz %" name="vat_rate" type="number" defaultValue={19} />
                <Field label="Export-Einheit" name="export_unit" placeholder="z. B. STK, PCK, KTN" />
                <Field label="Exportkonto" name="export_account" placeholder="Optional" />
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Produkt hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {products.map((product) => (
            <article
              key={product.id}
              className="grid gap-5 overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[260px_1fr]"
            >
              <div>
                <ProductPreview product={product} />

                <div className="mt-4 flex flex-wrap gap-2">
                  {product.is_active ? (
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
                      Aktiv
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                      Inaktiv
                    </span>
                  )}

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700 ring-1 ring-blue-100">
                    {product.product_kind === "priced" ? "Preisstaffeln" : "Anfrage"}
                  </span>
                </div>

                <ExportDataSummary product={product} />
              </div>

              <div className="grid gap-5">
                <form action={updateProduct} className="grid gap-4">
                  <input type="hidden" name="id" value={product.id} />

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Titel" name="title" defaultValue={product.title} required />
                    <Field label="Untertitel" name="subtitle" defaultValue={product.subtitle} />
                    <Field label="Kategorie" name="category" defaultValue={product.category} />
                    <Field label="Sortierung" name="sort_order" type="number" defaultValue={product.sort_order} />
                  </div>

                  <TextAreaField
                    label="Beschreibung"
                    name="description"
                    defaultValue={product.description}
                    rows={4}
                  />

                  <TextAreaField
                    label="Eigenschaften"
                    name="features"
                    defaultValue={stringifyFeatures(product.features)}
                    rows={6}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <FileField label="Neues Produktbild hochladen" name="image_file" />
                    <Field label="Aktuelle/Manuelle Bild-URL" name="image_url" defaultValue={product.image_url} />
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <label className="block">
                      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                        Produkttyp
                      </span>
                      <select
                        name="product_kind"
                        defaultValue={product.product_kind}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                      >
                        <option value="priced">Mit Preisstaffeln</option>
                        <option value="request">Anfrageprodukt</option>
                      </select>
                    </label>

                    <Field label="Einheit" name="unit_label" defaultValue={product.unit_label} />

                    <label className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3 md:mt-7">
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={product.is_active}
                        className="h-5 w-5 rounded border-slate-300"
                      />
                      <span className="text-sm font-bold text-slate-700">Aktiv</span>
                    </label>
                  </div>

                  <TextAreaField
                    label="Anfragehinweis"
                    name="request_hint"
                    defaultValue={product.request_hint}
                    rows={3}
                  />

                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-5">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Warenwirtschaft / Export
                    </p>

                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                      <Field
                        label="Artikelnummer"
                        name="article_number"
                        defaultValue={product.article_number}
                        placeholder="Interne Artikelnummer"
                      />
                      <Field
                        label="EAN"
                        name="ean"
                        defaultValue={product.ean}
                        placeholder="Barcode / EAN"
                      />
                      <Field
                        label="Lieferantenartikelnummer"
                        name="supplier_sku"
                        defaultValue={product.supplier_sku}
                        placeholder="Optional"
                      />
                      <Field
                        label="WaWi-Match-Key"
                        name="wawi_match_key"
                        defaultValue={product.wawi_match_key}
                        placeholder="Eindeutiger Import-SchlÃ¼ssel"
                      />
                      <Field
                        label="Steuersatz %"
                        name="vat_rate"
                        type="number"
                        defaultValue={product.vat_rate ?? 19}
                      />
                      <Field
                        label="Export-Einheit"
                        name="export_unit"
                        defaultValue={product.export_unit}
                        placeholder="z. B. STK, PCK, KTN"
                      />
                      <Field
                        label="Exportkonto"
                        name="export_account"
                        defaultValue={product.export_account}
                        placeholder="Optional"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                    >
                      Ã„nderungen speichern
                    </button>

                    {product.image_url ? (
                      <a
                        href={product.image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
                      >
                        Bild Ã¶ffnen
                      </a>
                    ) : null}
                  </div>
                </form>

                <section className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                  <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                    Preisstaffeln
                  </p>

                  {product.classic_product_price_tiers.length > 0 ? (
                    <div className="mb-4 grid gap-2">
                      {product.classic_product_price_tiers.map((tier) => (
                        <div
                          key={tier.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-slate-200"
                        >
                          <div>
                            <p className="text-sm font-black text-[#071832]">
                              {tier.quantity_label}
                            </p>
                            <p className="text-sm font-semibold text-[#AF1B14]">
                              {tier.price_label}
                            </p>
                          </div>

                          <form action={deletePriceTier}>
                            <input type="hidden" name="id" value={tier.id} />
                            <button
                              type="submit"
                              className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-black text-red-700 transition hover:bg-red-100"
                            >
                              LÃ¶schen
                            </button>
                          </form>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mb-4 text-sm text-slate-600">
                      Noch keine Preisstaffeln vorhanden.
                    </p>
                  )}

                  <form action={createPriceTier} className="grid gap-3 md:grid-cols-[1fr_1fr_140px_auto] md:items-end">
                    <input type="hidden" name="product_id" value={product.id} />

                    <Field
                      label="Menge"
                      name="quantity_label"
                      placeholder="z. B. 5 Pack (1 Karton)"
                    />

                    <Field
                      label="Preis"
                      name="price_label"
                      placeholder="z. B. 29,95 â‚¬/Karton"
                    />

                    <Field
                      label="Sortierung"
                      name="sort_order"
                      type="number"
                      defaultValue={100}
                    />

                    <button
                      type="submit"
                      className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
                    >
                      Staffel hinzufÃ¼gen
                    </button>
                  </form>
                </section>

                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={product.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                  >
                    Produkt lÃ¶schen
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

