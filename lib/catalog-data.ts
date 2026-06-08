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
  "Schnell für wiederkehrende Bedarfe",
  "Ideal für Unternehmen und Schulen",
  "Sauberer Einstieg statt unübersichtlicher Produktlisten",
  "Später leicht an Kundenbereich und Nachbestellung anschließbar",
];

export const CLASSIC_CATEGORIES: ClassicCategory[] = [
  {
    id: "kopierpapier",
    title: "Kopierpapier",
    eyebrow: "Büroalltag",
    description:
      "Für den täglichen Bedarf im Büro, in der Schule oder für wiederkehrende Standardbestellungen.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Kopierpapier A4 80g",
        details: "500 Blatt · weiß · Standardqualität",
        badge: "Bestseller",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kopierpapier A3 80g",
        details: "500 Blatt · weiß · für größere Druckformate",
        price: "Preis auf Anfrage",
      },
      {
        name: "Recyclingpapier A4 80g",
        details: "500 Blatt · umweltfreundliche Alternative",
        badge: "Nachhaltig",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kopierpapier A4 100g",
        details: "für hochwertigere Ausdrucke und Präsentationen",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "toner",
    title: "Toner",
    eyebrow: "Druckerzubehör",
    description:
      "Passende Toner für typische Bürogeräte und wiederkehrende Nachbestellungen.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Brother TN-2420",
        details: "schwarz · für ausgewählte Brother-Laserdrucker",
        badge: "Häufig angefragt",
        price: "Preis auf Anfrage",
      },
      {
        name: "HP 59A / CF259A",
        details: "schwarz · für ausgewählte HP LaserJet Modelle",
        price: "Preis auf Anfrage",
      },
      {
        name: "Kyocera TK-Serie",
        details: "verschiedene Modelle je nach Gerät",
        price: "Preis auf Anfrage",
      },
      {
        name: "Lexmark / Samsung Toner",
        details: "modellabhängig · auf Anfrage passend zuordnen",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "tinten",
    title: "Tinten",
    eyebrow: "Verbrauchsmaterial",
    description:
      "Für Tintenstrahldrucker und typische Farb- oder Schwarz-Weiß-Anwendungen im Alltag.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "HP Originalpatronen",
        details: "schwarz und farbig · modellabhängig",
        price: "Preis auf Anfrage",
      },
      {
        name: "Canon Tinten",
        details: "für Büro- und Heimdrucker · modellabhängig",
        badge: "Beliebt",
        price: "Preis auf Anfrage",
      },
      {
        name: "Epson Tinten",
        details: "Standard- und Business-Geräte",
        price: "Preis auf Anfrage",
      },
      {
        name: "Brother Tintenpatronen",
        details: "je nach Gerät und Farbset",
        price: "Preis auf Anfrage",
      },
    ],
  },
  {
    id: "verbrauchsmaterial",
    title: "Weiteres Verbrauchsmaterial",
    eyebrow: "Ergänzend",
    description:
      "Neben Papier, Toner und Tinten können auch weitere klassische Büroartikel direkt angefragt werden.",
    image: "/images/site/klassiker.png",
    items: [
      {
        name: "Laminierfolien",
        details: "A4 / A3 · verschiedene Stärken",
        price: "Preis auf Anfrage",
      },
      {
        name: "Ordner & Ablage",
        details: "Standardformate · Büroorganisation",
        price: "Preis auf Anfrage",
      },
      {
        name: "Etiketten & Versandmaterial",
        details: "für Büro, Versand und Kennzeichnung",
        price: "Preis auf Anfrage",
      },
      {
        name: "Schreibwaren & Standardbedarf",
        details: "Blöcke, Marker, Stifte, Hefter und mehr",
        badge: "Erweiterbar",
        price: "Preis auf Anfrage",
      },
    ],
  },
];

export const TECH_HIGHLIGHTS = [
  "Gebrauchte Business-Geräte",
  "Leasingrückläufer",
  "geprüfte Technik",
  "Beratung passend zum Einsatzzweck",
];

export const STOCK_ITEMS: StockItem[] = [
  {
    id: "lenovo-thinkpad-t480",
    title: "Lenovo ThinkPad T480",
    category: "Notebook",
    condition: "Gebraucht / geprüft",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    badge: "Beliebt",
    image: "/images/site/technik.png",
  },
  {
    id: "fujitsu-lifebook-u748",
    title: "Fujitsu Lifebook U748",
    category: "Notebook",
    condition: "Leasingrückläufer",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "hp-elitebook-840",
    title: "HP EliteBook 840",
    category: "Notebook",
    condition: "Gebraucht / geprüft",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    badge: "Business",
    image: "/images/site/technik.png",
  },
  {
    id: "dell-latitude-7490",
    title: "Dell Latitude 7490",
    category: "Notebook",
    condition: "Leasingrückläufer",
    specs: ["Intel Core i5", "8 GB RAM", "256 GB SSD", '14" Display'],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "lenovo-thinkcentre",
    title: "Lenovo ThinkCentre",
    category: "PC",
    condition: "Gebraucht / geprüft",
    specs: ["Intel Core i5", "8 GB RAM", "SSD", "Business-PC"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "hp-prodesk",
    title: "HP ProDesk",
    category: "PC",
    condition: "Gebraucht / geprüft",
    specs: ["Intel Core i5", "8 GB RAM", "SSD", "Kompaktes Gehäuse"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "business-monitor",
    title: "Business Monitor 24 Zoll",
    category: "Monitor",
    condition: "Gebraucht / geprüft",
    specs: ['24"', "Full HD", "für Büroarbeitsplätze", "je nach Verfügbarkeit"],
    priceLabel: "Preis auf Anfrage",
    image: "/images/site/technik.png",
  },
  {
    id: "office-printer",
    title: "Bürodrucker / MFP",
    category: "Drucker",
    condition: "Auf Anfrage",
    specs: [
      "modellabhängig",
      "Laser / MFP",
      "für Büro oder Team",
      "inkl. Beratung",
    ],
    priceLabel: "Preis auf Anfrage",
    badge: "Beratung",
    image: "/images/site/technik.png",
  },
];

