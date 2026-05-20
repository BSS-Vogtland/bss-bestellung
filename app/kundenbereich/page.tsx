import Link from "next/link";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

const ENTRY_CARDS = [
  {
    title: "Bestellungen verwalten",
    text: "Behalte laufende Vorgänge, frühere Bestellungen und kundenbezogene Abläufe zentral im Blick.",
  },
  {
    title: "Produkte nachbestellen",
    text: "Häufig benötigte Artikel sollen später schnell und ohne unnötige Umwege erneut bestellt werden können.",
  },
  {
    title: "Individuelle Anfragen nutzen",
    text: "Auch Sonderwünsche und freie Wunschpositionen bleiben sauber an den Kundenprozess angebunden.",
  },
];

const FEATURE_CARDS = [
  {
    eyebrow: "Klar getrennt",
    title: "Öffentliche Website und Kundenbereich sauber aufgeteilt",
    text: "Die neue BSS-Website dient als Vertriebs- und Einstiegsfläche. Der Kundenbereich ist die Arbeitsfläche für Bestandskunden und laufende Prozesse.",
  },
  {
    eyebrow: "Bestandskundenfokus",
    title: "Schneller Zugang zu wiederkehrenden Abläufen",
    text: "Der Bereich ist für Kunden gedacht, die nicht jedes Mal wieder von vorn starten sollen, sondern direkt an ihre Bestelllogik anknüpfen können.",
  },
  {
    eyebrow: "Ausbaufähig",
    title: "Später leicht erweiterbar",
    text: "Rechnungen, Dokumente, Favoriten, Schnellnachkauf oder weitere kundenbezogene Funktionen lassen sich später strukturiert ergänzen.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Kundenbereich öffnen",
    text: "Bestandskunden gelangen zentral in ihren BSS-Bereich und müssen nicht über verstreute Einzelseiten arbeiten.",
  },
  {
    step: "02",
    title: "Bestellung oder Nachkauf starten",
    text: "Bestehende Prozesse, wiederkehrende Bedarfe und relevante Bestellwege sollen dort direkt erreichbar sein.",
  },
  {
    step: "03",
    title: "Schneller weiterarbeiten",
    text: "Der Kundenbereich soll nicht nur informieren, sondern echte Arbeitswege und spätere Prozesslogik bündeln.",
  },
];

export default function KundenbereichPage() {
  return (
    <div className="bg-[#F9FAF9]">
      <HeroSection />
      <EntryCardsSection />
      <FeatureSection />
      <StepsSection />
      <AccessSection />
      <SupportSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
      <div className="absolute left-[-100px] top-[-80px] h-[220px] w-[220px] rounded-full bg-[#AF1B14]/8 blur-3xl" />
      <div className="absolute right-[-80px] top-[60px] h-[220px] w-[220px] rounded-full bg-[#374B64]/12 blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:px-8 lg:py-24">
        <div className="relative z-10">
          <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
            Kundenbereich
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
            Der zentrale Bereich für Bestandskunden und wiederkehrende
            Bestellprozesse.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
            Hier bündelt BSS kundenbezogene Abläufe an einem Ort. Statt alter
            Einzelfunktionen entsteht ein sauberer Bereich für Bestellungen,
            Nachkäufe und spätere Erweiterungen.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={SITE_CONFIG.customerPortal.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              Zum Kundenbereich
            </a>

            <a
              href={getPrimaryMailtoHref("Zugang zum Kundenbereich")}
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Zugang anfragen
            </a>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              "Für Bestandskunden",
              "Sauber getrennt von der Website",
              "Nachbestellung mitgedacht",
              "Später flexibel erweiterbar",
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
          <div className="rounded-[30px] border border-[#D6DEE6] bg-white p-5 shadow-[0_25px_60px_rgba(7,24,50,0.08)]">
            <div className="rounded-[24px] bg-[linear-gradient(135deg,#071832_0%,#374B64_55%,#5C6E84_100%)] p-6 sm:p-8">
              <div className="grid gap-4">
                <div className="rounded-3xl bg-white/10 p-5 text-white backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                    Neue Logik
                  </p>
                  <p className="mt-3 text-2xl font-semibold">
                    Kein alter Upload-Bereich mehr, sondern ein echter
                    Kundenbereich
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white p-5">
                    <p className="text-sm font-semibold text-[#071832]">
                      Bestellungen
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#5B6672]">
                      Wiederkehrende Abläufe und spätere Bestellübersichten
                      zentral bündeln.
                    </p>
                  </div>

                  <div className="rounded-3xl bg-white p-5">
                    <p className="text-sm font-semibold text-[#071832]">
                      Nachbestellung
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#5B6672]">
                      Häufig benötigte Produkte künftig einfacher und schneller
                      erneut anstoßen.
                    </p>
                  </div>
                </div>

                <div className="rounded-3xl border border-white/15 bg-[#AF1B14] p-5 text-white">
                  <p className="text-sm font-semibold">
                    {SITE_CONFIG.brand.tagline}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/90">
                    Der Bereich ist als Brücke zum BSS-Webshop gedacht und kann
                    später gezielt weiter wachsen.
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

function EntryCardsSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Einstieg"
          title="Wofür der Kundenbereich gedacht ist"
          text="Der Bereich ist keine alte Formularseite mehr, sondern die zentrale Anlaufstelle für wiederkehrende Kundenprozesse."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {ENTRY_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-[24px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] p-6 shadow-[0_15px_40px_rgba(7,24,50,0.04)]"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F6F9] text-lg font-bold text-[#071832]">
                {card.title.slice(0, 1)}
              </div>

              <h2 className="mt-5 text-xl font-semibold text-[#071832]">
                {card.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                {card.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Struktur"
          title="Sauberer aufgebaut als eine alte Einzelfunktion"
          text="Die Seite soll klar vermitteln, dass hier ein professioneller Kundenbereich entsteht und nicht nur ein umbenannter Upload-Bereich."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {FEATURE_CARDS.map((item) => (
            <div
              key={item.title}
              className="rounded-[28px] border border-[#D6DEE6] bg-white p-8"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
                {item.eyebrow}
              </p>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-[#071832]">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-[#5B6672]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Ablauf"
          title="So ist der Bereich gedacht"
          text="Die Seite soll einfach und klar zeigen, wie der Kundenbereich künftig genutzt wird."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-[28px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] p-8"
            >
              <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-sm font-semibold text-[#AF1B14]">
                Schritt {item.step}
              </div>
              <h3 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[#071832]">
                {item.title}
              </h3>
              <p className="mt-4 text-sm leading-7 text-[#5B6672]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AccessSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="rounded-[30px] border border-[#D6DEE6] bg-white p-8 shadow-[0_18px_45px_rgba(7,24,50,0.05)]">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
            Direkter Zugang
          </p>
          <h3 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#071832]">
            Bestehenden Webshop / Kundenbereich öffnen
          </h3>
          <p className="mt-4 text-sm leading-7 text-[#5B6672]">
            Diese Seite ist bewusst als Einstieg gebaut. Der eigentliche
            Bestellbereich kann von hier aus klar und sichtbar verlinkt werden.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={SITE_CONFIG.customerPortal.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              Webshop öffnen
            </a>

            <Link
              href="/individuelle-bestellung"
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Individuelle Anfrage
            </Link>
          </div>
        </div>

        <div className="rounded-[30px] border border-[#D6DEE6] bg-[#071832] p-8 shadow-[0_18px_45px_rgba(7,24,50,0.10)]">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#9DB1C9]">
            Zugang anfragen
          </p>
          <h3 className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-white">
            Noch kein Zugang oder Rückfrage zum Kundenbereich?
          </h3>
          <p className="mt-4 text-sm leading-7 text-[#D6E0EB]">
            Dann kannst Du den Zugang direkt bei BSS anfragen oder Dich melden,
            wenn ein anderer Bestellweg für Deinen Bedarf sinnvoller ist.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <a
              href={getPrimaryMailtoHref("Zugang zum Kundenbereich")}
              className="inline-flex items-center justify-center rounded-2xl bg-[#AF1B14] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C7352B]"
            >
              Zugang per E-Mail anfragen
            </a>
            <a
              href={getWhatsappHref()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/15"
            >
              Per WhatsApp schreiben
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function SupportSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Kontakt"
          title="Direkter Draht zu BSS"
          text="Wenn Du Fragen zum Kundenbereich, zu Bestellungen oder zu einem passenden Ablauf hast, kannst Du Dich direkt melden."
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
            href={getPrimaryMailtoHref("Zugang zum Kundenbereich")}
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