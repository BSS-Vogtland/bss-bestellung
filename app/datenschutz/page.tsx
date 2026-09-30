import type { ReactNode } from "react";
import Link from "next/link";
import { SITE_CONFIG, getFullAddressLine } from "@/lib/site-config";

const PRIVACY = {
  controllerName: `${SITE_CONFIG.brand.legalEntityName}, Inh.: ${SITE_CONFIG.brand.owner}`,
  controllerAddress: getFullAddressLine(),
  controllerEmail: SITE_CONFIG.contact.email,
  controllerPhone: SITE_CONFIG.contact.phoneDisplay,
  dataProtectionContact: SITE_CONFIG.privacy.dataProtectionContact,
  hostingProvider: SITE_CONFIG.privacy.hostingProvider,
  databaseProvider: SITE_CONFIG.privacy.databaseProvider,
  aiProvider: SITE_CONFIG.privacy.aiProvider,
  mailProvider: SITE_CONFIG.privacy.mailProvider,
};

export default function DatenschutzPage() {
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
          Datenschutzerklärung
        </h1>

        <p className="mt-6 max-w-3xl text-base leading-8 text-[#5B6672] sm:text-lg">
          Hier informieren wir Dich darüber, welche personenbezogenen Daten bei
          der Nutzung dieser Website verarbeitet werden.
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
            title="1. Verantwortlicher"
            content={
              <>
                <p className="font-semibold text-[#071832]">
                  {PRIVACY.controllerName}
                </p>
                <p>{PRIVACY.controllerAddress}</p>
                <p>
                  E-Mail:{" "}
                  <a
                    href={`mailto:${PRIVACY.controllerEmail}`}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {PRIVACY.controllerEmail}
                  </a>
                </p>
                <p>Telefon: {PRIVACY.controllerPhone}</p>
                <p>
                  Für Datenschutzanfragen erreichst Du uns unter:{" "}
                  <a
                    href={`mailto:${PRIVACY.dataProtectionContact}`}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {PRIVACY.dataProtectionContact}
                  </a>
                </p>
              </>
            }
          />

          <LegalBlock
            title="2. Welche Daten wir verarbeiten"
            content={
              <>
                <p>
                  Wenn Du über diese Website eine Schulmaterialliste hochlädst
                  oder eine Anfrage absendest, können insbesondere folgende Daten
                  verarbeitet werden:
                </p>
                <ul className="list-disc space-y-2 pl-6">
                  <li>
                    Name und Kontaktdaten, insbesondere E-Mail-Adresse und
                    optional Telefonnummer
                  </li>
                  <li>
                    Angaben zum Kind, zur Schule und zur Klasse, soweit Du sie
                    freiwillig eingibst
                  </li>
                  <li>
                    hochgeladene Schulmateriallisten als Foto, Screenshot oder
                    PDF
                  </li>
                  <li>
                    erkannte Listenpositionen, Produktvorschläge und ausgewählte
                    Paketpositionen
                  </li>
                  <li>
                    technische Daten wie Zeitpunkt der Anfrage, Status der
                    Bearbeitung und Systemereignisse
                  </li>
                </ul>
              </>
            }
          />

          <LegalBlock
            title="3. Zwecke der Verarbeitung"
            content={
              <>
                <p>Wir verarbeiten die Daten, um:</p>
                <ul className="list-disc space-y-2 pl-6">
                  <li>Deine hochgeladene Schulmaterialliste auszuwerten</li>
                  <li>
                    passende Schulmaterial-Produkte vorzubereiten oder
                    vorzuschlagen
                  </li>
                  <li>
                    Deinen persönlichen Schulmaterial-Paketwunsch zu erstellen
                  </li>
                  <li>Rückfragen zu Deiner Anfrage zu ermöglichen</li>
                  <li>
                    Dir Angebotslinks, Aktualisierungen oder Bestätigungen per
                    E-Mail zu senden
                  </li>
                  <li>
                    die Anfrage intern im Adminbereich nachvollziehbar zu
                    bearbeiten
                  </li>
                </ul>
              </>
            }
          />

          <LegalBlock
            title="4. Rechtsgrundlagen"
            content={
              <>
                <p>
                  Die Verarbeitung erfolgt je nach Situation auf Grundlage
                  vorvertraglicher Maßnahmen bzw. Vertragsabwicklung,
                  berechtigter Interessen an einer effizienten Bearbeitung Deiner
                  Anfrage sowie Deiner freiwilligen Eingaben und Uploads.
                </p>
                <p>
                  Soweit Du uns freiwillig zusätzliche Angaben machst, nutzen wir
                  diese nur zur Bearbeitung Deiner Schulmaterial-Anfrage.
                </p>
              </>
            }
          />

          <LegalBlock
            title="5. Uploads und Schulmateriallisten"
            content={
              <>
                <p>
                  Hochgeladene Dateien können personenbezogene Informationen
                  enthalten, etwa Namen, Schule, Klasse oder handschriftliche
                  Notizen. Bitte lade nur Dateien hoch, die zur Bearbeitung
                  Deiner Anfrage erforderlich sind.
                </p>
                <p>
                  Die Dateien werden genutzt, um daraus erkennbare
                  Materialpositionen und passende Produktvorschläge abzuleiten.
                  Eine darüber hinausgehende Nutzung zu Werbezwecken erfolgt
                  nicht.
                </p>
              </>
            }
          />

          <LegalBlock
            title="6. Eingesetzte Dienstleister"
            content={
              <>
                <p>Hosting: {PRIVACY.hostingProvider}</p>
                <p>Datenbank und Storage: {PRIVACY.databaseProvider}</p>
                <p>KI-Auswertung: {PRIVACY.aiProvider}</p>
                <p>E-Mail-Versand: {PRIVACY.mailProvider}</p>
                <p>
                  Diese Dienstleister werden eingesetzt, um die Website
                  bereitzustellen, Dateien zu speichern, Anfragen zu bearbeiten,
                  KI-gestützte Auswertungen vorzunehmen und E-Mails zu
                  versenden.
                </p>
              </>
            }
          />

          <LegalBlock
            title="7. KI-gestützte Auswertung"
            content={
              <>
                <p>
                  Für die automatische Analyse der hochgeladenen
                  Schulmateriallisten kann ein KI-Dienst eingesetzt werden.
                  Dabei werden die Inhalte der hochgeladenen Liste verarbeitet,
                  um Materialpositionen wie Hefte, Umschläge, Stifte oder
                  ähnliche Schulartikel zu erkennen.
                </p>
                <p>
                  Die KI-Auswertung dient ausschließlich der Vorbereitung Deines
                  Paketwunsches. Unsichere oder nicht eindeutig erkannte
                  Positionen werden durch unser Team manuell geprüft.
                </p>
              </>
            }
          />

          <LegalBlock
            title="8. Speicherdauer"
            content={
              <>
                <p>
                  Wir speichern personenbezogene Daten und hochgeladene Dateien
                  nur so lange, wie sie für die Bearbeitung Deiner Anfrage,
                  gesetzliche Pflichten oder interne Nachvollziehbarkeit
                  erforderlich sind.
                </p>
                <p>
                  Test- oder nicht mehr benötigte Daten können im Adminbereich
                  gelöscht werden. Eine automatische Löschfrist kann später
                  technisch ergänzt werden.
                </p>
              </>
            }
          />

          <LegalBlock
            title="9. Keine Marketing-Cookies und kein Tracking"
            content={
              <>
                <p>
                  Nach aktuellem Stand verwendet diese Website keine
                  Marketing-Cookies und kein Google Analytics.
                </p>
                <p>
                  Die Google Search Console kann zur technischen Verifizierung
                  und Auffindbarkeit der Website genutzt werden, setzt aber auf
                  dieser Website keine Marketing-Cookies für Besucher.
                </p>
              </>
            }
          />

          <LegalBlock
            title="10. Deine Rechte"
            content={
              <>
                <p>
                  Du hast im Rahmen der gesetzlichen Vorgaben insbesondere das
                  Recht auf:
                </p>
                <ul className="list-disc space-y-2 pl-6">
                  <li>Auskunft über die zu Deiner Person gespeicherten Daten</li>
                  <li>Berichtigung unrichtiger Daten</li>
                  <li>
                    Löschung von Daten, sofern keine gesetzlichen
                    Aufbewahrungspflichten entgegenstehen
                  </li>
                  <li>Einschränkung der Verarbeitung</li>
                  <li>Widerspruch gegen bestimmte Verarbeitungen</li>
                  <li>Datenübertragbarkeit, soweit anwendbar</li>
                  <li>
                    Beschwerde bei einer zuständigen Datenschutzaufsichtsbehörde
                  </li>
                </ul>
                <p>
                  Zur Ausübung Deiner Rechte kannst Du uns unter{" "}
                  <a
                    href={`mailto:${PRIVACY.controllerEmail}`}
                    className="font-medium text-[#071832] hover:text-[#AF1B14]"
                  >
                    {PRIVACY.controllerEmail}
                  </a>{" "}
                  kontaktieren.
                </p>
              </>
            }
          />

          <LegalBlock
            title="11. Änderungen dieser Datenschutzerklärung"
            content={
              <>
                <p>
                  Wir können diese Datenschutzerklärung anpassen, wenn sich die
                  Website, eingesetzte Dienste oder rechtliche Anforderungen
                  ändern. Es gilt die jeweils auf dieser Seite veröffentlichte
                  Fassung.
                </p>
              </>
            }
          />

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/impressum"
              className="inline-flex items-center justify-center rounded-2xl border border-[#D6DEE6] bg-white px-5 py-3 text-sm font-semibold text-[#071832] transition hover:border-[#AF1B14] hover:text-[#AF1B14]"
            >
              Zum Impressum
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
    <section className="border-b border-[#E7EDF3] py-6 last:border-b-0 last:pb-0 first:pt-0">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#071832]">
        {title}
      </h2>
      <div className="mt-4 space-y-2 text-sm leading-7 text-[#5B6672] sm:text-base">
        {content}
      </div>
    </section>
  );
}

