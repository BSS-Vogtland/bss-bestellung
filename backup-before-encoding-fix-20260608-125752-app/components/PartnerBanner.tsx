import { createClient } from "@supabase/supabase-js";

type WebsitePartner = {
  id: string;
  name: string;
  logo_url: string | null;
  href: string | null;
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

async function getPartners() {
  const supabaseAdmin = getSupabaseAdminClient();

  if (!supabaseAdmin) {
    return [] as WebsitePartner[];
  }

  const { data, error } = await supabaseAdmin
    .from("website_partners")
    .select("id, name, logo_url, href, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Fehler beim Laden der Partner:", error);
    return [] as WebsitePartner[];
  }

  return (data ?? []) as WebsitePartner[];
}

function PartnerLogo({ partner }: { partner: WebsitePartner }) {
  const content = (
    <div className="mx-3 flex h-24 w-[220px] shrink-0 items-center justify-center rounded-[24px] border border-[#D6DEE6] bg-white px-6 py-4 shadow-[0_12px_30px_rgba(7,24,50,0.04)]">
      {partner.logo_url ? (
        // absichtlich normales img, damit auch externe Logo-URLs ohne Next-Image-Domain-Config funktionieren
        <img
          src={partner.logo_url}
          alt={partner.name}
          className="max-h-14 max-w-full object-contain"
          loading="lazy"
        />
      ) : (
        <span className="text-center text-lg font-black text-[#071832]">
          {partner.name}
        </span>
      )}
    </div>
  );

  if (partner.href) {
    return (
      <a
        href={partner.href}
        target="_blank"
        rel="noreferrer"
        aria-label={partner.name}
        className="shrink-0"
      >
        {content}
      </a>
    );
  }

  return <div className="shrink-0">{content}</div>;
}

export default async function PartnerBanner() {
  const partners = await getPartners();

  if (partners.length === 0) {
    return null;
  }

  const loopPartners = [...partners, ...partners, ...partners];

  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <style>
        {`
          @keyframes bss-partner-marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-33.333%); }
          }

          .bss-partner-marquee {
            animation: bss-partner-marquee 34s linear infinite;
          }

          .bss-partner-marquee:hover {
            animation-play-state: paused;
          }
        `}
      </style>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Unsere Partner
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Starke Marken und Partner im Netzwerk
            </h2>
          </div>

          <p className="max-w-xl text-sm leading-7 text-[#5B6672]">
            Partner, Hersteller und Marken, mit denen BSS im Bereich BÃ¼robedarf,
            Technik, Service und LÃ¶sungen zusammenarbeitet.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-white py-6 shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-24 bg-gradient-to-r from-white to-transparent" />
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-24 bg-gradient-to-l from-white to-transparent" />

          <div className="flex w-max bss-partner-marquee">
            {loopPartners.map((partner, index) => (
              <PartnerLogo
                key={`${partner.id}-${index}`}
                partner={partner}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

