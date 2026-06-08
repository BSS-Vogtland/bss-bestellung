import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type CashRegisterInquiryPayload = {
  customerType?: string | null;
  companyName?: string | null;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  locationText?: string | null;

  selectedSystemType?: string | null;
  industry?: string | null;
  usageLocation?: string | null;
  registerCount?: string | null;

  existingSystem?: string | null;
  existingSystemName?: string | null;

  tseStatus?: string | null;
  receiptPrinterNeeded?: string | null;
  customerDisplayNeeded?: string | null;
  cardPaymentNeeded?: string | null;
  inventoryNeeded?: string | null;
  cloudAccessNeeded?: string | null;
  onsiteSetupNeeded?: string | null;

  gastronomyFeatures?: string[] | null;
  supportNeeds?: string[] | null;

  timeframe?: string | null;
  budgetRange?: string | null;

  customerMessage?: string | null;
};

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function cleanArray(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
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

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatList(items: string[]) {
  if (items.length === 0) return "Nicht angegeben";
  return items.join(", ");
}

function buildAdminTextSummary({
  inquiryNumber,
  data,
}: {
  inquiryNumber: string | null;
  data: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    locationText: string;

    selectedSystemType: string;
    industry: string;
    usageLocation: string;
    registerCount: string;

    existingSystem: string;
    existingSystemName: string;

    tseStatus: string;
    receiptPrinterNeeded: string;
    customerDisplayNeeded: string;
    cardPaymentNeeded: string;
    inventoryNeeded: string;
    cloudAccessNeeded: string;
    onsiteSetupNeeded: string;

    gastronomyFeatures: string[];
    supportNeeds: string[];

    timeframe: string;
    budgetRange: string;

    customerMessage: string;
  };
}) {
  return [
    `Neue Kassensystem-Anfrage${inquiryNumber ? ` ${inquiryNumber}` : ""}`,
    "",
    "Kundendaten:",
    `Kundentyp: ${data.customerType || "Nicht angegeben"}`,
    `Firma / Einrichtung: ${data.companyName || "Nicht angegeben"}`,
    `Ansprechpartner: ${data.contactName}`,
    `E-Mail: ${data.email}`,
    `Telefon: ${data.phone || "Nicht angegeben"}`,
    `Ort / Region: ${data.locationText || "Nicht angegeben"}`,
    "",
    "Grundbedarf:",
    `Kassenart: ${data.selectedSystemType || "Nicht angegeben"}`,
    `Branche: ${data.industry || "Nicht angegeben"}`,
    `Einsatzort: ${data.usageLocation || "Nicht angegeben"}`,
    `Anzahl KassenplÃ¤tze: ${data.registerCount || "Nicht angegeben"}`,
    "",
    "Bestehende Situation:",
    `Bestehendes Kassensystem: ${data.existingSystem || "Nicht angegeben"}`,
    `Systemname: ${data.existingSystemName || "Nicht angegeben"}`,
    `Zeitrahmen: ${data.timeframe || "Nicht angegeben"}`,
    `Budgetrahmen: ${data.budgetRange || "Nicht angegeben"}`,
    "",
    "Technische Anforderungen:",
    `TSE vorhanden: ${data.tseStatus || "Nicht angegeben"}`,
    `Bondrucker nÃ¶tig: ${data.receiptPrinterNeeded || "Nicht angegeben"}`,
    `Kundendisplay nÃ¶tig: ${data.customerDisplayNeeded || "Nicht angegeben"}`,
    `Kartenzahlung gewÃ¼nscht: ${data.cardPaymentNeeded || "Nicht angegeben"}`,
    `Warenwirtschaft / Lager relevant: ${data.inventoryNeeded || "Nicht angegeben"}`,
    `Cloud-/Online-Zugriff gewÃ¼nscht: ${data.cloudAccessNeeded || "Nicht angegeben"}`,
    `Einrichtung vor Ort gewÃ¼nscht: ${data.onsiteSetupNeeded || "Nicht angegeben"}`,
    "",
    "Branchenspezifische Funktionen:",
    `Gastronomie-Funktionen: ${formatList(data.gastronomyFeatures)}`,
    `Supportbedarf: ${formatList(data.supportNeeds)}`,
    "",
    "Nachricht / Besonderheiten:",
    data.customerMessage || "Keine Nachricht angegeben.",
  ].join("\n");
}

function buildInfoRows(rows: Array<[string, string]>) {
  return rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="width:250px;padding:10px 12px;border-bottom:1px solid #edf1f5;font-weight:700;color:#374b64;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;color:#071832;vertical-align:top;">
            ${escapeHtml(value || "Nicht angegeben")}
          </td>
        </tr>
      `
    )
    .join("");
}

async function sendCashRegisterInquiryMail({
  inquiryNumber,
  data,
}: {
  inquiryNumber: string | null;
  data: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    locationText: string;

    selectedSystemType: string;
    industry: string;
    usageLocation: string;
    registerCount: string;

    existingSystem: string;
    existingSystemName: string;

    tseStatus: string;
    receiptPrinterNeeded: string;
    customerDisplayNeeded: string;
    cardPaymentNeeded: string;
    inventoryNeeded: string;
    cloudAccessNeeded: string;
    onsiteSetupNeeded: string;

    gastronomyFeatures: string[];
    supportNeeds: string[];

    timeframe: string;
    budgetRange: string;

    customerMessage: string;
  };
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom =
    process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER;

  const recipient =
    process.env.CASH_REGISTER_INQUIRY_RECIPIENT ||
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
        "Mailversand nicht vollstÃ¤ndig konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM und CASH_REGISTER_INQUIRY_RECIPIENT prÃ¼fen.",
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
    ? `Neue Kassensystem-Anfrage ${inquiryNumber}`
    : "Neue Kassensystem-Anfrage";

  const text = buildAdminTextSummary({
    inquiryNumber,
    data,
  });

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f3f6f9;padding:24px;color:#071832;">
      <div style="max-width:980px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dde6f0;">
        <div style="background:#071832;color:#ffffff;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffcbc8;">
            BSS-Bestellung.de
          </p>
          <h1 style="margin:0;font-size:26px;line-height:1.25;">
            Neue Kassensystem-Anfrage${inquiryNumber ? ` ${escapeHtml(inquiryNumber)}` : ""}
          </h1>
          <p style="margin:10px 0 0;color:#dce5f1;font-size:14px;line-height:1.6;">
            Strukturierte Anfrage aus dem gefÃ¼hrten Kassensystem-Fragebogen.
          </p>
        </div>

        <div style="padding:24px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Kundendaten</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Kundentyp", data.customerType],
                ["Firma / Einrichtung", data.companyName],
                ["Ansprechpartner", data.contactName],
                ["E-Mail", data.email],
                ["Telefon", data.phone],
                ["Ort / Region", data.locationText],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Grundbedarf</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Kassenart", data.selectedSystemType],
                ["Branche", data.industry],
                ["Einsatzort", data.usageLocation],
                ["Anzahl KassenplÃ¤tze", data.registerCount],
                ["Zeitrahmen", data.timeframe],
                ["Budgetrahmen", data.budgetRange],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Bestehende Situation</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Bestehendes Kassensystem vorhanden?", data.existingSystem],
                ["Systemname", data.existingSystemName],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Technische Anforderungen</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["TSE vorhanden?", data.tseStatus],
                ["Bondrucker nÃ¶tig?", data.receiptPrinterNeeded],
                ["Kundendisplay nÃ¶tig?", data.customerDisplayNeeded],
                ["Kartenzahlung gewÃ¼nscht?", data.cardPaymentNeeded],
                ["Warenwirtschaft / Lager relevant?", data.inventoryNeeded],
                ["Cloud-/Online-Zugriff gewÃ¼nscht?", data.cloudAccessNeeded],
                ["Einrichtung vor Ort gewÃ¼nscht?", data.onsiteSetupNeeded],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Funktionen & Support</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Gastronomie-Funktionen", formatList(data.gastronomyFeatures)],
                ["Supportbedarf", formatList(data.supportNeeds)],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 12px;font-size:18px;color:#071832;">Nachricht / Besonderheiten</h2>
          <div style="white-space:pre-wrap;background:#f8fbfd;border:1px solid #dde6f0;border-radius:16px;padding:16px;line-height:1.6;color:#071832;">
            ${escapeHtml(data.customerMessage || "Keine Nachricht angegeben.")}
          </div>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: smtpFrom,
    to: recipient,
    replyTo: data.email,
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
    const body = (await request.json()) as CashRegisterInquiryPayload;

    const data = {
      customerType: clean(body.customerType) || "Nicht angegeben",
      companyName: clean(body.companyName),
      contactName: clean(body.contactName),
      email: clean(body.email),
      phone: clean(body.phone),
      locationText: clean(body.locationText),

      selectedSystemType: clean(body.selectedSystemType),
      industry: clean(body.industry),
      usageLocation: clean(body.usageLocation),
      registerCount: clean(body.registerCount),

      existingSystem: clean(body.existingSystem),
      existingSystemName: clean(body.existingSystemName),

      tseStatus: clean(body.tseStatus),
      receiptPrinterNeeded: clean(body.receiptPrinterNeeded),
      customerDisplayNeeded: clean(body.customerDisplayNeeded),
      cardPaymentNeeded: clean(body.cardPaymentNeeded),
      inventoryNeeded: clean(body.inventoryNeeded),
      cloudAccessNeeded: clean(body.cloudAccessNeeded),
      onsiteSetupNeeded: clean(body.onsiteSetupNeeded),

      gastronomyFeatures: cleanArray(body.gastronomyFeatures),
      supportNeeds: cleanArray(body.supportNeeds),

      timeframe: clean(body.timeframe),
      budgetRange: clean(body.budgetRange),

      customerMessage: clean(body.customerMessage),
    };

    if (!data.contactName) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib einen Ansprechpartner ein.",
        },
        { status: 400 }
      );
    }

    if (!data.email || !validateEmail(data.email)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.",
        },
        { status: 400 }
      );
    }

    if (!data.selectedSystemType) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte wÃ¤hle eine Kassenart aus oder wÃ¤hle â€žnoch unsicherâ€œ.",
        },
        { status: 400 }
      );
    }

    if (!data.industry && !data.usageLocation) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib mindestens Branche oder Einsatzort an.",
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
      .from("cash_register_inquiries")
      .insert({
        customer_type: data.customerType,
        company_name: data.companyName || null,
        contact_name: data.contactName,
        email: data.email,
        phone: data.phone || null,
        location_text: data.locationText || null,

        selected_system_type: data.selectedSystemType || null,
        industry: data.industry || null,
        usage_location: data.usageLocation || null,
        register_count: data.registerCount || null,

        existing_system: data.existingSystem || null,
        existing_system_name: data.existingSystemName || null,

        tse_status: data.tseStatus || null,
        receipt_printer_needed: data.receiptPrinterNeeded || null,
        customer_display_needed: data.customerDisplayNeeded || null,
        card_payment_needed: data.cardPaymentNeeded || null,
        inventory_needed: data.inventoryNeeded || null,
        cloud_access_needed: data.cloudAccessNeeded || null,
        onsite_setup_needed: data.onsiteSetupNeeded || null,

        gastronomy_features: data.gastronomyFeatures,
        support_needs: data.supportNeeds,

        timeframe: data.timeframe || null,
        budget_range: data.budgetRange || null,

        customer_message: data.customerMessage || null,
        internal_note: null,
        status: "new",
        source: "cash_register_page",
      })
      .select("id, inquiry_number")
      .single();

    if (inquiryError || !inquiry) {
      return NextResponse.json(
        {
          ok: false,
          message:
            inquiryError?.message ||
            "Die Kassensystem-Anfrage konnte nicht gespeichert werden.",
        },
        { status: 500 }
      );
    }

    let mailWarning: string | null = null;

    try {
      const mailResult = await sendCashRegisterInquiryMail({
        inquiryNumber: inquiry.inquiry_number,
        data,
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
        ? "Deine Kassensystem-Anfrage wurde gespeichert. Der Mailversand konnte aber nicht bestÃ¤tigt werden."
        : "Deine Kassensystem-Anfrage wurde erfolgreich gesendet.",
    });
  } catch (error) {
    console.error("Fehler beim Speichern der Kassensystem-Anfrage:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? `Die Kassensystem-Anfrage konnte nicht verarbeitet werden: ${error.message}`
            : "Die Kassensystem-Anfrage konnte nicht verarbeitet werden.",
      },
      { status: 500 }
    );
  }
}

