import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import TechInquiryForm from "@/app/components/TechInquiryForm";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

export const dynamic = "force-dynamic";

type TechProduct = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  condition_label: string | null;
  manufacturer: string | null;
  model: string | null;
  short_description: string | null;
  description: string | null;
  price_label: string | null;
  original_price_label: string | null;
  vat_hint: string | null;
  availability_status: string;
  availability_note: string | null;
  image_url: string | null;
  image_note: string | null;
  features: string[];
  included_services: string[];
  optional_services: string[];
  request_hint: string | null;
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

async function getTechProducts() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return [] as TechProduct[];
  }

  const { data, error } = await supabaseAdmin
    .from("tech_products")
    .select(
      `
        id,
        slug,
        title,
        category,
        condition_label,
        manufacturer,
        model,
        short_description,
        description,
        price_label,
        original_price_label,
        vat_hint,
        availability_status,
        availability_note,
        image_url,
        image_note,
        features,
        included_services,
        optional_services,
        request_hint,
        sort_order,
        is_active
      `
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Fehler beim Laden der Technik-Produkte:", error);
    return [] as TechProduct[];
  }

  return (data ?? []).map((product) => ({
    ...product,
    features: normalizeStringArray(product.features),
    included_services: normalizeStringArray(product.included_services),
    optional_services: normalizeStringArray(product.optional_services),
  })) as TechProduct[];
}

export const metadata = {
  title: "Technik auf Lager | BSS-Bestellung.de",
  description:
    "Technik auf Lager: LeasingrÃ¼cklÃ¤ufer, Notebooks und verfÃ¼gbare Technikprodukte direkt gesammelt bei BSS anfragen.",
};

export default async function TechnikAufLagerPage() {
  const products = await getTechProducts();

  return (
    <main className="bg-[#F9FAF9] text-[#071832]">
      <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
        <div className="absolute left-[-140px] top-[-140px] h-[300px] w-[300px] rounded-full bg-[#AF1B14]/10 blur-3xl" />
        <div className="absolute right-[-120px] top-[80px] h-[280px] w-[280px] rounded-full bg-[#071832]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
              Technik auf Lager
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
              VerfÃ¼gbare Technik direkt ansehen und gesammelt anfragen.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
              LeasingrÃ¼cklÃ¤ufer, Notebooks und verfÃ¼gbare Technikprodukte mit Preis,
              Ausstattung und Zusatzleistungen. Du kannst mehrere GerÃ¤te sammeln und als
              eine Anfrage an BSS senden.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#technik-anfrage"
                className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                Technik auswÃ¤hlen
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
                "LeasingrÃ¼cklÃ¤ufer & verfÃ¼gbare GerÃ¤te",
                "Mehrere Produkte in einer Anfrage",
                "Zusatzleistungen direkt angeben",
                "VerfÃ¼gbarkeit wird von BSS geprÃ¼ft",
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
                    TECH
                  </p>
                  <p className="mt-4 text-2xl font-semibold">
                    auf Lager
                  </p>
                  <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/75">
                    GerÃ¤te ansehen, Menge wÃ¤hlen, Hinweise ergÃ¤nzen und gesammelt anfragen.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Windows nach Wunsch",
                text: "Windows 10 Pro oder Windows 11 Pro nach Wunsch vorbereitet.",
              },
              {
                title: "Garantie",
                text: "1 Jahr Garantie auÃŸer Software und Akku.",
              },
              {
                title: "Optionaler Service",
                text: "Officepaket, Vor-Ort-Einrichtung und 1:1-Spiegelung vom alten Notebook mÃ¶glich.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-[#D6DEE6] bg-white p-6"
              >
                <div className="h-1.5 w-14 rounded-full bg-[#AF1B14]" />
                <h2 className="mt-5 text-lg font-black text-[#071832]">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="technik-anfrage" className="scroll-mt-28">
        {products.length > 0 ? (
          <TechInquiryForm products={products} />
        ) : (
          <section className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="rounded-[30px] border border-[#D6DEE6] bg-[#F8FBFD] p-8 text-center">
                <p className="text-xl font-semibold text-[#071832]">
                  Noch keine Technik-Produkte angelegt.
                </p>
                <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                  Lege die Produkte im Adminbereich an, damit sie hier erscheinen.
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      <section className="bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832]">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="p-8 text-white sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
                  Nicht das Richtige dabei?
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  Du suchst ein anderes GerÃ¤t?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#DCE5F1] sm:text-base">
                  Wenn ein GerÃ¤t nicht gelistet ist, kannst Du BSS trotzdem direkt kontaktieren.
                  VerfÃ¼gbarkeiten Ã¤ndern sich bei Technik auf Lager regelmÃ¤ÃŸig.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={getWhatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:text-[#AF1B14]"
                  >
                    Per WhatsApp anfragen
                  </a>

                  <a
                    href={getPrimaryMailtoHref()}
                    className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/15"
                  >
                    E-Mail schreiben
                  </a>
                </div>
              </div>

              <div className="grid gap-4 bg-white/5 p-8 sm:p-10">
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

