import Image from "next/image";
import Link from "next/link";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";
import {
  TECH_SERVICE_AREAS,
  TECH_SERVICE_BENEFITS,
  TECH_SERVICE_STEPS,
} from "@/lib/business-sections-data";

export default function TechnikerServicePage() {
  return (
    <div className="bg-[#F9FAF9]">
      <HeroSection />
      <OverviewSection />
      <ServiceGridSection />
      <ProcessSection />
      <ContactSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
      <div className="absolute left-[-110px] top-[-90px] h-[240px] w-[240px] rounded-full bg-[#AF1B14]/8 blur-3xl" />
      <div className="absolute right-[-80px] top-[70px] h-[250px] w-[250px] rounded-full bg-[#374B64]/10 blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-8 lg:py-24">
        <div className="relative z-10">
          <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
            Techniker Service
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
            Technische Unterstützung klar, direkt und lösungsorientiert.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
            Der Techniker Service ist nicht nur für einzelne Probleme gedacht,
            sondern für saubere technische Unterstützung im Büroalltag. Von
            Drucker und Netzwerk bis Datensicherung und Hardwarefragen.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={getPrimaryMailtoHref("Anfrage Techniker Service")}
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
              Per WhatsApp schreiben
            </a>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {TECH_SERVICE_BENEFITS.map((item) => (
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
              src="/images/site/service.png"
              alt="BSS Techniker Service"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.05)_0%,rgba(7,24,50,0.2)_100%)]" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <div className="rounded-[22px] border border-white/15 bg-white/10 p-5 text-white backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                  Servicebereich
                </p>
                <p className="mt-3 text-xl font-semibold">
                  Technische Themen nicht nur beheben, sondern sauber einordnen
                  und lösungsorientiert weiterführen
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
          title="Wofür der Techniker Service gedacht ist"
          text="Nicht nur für Reparaturfälle, sondern für saubere technische Unterstützung im laufenden Alltag von Unternehmen und Bestandskunden."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <InfoCard
            title="Technik alltagstauglich lösen"
            text="Nicht nur Fehler suchen, sondern technische Themen so lösen, dass der Betrieb sauber weiterläuft."
          />
          <InfoCard
            title="Beratung und Service verbinden"
            text="Wenn eine andere oder bessere Techniklösung sinnvoll ist, kann das direkt mitgedacht werden."
          />
          <InfoCard
            title="Schneller direkter Kontakt"
            text="Klare Wege per E-Mail, Telefon oder WhatsApp statt unnötig komplizierter Support-Struktur."
          />
        </div>
      </div>
    </section>
  );
}

function ServiceGridSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Leistungsbereiche"
          title="Typische Servicefelder"
          text="Diese Bereiche sind als klare Startstruktur gedacht. Später können wir sie leicht erweitern oder direkt aus einem Adminbereich pflegen."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {TECH_SERVICE_AREAS.map((service) => (
            <article
              key={service.title}
              className="overflow-hidden rounded-[28px] border border-[#D6DEE6] bg-white shadow-[0_15px_40px_rgba(7,24,50,0.04)]"
            >
              <div className="relative aspect-[16/10]">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-[#071832]">
                    {service.title}
                  </h2>

                  {service.badge ? (
                    <span className="rounded-full border border-[#E7C0BC] bg-[#FFF4F3] px-3 py-1 text-xs font-semibold text-[#AF1B14]">
                      {service.badge}
                    </span>
                  ) : null}
                </div>

                <p className="mt-4 text-sm leading-7 text-[#5B6672]">
                  {service.description}
                </p>

                <ul className="mt-6 grid gap-3">
                  {service.points.map((point) => (
                    <li
                      key={point}
                      className="rounded-2xl border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] px-4 py-3 text-sm text-[#374B64]"
                    >
                      {point}
                    </li>
                  ))}
                </ul>

                <a
                  href={getPrimaryMailtoHref(`Anfrage ${service.title}`)}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
                >
                  Bereich anfragen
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
            So kann der Serviceweg aussehen
          </h2>

          <div className="mt-8 grid gap-4">
            {TECH_SERVICE_STEPS.map((step) => (
              <div
                key={step.step}
                className="rounded-2xl border border-[#D6DEE6] bg-white px-4 py-4"
              >
                <p className="text-sm font-semibold text-[#AF1B14]">
                  Schritt {step.step}
                </p>
                <p className="mt-2 text-base font-semibold text-[#071832]">
                  {step.title}
                </p>
                <p className="mt-2 text-sm leading-7 text-[#5B6672]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>

          <a
            href={getPrimaryMailtoHref("Anfrage Techniker Service")}
            className="mt-8 inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
          >
            Techniker Service anfragen
          </a>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-[#D6DEE6] bg-[#071832] shadow-[0_18px_45px_rgba(7,24,50,0.10)]">
          <div className="relative aspect-[16/10]">
            <Image
              src="/images/site/service.png"
              alt="BSS Service Beratung"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,24,50,0.16)_0%,rgba(7,24,50,0.7)_100%)]" />
          </div>

          <div className="p-8 text-white">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
              Zukunft
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em]">
              Später leicht mit Admin und Kundenbereich verknüpfbar
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#D6E0EB]">
              Diese Struktur ist bewusst so aufgebaut, dass wir später auch
              Servicearten, Formulare, Verfügbarkeiten oder Status sauber aus
              einem Adminbereich pflegen können.
            </p>

            <div className="mt-8 grid gap-4">
              {[
                "Servicebereiche später zentral pflegbar",
                "Anbindung an Kundenprozesse möglich",
                "Direkt um echte Formulare erweiterbar",
                "Sauberer als eine einfache Kontaktliste",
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
          title="Direkt den richtigen Serviceweg nutzen"
          text="Wenn Du ein technisches Anliegen hast, kannst Du den schnellsten Weg wählen und direkt mit BSS Kontakt aufnehmen."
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
            href={getPrimaryMailtoHref("Anfrage Techniker Service")}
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