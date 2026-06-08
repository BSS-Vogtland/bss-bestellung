import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const allowedStatuses = ["new", "in_progress", "done", "archived"] as const;

type AllowedStatus = (typeof allowedStatuses)[number];

type UpdatePayload = {
  status?: string;
  internalNote?: string;
};

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim();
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

function isAllowedStatus(value: string): value is AllowedStatus {
  return allowedStatuses.includes(value as AllowedStatus);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdatePayload;

    const supabaseAdmin = getSupabaseAdminClient();

    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Supabase ist nicht vollständig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prüfen.",
        },
        { status: 500 }
      );
    }

    const requestId = clean(id);

    if (!requestId) {
      return NextResponse.json(
        {
          ok: false,
          message: "Anfrage-ID fehlt.",
        },
        { status: 400 }
      );
    }

    const nextStatus = clean(body.status);
    const nextInternalNote =
      typeof body.internalNote === "string" ? body.internalNote.trim() : "";

    if (!isAllowedStatus(nextStatus)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ungültiger Status.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("individual_requests")
      .update({
        status: nextStatus,
        internal_note: nextInternalNote || null,
        status_updated_at: new Date().toISOString(),
        status_updated_by: "admin",
      })
      .eq("id", requestId)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      request: data,
      message: "Anfrage wurde aktualisiert.",
    });
  } catch (error) {
    console.error("Fehler beim Aktualisieren der Anfrage:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Die Anfrage konnte nicht aktualisiert werden.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const supabaseAdmin = getSupabaseAdminClient();

    if (!supabaseAdmin) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Supabase ist nicht vollständig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prüfen.",
        },
        { status: 500 }
      );
    }

    const requestId = clean(id);

    if (!requestId) {
      return NextResponse.json(
        {
          ok: false,
          message: "Anfrage-ID fehlt.",
        },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("individual_requests")
      .delete()
      .eq("id", requestId);

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Anfrage wurde gelöscht.",
    });
  } catch (error) {
    console.error("Fehler beim Löschen der Anfrage:", error);

    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Die Anfrage konnte nicht gelöscht werden.",
      },
      { status: 500 }
    );
  }
}