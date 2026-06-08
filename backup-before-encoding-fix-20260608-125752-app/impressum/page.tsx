import type { ReactNode } from "react";
import Link from "next/link";
import {
  SITE_CONFIG,
  getFullAddressLine,
  getPhoneHref,
  getPrimaryMailtoHref,
  getSecondaryPhoneHref,
} from "@/lib/site-config";

export default function ImpressumPage() {
  return (
    <div className="bg-[#F9FAF9]">
      <HeroSection />
      <ContentSection />
    </div>
  );
}

function HeroSection() {
  return (
    <section className="border-b border-[#E7EDF3] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F8FB_100%)]">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="inline-flex rounded-full border border-[#D6DEE6] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#374B64]">
          Rechtliches
        </div>

        <h1 className="mt-6 text-4xl font-bold tracking-[-0.03em] text-[#071832] sm:text-5xl">
          Impressum
        </h1>

        <p className="mt-6 max-w-3xl text-base leading-8 text-[#5B6672] sm:text-lg">
          Angaben gemÃ¤ÃŸ den gesetzlichen Informationspflichten fÃ¼r diese
          Website.
        </p>
      </div>
    </section>
  );
}

function ContentSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-[#D6DEE6] bg-white p-6 shadow-[0_18px_45px_rgba(7,24,50,0.05)] sm:p-10">
          <LegalBlock
            title="Angaben gemÃ¤ÃŸ Â§ 5 DDG"
            content={
              <>
                <p className="font-semibold text-[#071832]">
                  {SITE_CONFIG.brand.legalEntityName}
                </p>
                <p>Inh.: {SITE_CONFIG.brand.owner}</p>
                <p>Rechtsform: {SITE_CONFIG.brand.legalForm}</p>
                <p>{SITE_CONFIG.address.street}</p>
                <p>
                  {SITE_CONFIG.address.postalCode} {SITE_CONFIG.address.city}
                </p>
                <p>{SITE_CONFIG.address.country}</p>
              </>
            }
          />

          <LegalBlock
            title="Kontakt"
            content={
              <>
                <p>
                  Telefon:{" "}
                  <a
                    href={getPhoneHref()}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </p>
                <p>
                  Telefon 2:{" "}
                  <a
                    href={getSecondaryPhoneHref()}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {SITE_CONFIG.contact.phoneSecondaryDisplay}
                  </a>
                </p>
                <p>Fax: {SITE_CONFIG.contact.faxDisplay}</p>
                <p>
                  E-Mail:{" "}
                  <a
                    href={getPrimaryMailtoHref()}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </p>
              </>
            }
          />

          <LegalBlock
            title="Umsatzsteuer-ID"
            content={
              <>
                <p>{SITE_CONFIG.legal.vatId}</p>
              </>
            }
          />

          <LegalBlock
            title="Verantwortliche Person"
            content={
              <>
                <p>{SITE_CONFIG.legal.responsiblePerson}</p>
              </>
            }
          />

          <LegalBlock
            title="Verbraucherstreitbeilegung"
            content={
              <>
                <p>{SITE_CONFIG.legal.disputeNotice}</p>
              </>
            }
          />

          <LegalBlock
            title="Haftung fÃ¼r Inhalte"
            content={
              <>
                <p>
                  Die Inhalte dieser Website wurden mit grÃ¶ÃŸtmÃ¶glicher Sorgfalt
                  erstellt. FÃ¼r die Richtigkeit, VollstÃ¤ndigkeit und AktualitÃ¤t
                  der Inhalte wird jedoch keine GewÃ¤hr Ã¼bernommen.
                </p>
              </>
            }
          />

          <LegalBlock
            title="Haftung fÃ¼r Links"
            content={
              <>
                <p>
                  Diese Website enthÃ¤lt gegebenenfalls Links zu externen
                  Websites Dritter. Auf deren Inhalte besteht kein Einfluss. FÃ¼r
                  diese fremden Inhalte wird daher keine GewÃ¤hr Ã¼bernommen. FÃ¼r
                  die Inhalte der verlinkten Seiten ist stets der jeweilige
                  Anbieter oder Betreiber verantwortlich.
                </p>
              </>
            }
          />

          <LegalBlock
            title="Urheberrecht"
            content={
              <>
                <p>
                  Die auf dieser Website erstellten Inhalte und Werke
                  unterliegen dem deutschen Urheberrecht. Jede Art der
                  Verwertung auÃŸerhalb der Grenzen des Urheberrechts bedarf der
                  vorherigen schriftlichen Zustimmung des jeweiligen
                  Rechteinhabers.
                </p>
              </>
            }
          />

          <div className="mt-10 rounded-[24px] border border-[#D6DEE6] bg-[#F8FBFD] p-5 text-sm leading-7 text-[#5B6672]">
            <p className="font-semibold text-[#071832]">Zentrale Datenquelle</p>
            <p className="mt-2">
              Diese Seite zieht ihre Firmendaten jetzt zentral aus{" "}
              <span className="font-medium text-[#071832]">
                lib/site-config.ts
              </span>
              .
            </p>
            <p className="mt-2">{getFullAddressLine()}</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/datenschutz"
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Zur DatenschutzerklÃ¤rung
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-2xl bg-[#071832] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AF1B14]"
            >
              Zur Startseite
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function LegalBlock({
  title,
  content,
}: {
  title: string;
  content: ReactNode;
}) {
  return (
    <section className="border-b border-[#E7EDF3] py-6 first:pt-0 last:border-b-0 last:pb-0">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#071832]">
        {title}
      </h2>
      <div className="mt-4 space-y-2 text-sm leading-7 text-[#5B6672] sm:text-base">
        {content}
      </div>
    </section>
  );
}

