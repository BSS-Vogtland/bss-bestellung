import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../../../lib/supabase-admin";

export const runtime = "nodejs";

type AnyRow = Record<string, unknown>;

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

function readText(row: AnyRow | null | undefined, keys: string[]) {
  if (!row) return "";

  for (const key of keys) {
    const value = row[key];

    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }

  return "";
}

function readNullableText(row: AnyRow | null | undefined, keys: string[]) {
  const value = readText(row, keys);
  return value || null;
}

function readNumber(row: AnyRow | null | undefined, keys: string[], fallback = 0) {
  if (!row) return fallback;

  for (const key of keys) {
    const value = row[key];

    if (typeof value === "number" && Number.isFinite(value)) return value;

    if (typeof value === "string" && value.trim()) {
      const parsed = Number(value.replace(",", "."));
      if (!Number.isNaN(parsed)) return parsed;
    }
  }

  return fallback;
}

function getEnvValue(name: string) {
  const value = process.env[name];

  if (!value || !value.trim()) {
    throw new Error(`${name} ist nicht gesetzt.`);
  }

  return value.trim();
}

function getOrderNumber(order: AnyRow) {
  return (
    readText(order, [
      "order_number",
      "classic_order_number",
      "orderNumber",
      "number",
      "id",
    ]) || "Klassiker-Bestellung"
  );
}

function getOrderTotal(order: AnyRow, items: AnyRow[]) {
  const directTotal = readNumber(
    order,
    [
      "total_amount",
      "total_gross",
      "gross_total",
      "order_total",
      "total_price",
      "grand_total",
      "total",
    ],
    -1
  );

  if (directTotal >= 0) return directTotal;

  return items.reduce((sum, item) => {
    const quantity = readNumber(item, ["quantity", "qty", "amount"], 1);
    const unitPrice = readNumber(
      item,
      ["unit_price", "price", "unit_price_gross", "gross_price", "selected_price"],
      0
    );
    const lineTotal = readNumber(
      item,
      ["line_total", "total_price", "row_total", "total"],
      quantity * unitPrice
    );

    return sum + lineTotal;
  }, 0);
}

function getCustomerName(order: AnyRow) {
  return (
    readText(order, [
      "company_name",
      "customer_company",
      "customer_name",
      "billing_name",
      "name",
      "contact_person",
    ]) || "Klassiker-Kunde"
  );
}

function getCustomerEmail(order: AnyRow) {
  return readNullableText(order, [
    "customer_email",
    "email",
    "billing_email",
    "invoice_email",
  ]);
}

function getClassicProductId(item: AnyRow) {
  return readNullableText(item, ["classic_product_id", "product_id"]);
}

function getProductSlug(item: AnyRow, classicProduct: AnyRow | null) {
  return (
    readNullableText(item, ["product_slug", "classic_product_slug", "slug"]) ||
    readNullableText(classicProduct, ["slug", "product_slug"])
  );
}

function getProductName(item: AnyRow, classicProduct: AnyRow | null) {
  return (
    readText(item, ["product_name", "name", "title"]) ||
    readText(classicProduct, ["name", "title", "product_name"]) ||
    "Klassiker-Artikel"
  );
}

function getUnit(item: AnyRow, classicProduct: AnyRow | null) {
  return (
    readText(item, ["unit", "export_unit"]) ||
    readText(classicProduct, ["export_unit", "unit"]) ||
    "Stück"
  );
}

function getQuantity(item: AnyRow) {
  const quantity = readNumber(item, ["quantity", "qty", "amount"], 1);
  return quantity > 0 ? quantity : 1;
}

function getUnitPrice(item: AnyRow) {
  return readNumber(
    item,
    ["unit_price", "price", "unit_price_gross", "gross_price", "selected_price"],
    0
  );
}

function getLineTotal(item: AnyRow, quantity: number, unitPrice: number) {
  return readNumber(
    item,
    ["line_total", "total_price", "row_total", "total"],
    quantity * unitPrice
  );
}

async function markClassicOrder(params: {
  classicOrderId: string;
  importedToWawi: boolean;
  importedOrderId?: number | null;
  importError?: string | null;
}) {
  await supabaseAdmin
    .from("classic_orders")
    .update({
      imported_to_wawi: params.importedToWawi,
      imported_order_id: params.importedOrderId ?? null,
      imported_at: params.importedToWawi ? new Date().toISOString() : null,
      import_error: params.importError ?? null,
    })
    .eq("id", params.classicOrderId);
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> | { id: string } }
) {
  const params = await context.params;
  const classicOrderId = decodeURIComponent(params.id);

  try {
    const wawiImportUrl = getEnvValue("WAWI_IMPORT_URL");
    const wawiImportSecret = getEnvValue("WAWI_IMPORT_SECRET");

    const { data: orderData, error: orderError } = await supabaseAdmin
      .from("classic_orders")
      .select("*")
      .eq("id", classicOrderId)
      .maybeSingle();

    if (orderError) {
      throw new Error(`Klassiker-Bestellung konnte nicht geladen werden: ${orderError.message}`);
    }

    if (!orderData) {
      return NextResponse.json(
        { success: false, error: "Klassiker-Bestellung nicht gefunden." },
        { status: 404 }
      );
    }

    const classicOrder = orderData as AnyRow;

    if (
      classicOrder.imported_to_wawi === true &&
      classicOrder.imported_order_id !== null &&
      classicOrder.imported_order_id !== undefined
    ) {
      return NextResponse.json({
        success: true,
        alreadyImported: true,
        importedOrderId: classicOrder.imported_order_id,
        message: "Diese Klassiker-Bestellung wurde bereits in die WaWi übernommen.",
      });
    }

    const { data: itemData, error: itemError } = await supabaseAdmin
      .from("classic_order_items")
      .select("*")
      .eq("classic_order_id", classicOrderId)
      .order("id", { ascending: true });

    if (itemError) {
      throw new Error(`Klassiker-Positionen konnten nicht geladen werden: ${itemError.message}`);
    }

    const items = ((itemData ?? []) as unknown) as AnyRow[];

    if (items.length === 0) {
      throw new Error("Diese Klassiker-Bestellung enthält keine Positionen.");
    }

    const classicProductIds = Array.from(
      new Set(
        items
          .map((item) => getClassicProductId(item))
          .filter((value): value is string => Boolean(value))
      )
    );

    let classicProducts: AnyRow[] = [];

    if (classicProductIds.length > 0) {
      const { data: productData, error: productError } = await supabaseAdmin
        .from("classic_products")
        .select("*")
        .in("id", classicProductIds);

      if (productError) {
        throw new Error(`Klassiker-Produkte konnten nicht geladen werden: ${productError.message}`);
      }

      classicProducts = ((productData ?? []) as unknown) as AnyRow[];
    }

    const classicProductById = new Map(
      classicProducts.map((product) => [String(product.id), product])
    );

    const payloadItems = items.map((item) => {
      const classicProductId = getClassicProductId(item);
      const classicProduct =
        classicProductId && classicProductById.has(classicProductId)
          ? classicProductById.get(classicProductId) ?? null
          : null;

      const quantity = getQuantity(item);
      const unitPrice = getUnitPrice(item);

      return {
        sourceOrderItemId: readNullableText(item, ["id"]),
        classicProductId,
        productSlug: getProductSlug(item, classicProduct),
        productName: getProductName(item, classicProduct),
        quantity,
        unit: getUnit(item, classicProduct),
        unitPrice,
        lineTotal: getLineTotal(item, quantity, unitPrice),
        articleNumber:
          readNullableText(classicProduct, ["article_number"]) ||
          readNullableText(item, ["article_number"]),
        ean:
          readNullableText(classicProduct, ["ean"]) ||
          readNullableText(item, ["ean"]),
        supplierSku:
          readNullableText(classicProduct, ["supplier_sku"]) ||
          readNullableText(item, ["supplier_sku"]),
        wawiMatchKey:
          readNullableText(classicProduct, ["wawi_match_key"]) ||
          readNullableText(item, ["wawi_match_key"]),
        vatRate:
          readNumber(classicProduct, ["vat_rate"], readNumber(item, ["vat_rate"], 19)),
        exportUnit:
          readNullableText(classicProduct, ["export_unit"]) ||
          readNullableText(item, ["export_unit"]),
        exportAccount:
          readNullableText(classicProduct, ["export_account"]) ||
          readNullableText(item, ["export_account"]),
      };
    });

    const payload = {
      sourceSystem: "bss-bestellung.de",
      sourceOrderId: classicOrderId,
      sourceOrderNumber: getOrderNumber(classicOrder),
      customerUserId: readNullableText(classicOrder, [
        "customer_user_id",
        "user_id",
      ]),
      customerName: getCustomerName(classicOrder),
      customerEmail: getCustomerEmail(classicOrder),
      totalAmount: getOrderTotal(classicOrder, items),
      rawOrder: classicOrder,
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

    await markClassicOrder({
      classicOrderId,
      importedToWawi: true,
      importedOrderId: Number(result.importedOrderId),
      importError: null,
    });

    return NextResponse.json({
      success: true,
      alreadyImported: Boolean(result.alreadyImported),
      importedOrderId: result.importedOrderId,
      itemCount: result.itemCount ?? payloadItems.length,
      message:
        result.message ||
        "Klassiker-Bestellung wurde erfolgreich in die WaWi übernommen.",
    });
  } catch (error) {
    const readableError = getReadableError(error);

    console.error("Fehler beim Senden der Klassiker-Bestellung an WaWi:", error);

    await markClassicOrder({
      classicOrderId,
      importedToWawi: false,
      importedOrderId: null,
      importError: readableError,
    });

    return NextResponse.json(
      {
        success: false,
        error: readableError,
      },
      { status: 500 }
    );
  }
}