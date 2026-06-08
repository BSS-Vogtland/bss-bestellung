import { createClient } from "@supabase/supabase-js";
import CashRegisterInquiryForm from "@/app/components/CashRegisterInquiryForm";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

export const dynamic = "force-dynamic";

type CashRegisterBrand = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  website_url: string | null;
  sort_order: number;
  is_active: boolean;
};

type CashRegisterSystemType = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  suitable_for: string[];
  highlights: string[];
  image_url: string | null;
  image_note: string | null;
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

async function getCashRegisterPageData() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return {
      brands: [] as CashRegisterBrand[],
      systemTypes: [] as CashRegisterSystemType[],
    };
  }

  const [
    { data: brandsData, error: brandsError },
    { data: systemTypesData, error: systemTypesError },
  ] = await Promise.all([
    supabaseAdmin
      .from("cash_register_brands")
      .select("id, name, description, logo_url, website_url, sort_order, is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabaseAdmin
      .from("cash_register_system_types")
      .select(
        "id, slug, title, subtitle, description, suitable_for, highlights, image_url, image_note, sort_order, is_active"
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  if (brandsError) {
    console.error("Fehler beim Laden der Kassenmarken:", brandsError);
  }

  if (systemTypesError) {
    console.error("Fehler beim Laden der Kassenarten:", systemTypesError);
  }

  return {
    brands: (brandsData ?? []) as CashRegisterBrand[],
    systemTypes: (systemTypesData ?? []).map((item) => ({
      ...item,
      suitable_for: normalizeStringArray(item.suitable_for),
      highlights: normalizeStringArray(item.highlights),
    })) as CashRegisterSystemType[],
  };
}

export const metadata = {
  title: "Kassensysteme | BSS-Bestellung.de",
  description:
    "Kassensysteme fÃ¼r Handel, Gastronomie, Beauty und mobile Unternehmen. BSS hilft bei Auswahl, Einrichtung und Support.",
};

export default async function KassensystemePage() {
  const { brands, systemTypes } = await getCashRegisterPageData();

  return (
    <main className="bg-[#F9FAF9] text-[#071832]">
      <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
        <div className="absolute left-[-140px] top-[-140px] h-[300px] w-[300px] rounded-full bg-[#AF1B14]/10 blur-3xl" />
        <div className="absolute right-[-120px] top-[80px] h-[280px] w-[280px] rounded-full bg-[#071832]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
              Kassensysteme
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
              Kassensysteme, die wirklich zu Deinem Betrieb passen.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
              Ob Einzelhandel, Gastronomie, Beauty, mobiler Verkauf oder Dienstleistung:
              BSS hilft Dir bei Auswahl, Einrichtung und Support eines passenden
              Kassensystems.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#kassenbedarf"
                className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                Kassenbedarf prÃ¼fen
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
                "Klassische & digitale Kassensysteme",
                "Beratung vor der Auswahl",
                "Einrichtung & Support mÃ¶glich",
                "FÃ¼r Handel, Gastro, Beauty & mobile Betriebe",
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
                    POS
                  </p>
                  <p className="mt-4 text-2xl font-semibold">
                    Kasse Â· Beratung Â· Support
                  </p>
                  <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/75">
                    Bedarf klÃ¤ren, passende Richtung finden und danach gezielt beraten lassen.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {brands.length > 0 ? (
        <section className="border-b border-[#E7EDF3] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
                Marken & LÃ¶sungen
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-[-0.03em] text-[#071832]">
                KassenlÃ¶sungen und Partner, mit denen wir arbeiten.
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5B6672]">
                BSS berÃ¤t und unterstÃ¼tzt rund um passende LÃ¶sungen, unter anderem aus
                dem Umfeld dieser Anbieter.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {brands.map((brand) => {
                const isMultiData =
                  brand.name.trim().toLowerCase() === "multi data";

                return (
                  <div
                    key={brand.id}
                    className="rounded-[24px] border border-[#D6DEE6] bg-[#F8FBFD] p-6 shadow-[0_18px_45px_rgba(7,24,50,0.04)]"
                  >
                    {brand.logo_url ? (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="mb-5 h-14 w-full object-contain object-left"
                        style={
                          isMultiData
                            ? {
                                filter:
                                  "drop-shadow(0 0 0.35px rgba(7,24,50,0.95)) drop-shadow(0 0 0.8px rgba(7,24,50,0.45))",
                              }
                            : undefined
                        }
                      />
                    ) : (
                      <p className="text-2xl font-black tracking-tight text-[#071832]">
                        {brand.name}
                      </p>
                    )}

                    {brand.description ? (
                      <p className="mt-4 text-sm leading-6 text-[#5B6672]">
                        {brand.description}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Erst einordnen, dann entscheiden
            </p>
            <h2 className="mt-3 max-w-4xl text-3xl font-black tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Eine Kasse muss zu Deinem Betrieb passen â€“ nicht umgekehrt.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Branche zÃ¤hlt",
                text: "Einzelhandel, Gastronomie, Beauty und mobile Betriebe haben unterschiedliche Anforderungen.",
              },
              {
                title: "AblÃ¤ufe zÃ¤hlen",
                text: "Tischverwaltung, Warenbestand, Kartenzahlung, Bondruck oder mobile Nutzung verÃ¤ndern die passende LÃ¶sung.",
              },
              {
                title: "Support zÃ¤hlt",
                text: "Einrichtung, Schulung und schnelle Hilfe sind oft wichtiger als nur der GerÃ¤tepreis.",
              },
              {
                title: "Zukunft zÃ¤hlt",
                text: "Ein Kassensystem sollte heute funktionieren und spÃ¤ter mitwachsen kÃ¶nnen.",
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

      <div id="kassenbedarf" className="scroll-mt-28">
        <CashRegisterInquiryForm systemTypes={systemTypes} />
      </div>

      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832]">
            <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="p-8 text-white sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
                  Beratung
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  So lÃ¤uft die Beratung ab.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#DCE5F1] sm:text-base">
                  Die Anfrage ist keine Bestellung. BSS prÃ¼ft Deine Angaben und meldet
                  sich mit einer passenden EinschÃ¤tzung.
                </p>
              </div>

              <div className="grid gap-4 bg-white/5 p-8 sm:p-10">
                {[
                  ["1", "Du beschreibst Deinen Bedarf"],
                  ["2", "BSS prÃ¼ft passende MÃ¶glichkeiten"],
                  ["3", "Du bekommst RÃ¼ckfragen, EinschÃ¤tzung oder Empfehlung"],
                  ["4", "Einrichtung & Support kÃ¶nnen abgestimmt werden"],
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
              Du musst nicht alles vorher wissen.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              [
                "Muss ich schon wissen, welche Kasse ich brauche?",
                "Nein. Genau dafÃ¼r ist die Anfrage da. BSS ordnet Deine Angaben ein und meldet sich mit einer passenden EinschÃ¤tzung.",
              ],
              [
                "Kann BSS bei bestehenden Kassensystemen helfen?",
                "Ja. Gib einfach an, welches System vorhanden ist. Dann kann geprÃ¼ft werden, ob Erweiterung, Wechsel oder Support sinnvoll ist.",
              ],
              [
                "Ist eine Einrichtung vor Ort mÃ¶glich?",
                "Ja, je nach Bedarf kann Einrichtung, Schulung und Support abgestimmt werden.",
              ],
              [
                "Bekomme ich sofort ein verbindliches Angebot?",
                "Die Anfrage dient zuerst zur Einordnung. Danach kann BSS ein passendes Angebot vorbereiten.",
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
                  Unsicher?
                </p>
                <h2 className="mt-4 text-3xl font-black tracking-[-0.02em] text-[#071832] sm:text-4xl">
                  Genau dafÃ¼r ist die Anfrage da.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5B6672] sm:text-base">
                  Beantworte ein paar Fragen und BSS meldet sich mit einer passenden
                  EinschÃ¤tzung fÃ¼r Dein Kassensystem.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href="#kassenbedarf"
                    className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
                  >
                    Kassenbedarf prÃ¼fen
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

