export type ServiceArea = {
  title: string;
  description: string;
  points: string[];
  badge?: string;
  image: string;
};

export type ProcessStep = {
  step: string;
  title: string;
  text: string;
};

export const TECH_SERVICE_BENEFITS = [
  "Direkter Ansprechpartner",
  "Technik und Service aus einer Hand",
  "Nicht nur Problembehebung, sondern LÃ¶sung",
  "SpÃ¤ter leicht an Admin- oder Kundenlogik anschlieÃŸbar",
];

export const TECH_SERVICE_AREAS: ServiceArea[] = [
  {
    title: "Netzwerk & Einrichtung",
    description:
      "UnterstÃ¼tzung bei Netzwerkintegration, GerÃ¤teanbindung und technischer Grundstruktur im laufenden Betrieb.",
    points: [
      "Drucker ins Netzwerk einbinden",
      "ArbeitsplÃ¤tze sauber verknÃ¼pfen",
      "Grundlegende Technikstruktur abstimmen",
    ],
    badge: "HÃ¤ufig angefragt",
    image: "/images/site/service.png",
  },
  {
    title: "Drucker & MultifunktionsgerÃ¤te",
    description:
      "Einrichtung, PrÃ¼fung und UnterstÃ¼tzung rund um Drucker, MultifunktionsgerÃ¤te und typische BÃ¼rohardware.",
    points: [
      "GerÃ¤te einrichten und anbinden",
      "Druckprobleme prÃ¼fen",
      "Passende GerÃ¤te mitdenken",
    ],
    image: "/images/site/service.png",
  },
  {
    title: "Datensicherung & Struktur",
    description:
      "Technische UnterstÃ¼tzung bei Sicherung, Ablage und sinnvoller Grundordnung vorhandener Systeme.",
    points: [
      "Datensicherung mitdenken",
      "AblÃ¤ufe sauberer strukturieren",
      "Technische Risiken verringern",
    ],
    badge: "Wichtig",
    image: "/images/site/service.png",
  },
  {
    title: "Hardware & TechniklÃ¶sungen",
    description:
      "Nicht nur Fehlerbehebung, sondern auch Beratung zu passender Hardware und sinnvollen TechniklÃ¶sungen.",
    points: [
      "GerÃ¤tebedarf abstimmen",
      "Technik passend zum Einsatz empfehlen",
      "LÃ¶sungsorientiert statt nur reparieren",
    ],
    image: "/images/site/service.png",
  },
  {
    title: "Laufende UnterstÃ¼tzung",
    description:
      "FÃ¼r Kunden, die nicht nur Einzelprobleme lÃ¶sen wollen, sondern einen verlÃ¤sslichen Ansprechpartner brauchen.",
    points: [
      "RÃ¼ckfragen schnell klÃ¤ren",
      "Wiederkehrende Probleme auffangen",
      "Direkten Draht zu BSS nutzen",
    ],
    badge: "Direkt",
    image: "/images/site/service.png",
  },
  {
    title: "Individuelle Serviceanliegen",
    description:
      "Wenn das Thema nicht klar in eine Schublade passt, kann es trotzdem direkt angefragt und eingeordnet werden.",
    points: [
      "Freie Beschreibung mÃ¶glich",
      "Auch SonderfÃ¤lle abbildbar",
      "Passenden Weg gemeinsam finden",
    ],
    image: "/images/site/service.png",
  },
];

export const TECH_SERVICE_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Anliegen schildern",
    text: "Kurz beschreiben, worum es geht und welche Technik oder welcher Bereich betroffen ist.",
  },
  {
    step: "02",
    title: "Bedarf einordnen",
    text: "BSS prÃ¼ft, welche UnterstÃ¼tzung sinnvoll ist und ob Service, Einrichtung oder TechniklÃ¶sung passt.",
  },
  {
    step: "03",
    title: "Direkt weiterarbeiten",
    text: "AnschlieÃŸend kann der passende nÃ¤chste Schritt abgestimmt und sauber umgesetzt werden.",
  },
];

export const POS_BENEFITS = [
  "Klassische und digitale LÃ¶sungen",
  "Beratung statt reiner Produktliste",
  "Einrichtung mitgedacht",
  "SpÃ¤ter leicht adminfÃ¤hig erweiterbar",
];

export const POS_AREAS: ServiceArea[] = [
  {
    title: "Klassische Kassensysteme",
    description:
      "FÃ¼r Betriebe, die eine verlÃ¤ssliche, klare und alltagstaugliche KassenlÃ¶sung brauchen.",
    points: [
      "Passend zum Einsatzbereich gedacht",
      "Saubere technische Einordnung",
      "Einrichtung und Betreuung mitgedacht",
    ],
    badge: "BewÃ¤hrt",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Digitale Kassensysteme",
    description:
      "FÃ¼r moderne AblÃ¤ufe, digitale Prozesse und Betriebe, die flexibler arbeiten wollen.",
    points: [
      "Digitale AblÃ¤ufe im Blick",
      "Passend zur BetriebsgrÃ¶ÃŸe planbar",
      "ZukunftsfÃ¤higer aufgebaut",
    ],
    badge: "Modern",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Beratung vor der Entscheidung",
    description:
      "Nicht einfach irgendein System, sondern eine LÃ¶sung, die zu Branche, Ablauf und Bedarf passt.",
    points: [
      "Bedarf zuerst sauber klÃ¤ren",
      "Nicht Ã¼ber- oder unterdimensionieren",
      "Praxisnah statt theoretisch",
    ],
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Einrichtung & Inbetriebnahme",
    description:
      "Die LÃ¶sung soll nicht nur gekauft, sondern auch sauber eingerichtet und nutzbar gemacht werden.",
    points: [
      "Technische Einrichtung mitgedacht",
      "Sauberer Start in den Betrieb",
      "Weniger Reibung im Alltag",
    ],
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Betreuung & RÃ¼ckfragen",
    description:
      "Auch nach der Entscheidung soll es einen direkten Ansprechpartner fÃ¼r RÃ¼ckfragen und Anpassungen geben.",
    points: [
      "Direkter Draht zu BSS",
      "UnterstÃ¼tzung bei RÃ¼ckfragen",
      "Laufende Betreuung mÃ¶glich",
    ],
    badge: "Direkt",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Individuelle Anforderungen",
    description:
      "Wenn der Betrieb besondere Anforderungen hat, kann die passende Richtung gemeinsam eingeordnet werden.",
    points: [
      "Freie Beschreibung mÃ¶glich",
      "Auch SonderfÃ¤lle abbildbar",
      "Passende LÃ¶sung gemeinsam finden",
    ],
    image: "/images/site/kassensysteme.png",
  },
];

export const POS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Bedarf schildern",
    text: "Kurz einordnen, welche Art von Betrieb, Ablauf oder Wunsch hinter dem Kassensystem steht.",
  },
  {
    step: "02",
    title: "Passende Richtung finden",
    text: "BSS prÃ¼ft, ob eher eine klassische oder digitale LÃ¶sung sinnvoll ist und worauf geachtet werden sollte.",
  },
  {
    step: "03",
    title: "Beratung und nÃ¤chster Schritt",
    text: "Danach kann sauber abgestimmt werden, welches System, welcher Ablauf und welche Umsetzung passt.",
  },
];

