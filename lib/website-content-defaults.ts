export type WebsitePageContent = Record<string, unknown>;
export type WebsiteContentDefaults = Record<string, WebsitePageContent>;

export const WEBSITE_CONTENT_DEFAULTS: WebsiteContentDefaults = {
  home: {
    hero: {
      eyebrow: "BSS-Bestellung.de",
      title: "Bürobedarf, Technik und individuelle Lösungen für Unternehmen.",
      text: "Schnell, persönlich und ohne unnötige Umwege. Bei BSS bekommst Du Standardprodukte, Technik und individuelle Bestelllösungen aus einer Hand.",
      primaryCta: { label: "Jetzt anfragen", href: "/individuelle-bestellung" },
      secondaryCta: { label: "Zum Kundenbereich", href: "/kundenbereich" },
      badges: [
        "Persönlich erreichbar",
        "Kurze Anfragewege",
        "Individuelle Lösungen",
        "Für Unternehmen & Schulen",
      ],
    },
  },
  klassiker: {
    benefits: [
      "Schnell für wiederkehrende Bedarfe",
      "Ideal für Unternehmen und Schulen",
      "Sauberer Einstieg statt unübersichtlicher Produktlisten",
      "Später leicht an Kundenbereich und Nachbestellung anschließbar",
    ],
  },
  technik_auf_lager: {
    highlights: [
      "Gebrauchte Business-Geräte",
      "Leasingrückläufer",
      "geprüfte Technik",
      "Beratung passend zum Einsatzzweck",
    ],
  },
  techniker_service: {
    benefits: [
      "Direkter Ansprechpartner",
      "Technik und Service aus einer Hand",
      "Nicht nur Problembehebung, sondern Lösung",
      "Später leicht an Admin- oder Kundenlogik anschließbar",
    ],
  },
  kassensysteme: {
    benefits: [
      "Klassische und digitale Lösungen",
      "Beratung statt reiner Produktliste",
      "Einrichtung mitgedacht",
      "Später leicht adminfähig erweiterbar",
    ],
  },
  kundenbereich: {
    entry_cards: [
      {
        title: "Bestellungen verwalten",
        text: "Behalte laufende Vorgänge, frühere Bestellungen und kundenbezogene Abläufe zentral im Blick.",
      },
    ],
  },
};

