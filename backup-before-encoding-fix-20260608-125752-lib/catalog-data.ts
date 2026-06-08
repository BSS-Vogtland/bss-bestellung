export type ClassicCategory = {
  id: string;
  title: string;
  description: string;
  eyebrow: string;
  image: string;
  items: {
    name: string;
    details: string;
    badge?: string;
    price?: string;
  }[];
};

export type StockItem = {
  id: string;
  title: string;
  category: string;
  condition: string;
  specs: string[];
  priceLabel: string;
  badge?: string;
  image: string;
};

export const CLASSIC_BENEFITS = [
  "Schnell fÃ¼r wiederkehrende Bedarfe",
  "Ideal fÃ¼r Unternehmen und Schulen",
  "Sauberer Einstieg statt unÃ¼bersichtlicher Produktlisten",
  "SpÃ¤ter leicht an Kundenbereich und Nachbestellung anschlieÃŸbar",
];

export const CLASSIC_CATEGORIES: ClassicCategory[] = [
  {
    id: "kopierpapier",
    title: "Kopierpapier",
    eyebrow: "BÃ¼roalltag",
    description:
      "FÃ¼r den tÃ¤glichen Bedarf im BÃ¼ro, in der Schule oder fÃ¼r wiederkehrende Standardbestellungen.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Kopierpapier A4 80g",
        details: "500 Blatt Â· weiÃŸ Â· StandardqualitÃ¤t",
        badge: "Bestseller",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kopierpapier A3 80g",
        details: "500 Blatt Â· weiÃŸ Â· fÃ¼r grÃ¶ÃŸere Druckformate",
        price: "Preis auf Anfrage",
      },
      {
        name: "Recyclingpapier A4 80g",
        details: "500 Blatt Â· umweltfreundliche Alternative",
        badge: "Nachhaltig",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kopierpapier A4 100g",
        details: "fÃ¼r hochwertigere Ausdrucke und PrÃ¤sentationen",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "toner",
    title: "Toner",
    eyebrow: "DruckerzubehÃ¶r",
    description:
      "Passende Toner fÃ¼r typische BÃ¼rogerÃ¤te und wiederkehrende Nachbestellungen.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Brother TN-2420",
        details: "schwarz Â· fÃ¼r ausgewÃ¤hlte Brother-Laserdrucker",
        badge: "HÃ¤ufig angefragt",
        price: "Preis auf Anfrage",
      },
      {
        name: "HP 59A / CF259A",
        details: "schwarz Â· fÃ¼r ausgewÃ¤hlte HP LaserJet Modelle",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kyocera TK-Serie",
        details: "verschiedene Modelle je nach GerÃ¤t",
        price: "Preis auf Anfrage",
      },
      {
        name: "Lexmark / Samsung Toner",
        details: "modellabhÃ¤ngig Â· auf Anfrage passend zuordnen",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "tinten",
    title: "Tinten",
    eyebrow: "Verbrauchsmaterial",
    description:
      "FÃ¼r Tintenstrahldrucker und typische Farb- oder Schwarz-WeiÃŸ-Anwendungen im Alltag.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "HP Originalpatronen",
        details: "schwarz und farbig Â· modellabhÃ¤ngig",
        price: "Preis auf Anfrage",
      },
      {
        name: "Canon Tinten",
        details: "fÃ¼r BÃ¼ro- und Heimdrucker Â· modellabhÃ¤ngig",
        badge: "Beliebt",
        price: "Preis auf Anfrage",
      },
      {
        name: "Epson Tinten",
        details: "Standard- und Business-GerÃ¤te",
        price: "Preis auf Anfrage",
      },
      {
        name: "Brother Tintenpatronen",
        details: "je nach GerÃ¤t und Farbset",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "verbrauchsmaterial",
    title: "Weiteres Verbrauchsmaterial",
    eyebrow: "ErgÃ¤nzend",
    description:
      "Neben Papier, Toner und Tinten kÃ¶nnen auch weitere klassische BÃ¼roartikel direkt angefragt werden.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Laminierfolien",
        details: "A4 / A3 Â· verschiedene StÃ¤rken",
        price: "Preis auf Anfrage",
      },
      {
        name: "Ordner & Ablage",
        details: "Standardformate Â· BÃ¼roorganisation",
        price: "Preis auf Anfrage",
      },
      {
        name: "Etiketten & Versandmaterial",
        details: "fÃ¼r BÃ¼ro, Versand und Kennzeichnung",
        price: "Preis auf Anfrage",
      },
      {
        name: "Schreibwaren & Standardbedarf",
        details: "BlÃ¶cke, Marker, Stifte, Hefter und mehr",
        badge: "Erweiterbar",
        price: "Preis auf Anfrage",
      },
    ],
  },
];

export const TECH_HIGHLIGHTS = [
  "Gebrauchte Business-GerÃ¤te",
  "LeasingrÃ¼cklÃ¤ufer",
  "geprÃ¼fte Technik",
  "Beratung passend zum Einsatzzweck",
];

export const STOCK_ITEMS: StockItem[] = [
  {
    id: "lenovo-thinkpad-t480",
    title: "Lenovo ThinkPad T480",
    category: "Notebook",
    condition: "Gebraucht / geprÃ¼ft",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    badge: "Beliebt",
    image: "/images/site/technik.png",
  },
  {
    id: "fujitsu-lifebook-u748",
    title: "Fujitsu Lifebook U748",
    category: "Notebook",
    condition: "LeasingrÃ¼cklÃ¤ufer",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "hp-elitebook-840",
    title: "HP EliteBook 840",
    category: "Notebook",
    condition: "Gebraucht / geprÃ¼ft",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    badge: "Business",
    image: "/images/site/technik.png",
  },
  {
    id: "dell-latitude-7490",
    title: "Dell Latitude 7490",
    category: "Notebook",
    condition: "LeasingrÃ¼cklÃ¤ufer",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "lenovo-thinkcentre",
    title: "Lenovo ThinkCentre",
    category: "PC",
    condition: "Gebraucht / geprÃ¼ft",
    specs: ["Intel Core i5", "8 GB RAM", "SSD", "Business-PC"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "hp-prodesk",
    title: "HP ProDesk",
    category: "PC",
    condition: "Gebraucht / geprÃ¼ft",
    specs: ["Intel Core i5", "8 GB RAM", "SSD", "Kompaktes GehÃ¤use"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "business-monitor",
    title: "Business Monitor 24 Zoll",
    category: "Monitor",
    condition: "Gebraucht / geprÃ¼ft",
    specs: ['24"', "Full HD", "fÃ¼r BÃ¼roarbeitsplÃ¤tze", "je nach VerfÃ¼gbarkeit"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "office-printer",
    title: "BÃ¼rodrucker / MFP",
    category: "Drucker",
    condition: "Auf Anfrage",
    specs: [
      "modellabhÃ¤ngig",
      "Laser / MFP",
      "fÃ¼r BÃ¼ro oder Team",
      "inkl. Beratung",
    ],
    priceLabel: "Preis auf Anfrage",
    badge: "Beratung",
    image: "/images/site/technik.png",
  },
];

