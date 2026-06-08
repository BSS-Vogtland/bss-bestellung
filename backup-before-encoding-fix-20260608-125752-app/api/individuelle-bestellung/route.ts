import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type IndividualRequestPayload = {
  customerType?: string;
  companyName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  category?: string;
  urgency?: string;
  message?: string;
};

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSmtpPort() {
  const parsedPort = Number(process.env.SMTP_PORT);
  return Number.isNaN(parsedPort) ? 587 : parsedPort;
}

function getRecipientEmail() {
  return (
    process.env.INDIVIDUAL_REQUEST_RECIPIENT ||
    process.env.REQUEST_RECIPIENT_MAIL ||
    process.env.REQUEST_RECIPIENT_EMAIL ||
    process.env.SMTP_TO ||
    process.env.SMTP_USER ||
    ""
  );
}

function getFromEmail() {
  return process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER || "";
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

function buildHtml(payload: Required<IndividualRequestPayload>) {
  const rows = [
    ["Kundentyp", payload.customerType],
    ["Firma / Einrichtung", payload.companyName || "Nicht angegeben"],
    ["Ansprechpartner", payload.contactName],
    ["E-Mail", payload.email],
    ["Telefon", payload.phone || "Nicht angegeben"],
    ["Bereich", payload.category],
    ["Dringlichkeit", payload.urgency],
  ];

  return `
    <div style="font-family:Arial,sans-serif;background:#f3f6f9;padding:24px;color:#071832;">
      <div style="max-width:720px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dde6f0;">
        <div style="background:#071832;color:#ffffff;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffcbc8;">
            BSS-Bestellung.de
          </p>
          <h1 style="margin:0;font-size:26px;line-height:1.25;">
            Neue individuelle Bestellung / Anfrage
          </h1>
        </div>

        <div style="padding:24px;">
          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Kontaktdaten</h2>

          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tbody>
              ${rows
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

          <h2 style="margin:0 0 12px;font-size:18px;color:#071832;">Anfrage</h2>
          <div style="white-space:pre-wrap;background:#f8fbfd;border:1px solid #dde6f0;border-radius:16px;padding:16px;line-height:1.6;color:#071832;">
            ${escapeHtml(payload.message)}
          </div>

          <p style="margin:24px 0 0;font-size:12px;color:#5c6e84;">
            Gesendet Ã¼ber das Formular â€žIndividuelle Bestellungâ€œ auf BSS-Bestellung.de.
          </p>
        </div>
      </div>
    </div>
  `;
}

function buildText(payload: Required<IndividualRequestPayload>) {
  return [
    "Neue individuelle Bestellung / Anfrage",
    "",
    `Kundentyp: ${payload.customerType}`,
    `Firma / Einrichtung: ${payload.companyName || "Nicht angegeben"}`,
    `Ansprechpartner: ${payload.contactName}`,
    `E-Mail: ${payload.email}`,
    `Telefon: ${payload.phone || "Nicht angegeben"}`,
    `Bereich: ${payload.category}`,
    `Dringlichkeit: ${payload.urgency}`,
    "",
    "Anfrage:",
    payload.message,
  ].join("\n");
}

async function updateMailState({
  requestId,
  mailSent,
  mailError,
}: {
  requestId: string | null;
  mailSent: boolean;
  mailError: string | null;
}) {
  if (!requestId) return;

  const supabaseAdmin = getSupabaseAdminClient();
  if (!supabaseAdmin) return;

  await supabaseAdmin
    .from("individual_requests")
    .update({
      mail_sent: mailSent,
      mail_error: mailError,
    })
    .eq("id", requestId);
}

export async function POST(request: Request) {
  let insertedRequestId: string | null = null;
  let wasSavedInSupabase = false;

  try {
    const body = (await request.json()) as IndividualRequestPayload;

    const payload: Required<IndividualRequestPayload> = {
      customerType: clean(body.customerType) || "Nicht angegeben",
      companyName: clean(body.companyName),
      contactName: clean(body.contactName),
      email: clean(body.email),
      phone: clean(body.phone),
      category: clean(body.category) || "Individuelle Anfrage",
      urgency: clean(body.urgency) || "Normal",
      message: clean(body.message),
    };

    if (!payload.contactName) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib Deinen Namen oder Ansprechpartner ein.",
        },
        { status: 400 }
      );
    }

    if (!payload.email || !payload.email.includes("@") || !payload.email.includes(".")) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte gib eine gÃ¼ltige E-Mail-Adresse ein.",
        },
        { status: 400 }
      );
    }

    if (payload.message.length < 3) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte beschreibe Deine Anfrage kurz mit mindestens 3 Zeichen.",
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

    const { data, error } = await supabaseAdmin
      .from("individual_requests")
      .insert({
        customer_type: payload.customerType,
        company_name: payload.companyName || null,
        contact_name: payload.contactName,
        email: payload.email,
        phone: payload.phone || null,
        category: payload.category,
        urgency: payload.urgency,
        message: payload.message,
        status: "new",
        mail_sent: false,
        mail_error: null,
        source: "website_individual_request",
      })
      .select("id")
      .single();

    if (error) {
      console.error("Fehler beim Speichern der individuellen Anfrage:", error);

      return NextResponse.json(
        {
          ok: false,
          message: `Die Anfrage konnte nicht gespeichert werden: ${error.message}`,
        },
        { status: 500 }
      );
    }

    insertedRequestId = data.id;
    wasSavedInSupabase = true;

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpFrom = getFromEmail();
    const recipient = getRecipientEmail();
    const smtpPort = getSmtpPort();

    if (!smtpHost || !smtpUser || !smtpPass || !smtpFrom || !recipient) {
      const mailError =
        "Mailversand nicht vollstÃ¤ndig konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM und INDIVIDUAL_REQUEST_RECIPIENT prÃ¼fen.";

      await updateMailState({
        requestId: insertedRequestId,
        mailSent: false,
        mailError,
      });

      return NextResponse.json({
        ok: true,
        warning: true,
        requestId: insertedRequestId,
        message:
          "Deine Anfrage wurde gespeichert. Der Mailversand ist aber noch nicht vollstÃ¤ndig konfiguriert.",
      });
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const subject = `Neue Anfrage Ã¼ber BSS-Bestellung.de: ${payload.category}`;

      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        replyTo: payload.email,
        subject,
        text: buildText(payload),
        html: buildHtml(payload),
      });

      await updateMailState({
        requestId: insertedRequestId,
        mailSent: true,
        mailError: null,
      });

      return NextResponse.json({
        ok: true,
        requestId: insertedRequestId,
        message: "Deine Anfrage wurde erfolgreich gesendet.",
      });
    } catch (mailError) {
      const mailErrorMessage =
        mailError instanceof Error ? mailError.message : "Unbekannter Mailfehler.";

      console.error("Fehler beim Mailversand:", mailError);

      await updateMailState({
        requestId: insertedRequestId,
        mailSent: false,
        mailError: mailErrorMessage,
      });

      return NextResponse.json({
        ok: true,
        warning: true,
        requestId: insertedRequestId,
        message:
          "Deine Anfrage wurde gespeichert. Der Mailversand konnte aber nicht abgeschlossen werden.",
      });
    }
  } catch (error) {
    console.error("Fehler beim Verarbeiten der individuellen Anfrage:", error);

    if (wasSavedInSupabase && insertedRequestId) {
      await updateMailState({
        requestId: insertedRequestId,
        mailSent: false,
        mailError:
          error instanceof Error ? error.message : "Unbekannter Fehler bei der Verarbeitung.",
      });
    }

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? `Die Anfrage konnte nicht verarbeitet werden: ${error.message}`
            : "Die Anfrage konnte nicht verarbeitet werden.",
      },
      { status: 500 }
    );
  }
}

