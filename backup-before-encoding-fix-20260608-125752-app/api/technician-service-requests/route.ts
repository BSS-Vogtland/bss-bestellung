import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const FILE_BUCKET = "technician-service-files";

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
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

  return cleaned || "techniker-service-datei";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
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

async function uploadServiceFile({
  supabaseAdmin,
  file,
  requestId,
}: {
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>;
  file: File;
  requestId: string;
}) {
  const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      `Dateityp nicht erlaubt: ${file.type || "unbekannt"}. Erlaubt sind PNG, JPG, WEBP und PDF.`
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Eine Datei darf maximal 10 MB groÃŸ sein.");
  }

  const safeFileName = sanitizeFileName(file.name || "upload");
  const path = `${requestId}/${Date.now()}-${safeFileName}`;

  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabaseAdmin.storage
    .from(FILE_BUCKET)
    .upload(path, arrayBuffer, {
      contentType: file.type || "application/octet-stream",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabaseAdmin.storage.from(FILE_BUCKET).getPublicUrl(path);

  return {
    file_url: data.publicUrl,
    file_name: file.name || safeFileName,
    file_type: file.type || null,
    file_size: file.size || null,
  };
}

function buildAdminTextSummary({
  requestNumber,
  data,
  uploadedFiles,
}: {
  requestNumber: string | null;
  data: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    locationText: string;

    selectedTopic: string;
    selectedTopicSlug: string;

    deviceType: string;
    manufacturer: string;
    model: string;
    serialNumber: string;

    urgency: string;
    serviceLocation: string;
    preferredContact: string;

    problemDescription: string;

    hasErrorMessage: string;
    errorMessageText: string;

    remoteSupportPossible: string;
    onsiteServiceNeeded: string;
    dataBackupNeeded: string;

    customerMessage: string;
  };
  uploadedFiles: Array<{
    file_url: string;
    file_name: string | null;
    file_type: string | null;
    file_size: number | null;
  }>;
}) {
  const fileLines =
    uploadedFiles.length > 0
      ? uploadedFiles
          .map((file, index) => `${index + 1}. ${file.file_name || "Datei"}: ${file.file_url}`)
          .join("\n")
      : "Keine Dateien hochgeladen.";

  return [
    `Neue Techniker-Service-Anfrage${requestNumber ? ` ${requestNumber}` : ""}`,
    "",
    "Kundendaten:",
    `Kundentyp: ${data.customerType || "Nicht angegeben"}`,
    `Firma / Einrichtung: ${data.companyName || "Nicht angegeben"}`,
    `Ansprechpartner: ${data.contactName}`,
    `E-Mail: ${data.email}`,
    `Telefon: ${data.phone || "Nicht angegeben"}`,
    `Ort / Region: ${data.locationText || "Nicht angegeben"}`,
    "",
    "Service-Thema:",
    `Thema: ${data.selectedTopic || "Nicht angegeben"}`,
    `Themen-Slug: ${data.selectedTopicSlug || "Nicht angegeben"}`,
    "",
    "GerÃ¤t / Umgebung:",
    `GerÃ¤tetyp: ${data.deviceType || "Nicht angegeben"}`,
    `Hersteller: ${data.manufacturer || "Nicht angegeben"}`,
    `Modell: ${data.model || "Nicht angegeben"}`,
    `Seriennummer: ${data.serialNumber || "Nicht angegeben"}`,
    "",
    "Servicebedarf:",
    `Dringlichkeit: ${data.urgency || "Nicht angegeben"}`,
    `Serviceort: ${data.serviceLocation || "Nicht angegeben"}`,
    `Bevorzugter Kontakt: ${data.preferredContact || "Nicht angegeben"}`,
    `Remote-Support mÃ¶glich: ${data.remoteSupportPossible || "Nicht angegeben"}`,
    `Vor-Ort-Service nÃ¶tig: ${data.onsiteServiceNeeded || "Nicht angegeben"}`,
    `Datensicherung nÃ¶tig: ${data.dataBackupNeeded || "Nicht angegeben"}`,
    "",
    "Problem:",
    data.problemDescription,
    "",
    "Fehlermeldung:",
    `Fehlermeldung vorhanden: ${data.hasErrorMessage || "Nicht angegeben"}`,
    data.errorMessageText || "Keine Fehlermeldung angegeben.",
    "",
    "ZusÃ¤tzlicher Hinweis:",
    data.customerMessage || "Kein zusÃ¤tzlicher Hinweis.",
    "",
    "Uploads:",
    fileLines,
  ].join("\n");
}

async function sendTechnicianServiceMail({
  requestNumber,
  data,
  uploadedFiles,
}: {
  requestNumber: string | null;
  data: {
    customerType: string;
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    locationText: string;

    selectedTopic: string;
    selectedTopicSlug: string;

    deviceType: string;
    manufacturer: string;
    model: string;
    serialNumber: string;

    urgency: string;
    serviceLocation: string;
    preferredContact: string;

    problemDescription: string;

    hasErrorMessage: string;
    errorMessageText: string;

    remoteSupportPossible: string;
    onsiteServiceNeeded: string;
    dataBackupNeeded: string;

    customerMessage: string;
  };
  uploadedFiles: Array<{
    file_url: string;
    file_name: string | null;
    file_type: string | null;
    file_size: number | null;
  }>;
}) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom =
    process.env.SMTP_FROM || process.env.MAIL_FROM || process.env.SMTP_USER;

  const recipient =
    process.env.TECHNICIAN_SERVICE_RECIPIENT ||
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
        "Mailversand nicht vollstÃ¤ndig konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM und TECHNICIAN_SERVICE_RECIPIENT prÃ¼fen.",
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

  const subject = requestNumber
    ? `Neue Techniker-Service-Anfrage ${requestNumber}`
    : "Neue Techniker-Service-Anfrage";

  const text = buildAdminTextSummary({
    requestNumber,
    data,
    uploadedFiles,
  });

  const fileRows =
    uploadedFiles.length > 0
      ? uploadedFiles
          .map(
            (file) => `
              <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;color:#071832;">
                  ${escapeHtml(file.file_name || "Datei")}
                </td>
                <td style="padding:10px 12px;border-bottom:1px solid #edf1f5;color:#071832;">
                  <a href="${escapeHtml(file.file_url)}" style="color:#AF1B14;font-weight:700;">Datei Ã¶ffnen</a>
                </td>
              </tr>
            `
          )
          .join("")
      : `
          <tr>
            <td colspan="2" style="padding:10px 12px;border-bottom:1px solid #edf1f5;color:#5B6672;">
              Keine Dateien hochgeladen.
            </td>
          </tr>
        `;

  const html = `
    <div style="font-family:Arial,sans-serif;background:#f3f6f9;padding:24px;color:#071832;">
      <div style="max-width:980px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #dde6f0;">
        <div style="background:#071832;color:#ffffff;padding:24px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#ffcbc8;">
            BSS-Bestellung.de
          </p>
          <h1 style="margin:0;font-size:26px;line-height:1.25;">
            Neue Techniker-Service-Anfrage${requestNumber ? ` ${escapeHtml(requestNumber)}` : ""}
          </h1>
          <p style="margin:10px 0 0;color:#dce5f1;font-size:14px;line-height:1.6;">
            Strukturierte Anfrage aus dem Techniker-Service-Formular.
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

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Service-Thema</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Thema", data.selectedTopic],
                ["Themen-Slug", data.selectedTopicSlug],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">GerÃ¤t / Umgebung</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["GerÃ¤tetyp", data.deviceType],
                ["Hersteller", data.manufacturer],
                ["Modell", data.model],
                ["Seriennummer", data.serialNumber],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Servicebedarf</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Dringlichkeit", data.urgency],
                ["Serviceort", data.serviceLocation],
                ["Bevorzugter Kontakt", data.preferredContact],
                ["Remote-Support mÃ¶glich", data.remoteSupportPossible],
                ["Vor-Ort-Service nÃ¶tig", data.onsiteServiceNeeded],
                ["Datensicherung nÃ¶tig", data.dataBackupNeeded],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 12px;font-size:18px;color:#071832;">Problembeschreibung</h2>
          <div style="white-space:pre-wrap;background:#f8fbfd;border:1px solid #dde6f0;border-radius:16px;padding:16px;line-height:1.6;color:#071832;margin-bottom:28px;">
            ${escapeHtml(data.problemDescription)}
          </div>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Fehlermeldung</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tbody>
              ${buildInfoRows([
                ["Fehlermeldung vorhanden?", data.hasErrorMessage],
                ["Fehlermeldung / Text", data.errorMessageText],
              ])}
            </tbody>
          </table>

          <h2 style="margin:0 0 12px;font-size:18px;color:#071832;">ZusÃ¤tzlicher Hinweis</h2>
          <div style="white-space:pre-wrap;background:#f8fbfd;border:1px solid #dde6f0;border-radius:16px;padding:16px;line-height:1.6;color:#071832;margin-bottom:28px;">
            ${escapeHtml(data.customerMessage || "Kein zusÃ¤tzlicher Hinweis.")}
          </div>

          <h2 style="margin:0 0 16px;font-size:18px;color:#071832;">Uploads</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tbody>
              ${fileRows}
            </tbody>
          </table>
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
    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Bitte als multipart/form-data senden. Diese Route unterstÃ¼tzt Dateiuploads.",
        },
        { status: 400 }
      );
    }

    const formData = await request.formData();

    const data = {
      customerType: clean(formData.get("customerType")) || "Nicht angegeben",
      companyName: clean(formData.get("companyName")),
      contactName: clean(formData.get("contactName")),
      email: clean(formData.get("email")),
      phone: clean(formData.get("phone")),
      locationText: clean(formData.get("locationText")),

      selectedTopic: clean(formData.get("selectedTopic")),
      selectedTopicSlug: clean(formData.get("selectedTopicSlug")),

      deviceType: clean(formData.get("deviceType")),
      manufacturer: clean(formData.get("manufacturer")),
      model: clean(formData.get("model")),
      serialNumber: clean(formData.get("serialNumber")),

      urgency: clean(formData.get("urgency")),
      serviceLocation: clean(formData.get("serviceLocation")),
      preferredContact: clean(formData.get("preferredContact")),

      problemDescription: clean(formData.get("problemDescription")),

      hasErrorMessage: clean(formData.get("hasErrorMessage")),
      errorMessageText: clean(formData.get("errorMessageText")),

      remoteSupportPossible: clean(formData.get("remoteSupportPossible")),
      onsiteServiceNeeded: clean(formData.get("onsiteServiceNeeded")),
      dataBackupNeeded: clean(formData.get("dataBackupNeeded")),

      customerMessage: clean(formData.get("customerMessage")),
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

    if (!data.selectedTopic) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte wÃ¤hle ein Service-Thema aus.",
        },
        { status: 400 }
      );
    }

    if (!data.problemDescription) {
      return NextResponse.json(
        {
          ok: false,
          message: "Bitte beschreibe das Problem oder Deinen Servicewunsch.",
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

    const { data: savedRequest, error: requestError } = await supabaseAdmin
      .from("technician_service_requests")
      .insert({
        customer_type: data.customerType,
        company_name: data.companyName || null,
        contact_name: data.contactName,
        email: data.email,
        phone: data.phone || null,
        location_text: data.locationText || null,

        selected_topic: data.selectedTopic,
        selected_topic_slug: data.selectedTopicSlug || null,

        device_type: data.deviceType || null,
        manufacturer: data.manufacturer || null,
        model: data.model || null,
        serial_number: data.serialNumber || null,

        urgency: data.urgency || null,
        service_location: data.serviceLocation || null,
        preferred_contact: data.preferredContact || null,

        problem_description: data.problemDescription,

        has_error_message: data.hasErrorMessage || null,
        error_message_text: data.errorMessageText || null,

        remote_support_possible: data.remoteSupportPossible || null,
        onsite_service_needed: data.onsiteServiceNeeded || null,
        data_backup_needed: data.dataBackupNeeded || null,

        customer_message: data.customerMessage || null,
        internal_note: null,
        status: "new",
        source: "technician_service_page",
      })
      .select("id, request_number")
      .single();

    if (requestError || !savedRequest) {
      return NextResponse.json(
        {
          ok: false,
          message:
            requestError?.message ||
            "Die Techniker-Service-Anfrage konnte nicht gespeichert werden.",
        },
        { status: 500 }
      );
    }

    const uploadedFiles: Array<{
      file_url: string;
      file_name: string | null;
      file_type: string | null;
      file_size: number | null;
    }> = [];

    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    try {
      for (const file of files.slice(0, 5)) {
        const uploadedFile = await uploadServiceFile({
          supabaseAdmin,
          file,
          requestId: savedRequest.id,
        });

        uploadedFiles.push(uploadedFile);
      }

      if (uploadedFiles.length > 0) {
        const { error: fileInsertError } = await supabaseAdmin
          .from("technician_service_request_files")
          .insert(
            uploadedFiles.map((file) => ({
              request_id: savedRequest.id,
              file_url: file.file_url,
              file_name: file.file_name,
              file_type: file.file_type,
              file_size: file.file_size,
            }))
          );

        if (fileInsertError) {
          throw new Error(fileInsertError.message);
        }
      }
    } catch (fileError) {
      await supabaseAdmin
        .from("technician_service_requests")
        .update({
          internal_note: `Upload-Fehler: ${
            fileError instanceof Error ? fileError.message : "Unbekannter Upload-Fehler"
          }`,
        })
        .eq("id", savedRequest.id);

      return NextResponse.json(
        {
          ok: false,
          requestId: savedRequest.id,
          requestNumber: savedRequest.request_number,
          message:
            fileError instanceof Error
              ? `Die Anfrage wurde gespeichert, aber der Datei-Upload ist fehlgeschlagen: ${fileError.message}`
              : "Die Anfrage wurde gespeichert, aber der Datei-Upload ist fehlgeschlagen.",
        },
        { status: 500 }
      );
    }

    let mailWarning: string | null = null;

    try {
      const mailResult = await sendTechnicianServiceMail({
        requestNumber: savedRequest.request_number,
        data,
        uploadedFiles,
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
      requestId: savedRequest.id,
      requestNumber: savedRequest.request_number,
      warning: mailWarning,
      message: mailWarning
        ? "Deine Techniker-Service-Anfrage wurde gespeichert. Der Mailversand konnte aber nicht bestÃ¤tigt werden."
        : "Deine Techniker-Service-Anfrage wurde erfolgreich gesendet.",
    });
  } catch (error) {
    console.error("Fehler beim Speichern der Techniker-Service-Anfrage:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? `Die Techniker-Service-Anfrage konnte nicht verarbeitet werden: ${error.message}`
            : "Die Techniker-Service-Anfrage konnte nicht verarbeitet werden.",
      },
      { status: 500 }
    );
  }
}

