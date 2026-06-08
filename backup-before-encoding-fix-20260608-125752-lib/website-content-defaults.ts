export type WebsitePageContent = Record<string, unknown>;
export type WebsiteContentDefaults = Record<string, WebsitePageContent>;

export const WEBSITE_CONTENT_DEFAULTS: WebsiteContentDefaults = {
  home: {
    hero: {
      eyebrow: "BSS-Bestellung.de",
      title: "BÃ¼robedarf, Technik und individuelle LÃ¶sungen fÃ¼r Unternehmen.",
      text: "Schnell, persÃ¶nlich und ohne unnÃ¶tige Umwege. Bei BSS bekommst Du Standardprodukte, Technik und individuelle BestelllÃ¶sungen aus einer Hand.",
      primaryCta: { label: "Jetzt anfragen", href: "/individuelle-bestellung" },
      secondaryCta: { label: "Zum Kundenbereich", href: "/kundenbereich" },
      badges: [
        "PersÃ¶nlich erreichbar",
        "Kurze Anfragewege",
        "Individuelle LÃ¶sungen",
        "FÃ¼r Unternehmen & Schulen",
      ],
    },
  },
  klassiker: {
    benefits: [
      "Schnell fÃ¼r wiederkehrende Bedarfe",
      "Ideal fÃ¼r Unternehmen und Schulen",
      "Sauberer Einstieg statt unÃ¼bersichtlicher Produktlisten",
      "SpÃ¤ter leicht an Kundenbereich und Nachbestellung anschlieÃŸbar",
    ],
  },
  technik_auf_lager: {
    highlights: [
      "Gebrauchte Business-GerÃ¤te",
      "LeasingrÃ¼cklÃ¤ufer",
      "geprÃ¼fte Technik",
      "Beratung passend zum Einsatzzweck",
    ],
  },
  techniker_service: {
    benefits: [
      "Direkter Ansprechpartner",
      "Technik und Service aus einer Hand",
      "Nicht nur Problembehebung, sondern LÃ¶sung",
      "SpÃ¤ter leicht an Admin- oder Kundenlogik anschlieÃŸbar",
    ],
  },
  kassensysteme: {
    benefits: [
      "Klassische und digitale LÃ¶sungen",
      "Beratung statt reiner Produktliste",
      "Einrichtung mitgedacht",
      "SpÃ¤ter leicht adminfÃ¤hig erweiterbar",
    ],
  },
  kundenbereich: {
    entry_cards: [
      {
        title: "Bestellungen verwalten",
        text: "Behalte laufende VorgÃ¤nge, frÃ¼here Bestellungen und kundenbezogene AblÃ¤ufe zentral im Blick.",
      },
    ],
  },
};

