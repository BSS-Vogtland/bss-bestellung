import Link from "next/link";
import {
  SITE_CONFIG,
  getPhoneHref,
  getPrimaryMailtoHref,
  getWhatsappHref,
} from "@/lib/site-config";

const FRANKLIN_PARTNER_LINK = "https://www.go-franklin.de/2ZX3ZT/2CTPL/";

const useCases = [
  {
    title: "KI im BÃ¼roalltag",
    text: "E-Mails, Texte, Zusammenfassungen, Vorlagen und interne AblÃ¤ufe schneller vorbereiten.",
  },
  {
    title: "Automatisierung verstehen",
    text: "Wiederkehrende Aufgaben erkennen und einordnen, wo digitale Prozesse sinnvoll unterstÃ¼tzen kÃ¶nnen.",
  },
  {
    title: "Mitarbeitende befÃ¤higen",
    text: "KI soll nicht nur von auÃŸen erklÃ¤rt werden, sondern im Unternehmen verstanden und praktisch angewendet werden.",
  },
  {
    title: "Wissen im Unternehmen aufbauen",
    text: "Teams entwickeln ein besseres VerstÃ¤ndnis fÃ¼r KI, Automatisierung und moderne digitale Arbeitsweisen.",
  },
];

const steps = [
  {
    label: "1",
    title: "Bedarf im Unternehmen erkennen",
    text: "Welche Aufgaben kosten Zeit? Wo entstehen Fehler? Welche AblÃ¤ufe wiederholen sich regelmÃ¤ÃŸig?",
  },
  {
    label: "2",
    title: "EinsatzmÃ¶glichkeiten einordnen",
    text: "BSS hilft Dir beim ersten Blick auf sinnvolle KI-AnsÃ¤tze im Unternehmensalltag.",
  },
  {
    label: "3",
    title: "Mitarbeitende weiterbilden",
    text: "FÃ¼r den Kompetenzaufbau im Team kann das weiterfÃ¼hrende Partnerangebot von Franklin & Partners genutzt werden.",
  },
];

const benefits = [
  "KI im Alltag besser verstehen",
  "Mitarbeitende praktisch qualifizieren",
  "Automatisierungspotenziale erkennen",
  "WeiterfÃ¼hrendes Partnerangebot fÃ¼r Teams",
];

const employeeTrainingPoints = [
  {
    title: "FÃ¼r Unternehmen gedacht",
    text: "Der Fokus liegt darauf, Mitarbeitende im Unternehmen fÃ¼r KI und Automatisierung fit zu machen.",
  },
  {
    title: "Praxis statt Theorie",
    text: "Es geht nicht nur um abstraktes KI-Wissen, sondern um Anwendung im beruflichen Alltag.",
  },
  {
    title: "Kompetenz im Team aufbauen",
    text: "Ziel ist, dass KI-Kompetenz intern entsteht und nicht nur von externen Dienstleistern abhÃ¤ngig bleibt.",
  },
];

export const metadata = {
  title: "KI fÃ¼r Unternehmen | BSS-Bestellung.de",
  description:
    "KI fÃ¼r Unternehmen: BSS unterstÃ¼tzt beim Einstieg und verweist fÃ¼r die Weiterbildung von Mitarbeitenden im Bereich KI und Automatisierung auf Franklin & Partners.",
};

export default function KiFuerUnternehmenPage() {
  return (
    <main className="bg-[#F9FAF9] text-[#071832]">
      <section className="relative overflow-hidden border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
        <div className="absolute left-[-140px] top-[-140px] h-[300px] w-[300px] rounded-full bg-[#AF1B14]/10 blur-3xl" />
        <div className="absolute right-[-120px] top-[80px] h-[280px] w-[280px] rounded-full bg-[#071832]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:px-8 lg:py-24">
          <div className="relative z-10">
            <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
              KI fÃ¼r Unternehmen
            </div>

            <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-[-0.03em] text-[#071832] sm:text-5xl md:text-6xl">
              KI sinnvoll nutzen und Mitarbeitende dafÃ¼r befÃ¤higen.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5B6672] sm:text-lg">
              KÃ¼nstliche Intelligenz kann Unternehmen im Alltag spÃ¼rbar entlasten:
              bei Kommunikation, Dokumenten, wiederkehrenden Aufgaben, Organisation
              und digitalen AblÃ¤ufen. BSS hilft Dir beim Einstieg und bei der
              Einordnung. FÃ¼r die weiterfÃ¼hrende Qualifizierung Deiner Mitarbeitenden
              verweisen wir auf Franklin & Partners.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/individuelle-bestellung"
                className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                KI-Anfrage an BSS stellen
              </Link>

              <a
                href={FRANKLIN_PARTNER_LINK}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
              >
                Mitarbeiter-Weiterbildung prÃ¼fen
              </a>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {benefits.map((item) => (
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
              <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-[28px] bg-[#030A16] p-8 text-center text-white">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(175,27,20,0.36),transparent_34%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.16),transparent_30%)]" />
                <div className="absolute left-8 top-8 h-20 w-20 rounded-full border border-white/10" />
                <div className="absolute bottom-10 right-10 h-32 w-32 rounded-full border border-white/10" />

                <div className="relative z-10">
                  <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-[34px] border border-white/10 bg-white/10 shadow-2xl shadow-black/30 backdrop-blur">
                    <span className="text-7xl font-black tracking-tight">KI</span>
                  </div>

                  <p className="mt-7 text-3xl font-semibold tracking-tight">
                    fÃ¼r Unternehmen
                  </p>

                  <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-white/75">
                    Einstieg, Einordnung und Weiterbildung fÃ¼r Teams, die KI
                    praktisch im Arbeitsalltag nutzen mÃ¶chten.
                  </p>

                  <div className="mt-8 rounded-[24px] border border-white/10 bg-white/10 p-5 text-left backdrop-blur">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                      WeiterfÃ¼hrend
                    </p>
                    <p className="mt-2 text-lg font-semibold">
                      Mitarbeitende qualifizieren mit Franklin & Partners
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E7EDF3] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Anwendungsbereiche"
            title="Wo KI im Unternehmen konkret helfen kann"
            text="Der Fokus liegt nicht auf komplizierter Technik, sondern auf echten Entlastungen und Kompetenzen im Alltag."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {useCases.map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-[#D6DEE6] bg-[linear-gradient(180deg,#FFFFFF_0%,#F8FBFD_100%)] p-6"
              >
                <div className="h-1.5 w-14 rounded-full bg-[#AF1B14]" />
                <h3 className="mt-5 text-lg font-semibold text-[#071832]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#5B6672]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-[#E7EDF3] bg-[#F3F6F9]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5C6E84]">
              Vorgehen
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#071832] sm:text-4xl">
              Erst Bedarf erkennen, dann Mitarbeitende befÃ¤higen.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#5B6672] sm:text-base">
              KI sollte nicht blind eingefÃ¼hrt werden. Entscheidend ist, welche
              Aufgaben im Unternehmen wirklich Zeit kosten, wo Fehler entstehen und
              welche Mitarbeitenden durch mehr KI- und Automatisierungswissen im
              Alltag besser arbeiten kÃ¶nnen.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/individuelle-bestellung"
                className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
              >
                Erst mit BSS sprechen
              </Link>

              <a
                href={FRANKLIN_PARTNER_LINK}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-6 py-4 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
              >
                Weiterbildung fÃ¼r Mitarbeitende prÃ¼fen
              </a>
            </div>
          </div>

          <div className="grid gap-4">
            {steps.map((step) => (
              <div
                key={step.label}
                className="grid gap-4 rounded-[24px] border border-[#D6DEE6] bg-white p-6 sm:grid-cols-[56px_1fr]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#071832] text-xl font-black text-white">
                  {step.label}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#071832]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-[#5B6672]">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-[#E7EDF3] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[32px] border border-[#D6DEE6] bg-[#071832]">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="p-8 text-white sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B8C8D9]">
                  Franklin & Partners
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  Mitarbeitende fÃ¼r KI und Automatisierung weiterbilden.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#DCE5F1] sm:text-base">
                  BSS bleibt Dein Ansprechpartner fÃ¼r die erste Einordnung im
                  Unternehmensalltag. Wenn es darum geht, Mitarbeitende systematisch
                  fÃ¼r KI, Automatisierung und moderne digitale Arbeitsweisen zu
                  qualifizieren, verweist BSS auf das weiterfÃ¼hrende Partnerangebot
                  von Franklin & Partners.
                </p>

                <div className="mt-8 grid gap-4">
                  {employeeTrainingPoints.map((point) => (
                    <div
                      key={point.title}
                      className="rounded-[22px] border border-white/10 bg-white/10 p-5"
                    >
                      <p className="text-base font-semibold text-white">
                        {point.title}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[#DCE5F1]">
                        {point.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={FRANKLIN_PARTNER_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:text-[#AF1B14]"
                  >
                    Mitarbeiter-Weiterbildung prÃ¼fen
                  </a>

                  <a
                    href={getWhatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/15"
                  >
                    Vorher mit BSS schreiben
                  </a>
                </div>
              </div>

              <div className="flex min-h-[420px] items-center justify-center bg-black p-8 text-center text-white">
                <div>
                  <p className="text-6xl font-black tracking-tight sm:text-7xl">
                    KI
                  </p>
                  <p className="mt-4 text-2xl font-semibold">
                    Kompetenz im Team
                  </p>
                  <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/70">
                    FÃ¼r Unternehmen, die KI nicht nur einkaufen, sondern im eigenen
                    Team verstehen und anwenden mÃ¶chten.
                  </p>

                  <div className="mx-auto mt-8 max-w-sm rounded-[24px] border border-white/10 bg-white/10 p-5 text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">
                      Fokus
                    </p>
                    <p className="mt-2 text-base font-semibold">
                      Weiterbildung von Angestellten
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-6 text-slate-500">
            Hinweis: Der weiterfÃ¼hrende Link fÃ¼hrt zu einem externen Partnerangebot.
            BSS ist weiterhin Ansprechpartner fÃ¼r die erste Einordnung und Anfrage.
          </p>
        </div>
      </section>

      <section className="bg-[#F3F6F9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Kontakt"
            title="Du willst prÃ¼fen, ob KI fÃ¼r Dein Unternehmen sinnvoll ist?"
            text="Dann starte entweder mit einer kurzen Anfrage an BSS oder prÃ¼fe das weiterfÃ¼hrende Weiterbildungsangebot fÃ¼r Deine Mitarbeitenden."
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
    </main>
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

