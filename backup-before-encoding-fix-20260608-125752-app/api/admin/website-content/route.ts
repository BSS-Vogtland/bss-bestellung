import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

type WebsiteContentRow = {
  id: string;
  page_key: string;
  section_key: string;
  content: unknown;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase ENV fehlt. BenÃ¶tigt: NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY oder NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function parseSortOrder(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const { searchParams } = new URL(request.url);
    const pageKey = searchParams.get("pageKey")?.trim();

    let query = supabase
      .from("website_content_blocks")
      .select(
        "id, page_key, section_key, content, sort_order, is_active, created_at, updated_at"
      )
      .order("page_key", { ascending: true })
      .order("sort_order", { ascending: true });

    if (pageKey) {
      query = query.eq("page_key", pageKey);
    }

    const { data, error } = await query;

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
      items: (data ?? []) as WebsiteContentRow[],
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error ? error.message : "Unbekannter Serverfehler.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getSupabaseAdmin();
    const body = await request.json();

    const pageKey = String(body.pageKey ?? "").trim();
    const sectionKey = String(body.sectionKey ?? "").trim();
    const content = body.content ?? {};
    const sortOrder = parseSortOrder(body.sortOrder);
    const isActive = Boolean(body.isActive);

    if (!pageKey) {
      return NextResponse.json(
        { ok: false, message: "pageKey fehlt." },
        { status: 400 }
      );
    }

    if (!sectionKey) {
      return NextResponse.json(
        { ok: false, message: "sectionKey fehlt." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("website_content_blocks")
      .upsert(
        {
          page_key: pageKey,
          section_key: sectionKey,
          content,
          sort_order: sortOrder,
          is_active: isActive,
        },
        {
          onConflict: "page_key,section_key",
        }
      )
      .select(
        "id, page_key, section_key, content, sort_order, is_active, created_at, updated_at"
      )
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
      item: data as WebsiteContentRow,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error ? error.message : "Unbekannter Serverfehler.",
      },
      { status: 500 }
    );
  }
}

