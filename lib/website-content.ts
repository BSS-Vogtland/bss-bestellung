import { createClient } from "@supabase/supabase-js";
import { WEBSITE_CONTENT_DEFAULTS } from "@/lib/website-content-defaults";

type WebsiteContentRow = {
  page_key: string;
  section_key: string;
  content: unknown;
  is_active: boolean;
  sort_order: number;
};

export type WebsiteSectionMap = Record<string, unknown>;

function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

function getSupabaseKey() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    ""
  );
}

function canUseSupabase() {
  return Boolean(getSupabaseUrl() && getSupabaseKey());
}

function getSupabaseClient() {
  return createClient(getSupabaseUrl(), getSupabaseKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getWebsitePageContent(
  pageKey: string
): Promise<WebsiteSectionMap> {
  const fallback = WEBSITE_CONTENT_DEFAULTS[pageKey] ?? {};

  if (!canUseSupabase()) {
    return fallback;
  }

  try {
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from("website_content_blocks")
      .select("page_key, section_key, content, is_active, sort_order")
      .eq("page_key", pageKey)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return fallback;
    }

    const mapped = (data as WebsiteContentRow[]).reduce<WebsiteSectionMap>(
      (acc, row) => {
        acc[row.section_key] = row.content;
        return acc;
      },
      {}
    );

    return {
      ...fallback,
      ...mapped,
    };
  } catch {
    return fallback;
  }
}

export function getWebsiteSection<T>(
  sections: WebsiteSectionMap,
  sectionKey: string,
  fallback: T
): T {
  const value = sections[sectionKey];
  return (value as T) ?? fallback;
}

