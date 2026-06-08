import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type ClassicOrderItemPayload = {
  productId?: string | null;
  priceTierId?: string | null;

  productSlug?: string | null;
  productTitle?: string | null;
  productSubtitle?: string | null;
  category?: string | null;

  quantity?: number | string | null;
  unitLabel?: string | null;

  selectedPriceTierLabel?: string | null;
  selectedPriceLabel?: string | null;

  deviceName?: string | null;
  cartridgeType?: string | null;
  colorSelection?: string | null;
  saverSet?: boolean | null;

  itemNote?: string | null;
};

type ClassicOrderPayload = {
  customerType?: string | null;
  companyName?: string | null;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;

  customerNumber?: string | null;
  customerNote?: string | null;

  items?: ClassicOrderItemPayload[];
};

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function parseQuantity(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value > 0 ? value : 1;
  }

  if (typeof value === "string") {
    const normalized = value.replace(",", ".").trim();
    const parsed = Number(normalized);

    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return 1;
}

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

function validateEmail(email: string) {
  return email.includes("@") && email.includes(".");
}

function normalizeItems(items: ClassicOrderItemPayload[]) {
  return items
    .map((item, index) => {
      const productTitle = clean(item.productTitle);
      const productSlug = clean(item.productSlug);
      const productSubtitle = clean(item.productSubtitle);
      const category = clean(item.category);

      return {
        product_id: clean(item.productId) || null,
        price_tier_id: clean(item.priceTierId) || null,

        product_slug: productSlug || null,
        product_title: productTitle,
        product_subtitle: productSubtitle || null,
        category: category || null,

        quantity: parseQuantity(item.quantity),
        unit_label: clean(item.unitLabel) || null,

        selected_price_tier_label: clean(item.selectedPriceTierLabel) || null,
        selected_price_label: clean(item.selectedPriceLabel) || null,

        device_name: clean(item.deviceName) || null,
        cartridge_type: clean(item.cartridgeType) || null,
        color_selection: clean(item.colorSelection) || null,
        saver_set: Boolean(item.saverSet),

        item_note: clean(item.itemNote) || null,
        sort_order: (index + 1) * 10,
      };
    })
    .filter((item) => item.product_title);
}

function buildAdminSummary({
  customer,
  items,
}: {
  customer: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    customerNumber: string;
    customerNote: string;
  };
  items: ReturnType<typeof normalizeItems>;
}) {
  const itemLines = items
    .map((item, index) => {
      const lines = [
        `${index + 1}. ${item.product_title}${
          item.product_subtitle ? ` â€“ ${item.product_subtitle}` : ""
        }`,
        `   Menge: ${item.quantity}${item.unit_label ? ` ${item.unit_label}` : ""}`,
      ];

      if (item.selected_price_tier_label || item.selected_price_label) {
        lines.push(
          `   Staffel/Preis: ${[
            item.selected_price_tier_label,
            item.selected_price_label,
          ]
            .filter(Boolean)
            .join(" / ")}`
        );
      }

      if (item.device_name) {
        lines.push(`   GerÃ¤t: ${item.device_name}`);
      }

      if (item.cartridge_type) {
        lines.push(`   Variante: ${item.cartridge_type}`);
      }

      if (item.color_selection) {
        lines.push(`   Farbe: ${item.color_selection}`);
      }

      if (item.saver_set) {
        lines.push("   Spar-Set: Ja");
      }

      if (item.item_note) {
        lines.push(`   Hinweis: ${item.item_note}`);
      }

      return lines.join("\n");
    })
    .join("\n\n");

  return [
    "Neue Klassiker-Bestellung / Anfrage",
    "",
    `Kundentyp: ${customer.customerType || "Nicht angegeben"}`,
    `Firma / Einrichtung: ${customer.companyName || "Nicht angegeben"}`,
    `Ansprechpartner: ${customer.contactName}`,
    `E-Mail: ${customer.email}`,
    `Telefon: ${customer.phone || "Nicht angegeben"}`,
    `Kundennummer: ${customer.customerNumber || "Nicht angegeben"}`,
    "",
    "Positionen:",
    itemLines,
    "",
    "Kundenhinweis:",
    customer.customerNote || "Kein Hinweis angegeben.",
  ].join("\n");
}

async function sendClassicOrderMail({
  customer,
  items,
  orderNumber,
}: {
  customer: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    customerNumber: string;
    customerNote: string;
  };
  items: ReturnType<typeof normalizeItems>;
  orderNumber: string | null;
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER;
  const recipient =
    process.env.CLASSIC_ORDER_RECIPIENT ||
    process.env.INDIVIDUAL_REQUEST_RECIPIENT ||
    process.env.REQUEST_RECIPIENT_MAIL ||
    process.env.REQUEST_RECIPIENT_EMAIL ||
    process.env.SMTP_TO ||
    process.env.SMTP_USER;

  if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom || !recipient) {
    return {
      sent: false,
      error:
        "Mailversand nicht vollstÃ¤ndig konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM und CLASSIC_ORDER_RECIPIENT prÃ¼fen.",
    };
  }

  const nodemailer = await import("nodemailer");

  const smtpPort = Number(process.env.SMTP_PORT || 587);

  const transporter = nodemailer.default.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const subject = orderNumber
    ? `Neue Klassiker-Bestellung ${orderNumber}`
    : "Neue Klassiker-Bestellung";

  const text = buildAdminSummary({
    customer,
    items,
  });

  const htmlItems = items
    .map(
      (item, index) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;font-weight:700;">
            ${index + 1}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            <strong>${escapeHtml(item.product_title)}</strong>
            ${
              item.product_subtitle
                ? `<br><span style="color:#5c6e84;">${escapeHtml(
                    item.product_subtitle
                  )}</span>`
                : ""
            }
            ${
              item.category
                ? `<br><span style="color:#5c6e84;">${escapeHtml(item.category)}</span>`
                : ""
            }
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${item.quantity}${item.unit_label ? ` ${escapeHtml(item.unit_label)}` : ""}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${escapeHtml(
              [item.selected_price_tier_label, item.selected_price_label]
                .filter(Boolean)
                .join(" / ") || "Auf Anfrage"
            )}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${
              item.device_name
                ? `<div><strong>GerÃ¤t:</strong> ${escapeHtml(item.device_name)}</div>`
                : ""
            }
            ${
              item.cartridge_type
                ? `<div><strong>Variante:</strong> ${escapeHtml(item.cartridge_type)}</div>`
                : ""
            }
            ${
              item.color_selection
                ? `<div><strong>Farbe:</strong> ${escapeHtml(item.color_selection)}</div>`
                : ""
            }
            ${
              item.saver_set
                ? `<div><strong>Spar-Set:</strong> Ja</div>`
                : ""
            }
            ${
              item.item_note
                ? `<div><strong>Hinweis:</strong> ${escapeHtml(item.item_note)}</div>`
                : ""
            }
          </td>
        </tr>
      `
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f3f6f9;padding:24px;color:#071832;">
      <div style="max-width:900px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dde6f0;">
        <div style="background:#071832;color:#ffffff;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffcbc8;">
            BSS-Bestellung.de
          </p>
          <h1 style="margin:0;font-size:26px;line-height:1.25;">
            Neue Klassiker-Bestellung${orderNumber ? ` ${escapeHtml(orderNumber)}` : ""}
          </h1>
        </div>

        <div style="padding:24px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Kundendaten</h2>

          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tbody>
              ${[
                ["Kundentyp", customer.customerType || "Nicht angegeben"],
                ["Firma / Einrichtung", customer.companyName || "Nicht angegeben"],
                ["Ansprechpartner", customer.contactName],
                ["E-Mail", customer.email],
                ["Telefon", customer.phone || "Nicht angegeben"],
                ["Kundennummer", customer.customerNumber || "Nicht angegeben"],
              ]
                .map(
                  ([label, value]) => `
                    <tr>
                      <td style="width:210px;padding:10px 12px;border-bottom:1px solid #edf1f5;font-weight:700;color:#374b64;">
                        ${escapeHtml(label)}
                      </td>
                      <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;color:#071832;">
                        ${escapeHtml(value)}
                      </td>
                    </tr>
                  `
                )
                .join("")}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Positionen</h2>

          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <thead>
              <tr style="background:#f8fbfd;">
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">#</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Produkt</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Menge</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Preis/Staffel</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Angaben</th>
              </tr>
            </thead>
            <tbody>
              ${htmlItems}
            </tbody>
          </table>

          <h2 style="margin:0 0 12px;font-size:18px;color:#071832;">Kundenhinweis</h2>
          <div style="white-space:pre-wrap;background:#f8fbfd;border:1px solid #dde6f0;border-radius:16px;padding:16px;line-height:1.6;color:#071832;">
            ${escapeHtml(customer.customerNote || "Kein Hinweis angegeben.")}
          </div>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: smtpFrom,
    to: recipient,
    replyTo: customer.email,
    subject,
    text,
    html,
  });

  return {
    sent: true,
    error: null,
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ClassicOrderPayload;

    const customer = {
      customerType: clean(body.customerType) || "Nicht angegeben",
      companyName: clean(body.companyName),
      contactName: clean(body.contactName),
      email: clean(body.email),
      phone: clean(body.phone),
      customerNumber: clean(body.customerNumber),
      customerNote: clean(body.customerNote),
    };

    if (!customer.contactName) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib einen Ansprechpartner ein.",
        },
        { status: 400 }
      );
    }

    if (!customer.email || !validateEmail(customer.email)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.",
        },
        { status: 400 }
      );
    }

    const normalizedItems = normalizeItems(Array.isArray(body.items) ? body.items : []);

    if (normalizedItems.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte fÃ¼ge mindestens ein Produkt zur Anfrage hinzu.",
        },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdminClient();

    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
        },
        { status: 500 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("classic_orders")
      .insert({
        customer_type: customer.customerType,
        company_name: customer.companyName || null,
        contact_name: customer.contactName,
        email: customer.email,
        phone: customer.phone || null,
        customer_number: customer.customerNumber || null,
        customer_note: customer.customerNote || null,
        internal_note: null,
        status: "new",
        export_status: "not_exported",
        source: "classic_page",
      })
      .select("id, order_number")
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        {
          ok: false,
          message: orderError?.message || "Die Bestellung konnte nicht gespeichert werden.",
        },
        { status: 500 }
      );
    }

    const itemsForInsert = normalizedItems.map((item) => ({
      order_id: order.id,
      ...item,
    }));

    const { error: itemError } = await supabaseAdmin
      .from("classic_order_items")
      .insert(itemsForInsert);

    if (itemError) {
      await supabaseAdmin.from("classic_orders").delete().eq("id", order.id);

      return NextResponse.json(
        {
          ok: false,
          message: itemError.message,
        },
        { status: 500 }
      );
    }

    let mailWarning: string | null = null;

    try {
      const mailResult = await sendClassicOrderMail({
        customer,
        items: normalizedItems,
        orderNumber: order.order_number,
      });

      if (!mailResult.sent) {
        mailWarning = mailResult.error;
      }
    } catch (mailError) {
      mailWarning =
        mailError instanceof Error
          ? mailError.message
          : "Der Mailversand konnte nicht abgeschlossen werden.";
    }

    return NextResponse.json({
      ok: true,
      orderId: order.id,
      orderNumber: order.order_number,
      warning: mailWarning,
      message: mailWarning
        ? "Deine Klassiker-Anfrage wurde gespeichert. Der Mailversand konnte aber nicht bestÃ¤tigt werden."
        : "Deine Klassiker-Anfrage wurde erfolgreich gesendet.",
    });
  } catch (error) {
    console.error("Fehler beim Speichern der Klassiker-Bestellung:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? `Die Klassiker-Anfrage konnte nicht verarbeitet werden: ${error.message}`
            : "Die Klassiker-Anfrage konnte nicht verarbeitet werden.",
      },
      { status: 500 }
    );
  }
}

