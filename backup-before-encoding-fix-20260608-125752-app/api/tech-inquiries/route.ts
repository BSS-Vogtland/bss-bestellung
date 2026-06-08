import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type TechInquiryItemPayload = {
  productId?: string | null;

  productSlug?: string | null;
  productTitle?: string | null;
  category?: string | null;
  conditionLabel?: string | null;

  quantity?: number | string | null;

  priceLabel?: string | null;
  originalPriceLabel?: string | null;

  itemNote?: string | null;
};

type TechInquiryPayload = {
  customerType?: string | null;
  companyName?: string | null;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;

  customerNote?: string | null;

  items?: TechInquiryItemPayload[];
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

function validateEmail(email: string) {
  return email.includes("@") && email.includes(".");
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

function normalizeItems(items: TechInquiryItemPayload[]) {
  return items
    .map((item, index) => {
      const productTitle = clean(item.productTitle);

      return {
        product_id: clean(item.productId) || null,

        product_slug: clean(item.productSlug) || null,
        product_title: productTitle,
        category: clean(item.category) || null,
        condition_label: clean(item.conditionLabel) || null,

        quantity: parseQuantity(item.quantity),

        price_label: clean(item.priceLabel) || null,
        original_price_label: clean(item.originalPriceLabel) || null,

        item_note: clean(item.itemNote) || null,

        sort_order: (index + 1) * 10,
      };
    })
    .filter((item) => item.product_title);
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildAdminTextSummary({
  inquiryNumber,
  customer,
  items,
}: {
  inquiryNumber: string | null;
  customer: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    customerNote: string;
  };
  items: ReturnType<typeof normalizeItems>;
}) {
  const itemLines = items
    .map((item, index) => {
      const lines = [
        `${index + 1}. ${item.product_title}`,
        `   Menge: ${item.quantity}`,
      ];

      if (item.category) {
        lines.push(`   Kategorie: ${item.category}`);
      }

      if (item.condition_label) {
        lines.push(`   Zustand: ${item.condition_label}`);
      }

      if (item.price_label) {
        lines.push(`   Preis: ${item.price_label}`);
      }

      if (item.original_price_label) {
        lines.push(`   Neupreis/Referenz: ${item.original_price_label}`);
      }

      if (item.item_note) {
        lines.push(`   Hinweis: ${item.item_note}`);
      }

      return lines.join("\n");
    })
    .join("\n\n");

  return [
    `Neue Technik-Anfrage${inquiryNumber ? ` ${inquiryNumber}` : ""}`,
    "",
    `Kundentyp: ${customer.customerType || "Nicht angegeben"}`,
    `Firma / Einrichtung: ${customer.companyName || "Nicht angegeben"}`,
    `Ansprechpartner: ${customer.contactName}`,
    `E-Mail: ${customer.email}`,
    `Telefon: ${customer.phone || "Nicht angegeben"}`,
    "",
    "Angefragte Technik-Produkte:",
    itemLines,
    "",
    "Kundenhinweis:",
    customer.customerNote || "Kein Hinweis angegeben.",
  ].join("\n");
}

async function sendTechInquiryMail({
  inquiryNumber,
  customer,
  items,
}: {
  inquiryNumber: string | null;
  customer: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    customerNote: string;
  };
  items: ReturnType<typeof normalizeItems>;
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom =
    process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER;

  const recipient =
    process.env.TECH_INQUIRY_RECIPIENT ||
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
        "Mailversand nicht vollstÃ¤ndig konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM und TECH_INQUIRY_RECIPIENT prÃ¼fen.",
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

  const subject = inquiryNumber
    ? `Neue Technik-Anfrage ${inquiryNumber}`
    : "Neue Technik-Anfrage";

  const text = buildAdminTextSummary({
    inquiryNumber,
    customer,
    items,
  });

  const itemRows = items
    .map(
      (item, index) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;font-weight:700;">
            ${index + 1}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            <strong>${escapeHtml(item.product_title)}</strong>
            ${
              item.category
                ? `<br><span style="color:#5c6e84;">${escapeHtml(item.category)}</span>`
                : ""
            }
            ${
              item.condition_label
                ? `<br><span style="color:#5c6e84;">${escapeHtml(
                    item.condition_label
                  )}</span>`
                : ""
            }
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${item.quantity}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${escapeHtml(item.price_label || "Preis auf Anfrage")}
            ${
              item.original_price_label
                ? `<br><span style="color:#5c6e84;">${escapeHtml(
                    item.original_price_label
                  )}</span>`
                : ""
            }
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;">
            ${escapeHtml(item.item_note || "")}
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
            Neue Technik-Anfrage${inquiryNumber ? ` ${escapeHtml(inquiryNumber)}` : ""}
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

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Angefragte Technik-Produkte</h2>

          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <thead>
              <tr style="background:#f8fbfd;">
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">#</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Produkt</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Menge</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Preis</th>
                <th style="text-align:left;padding:10px 12px;border-bottom:1px solid #dde6f0;">Hinweis</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows}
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

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TechInquiryPayload;

    const customer = {
      customerType: clean(body.customerType) || "Nicht angegeben",
      companyName: clean(body.companyName),
      contactName: clean(body.contactName),
      email: clean(body.email),
      phone: clean(body.phone),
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
          message: "Bitte fÃ¼ge mindestens ein Technikprodukt zur Anfrage hinzu.",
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

    const { data: inquiry, error: inquiryError } = await supabaseAdmin
      .from("tech_inquiries")
      .insert({
        customer_type: customer.customerType,
        company_name: customer.companyName || null,
        contact_name: customer.contactName,
        email: customer.email,
        phone: customer.phone || null,
        customer_note: customer.customerNote || null,
        internal_note: null,
        status: "new",
        source: "tech_page",
      })
      .select("id, inquiry_number")
      .single();

    if (inquiryError || !inquiry) {
      return NextResponse.json(
        {
          ok: false,
          message:
            inquiryError?.message || "Die Technik-Anfrage konnte nicht gespeichert werden.",
        },
        { status: 500 }
      );
    }

    const itemsForInsert = normalizedItems.map((item) => ({
      inquiry_id: inquiry.id,
      ...item,
    }));

    const { error: itemError } = await supabaseAdmin
      .from("tech_inquiry_items")
      .insert(itemsForInsert);

    if (itemError) {
      await supabaseAdmin.from("tech_inquiries").delete().eq("id", inquiry.id);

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
      const mailResult = await sendTechInquiryMail({
        inquiryNumber: inquiry.inquiry_number,
        customer,
        items: normalizedItems,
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
      inquiryId: inquiry.id,
      inquiryNumber: inquiry.inquiry_number,
      warning: mailWarning,
      message: mailWarning
        ? "Deine Technik-Anfrage wurde gespeichert. Der Mailversand konnte aber nicht bestÃ¤tigt werden."
        : "Deine Technik-Anfrage wurde erfolgreich gesendet.",
    });
  } catch (error) {
    console.error("Fehler beim Speichern der Technik-Anfrage:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? `Die Technik-Anfrage konnte nicht verarbeitet werden: ${error.message}`
            : "Die Technik-Anfrage konnte nicht verarbeitet werden.",
      },
      { status: 500 }
    );
  }
}

