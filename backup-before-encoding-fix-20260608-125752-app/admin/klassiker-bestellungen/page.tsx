import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type ClassicOrderItem = {
  id: string;
  product_id: string | null;
  price_tier_id: string | null;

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

  created_at: string;
  updated_at: string;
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
  source: string;

  imported_to_wawi: boolean | null;
  imported_order_id: number | string | null;
  imported_at: string | null;
  import_error: string | null;

  created_at: string;
  updated_at: string;
  exported_at: string | null;
  exported_by: string | null;

  classic_order_items: ClassicOrderItem[];
};

type ClassicProductExportRow = {
  id: string;
  slug: string | null;
  title: string | null;
  article_number: string | null;
  ean: string | null;
  supplier_sku: string | null;
  wawi_match_key: string | null;
  vat_rate: number | string | null;
  export_unit: string | null;
  export_account: string | null;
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

function exportStatusLabel(status: string) {
  if (status === "not_exported") return "Nicht exportiert";
  if (status === "exported") return "Exportiert";
  if (status === "export_error") return "Exportfehler";
  return status;
}

function exportStatusClass(status: string) {
  if (status === "exported") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100";
  }

  if (status === "export_error") {
    return "bg-red-50 text-red-700 ring-1 ring-red-100";
  }

  return "bg-amber-50 text-amber-700 ring-1 ring-amber-100";
}

function getOrderTitle(order: ClassicOrder) {
  return order.company_name || order.contact_name;
}

function isImportedToWawi(order: ClassicOrder) {
  return Boolean(order.imported_to_wawi && order.imported_order_id);
}

function getReadableError(error: unknown) {
  if (!error) return "Unbekannter Fehler";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;

  if (typeof error === "object") {
    const maybeMessage =
      "message" in error &&
      typeof (error as { message?: unknown }).message === "string"
        ? (error as { message: string }).message
        : null;

    if (maybeMessage) return maybeMessage;

    try {
      return JSON.stringify(error);
    } catch {
      return "Fehlerobjekt konnte nicht gelesen werden";
    }
  }

  return String(error);
}

function getEnvValue(name: string) {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`${name} ist nicht gesetzt.`);
  }

  return value.trim();
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) return value;

  if (typeof value === "string" && value.trim()) {
    const cleaned = value
      .replace(/\s/g, "")
      .replace("â‚¬", "")
      .replace(",", ".")
      .replace(/[^\d.-]/g, "");

    const parsed = Number(cleaned);

    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

function parsePriceFromLabel(value: string | null | undefined) {
  if (!value) return 0;

  const match = value
    .replace(/\s/g, "")
    .replace(",", ".")
    .match(/(\d+(\.\d+)?)/);

  if (!match) return 0;

  const parsed = Number(match[1]);

  return Number.isNaN(parsed) ? 0 : parsed;
}

function getItemUnitPrice(item: ClassicOrderItem) {
  return parsePriceFromLabel(item.selected_price_label);
}

function getItemLineTotal(item: ClassicOrderItem) {
  return getItemUnitPrice(item) * item.quantity;
}

function getOrderTotal(order: ClassicOrder) {
  return order.classic_order_items.reduce((sum, item) => {
    return sum + getItemLineTotal(item);
  }, 0);
}

function getWawiAdminBaseUrl() {
  const value = process.env.NEXT_PUBLIC_WAWI_ADMIN_BASE_URL;
  return value?.trim() || "";
}

async function getOrders() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      orders: [] as ClassicOrder[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("classic_orders")
    .select(
      `
        *,
        classic_order_items (
          id,
          product_id,
          price_tier_id,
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
          created_at,
          updated_at
        )
      `
    )
    .order("created_at", { ascending: false })
    .order("sort_order", {
      ascending: true,
      referencedTable: "classic_order_items",
    })
    .limit(200);

  if (error) {
    return {
      orders: [] as ClassicOrder[],
      error: error.message,
    };
  }

  return {
    orders: (data ?? []) as ClassicOrder[],
    error: null,
  };
}

async function updateClassicOrder(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const status = clean(formData.get("status"));
  const internalNote = clean(formData.get("internal_note"));

  if (!id) {
    throw new Error("Bestell-ID fehlt.");
  }

  const allowedStatus = ["new", "in_progress", "exported", "done", "archived"];

  if (!allowedStatus.includes(status)) {
    throw new Error("UngÃ¼ltiger Status.");
  }

  const { error } = await supabaseAdmin
    .from("classic_orders")
    .update({
      status,
      internal_note: internalNote || null,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/klassiker-bestellungen");
  revalidatePath("/admin");
}

async function archiveClassicOrder(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Bestell-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("classic_orders")
    .update({
      status: "archived",
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/klassiker-bestellungen");
  revalidatePath("/admin");
}

async function deleteClassicOrder(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Bestell-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("classic_orders")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/klassiker-bestellungen");
  revalidatePath("/admin");
}

async function importClassicOrderToWawi(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Bestell-ID fehlt.");
  }

  try {
    const wawiImportUrl = getEnvValue("WAWI_IMPORT_URL");
    const wawiImportSecret = getEnvValue("WAWI_IMPORT_SECRET");

    const { data: orderData, error: orderError } = await supabaseAdmin
      .from("classic_orders")
      .select(
        `
          *,
          classic_order_items (
            id,
            product_id,
            price_tier_id,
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
            created_at,
            updated_at
          )
        `
      )
      .eq("id", id)
      .maybeSingle();

    if (orderError) {
      throw new Error(
        `Klassiker-Bestellung konnte nicht geladen werden: ${orderError.message}`
      );
    }

    if (!orderData) {
      throw new Error("Klassiker-Bestellung nicht gefunden.");
    }

    const order = orderData as ClassicOrder;

    if (isImportedToWawi(order)) {
      revalidatePath("/admin/klassiker-bestellungen");
      return;
    }

    if (!order.classic_order_items || order.classic_order_items.length === 0) {
      throw new Error("Diese Klassiker-Bestellung enthÃ¤lt keine Positionen.");
    }

    const classicProductIds = Array.from(
      new Set(
        order.classic_order_items
          .map((item) => item.product_id)
          .filter((value): value is string => Boolean(value))
      )
    );

    let classicProducts: ClassicProductExportRow[] = [];

    if (classicProductIds.length > 0) {
      const { data: productData, error: productError } = await supabaseAdmin
        .from("classic_products")
        .select(
          `
            id,
            slug,
            title,
            article_number,
            ean,
            supplier_sku,
            wawi_match_key,
            vat_rate,
            export_unit,
            export_account
          `
        )
        .in("id", classicProductIds);

      if (productError) {
        throw new Error(
          `Klassiker-Produkte konnten nicht geladen werden: ${productError.message}`
        );
      }

      classicProducts = (productData ?? []) as ClassicProductExportRow[];
    }

    const productById = new Map(
      classicProducts.map((product) => [String(product.id), product])
    );

    const payloadItems = order.classic_order_items.map((item) => {
      const classicProduct = item.product_id
        ? productById.get(String(item.product_id)) ?? null
        : null;

      const unitPrice = getItemUnitPrice(item);
      const lineTotal = getItemLineTotal(item);

      return {
        sourceOrderItemId: item.id,
        classicProductId: item.product_id,
        productSlug:
          item.product_slug || classicProduct?.slug || classicProduct?.id || null,
        productName:
          item.product_title +
          (item.product_subtitle ? ` â€“ ${item.product_subtitle}` : ""),
        quantity: item.quantity,
        unit: classicProduct?.export_unit || item.unit_label || "StÃ¼ck",
        unitPrice,
        lineTotal,
        articleNumber: classicProduct?.article_number ?? null,
        ean: classicProduct?.ean ?? null,
        supplierSku: classicProduct?.supplier_sku ?? null,
        wawiMatchKey: classicProduct?.wawi_match_key ?? null,
        vatRate: toNumber(classicProduct?.vat_rate, 19),
        exportUnit: classicProduct?.export_unit ?? item.unit_label ?? null,
        exportAccount: classicProduct?.export_account ?? null,
      };
    });

    const payload = {
      sourceSystem: "bss-bestellung.de",
      sourceOrderId: order.id,
      sourceOrderNumber: order.order_number,
      customerUserId: null,
      customerName: getOrderTitle(order),
      customerEmail: order.email,
      totalAmount: getOrderTotal(order),
      rawOrder: {
        id: order.id,
        order_number: order.order_number,
        customer_type: order.customer_type,
        company_name: order.company_name,
        contact_name: order.contact_name,
        email: order.email,
        phone: order.phone,
        customer_number: order.customer_number,
        customer_note: order.customer_note,
        status: order.status,
        export_status: order.export_status,
        source: order.source,
        created_at: order.created_at,
      },
      items: payloadItems,
    };

    const response = await fetch(wawiImportUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bss-import-secret": wawiImportSecret,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || !result?.success) {
      throw new Error(
        result?.error || "WaWi-Import konnte nicht abgeschlossen werden."
      );
    }

    await supabaseAdmin
      .from("classic_orders")
      .update({
        imported_to_wawi: true,
        imported_order_id: result.importedOrderId ?? null,
        imported_at: new Date().toISOString(),
        import_error: null,
      })
      .eq("id", id);
  } catch (error) {
    const readableError = getReadableError(error);

    await supabaseAdmin
      .from("classic_orders")
      .update({
        imported_to_wawi: false,
        imported_order_id: null,
        imported_at: null,
        import_error: readableError,
      })
      .eq("id", id);
  }

  revalidatePath("/admin/klassiker-bestellungen");
  revalidatePath("/admin");
}

function OrderItemCard({ item }: { item: ClassicOrderItem }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F8FBFD] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-base font-black text-[#071832]">
            {item.product_title}
            {item.product_subtitle ? ` â€“ ${item.product_subtitle}` : ""}
          </p>

          <p className="mt-1 text-sm text-slate-600">
            {item.category || "Klassiker"}
          </p>
        </div>

        <div className="rounded-full bg-white px-3 py-1 text-sm font-black text-[#071832] ring-1 ring-slate-200">
          Menge: {item.quantity}
          {item.unit_label ? ` ${item.unit_label}` : ""}
        </div>
      </div>

      {item.selected_price_tier_label || item.selected_price_label ? (
        <div className="mt-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-[#AF1B14]">
          {[item.selected_price_tier_label, item.selected_price_label]
            .filter(Boolean)
            .join(" Â· ")}
        </div>
      ) : null}

      {item.device_name ||
      item.cartridge_type ||
      item.color_selection ||
      item.saver_set ? (
        <div className="mt-3 grid gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          {item.device_name ? (
            <p>
              <span className="font-black text-[#071832]">GerÃ¤t:</span>{" "}
              {item.device_name}
            </p>
          ) : null}

          {item.cartridge_type ? (
            <p>
              <span className="font-black text-[#071832]">Variante:</span>{" "}
              {item.cartridge_type}
            </p>
          ) : null}

          {item.color_selection ? (
            <p>
              <span className="font-black text-[#071832]">Farbe:</span>{" "}
              {item.color_selection}
            </p>
          ) : null}

          <p>
            <span className="font-black text-[#071832]">Spar-Set:</span>{" "}
            {item.saver_set ? "Ja" : "Nein"}
          </p>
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

function WawiImportBox({ order }: { order: ClassicOrder }) {
  const imported = isImportedToWawi(order);
  const wawiAdminBaseUrl = getWawiAdminBaseUrl();
  const importedOrderId = order.imported_order_id
    ? String(order.imported_order_id)
    : "";
  const wawiOrderUrl =
    wawiAdminBaseUrl && importedOrderId
      ? `${wawiAdminBaseUrl.replace(/\/$/, "")}/admin/orders/${importedOrderId}`
      : "";

  return (
    <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-white p-4">
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        WaWi-Ãœbernahme
      </p>

      {imported ? (
        <div className="grid gap-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3">
            <p className="text-sm font-black text-emerald-800">
              Erfolgreich in WaWi Ã¼bernommen
            </p>
            <p className="mt-1 text-sm text-emerald-700">
              Interner Auftrag: {importedOrderId || "Nicht gesetzt"}
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Ãœbernommen am: {formatDate(order.imported_at)}
            </p>
          </div>

          {wawiOrderUrl ? (
            <a
              href={wawiOrderUrl}
              target="_blank"
              className="rounded-full border border-emerald-200 bg-white px-5 py-3 text-center text-sm font-black text-emerald-800 transition hover:bg-emerald-50"
            >
              WaWi-Auftrag Ã¶ffnen
            </a>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3">
          {order.import_error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3">
              <p className="text-sm font-black text-red-800">
                Letzter Importfehler
              </p>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-red-700">
                {order.import_error}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
              <p className="text-sm font-black text-amber-800">
                Noch nicht in WaWi Ã¼bernommen
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-700">
                Beim Klick wird nur ein interner WaWi-Auftrag erzeugt. Es wird
                kein Bestand gebucht, kein Lieferschein erstellt und keine
                Rechnung erzeugt.
              </p>
            </div>
          )}

          <form action={importClassicOrderToWawi}>
            <input type="hidden" name="id" value={order.id} />
            <button
              type="submit"
              className="w-full rounded-full bg-emerald-700 px-5 py-3 text-sm font-black text-white transition hover:bg-emerald-800"
            >
              In WaWi Ã¼bernehmen
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default async function AdminKlassikerBestellungenPage() {
  const { orders, error } = await getOrders();

  const newCount = orders.filter((order) => order.status === "new").length;
  const progressCount = orders.filter(
    (order) => order.status === "in_progress"
  ).length;
  const wawiImportedCount = orders.filter(isImportedToWawi).length;
  const wawiErrorCount = orders.filter((order) => Boolean(order.import_error))
    .length;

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
                Klassiker-Bestellungen
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier siehst Du die Sammelanfragen aus dem Klassiker-Bereich. Du
                kannst Positionen prÃ¼fen, Status setzen, CSV-Dateien exportieren
                oder die Bestellung per Klick als internen WaWi-Auftrag
                Ã¼bernehmen.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Neu</p>
                <p className="mt-2 text-4xl font-black">{newCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">
                  In Bearbeitung
                </p>
                <p className="mt-2 text-4xl font-black">{progressCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">
                  WaWi Ã¼bernommen
                </p>
                <p className="mt-2 text-4xl font-black">{wawiImportedCount}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">WaWi Fehler</p>
                <p className="mt-2 text-4xl font-black">{wawiErrorCount}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Warenwirtschaft
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Bestellungen prÃ¼fen, exportieren und Ã¼bernehmen
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              WaWi-Ãœbernahme erzeugt nur einen internen Auftrag. Bestand,
              Lieferschein und Rechnung bleiben unberÃ¼hrt.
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
              href="/klassiker"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Klassiker Ã¶ffnen
            </Link>
          </div>
        </section>

        {error ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-900">
            {error}
          </section>
        ) : null}

        {!error && orders.length === 0 ? (
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-black text-[#071832]">
              Noch keine Klassiker-Bestellungen vorhanden.
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Sobald ein Kunde auf der Klassiker-Seite Produkte sammelt und
              absendet, erscheinen die VorgÃ¤nge hier.
            </p>
          </section>
        ) : null}

        {!error && orders.length > 0 ? (
          <section className="grid gap-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-200 bg-[#F8FBFD] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="mb-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-[0.14em] ${statusClass(
                            order.status
                          )}`}
                        >
                          {statusLabel(order.status)}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ${exportStatusClass(
                            order.export_status
                          )}`}
                        >
                          {exportStatusLabel(order.export_status)}
                        </span>

                        {isImportedToWawi(order) ? (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
                            WaWi Ã¼bernommen
                          </span>
                        ) : order.import_error ? (
                          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-black text-red-700 ring-1 ring-red-100">
                            WaWi Fehler
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700 ring-1 ring-amber-100">
                            WaWi offen
                          </span>
                        )}

                        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                          {order.classic_order_items.length} Position
                          {order.classic_order_items.length === 1 ? "" : "en"}
                        </span>
                      </div>

                      <h3 className="text-2xl font-black text-[#071832]">
                        {order.order_number || "Ohne Nummer"} Â·{" "}
                        {getOrderTitle(order)}
                      </h3>

                      <p className="mt-2 text-sm font-semibold text-slate-600">
                        Eingegangen am {formatDate(order.created_at)}
                      </p>

                      {order.exported_at ? (
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          Exportiert am {formatDate(order.exported_at)}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`/api/admin/klassiker-bestellungen/${order.id}/export`}
                        className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                      >
                        CSV exportieren
                      </a>

                      <a
                        href={`mailto:${order.email}?subject=${encodeURIComponent(
                          `RÃ¼ckfrage zu Deiner Klassiker-Anfrage ${
                            order.order_number || ""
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
                        <p className="font-black text-[#071832]">
                          Ansprechpartner
                        </p>
                        <p className="text-slate-600">{order.contact_name}</p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">
                          Firma / Einrichtung
                        </p>
                        <p className="text-slate-600">
                          {order.company_name || "Nicht angegeben"}
                        </p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">E-Mail</p>
                        <a
                          href={`mailto:${order.email}`}
                          className="break-all text-[#AF1B14] underline-offset-4 hover:underline"
                        >
                          {order.email}
                        </a>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Telefon</p>
                        {order.phone ? (
                          <a
                            href={`tel:${order.phone}`}
                            className="text-[#AF1B14] underline-offset-4 hover:underline"
                          >
                            {order.phone}
                          </a>
                        ) : (
                          <p className="text-slate-600">Nicht angegeben</p>
                        )}
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">
                          Kundennummer
                        </p>
                        <p className="text-slate-600">
                          {order.customer_number || "Nicht angegeben"}
                        </p>
                      </div>

                      <div>
                        <p className="font-black text-[#071832]">Kundentyp</p>
                        <p className="text-slate-600">
                          {order.customer_type || "Nicht angegeben"}
                        </p>
                      </div>

                      {order.customer_note ? (
                        <div>
                          <p className="font-black text-[#071832]">
                            Kundenhinweis
                          </p>
                          <p className="whitespace-pre-wrap text-slate-600">
                            {order.customer_note}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    <WawiImportBox order={order} />
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Positionen
                    </p>

                    <div className="grid gap-3">
                      {order.classic_order_items.map((item) => (
                        <OrderItemCard key={item.id} item={item} />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] border border-slate-200 bg-[#F8FBFD] p-4">
                    <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                      Bearbeitung
                    </p>

                    <form action={updateClassicOrder} className="grid gap-4">
                      <input type="hidden" name="id" value={order.id} />

                      <label className="block">
                        <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
                          Status
                        </span>
                        <select
                          name="status"
                          defaultValue={order.status}
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
                        >
                          <option value="new">Neu</option>
                          <option value="in_progress">In Bearbeitung</option>
                          <option value="exported">Exportiert</option>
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
                          defaultValue={order.internal_note ?? ""}
                          rows={7}
                          placeholder="Interne Hinweise, RÃ¼ckfragen, Importstatus..."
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
                      <form action={archiveClassicOrder}>
                        <input type="hidden" name="id" value={order.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
                        >
                          Archivieren
                        </button>
                      </form>

                      <form action={deleteClassicOrder}>
                        <input type="hidden" name="id" value={order.id} />
                        <button
                          type="submit"
                          className="w-full rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                        >
                          EndgÃ¼ltig lÃ¶schen
                        </button>
                      </form>

                      <p className="rounded-2xl border border-red-100 bg-white px-4 py-3 text-xs leading-5 text-red-700">
                        LÃ¶schen entfernt den kompletten Klassiker-Vorgang
                        inklusive Positionen und Exporthistorie dauerhaft. FÃ¼r
                        echte VorgÃ¤nge besser â€žArchivierenâ€œ verwenden.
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

