import Image from "next/image";
import Link from "next/link";
import PartnerBanner from "@/app/components/PartnerBanner";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";
import {
  getWebsitePageContent,
  getWebsiteSection,
} from "@/lib/website-content";

type HeroContent = {
  eyebrow: string;
  title: string;
  text: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
  };
  badges: string[];
};

type ServiceCard = {
  title: string;
  text: string;
  href: string;
  image: string;
};

type BenefitCard = {
  title: string;
  text: string;
};

const FALLBACK_HERO: HeroContent = {
  eyebrow: "BSS-Bestellung.de",
  title: "BÃ¼robedarf, Technik und individuelle LÃ¶sungen fÃ¼r Unternehmen.",
  text: "Schnell, persÃ¶nlich und ohne unnÃ¶tige Umwege. Bei BSS bekommst Du Standardprodukte, Technik, KI-Themen und individuelle BestelllÃ¶sungen aus einer Hand.",
  primaryCta: { label: "Jetzt anfragen", href: "/individuelle-bestellung" },
  secondaryCta: { label: "Zum Kundenbereich", href: "/kundenbereich" },
  badges: [
    "PersÃ¶nlich erreichbar",
    "Kurze Anfragewege",
    "Individuelle LÃ¶sungen",
    "FÃ¼r Unternehmen & Schulen",
  ],
};

const FALLBACK_SERVICES: ServiceCard[] = [
  {
    title: "Die Klassiker",
    text: "Papier, Toner, Tinten und weitere hÃ¤ufig benÃ¶tigte Produkte schnell und Ã¼bersichtlich finden.",
    href: "/klassiker",
    image: "/images/site/klassiker.png",
  },
  {
    title: "Technik auf Lager",
    text: "VerfÃ¼gbare GerÃ¤te, LeasingrÃ¼cklÃ¤ufer und TechniklÃ¶sungen sauber und wertig prÃ¤sentiert.",
    href: "/technik-auf-lager",
    image: "/images/site/technik.png",
  },
  {
    title: "Individuelle Bestellung",
    text: "Produkte oder freie Wunschpositionen einfach, modern und ohne starres Tabellenformular anfragen.",
    href: "/individuelle-bestellung",
    image: "/images/site/individuell.png",
  },
  {
    title: "Kassensysteme",
    text: "Beratung und passende LÃ¶sungen fÃ¼r klassische oder digitale Kassensysteme.",
    href: "/kassensysteme",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "KI fÃ¼r Unternehmen",
    text: "Praktische KI-LÃ¶sungen fÃ¼r BÃ¼roalltag, Kommunikation, Prozesse und Automatisierung â€“ mit weiterfÃ¼hrendem Partnerangebot.",
    href: "/ki-fuer-unternehmen",
    image: "/images/site/service.png",
  },
  {
    title: "Techniker Service",
    text: "Netzwerk, Drucker, Datensicherung, Hardware und laufender technischer Support.",
    href: "/techniker-service",
    image: "/images/site/service.png",
  },
  {
    title: "Kundenbereich",
    text: "Bestellungen verwalten, Produkte nachbestellen und kundenbezogene Bereiche zentral nutzen.",
    href: "/kundenbereich",
    image: "/images/site/kundenbereich.png",
  },
];

const KI_SERVICE_CARD: ServiceCard = {
  title: "KI fÃ¼r Unternehmen",
  text: "Praktische KI-LÃ¶sungen fÃ¼r BÃ¼roalltag, Kommunikation, Prozesse und Automatisierung â€“ mit weiterfÃ¼hrendem Partnerangebot.",
  href: "/ki-fuer-unternehmen",
  image: "/images/site/service.png",
};

function ensureKiServiceCard(services: ServiceCard[]) {
  const alreadyExists = services.some(
    (service) =>
      service.href === "/ki-fuer-unternehmen" ||
      service.title.toLowerCase().includes("ki fÃ¼r unternehmen")
  );

  if (alreadyExists) {
    return services;
  }

  const kassensystemIndex = services.findIndex(
    (service) => service.href === "/kassensysteme"
  );

  if (kassensystemIndex === -1) {
    return [...services, KI_SERVICE_CARD];
  }

  return [
    ...services.slice(0, kassensystemIndex + 1),
    KI_SERVICE_CARD,
    ...services.slice(kassensystemIndex + 1),
  ];
}

const FALLBACK_BENEFITS: BenefitCard[] = [
  {
    title: "PersÃ¶nliche Betreuung",
    text: "Keine anonyme Massenabwicklung, sondern direkter Kontakt und klare Ansprechpartner.",
  },
  {
    title: "Kurze Wege",
    text: "Schnelle Anfragewege, saubere Abstimmung und unkomplizierte Prozesse.",
  },
  {
    title: "Individuelle LÃ¶sungen",
    text: "Nicht nur Standardprodukte, sondern auch freie Wunschpositionen und konkrete Bedarfe.",
  },
  {
    title: "Technik, Service & KI",
    text: "Von BÃ¼robedarf bis TechniklÃ¶sung â€“ ergÃ¤nzt um moderne KI-Themen fÃ¼r Unternehmen.",
  },
];

const PREVIEW_BLOCKS = [
  {
    title: "Die Klassiker",
    text: "Papier, Toner, Tinten und Verbrauchsmaterial als klarer schneller Einstieg fÃ¼r wiederkehrende Bedarfe.",
    href: "/klassiker",
    cta: "Zu den Klassikern",
    image: "/images/site/klassiker.png",
  },
  {
    title: "Technik auf Lager",
    text: "GerÃ¤te, LeasingrÃ¼cklÃ¤ufer und TechniklÃ¶sungen strukturiert, wertig und vertrauensstark dargestellt.",
    href: "/technik-auf-lager",
    cta: "Technik ansehen",
    image: "/images/site/technik.png",
  },
];

export default async function HomePage() {
  const sections = await getWebsitePageContent("home");

  const hero = getWebsiteSection<HeroContent>(sections, "hero", FALLBACK_HERO);

  const rawServices = getWebsiteSection<ServiceCard[]>(
    sections,
    "services",
    FALLBACK_SERVICES
  );

  const services = ensureKiServiceCard(rawServices);

  const benefits = getWebsiteSection<BenefitCard[]>(
    sections,
    "benefits",
    FALLBACK_BENEFITS
  );

  return (
    <div className="bg-[#F9FAF9]">
      <HeroSection hero={hero} />
      <ServicesSection services={services} />
      <BenefitsSection benefits={benefits} />
      <PartnerBanner />
      <FocusSection />
      <KiPreviewSection />
      <PreviewSection />
      <ServiceBandSection />
      <ContactSection />
    </div>
  );
}

function HeroSection({ hero }: { hero: HeroContent }) {
  return (
    <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
      <div className="absolute left-[-120px] top-[-120px] h-[260px] w-[260px] rounded-full bg-[#AF1B14]/8 blur-3xl" />
      <div className="absolute right-[-80px] top-[60px] h-[240px] w-[240px] rounded-full bg-[#374B64]/10 blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-24">
        <div className="relative z-10">
          <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
            {hero.eyebrow}
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
            {hero.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
            {hero.text}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={hero.primaryCta.href}
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              {hero.primaryCta.label}
            </Link>

            <Link
              href={hero.secondaryCta.href}
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              {hero.secondaryCta.label}
            </Link>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {hero.badges.map((item) => (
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
          <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-white p-3 shadow-[0_25px_60px_rgba(7,24,50,0.08)]">
            <div className="relative aspect-[16/11] overflow-hidden rounded-[24px]">
              <Image
                src="/images/site/hero-office.png"
                alt="Moderner BSS BÃ¼ro- und Technikbereich"
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.05)_0%,rgba(7,24,50,0.18)_100%)]" />

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 text-white backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                    Klarer Einstieg
                  </p>
                  <p className="mt-3 text-xl font-semibold sm:text-2xl">
                    Alles für Büro, Schule und Technik – klar an einem Ort
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection({ services }: { services: ServiceCard[] }) {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="LeistungsÃ¼bersicht"
          title="Die wichtigsten Bereiche auf einen Blick"
          text="Jeder Nutzer soll schnell seinen Weg finden â€“ ob Standardprodukte, Technik, KI-Themen, individuelle Anfrage oder Kundenbereich."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <Link
              key={`${service.href}-${service.title}`}
              href={service.href}
              className="group overflow-hidden rounded-[28px] border border-[#D6DEE6] bg-white shadow-[0_15px_40px_rgba(7,24,50,0.04)] transition hover:-translate-y-1 hover:border-[#374B64] hover:shadow-[0_20px_45px_rgba(7,24,50,0.08)]"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />

                {service.href === "/ki-fuer-unternehmen" ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#071832]/74 p-6 text-center text-white">
                    <div>
                      <p className="text-6xl font-black tracking-tight">KI</p>
                      <p className="mt-2 text-xl font-semibold">fÃ¼r Unternehmen</p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="p-6">
                <h3 className="text-xl font-semibold text-[#071832]">
                  {service.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                  {service.text}
                </p>

                <div className="mt-6 text-sm font-semibold text-[#AF1B14]">
                  Bereich Ã¶ffnen
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitsSection({ benefits }: { benefits: BenefitCard[] }) {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Warum BSS"
          title="Klar, direkt und lÃ¶sungsorientiert"
          text="Die neue Seite soll nicht nur Leistungen zeigen, sondern die Arbeitsweise von BSS sichtbar machen."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-[24px] border border-[#D6DEE6] bg-white p-6"
            >
              <div className="h-1.5 w-14 rounded-full bg-[#AF1B14]" />
              <h3 className="mt-5 text-lg font-semibold text-[#071832]">
                {benefit.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                {benefit.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FocusSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-white shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
          <div className="relative aspect-[16/10]">
            <Image
              src="/images/site/individuell.png"
              alt="Individuelle Bestellung bei BSS"
              fill
              className="object-cover"
            />
          </div>
          <div className="p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Individuelle Bestellung
            </p>
            <h3 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#071832]">
              Moderne Anfrage statt starrem Zeilenformular
            </h3>
            <p className="mt-4 text-sm leading-7 text-[#5B6672]">
              Produkte oder freie Wunschpositionen sollen einfach hinzugefÃ¼gt
              werden kÃ¶nnen â€“ Ã¼bersichtlich, mobil sauber und deutlich ruhiger als
              die bisherige LÃ¶sung.
            </p>
            <Link
              href="/individuelle-bestellung"
              className="mt-8 inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              Individuelle Bestellung starten
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-[#071832] shadow-[0_18px_45px_rgba(7,24,50,0.10)]">
          <div className="relative aspect-[16/10]">
            <Image
              src="/images/site/kundenbereich.png"
              alt="Kundenbereich BSS"
              fill
              className="object-cover opacity-95"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.1)_0%,rgba(7,24,50,0.62)_100%)]" />
          </div>
          <div className="p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
              Kundenbereich
            </p>
            <h3 className="mt-4 text-3xl font-semibold tracking-[-0.02em]">
              Der zentrale Bereich fÃ¼r Bestandskunden
            </h3>
            <p className="mt-4 text-sm leading-7 text-[#D6E0EB]">
              Bestellungen verwalten, Produkte nachbestellen und kundenbezogene
              Funktionen zentral an einem Ort nutzen â€“ klar getrennt von der
              Ã¶ffentlichen Website.
            </p>
            <Link
              href="/kundenbereich"
              className="mt-8 inline-flex items-center justify-center rounded-2xl bg-[#AF1B14] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C7352B]"
            >
              Zum Kundenbereich
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function KiPreviewSection() {
  const franklinPartnerLink = "https://www.go-franklin.de/2ZX3ZT/2CTPL/";

  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
            KI fÃ¼r Unternehmen
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
            KI nicht nur als Trend, sondern als praktische Entlastung.
          </h2>
          <p className="mt-4 text-sm leading-7 text-[#5B6672] sm:text-base">
            BSS zeigt, wo KI im BÃ¼roalltag, bei Kommunikation, Dokumenten,
            wiederkehrenden Aufgaben und Automatisierung sinnvoll unterstÃ¼tzen kann.
            FÃ¼r weiterfÃ¼hrende Vertiefung verweisen wir auf Franklin & Partners.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/ki-fuer-unternehmen"
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              KI-Angebot ansehen
            </Link>

            <a
              href={franklinPartnerLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Franklin & Partners Ã¶ffnen
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832] p-8 text-white shadow-[0_18px_45px_rgba(7,24,50,0.10)]">
          <div className="flex min-h-[260px] items-center justify-center rounded-[28px] border border-white/10 bg-black p-8 text-center">
            <div>
              <p className="text-7xl font-black tracking-tight sm:text-8xl">KI</p>
              <p className="mt-4 text-2xl font-semibold">fÃ¼r Unternehmen</p>
              <p className="mt-6 max-w-md text-sm leading-7 text-white/75">
                Praktische Impulse fÃ¼r Unternehmen, die digitale Arbeitsweisen
                strukturierter und effizienter nutzen mÃ¶chten.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Produktbereiche"
          title="Standardprodukte und Technik greifbar prÃ¤sentieren"
          text="Die Startseite soll nicht nur abstrakt informieren, sondern schon im ersten Eindruck echte Bereiche sichtbar machen."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {PREVIEW_BLOCKS.map((block) => (
            <div
              key={block.title}
              className="overflow-hidden rounded-[28px] border border-[#D6DEE6] bg-white"
            >
              <div className="relative aspect-[16/9]">
                <Image
                  src={block.image}
                  alt={block.title}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="p-8">
                <h3 className="text-2xl font-semibold text-[#071832]">
                  {block.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#5B6672]">
                  {block.text}
                </p>

                <Link
                  href={block.href}
                  className="mt-8 inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
                >
                  {block.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceBandSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832]">
          <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="p-8 text-white sm:p-10">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
                Beratung & Service
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                Von Kassensystemen bis Techniker-Einsatz
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#DCE5F1] sm:text-base">
                BSS unterstÃ¼tzt dort, wo StandardlÃ¶sungen nicht ausreichen â€“ mit
                Beratung, Einrichtung, Technik und laufender Betreuung.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/kassensysteme"
                  className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:text-[#AF1B14]"
                >
                  Kassensysteme ansehen
                </Link>
                <Link
                  href="/techniker-service"
                  className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/15"
                >
                  Techniker Service anfragen
                </Link>
              </div>
            </div>

            <div className="relative min-h-[280px]">
              <Image
                src="/images/site/service.png"
                alt="Techniker Service bei BSS"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,24,50,0.35)_0%,rgba(7,24,50,0.05)_45%,rgba(7,24,50,0.15)_100%)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Kontakt"
          title="Schnell Kontakt aufnehmen"
          text="Klare Wege statt unnÃ¶tiger HÃ¼rden â€“ per Telefon, WhatsApp oder E-Mail."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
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
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
        {title}
      </h2>
      <p className="mt-4 text-sm leading-7 text-[#5B6672] sm:text-base">
        {text}
      </p>
    </div>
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
    "rounded-[24px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] p-6 transition hover:-translate-y-1 hover:border-[#374B64]";

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
          {title}
        </p>
        <p className="mt-4 text-2xl font-semibold text-[#071832]">{value}</p>
        <p className="mt-4 text-sm font-semibold text-[#AF1B14]">
          Jetzt Ã¶ffnen
        </p>
      </a>
    );
  }

  return (
    <a href={href} className={className}>
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
        {title}
      </p>
      <p className="mt-4 text-2xl font-semibold text-[#071832]">{value}</p>
      <p className="mt-4 text-sm font-semibold text-[#AF1B14]">
        Jetzt kontaktieren
      </p>
    </a>
  );
}

