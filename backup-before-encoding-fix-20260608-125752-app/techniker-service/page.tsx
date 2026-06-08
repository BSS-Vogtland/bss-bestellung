import { createClient } from "@supabase/supabase-js";
import TechnicianServiceRequestForm from "@/app/components/TechnicianServiceRequestForm";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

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

function normalizeStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return [] as string[];
}

async function getTechnicianServiceTopics() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return [] as TechnicianServiceTopic[];
  }

  const { data, error } = await supabaseAdmin
    .from("technician_service_topics")
    .select("id, slug, title, subtitle, description, examples, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Fehler beim Laden der Techniker-Service-Themen:", error);
    return [] as TechnicianServiceTopic[];
  }

  return (data ?? []).map((topic) => ({
    ...topic,
    examples: normalizeStringArray(topic.examples),
  })) as TechnicianServiceTopic[];
}

export const metadata = {
  title: "Techniker-Service | BSS-Bestellung.de",
  description:
    "Techniker-Service fÃ¼r Drucker, MFC, Plotter, Windows, Netzwerk, NAS, Datensicherung, MS-Office und Hardware.",
};

export default async function TechnikerServicePage() {
  const topics = await getTechnicianServiceTopics();

  return (
    <main className="bg-[#F9FAF9] text-[#071832]">
      <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
        <div className="absolute left-[-140px] top-[-140px] h-[300px] w-[300px] rounded-full bg-[#AF1B14]/10 blur-3xl" />
        <div className="absolute right-[-120px] top-[80px] h-[280px] w-[280px] rounded-full bg-[#071832]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
              Techniker-Service
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
              Technische Probleme sauber melden â€“ BSS kÃ¼mmert sich um den nÃ¤chsten Schritt.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
              FÃ¼r Drucker, MFC, Plotter, Windows, Netzwerk, NAS, Datensicherung, MS-Office,
              Hardware und weitere technische Anliegen. Beschreibe Dein Problem strukturiert
              und lade bei Bedarf Foto, Screenshot oder PDF hoch.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#techniker-service-anfrage"
                className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                Service anfragen
              </a>

              <a
                href={getWhatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
              >
                Per WhatsApp anfragen
              </a>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {[
                "Drucker, MFC & Plotter",
                "Windows, Netzwerk & NAS",
                "Foto/Screenshot/PDF hochladen",
                "Strukturierte Anfrage statt langer ErklÃ¤rung",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-[#D6DEE6] bg-white/90 px-4 py-3 text-sm font-medium text-[#374B64]"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10">
            <div className="overflow-hidden rounded-[34px] border border-[#D6DEE6] bg-white p-3 shadow-[0_25px_60px_rgba(7,24,50,0.08)]">
              <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-[28px] bg-[#071832] p-8 text-center text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(175,27,20,0.34),transparent_34%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.16),transparent_30%)]" />

                <div className="relative z-10">
                  <p className="text-6xl font-black tracking-tight sm:text-7xl">
                    HELP
                  </p>
                  <p className="mt-4 text-2xl font-semibold">
                    Technik Â· Service Â· Support
                  </p>
                  <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/75">
                    Problem beschreiben, Datei hochladen und BSS kann gezielter reagieren.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Warum strukturiert anfragen?
            </p>
            <h2 className="mt-3 max-w-4xl text-3xl font-black tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Je klarer die Angaben, desto schneller die EinschÃ¤tzung.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Problem erfassen",
                text: "GerÃ¤t, Fehlermeldung, Dringlichkeit und Standort werden direkt sauber abgefragt.",
              },
              {
                title: "Uploads helfen",
                text: "Fotos, Screenshots oder PDFs machen Fehlerbilder und Meldungen schneller nachvollziehbar.",
              },
              {
                title: "Passender Service",
                text: "BSS kann besser prÃ¼fen, ob Remote-Support, Werkstatt oder Vor-Ort-Service sinnvoll ist.",
              },
              {
                title: "Weniger RÃ¼ckfragen",
                text: "Strukturierte Angaben vermeiden lange Telefonketten und unklare Beschreibungen.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[28px] border border-[#D6DEE6] bg-white p-6 shadow-[0_18px_45px_rgba(7,24,50,0.04)]"
              >
                <div className="h-1.5 w-14 rounded-full bg-[#AF1B14]" />
                <h3 className="mt-5 text-xl font-black text-[#071832]">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="techniker-service-anfrage" className="scroll-mt-28">
        <TechnicianServiceRequestForm topics={topics} />
      </div>

      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832]">
            <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="p-8 text-white sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
                  Ablauf
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  So lÃ¤uft die Service-Anfrage ab.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#DCE5F1] sm:text-base">
                  Die Anfrage ist keine automatische Terminbuchung. BSS prÃ¼ft Dein Anliegen
                  und meldet sich mit RÃ¼ckfragen oder dem passenden nÃ¤chsten Schritt.
                </p>
              </div>

              <div className="grid gap-4 bg-white/5 p-8 sm:p-10">
                {[
                  ["1", "Du wÃ¤hlst Thema und beschreibst das Problem"],
                  ["2", "Du ergÃ¤nzt GerÃ¤tedaten und Dringlichkeit"],
                  ["3", "Du lÃ¤dst optional Foto, Screenshot oder PDF hoch"],
                  ["4", "BSS prÃ¼ft und meldet sich gezielt zurÃ¼ck"],
                ].map(([number, text]) => (
                  <div
                    key={number}
                    className="flex gap-4 rounded-[22px] border border-white/10 bg-white/10 p-5 text-white"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-black text-[#071832]">
                      {number}
                    </div>
                    <p className="self-center text-sm font-semibold leading-6">
                      {text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              HÃ¤ufige Fragen
            </p>
            <h2 className="mt-3 max-w-4xl text-3xl font-black tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Gute Angaben sparen Zeit.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              [
                "Muss ich Fotos hochladen?",
                "Nein. Fotos oder Screenshots sind optional, helfen aber oft bei Fehlermeldungen, Druckproblemen oder GerÃ¤tezustÃ¤nden.",
              ],
              [
                "Ist das direkt ein Termin?",
                "Nein. Die Anfrage wird zuerst geprÃ¼ft. Danach meldet sich BSS mit RÃ¼ckfragen oder dem nÃ¤chsten Schritt.",
              ],
              [
                "Kann ich auch sonstige Probleme melden?",
                "Ja. WÃ¤hle â€žSonstige Anfrageâ€œ, wenn Dein Thema nicht eindeutig passt.",
              ],
              [
                "Geht auch Remote-Support?",
                "Je nach Problem kann Remote-Support sinnvoll sein. Gib im Formular an, ob das mÃ¶glich ist.",
              ],
            ].map(([question, answer]) => (
              <div
                key={question}
                className="rounded-[28px] border border-[#D6DEE6] bg-[#F8FBFD] p-6"
              >
                <h3 className="text-lg font-black text-[#071832]">{question}</h3>
                <p className="mt-3 text-sm leading-7 text-[#5B6672]">{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-white">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="p-8 sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#AF1B14]">
                  Direkter Kontakt
                </p>
                <h2 className="mt-4 text-3xl font-black tracking-[-0.02em] text-[#071832] sm:text-4xl">
                  Du brauchst schnelle RÃ¼ckmeldung?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5B6672] sm:text-base">
                  Nutze das Formular fÃ¼r strukturierte Angaben oder kontaktiere BSS direkt.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#techniker-service-anfrage"
                    className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
                  >
                    Service anfragen
                  </a>

                  <a
                    href={getWhatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
                  >
                    Per WhatsApp anfragen
                  </a>
                </div>
              </div>

              <div className="grid gap-4 bg-[#071832] p-8 sm:p-10">
                <ContactCard
                  title="Telefon"
                  value={SITE_CONFIG.contact.phoneDisplay}
                  href={getPhoneHref()}
                />
                <ContactCard
                  title="WhatsApp"
                  value="Direkt schreiben"
                  href={getWhatsappHref()}
                  external
                />
                <ContactCard
                  title="E-Mail"
                  value={SITE_CONFIG.contact.email}
                  href={getPrimaryMailtoHref()}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function ContactCard({
  title,
  value,
  href,
  external = false,
}: {
  title: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  const className =
    "rounded-[22px] border border-white/10 bg-white/10 p-5 text-white transition hover:bg-white/15";

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
          {title}
        </p>
        <p className="mt-3 text-xl font-semibold">{value}</p>
      </a>
    );
  }

  return (
    <a href={href} className={className}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
        {title}
      </p>
      <p className="mt-3 text-xl font-semibold">{value}</p>
    </a>
  );
}

