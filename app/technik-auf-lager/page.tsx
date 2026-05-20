import Image from "next/image";
import Link from "next/link";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";
import { STOCK_ITEMS, TECH_HIGHLIGHTS } from "@/lib/catalog-data";

export default function TechnikAufLagerPage() {
  return (
    <div className="bg-[#F9FAF9]">
      <HeroSection />
      <OverviewSection />
      <StockGridSection />
      <ProcessSection />
      <ContactSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
      <div className="absolute left-[-100px] top-[-100px] h-[240px] w-[240px] rounded-full bg-[#AF1B14]/8 blur-3xl" />
      <div className="absolute right-[-90px] top-[70px] h-[260px] w-[260px] rounded-full bg-[#374B64]/10 blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-24">
        <div className="relative z-10">
          <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
            Technik auf Lager
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
            Verfügbare Technik sauber und wertig präsentieren.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
            Hier zeigst Du gebrauchte Geräte, Leasingrückläufer und weitere
            Techniklösungen deutlich hochwertiger als eine einfache
            Kleinanzeigenliste. Die Seite ist bewusst so aufgebaut, dass wir die
            Inhalte später leicht aus einem Adminbereich pflegen können.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={getPrimaryMailtoHref("Anfrage Technik auf Lager")}
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              Technik anfragen
            </a>
            <Link
              href="/individuelle-bestellung"
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Individuelle Bestellung
            </Link>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {TECH_HIGHLIGHTS.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-[#D6DEE6] bg-white/90 px-4 py-3 text-sm font-medium text-[#374B64]"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-white p-3 shadow-[0_25px_60px_rgba(7,24,50,0.08)]">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[24px]">
            <Image
              src="/images/site/technik.png"
              alt="BSS Technik auf Lager"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.05)_0%,rgba(7,24,50,0.2)_100%)]" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <div className="rounded-[22px] border border-white/15 bg-white/10 p-5 text-white backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                  Technikübersicht
                </p>
                <p className="mt-3 text-xl font-semibold">
                  Geräte, Leasingrückläufer und Techniklösungen hochwertig und
                  vertrauensstark zeigen
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function OverviewSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Überblick"
          title="Wofür diese Seite gedacht ist"
          text="Nicht als chaotische Geräteübersicht, sondern als saubere Business-Präsentation für verfügbare Technik."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <InfoCard
            title="Gebrauchte Business-Geräte"
            text="Notebooks, PCs, Monitore oder Drucker hochwertiger und geordneter darstellen."
          />
          <InfoCard
            title="Leasingrückläufer"
            text="Geräte transparent und vertrauenswürdig statt wie anonyme Restposten zeigen."
          />
          <InfoCard
            title="Beratungsstarke Technikseite"
            text="Nicht nur Geräte listen, sondern den passenden Weg zur Anfrage und Beratung aufzeigen."
          />
        </div>
      </div>
    </section>
  );
}

function StockGridSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Verfügbare Geräte"
          title="Technik auf Lager"
          text="Diese ersten Einträge sind als saubere Startbasis gedacht. Später können wir sie direkt aus Bestand, Datenbank oder Adminbereich laden."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {STOCK_ITEMS.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-[28px] border border-[#D6DEE6] bg-white shadow-[0_15px_40px_rgba(7,24,50,0.04)]"
            >
              <div className="relative aspect-[16/11]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
                      {item.category}
                    </p>
                    <h2 className="mt-3 text-xl font-semibold text-[#071832]">
                      {item.title}
                    </h2>
                  </div>

                  {item.badge ? (
                    <span className="rounded-full border border-[#E7C0BC] bg-[#FFF4F3] px-3 py-1 text-xs font-semibold text-[#AF1B14]">
                      {item.badge}
                    </span>
                  ) : null}
                </div>

                <p className="mt-4 rounded-2xl border border-[#D6DEE6] bg-[#F8FBFD] px-4 py-3 text-sm font-semibold text-[#374B64]">
                  {item.condition}
                </p>

                <ul className="mt-5 grid gap-3">
                  {item.specs.map((spec) => (
                    <li
                      key={spec}
                      className="rounded-2xl border border-[#D6DEE6] bg-white px-4 py-3 text-sm text-[#5B6672]"
                    >
                      {spec}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 rounded-2xl border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] px-4 py-3 text-sm font-semibold text-[#071832]">
                  {item.priceLabel}
                </div>

                <a
                  href={getPrimaryMailtoHref(`Anfrage ${item.title}`)}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
                >
                  Gerät anfragen
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="rounded-[30px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F9FC_100%)] p-8 shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
            Ablauf
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#071832]">
            So kann der Technikprozess aussehen
          </h2>

          <div className="mt-8 grid gap-4">
            {[
              "Gerät oder Bereich auswählen",
              "Verfügbarkeit und Bedarf abstimmen",
              "Passende Lösung anfragen oder beraten lassen",
            ].map((step, index) => (
              <div
                key={step}
                className="rounded-2xl border border-[#D6DEE6] bg-white px-4 py-4"
              >
                <p className="text-sm font-semibold text-[#AF1B14]">
                  Schritt 0{index + 1}
                </p>
                <p className="mt-2 text-sm leading-7 text-[#071832]">{step}</p>
              </div>
            ))}
          </div>

          <a
            href={getPrimaryMailtoHref("Beratung Technik auf Lager")}
            className="mt-8 inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
          >
            Beratung anfragen
          </a>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-[#071832] shadow-[0_18px_45px_rgba(7,24,50,0.10)]">
          <div className="relative aspect-[16/10]">
            <Image
              src="/images/site/technik.png"
              alt="BSS Technik Beratung"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.16)_0%,rgba(7,24,50,0.7)_100%)]" />
          </div>

          <div className="p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
              Spätere Erweiterung
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em]">
              Ideal für Adminbereich und Bestandslogik
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#D6E0EB]">
              Diese Seite ist bewusst so angelegt, dass wir später Geräte,
              Zustände, Verfügbarkeiten und Preise schnell zentral pflegen
              können.
            </p>

            <div className="mt-8 grid gap-4">
              {[
                "Geräte aus Datenbank laden",
                "Verfügbarkeit im Admin ändern",
                "Später Filter oder Kategorien ergänzen",
                "Auch für Kundenbereich weiter nutzbar",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm"
                >
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                href="/kundenbereich"
                className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/15"
              >
                Zum Kundenbereich
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section className="bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Kontakt"
          title="Technik schnell anfragen"
          text="Für konkrete Geräte, Rückfragen oder passende Techniklösungen kannst Du direkt den schnellsten Kontaktweg nutzen."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-3">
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
            href={getPrimaryMailtoHref("Anfrage Technik auf Lager")}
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

function InfoCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[24px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] p-6">
      <div className="h-1.5 w-14 rounded-full bg-[#AF1B14]" />
      <h3 className="mt-5 text-xl font-semibold text-[#071832]">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-[#5B6672]">{text}</p>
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
          Jetzt öffnen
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