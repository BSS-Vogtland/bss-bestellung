import Link from "next/link";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

type TechnicianServiceTopic = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  examples: string[];
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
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

function parseSortOrder(value: FormDataEntryValue | null) {
  const parsed = Number(clean(value));
  return Number.isNaN(parsed) ? 100 : parsed;
}

function parseList(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function stringifyList(value: string[] | null) {
  if (!value || value.length === 0) return "";
  return value.join("\n");
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replaceAll("Ã¤", "ae")
    .replaceAll("Ã¶", "oe")
    .replaceAll("Ã¼", "ue")
    .replaceAll("ÃŸ", "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return [] as string[];
}

async function getTopics() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      topics: [] as TechnicianServiceTopic[],
      error:
        "Supabase ist nicht vollstÃ¤ndig konfiguriert. Bitte NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY prÃ¼fen.",
    };
  }

  const { data, error } = await supabaseAdmin
    .from("technician_service_topics")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      topics: [] as TechnicianServiceTopic[],
      error: error.message,
    };
  }

  return {
    topics: (data ?? []).map((topic) => ({
      ...topic,
      examples: normalizeStringArray(topic.examples),
    })) as TechnicianServiceTopic[],
    error: null,
  };
}

async function createTopic(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const title = clean(formData.get("title"));
  const subtitle = clean(formData.get("subtitle"));
  const description = clean(formData.get("description"));
  const examples = parseList(clean(formData.get("examples")));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";

  if (!title) {
    throw new Error("Titel fehlt.");
  }

  const slug = slugify(`${title}-${Date.now()}`);

  const { error } = await supabaseAdmin.from("technician_service_topics").insert({
    slug,
    title,
    subtitle: subtitle || null,
    description: description || null,
    examples,
    sort_order: sortOrder,
    is_active: isActive,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/techniker-service");
  revalidatePath("/admin/techniker-service");
}

async function updateTopic(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));
  const title = clean(formData.get("title"));
  const subtitle = clean(formData.get("subtitle"));
  const description = clean(formData.get("description"));
  const examples = parseList(clean(formData.get("examples")));
  const sortOrder = parseSortOrder(formData.get("sort_order"));
  const isActive = formData.get("is_active") === "on";

  if (!id) {
    throw new Error("Themen-ID fehlt.");
  }

  if (!title) {
    throw new Error("Titel fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("technician_service_topics")
    .update({
      title,
      subtitle: subtitle || null,
      description: description || null,
      examples,
      sort_order: sortOrder,
      is_active: isActive,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/techniker-service");
  revalidatePath("/admin/techniker-service");
}

async function deleteTopic(formData: FormData) {
  "use server";

  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    throw new Error("Supabase ist nicht vollstÃ¤ndig konfiguriert.");
  }

  const id = clean(formData.get("id"));

  if (!id) {
    throw new Error("Themen-ID fehlt.");
  }

  const { error } = await supabaseAdmin
    .from("technician_service_topics")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/techniker-service");
  revalidatePath("/admin/techniker-service");
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label} {required ? <span className="text-[#AF1B14]">*</span> : null}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function TextAreaField({
  label,
  name,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.18em] text-slate-500">
        {label}
      </span>
      <textarea
        name={name}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071832] outline-none transition focus:border-[#AF1B14] focus:ring-4 focus:ring-red-100"
      />
    </label>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  if (active) {
    return (
      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 ring-1 ring-emerald-100">
        Aktiv
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
      Inaktiv
    </span>
  );
}

function TopicPreview({ topic }: { topic: TechnicianServiceTopic }) {
  return (
    <div className="rounded-[1.5rem] border border-[#D6DEE6] bg-[#F8FBFD] p-5">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#AF1B14]">
        {topic.subtitle || "Techniker-Service"}
      </p>

      <h3 className="mt-3 text-xl font-black leading-tight text-[#071832]">
        {topic.title}
      </h3>

      {topic.description ? (
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {topic.description}
        </p>
      ) : null}

      {topic.examples.length > 0 ? (
        <div className="mt-4 grid gap-2">
          {topic.examples.slice(0, 4).map((example) => (
            <div
              key={example}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
            >
              {example}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-500">
          Keine Beispiele hinterlegt.
        </div>
      )}
    </div>
  );
}

export default async function AdminTechnikerServicePage() {
  const { topics, error } = await getTopics();

  const activeTopics = topics.filter((topic) => topic.is_active).length;
  const inactiveTopics = topics.filter((topic) => !topic.is_active).length;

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
                Techniker-Service verwalten
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-blue-100">
                Hier pflegst Du die Themenkarten fÃ¼r die Ã¶ffentliche
                Techniker-Service-Seite. Die Themen werden im Anfrageformular direkt
                als Auswahl genutzt.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Aktive Themen</p>
                <p className="mt-2 text-4xl font-black">{activeTopics}</p>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-white">
                <p className="text-sm font-bold text-blue-100">Inaktiv</p>
                <p className="mt-2 text-4xl font-black">{inactiveTopics}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Service-Modul
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Themen bearbeiten
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-black text-[#071832] transition hover:bg-slate-50"
            >
              ZurÃ¼ck zum Admin
            </Link>

            <Link
              href="/techniker-service"
              target="_blank"
              className="rounded-full bg-[#AF1B14] px-5 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
            >
              Seite prÃ¼fen
            </Link>

            <Link
              href="/admin/techniker-anfragen"
              className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
            >
              Techniker-Anfragen
            </Link>
          </div>
        </section>

        {error ? (
          <section className="rounded-[2rem] border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-900">
            {error}
          </section>
        ) : null}

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">
              Neues Thema
            </p>
            <h2 className="mt-1 text-2xl font-black text-[#071832]">
              Service-Thema hinzufÃ¼gen
            </h2>
          </div>

          <form action={createTopic} className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field
                label="Titel"
                name="title"
                placeholder="z. B. Drucker-StÃ¶rung"
                required
              />
              <Field
                label="Untertitel"
                name="subtitle"
                placeholder="Kurze Einordnung"
              />
              <Field
                label="Sortierung"
                name="sort_order"
                type="number"
                defaultValue={100}
              />
            </div>

            <TextAreaField
              label="Beschreibung"
              name="description"
              placeholder="Kurze Beschreibung fÃ¼r die Ã¶ffentliche Themenkarte..."
              rows={4}
            />

            <TextAreaField
              label="Beispiele"
              name="examples"
              placeholder={"Eine Zeile pro Beispiel\nDrucker druckt nicht\nFehlermeldung am GerÃ¤t\nPapierstau"}
              rows={6}
            />

            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                className="h-5 w-5 rounded border-slate-300"
              />
              <span className="text-sm font-bold text-slate-700">Aktiv</span>
            </label>

            <div>
              <button
                type="submit"
                className="rounded-full bg-[#AF1B14] px-6 py-3 text-sm font-black text-white transition hover:bg-[#90140F]"
              >
                Thema hinzufÃ¼gen
              </button>
            </div>
          </form>
        </section>

        <section className="grid gap-5">
          {topics.map((topic) => (
            <article
              key={topic.id}
              className="grid gap-5 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm xl:grid-cols-[320px_1fr]"
            >
              <div>
                <TopicPreview topic={topic} />

                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge active={topic.is_active} />

                  <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                    Sortierung {topic.sort_order}
                  </span>
                </div>
              </div>

              <div className="grid gap-5">
                <form action={updateTopic} className="grid gap-4">
                  <input type="hidden" name="id" value={topic.id} />

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <Field
                      label="Titel"
                      name="title"
                      defaultValue={topic.title}
                      required
                    />
                    <Field
                      label="Untertitel"
                      name="subtitle"
                      defaultValue={topic.subtitle}
                    />
                    <Field
                      label="Sortierung"
                      name="sort_order"
                      type="number"
                      defaultValue={topic.sort_order}
                    />
                  </div>

                  <TextAreaField
                    label="Beschreibung"
                    name="description"
                    defaultValue={topic.description}
                    rows={4}
                  />

                  <TextAreaField
                    label="Beispiele"
                    name="examples"
                    defaultValue={stringifyList(topic.examples)}
                    rows={6}
                  />

                  <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F8FBFD] px-4 py-3">
                    <input
                      type="checkbox"
                      name="is_active"
                      defaultChecked={topic.is_active}
                      className="h-5 w-5 rounded border-slate-300"
                    />
                    <span className="text-sm font-bold text-slate-700">Aktiv</span>
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      className="rounded-full bg-[#071832] px-5 py-3 text-sm font-black text-white transition hover:bg-[#10274D]"
                    >
                      Thema speichern
                    </button>
                  </div>
                </form>

                <form action={deleteTopic}>
                  <input type="hidden" name="id" value={topic.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-black text-red-700 transition hover:bg-red-100"
                  >
                    Thema lÃ¶schen
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

