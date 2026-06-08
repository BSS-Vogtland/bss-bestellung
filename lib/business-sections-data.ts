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
  "Nicht nur Problembehebung, sondern Lösung",
  "Später leicht an Admin- oder Kundenlogik anschließbar",
];

export const TECH_SERVICE_AREAS: ServiceArea[] = [
  {
    title: "Netzwerk & Einrichtung",
    description:
      "Unterstützung bei Netzwerkintegration, Geräteanbindung und technischer Grundstruktur im laufenden Betrieb.",
    points: [
      "Drucker ins Netzwerk einbinden",
      "Arbeitsplätze sauber verknüpfen",
      "Grundlegende Technikstruktur abstimmen",
    ],
    badge: "Häufig angefragt",
    image: "/images/site/service.png",
  },
  {
    title: "Drucker & Multifunktionsgeräte",
    description:
      "Einrichtung, Prüfung und Unterstützung rund um Drucker, Multifunktionsgeräte und typische Bürohardware.",
    points: [
      "Geräte einrichten und anbinden",
      "Druckprobleme prüfen",
      "Passende Geräte mitdenken",
    ],
    image: "/images/site/service.png",
  },
  {
    title: "Datensicherung & Struktur",
    description:
      "Technische Unterstützung bei Sicherung, Ablage und sinnvoller Grundordnung vorhandener Systeme.",
    points: [
      "Datensicherung mitdenken",
      "Abläufe sauberer strukturieren",
      "Technische Risiken verringern",
    ],
    badge: "Wichtig",
    image: "/images/site/service.png",
  },
  {
    title: "Hardware & Techniklösungen",
    description:
      "Nicht nur Fehlerbehebung, sondern auch Beratung zu passender Hardware und sinnvollen Techniklösungen.",
    points: [
      "Gerätebedarf abstimmen",
      "Technik passend zum Einsatz empfehlen",
      "Lösungsorientiert statt nur reparieren",
    ],
    image: "/images/site/service.png",
  },
  {
    title: "Laufende Unterstützung",
    description:
      "Für Kunden, die nicht nur Einzelprobleme lösen wollen, sondern einen verlässlichen Ansprechpartner brauchen.",
    points: [
      "Rückfragen schnell klären",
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
      "Freie Beschreibung möglich",
      "Auch Sonderfälle abbildbar",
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
    text: "BSS prüft, welche Unterstützung sinnvoll ist und ob Service, Einrichtung oder Techniklösung passt.",
  },
  {
    step: "03",
    title: "Direkt weiterarbeiten",
    text: "Anschließend kann der passende nächste Schritt abgestimmt und sauber umgesetzt werden.",
  },
];

export const POS_BENEFITS = [
  "Klassische und digitale Lösungen",
  "Beratung statt reiner Produktliste",
  "Einrichtung mitgedacht",
  "Später leicht adminfähig erweiterbar",
];

export const POS_AREAS: ServiceArea[] = [
  {
    title: "Klassische Kassensysteme",
    description:
      "Für Betriebe, die eine verlässliche, klare und alltagstaugliche Kassenlösung brauchen.",
    points: [
      "Passend zum Einsatzbereich gedacht",
      "Saubere technische Einordnung",
      "Einrichtung und Betreuung mitgedacht",
    ],
    badge: "Bewährt",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Digitale Kassensysteme",
    description:
      "Für moderne Abläufe, digitale Prozesse und Betriebe, die flexibler arbeiten wollen.",
    points: [
      "Digitale Abläufe im Blick",
      "Passend zur Betriebsgröße planbar",
      "Zukunftsfähiger aufgebaut",
    ],
    badge: "Modern",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Beratung vor der Entscheidung",
    description:
      "Nicht einfach irgendein System, sondern eine Lösung, die zu Branche, Ablauf und Bedarf passt.",
    points: [
      "Bedarf zuerst sauber klären",
      "Nicht über- oder unterdimensionieren",
      "Praxisnah statt theoretisch",
    ],
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Einrichtung & Inbetriebnahme",
    description:
      "Die Lösung soll nicht nur gekauft, sondern auch sauber eingerichtet und nutzbar gemacht werden.",
    points: [
      "Technische Einrichtung mitgedacht",
      "Sauberer Start in den Betrieb",
      "Weniger Reibung im Alltag",
    ],
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Betreuung & Rückfragen",
    description:
      "Auch nach der Entscheidung soll es einen direkten Ansprechpartner für Rückfragen und Anpassungen geben.",
    points: [
      "Direkter Draht zu BSS",
      "Unterstützung bei Rückfragen",
      "Laufende Betreuung möglich",
    ],
    badge: "Direkt",
    image: "/images/site/kassensysteme.png",
  },
  {
    title: "Individuelle Anforderungen",
    description:
      "Wenn der Betrieb besondere Anforderungen hat, kann die passende Richtung gemeinsam eingeordnet werden.",
    points: [
      "Freie Beschreibung möglich",
      "Auch Sonderfälle abbildbar",
      "Passende Lösung gemeinsam finden",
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
    text: "BSS prüft, ob eher eine klassische oder digitale Lösung sinnvoll ist und worauf geachtet werden sollte.",
  },
  {
    step: "03",
    title: "Beratung und nächster Schritt",
    text: "Danach kann sauber abgestimmt werden, welches System, welcher Ablauf und welche Umsetzung passt.",
  },
];

