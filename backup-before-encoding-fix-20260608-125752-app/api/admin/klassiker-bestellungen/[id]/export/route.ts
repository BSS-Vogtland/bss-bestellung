import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type ClassicProductExportData = {
  id: string;
  article_number: string | null;
  ean: string | null;
  supplier_sku: string | null;
  wawi_match_key: string | null;
  vat_rate: number | null;
  export_unit: string | null;
  export_account: string | null;
};

type RawClassicOrderItem = {
  id: string;
  product_id: string | null;
  product_slug: string | null;
  product_title: string;
  product_subtitle: string | null;
  category: string | null;
  quantity: number;
  unit_label: string | null;
  selected_price_tier_label: string | null;
  selected_price_label: string | null;
  device_name: string | null;
  cartridge_type: string | null;
  color_selection: string | null;
  saver_set: boolean;
  item_note: string | null;
  sort_order: number;
  classic_products: ClassicProductExportData | ClassicProductExportData[] | null;
};

type ClassicOrderItem = {
  id: string;
  product_id: string | null;
  product_slug: string | null;
  product_title: string;
  product_subtitle: string | null;
  category: string | null;
  quantity: number;
  unit_label: string | null;
  selected_price_tier_label: string | null;
  selected_price_label: string | null;
  device_name: string | null;
  cartridge_type: string | null;
  color_selection: string | null;
  saver_set: boolean;
  item_note: string | null;
  sort_order: number;
  classic_products: ClassicProductExportData | null;
};

type RawClassicOrder = {
  id: string;
  order_number: string | null;
  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  customer_number: string | null;
  customer_note: string | null;
  internal_note: string | null;
  status: string;
  export_status: string;
  created_at: string;
  classic_order_items: RawClassicOrderItem[] | null;
};

type ClassicOrder = {
  id: string;
  order_number: string | null;
  customer_type: string | null;
  company_name: string | null;
  contact_name: string;
  email: string;
  phone: string | null;
  customer_number: string | null;
  customer_note: string | null;
  internal_note: string | null;
  status: string;
  export_status: string;
  created_at: string;
  classic_order_items: ClassicOrderItem[];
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

function csvEscape(value: unknown) {
  if (value === null || value === undefined) return "";

  const stringValue = String(value);
  const escaped = stringValue.replaceAll('"', '""');

  return `"${escaped}"`;
}

function formatDateForCsv(value: string | null) {
  if (!value) return "";

  try {
    return new Intl.DateTimeFormat("de-DE", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function normalizePriceLabel(priceLabel: string | null) {
  if (!priceLabel) return "";

  const match = priceLabel.match(/([0-9]+(?:[,.][0-9]{1,2})?)/);

  if (!match) return "";

  return match[1].replace(",", ".");
}

function normalizeVatRate(value: number | null | undefined) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "19";
  }

  return String(value).replace(",", ".");
}

function buildProductName(item: ClassicOrderItem) {
  return [item.product_title, item.product_subtitle].filter(Boolean).join(" - ");
}

function normalizeClassicProductRelation(
  value: ClassicProductExportData | ClassicProductExportData[] | null
) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function normalizeOrder(rawOrder: RawClassicOrder): ClassicOrder {
  return {
    id: rawOrder.id,
    order_number: rawOrder.order_number,
    customer_type: rawOrder.customer_type,
    company_name: rawOrder.company_name,
    contact_name: rawOrder.contact_name,
    email: rawOrder.email,
    phone: rawOrder.phone,
    customer_number: rawOrder.customer_number,
    customer_note: rawOrder.customer_note,
    internal_note: rawOrder.internal_note,
    status: rawOrder.status,
    export_status: rawOrder.export_status,
    created_at: rawOrder.created_at,
    classic_order_items: (rawOrder.classic_order_items ?? [])
      .map((item) => ({
        id: item.id,
        product_id: item.product_id,
        product_slug: item.product_slug,
        product_title: item.product_title,
        product_subtitle: item.product_subtitle,
        category: item.category,
        quantity: item.quantity,
        unit_label: item.unit_label,
        selected_price_tier_label: item.selected_price_tier_label,
        selected_price_label: item.selected_price_label,
        device_name: item.device_name,
        cartridge_type: item.cartridge_type,
        color_selection: item.color_selection,
        saver_set: item.saver_set,
        item_note: item.item_note,
        sort_order: item.sort_order,
        classic_products: normalizeClassicProductRelation(item.classic_products),
      }))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

function buildCsv(order: ClassicOrder) {
  const headers = [
    "Importtyp",
    "Bestellnummer",
    "Bestelldatum",
    "Status",
    "Exportstatus",

    "Kundentyp",
    "Kundennummer",
    "Firma",
    "Ansprechpartner",
    "E-Mail",
    "Telefon",

    "Positionsnummer",
    "Artikelnummer",
    "EAN",
    "Lieferantenartikelnummer",
    "WaWi-Match-Key",
    "Produkt-Slug",
    "Produktname",
    "Produktuntertitel",
    "Kategorie",

    "Menge",
    "Einheit",
    "Export-Einheit",

    "Preisstaffel",
    "Preis-Text",
    "Einzelpreis-Netto-Brutto-unbekannt",
    "Steuersatz",

    "Gerätename",
    "Variante",
    "Farbe",
    "Spar-Set",

    "Positionshinweis",
    "Kundenhinweis",
    "Interne Notiz",

    "Exportkonto",
    "Quelle",
  ];

  const rows = order.classic_order_items.map((item, index) => {
    const product = item.classic_products;
    const exportUnit = product?.export_unit || item.unit_label || "";
    const normalizedPrice = normalizePriceLabel(item.selected_price_label);
    const vatRate = normalizeVatRate(product?.vat_rate);

    return [
      "classic_order",
      order.order_number || "",
      formatDateForCsv(order.created_at),
      order.status,
      order.export_status,

      order.customer_type || "",
      order.customer_number || "",
      order.company_name || "",
      order.contact_name,
      order.email,
      order.phone || "",

      index + 1,
      product?.article_number || "",
      product?.ean || "",
      product?.supplier_sku || "",
      product?.wawi_match_key || "",
      item.product_slug || "",
      buildProductName(item),
      item.product_subtitle || "",
      item.category || "",

      item.quantity,
      item.unit_label || "",
      exportUnit,

      item.selected_price_tier_label || "",
      item.selected_price_label || "",
      normalizedPrice,
      vatRate,

      item.device_name || "",
      item.cartridge_type || "",
      item.color_selection || "",
      item.saver_set ? "Ja" : "Nein",

      item.item_note || "",
      order.customer_note || "",
      order.internal_note || "",

      product?.export_account || "",
      "bss-bestellung.de/klassiker",
    ];
  });

  return [headers, ...rows]
    .map((row) => row.map(csvEscape).join(";"))
    .join("\r\n");
}

function buildExportPayload(order: ClassicOrder) {
  return {
    version: "classic_order_export_v2",
    order_id: order.id,
    order_number: order.order_number,
    generated_at: new Date().toISOString(),
    columns: [
      "Importtyp",
      "Bestellnummer",
      "Bestelldatum",
      "Status",
      "Exportstatus",
      "Kundentyp",
      "Kundennummer",
      "Firma",
      "Ansprechpartner",
      "E-Mail",
      "Telefon",
      "Positionsnummer",
      "Artikelnummer",
      "EAN",
      "Lieferantenartikelnummer",
      "WaWi-Match-Key",
      "Produkt-Slug",
      "Produktname",
      "Produktuntertitel",
      "Kategorie",
      "Menge",
      "Einheit",
      "Export-Einheit",
      "Preisstaffel",
      "Preis-Text",
      "Einzelpreis-Netto-Brutto-unbekannt",
      "Steuersatz",
      "Gerätename",
      "Variante",
      "Farbe",
      "Spar-Set",
      "Positionshinweis",
      "Kundenhinweis",
      "Interne Notiz",
      "Exportkonto",
      "Quelle",
    ],
  };
}

function safeFileName(value: string) {
  return value
    .toLowerCase()
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const id = params.id;

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return new Response("Supabase ist nicht vollständig konfiguriert.", {
      status: 500,
    });
  }

  const { data, error } = await supabaseAdmin
    .from("classic_orders")
    .select(
      `
        id,
        order_number,
        customer_type,
        company_name,
        contact_name,
        email,
        phone,
        customer_number,
        customer_note,
        internal_note,
        status,
        export_status,
        created_at,
        classic_order_items (
          id,
          product_id,
          product_slug,
          product_title,
          product_subtitle,
          category,
          quantity,
          unit_label,
          selected_price_tier_label,
          selected_price_label,
          device_name,
          cartridge_type,
          color_selection,
          saver_set,
          item_note,
          sort_order,
          classic_products (
            id,
            article_number,
            ean,
            supplier_sku,
            wawi_match_key,
            vat_rate,
            export_unit,
            export_account
          )
        )
      `
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    return new Response(error?.message || "Bestellung nicht gefunden.", {
      status: 404,
    });
  }

  const order = normalizeOrder(data as unknown as RawClassicOrder);

  const csv = buildCsv(order);
  const orderNumber = order.order_number || order.id;
  const fileName = `${safeFileName(orderNumber)}-wawi-export.csv`;

  await supabaseAdmin.from("classic_order_exports").insert({
    order_id: order.id,
    export_type: "csv_wawi_v2",
    export_file_name: fileName,
    export_payload: buildExportPayload(order),
    created_by: "admin",
  });

  await supabaseAdmin
    .from("classic_orders")
    .update({
      export_status: "exported",
      status: order.status === "new" ? "exported" : order.status,
      exported_at: new Date().toISOString(),
      exported_by: "admin",
    })
    .eq("id", order.id);

  const csvWithBom = `\uFEFF${csv}`;

  return new Response(csvWithBom, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}