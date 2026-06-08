import fs from "node:fs";

const fixes = [
  {
    file: "app/components/ClassicOrderForm.tsx",
    replacements: [
      [
        /Deine Anfrage wird mit allen Positionen gespeichert\s+und kann später im\s+Adminbereich für Warenwirtschaft\/Export\s+weiterverarbeitet werden\./g,
        "Deine Anfrage wird mit allen Positionen an BSS gesendet. Wir prüfen die Angaben und melden uns mit dem passenden nächsten Schritt.",
      ],
      [
        /Adminbereich für Warenwirtschaft\/Export\s+weiterverarbeitet werden\./g,
        "von BSS geprüft und weiterbearbeitet.",
      ],
    ],
  },
  {
    file: "app/datenschutz/page.tsx",
    replacements: [
      [/BÃœROTECHNIK SCHWALM UND STAFFE/g, "BÜROTECHNIK SCHWALM UND STAFFE"],
    ],
  },
  {
    file: "lib/site-config.ts",
    replacements: [
      [/BÃœROTECHNIK SCHWALM UND STAFFE/g, "BÜROTECHNIK SCHWALM UND STAFFE"],
    ],
  },
];

let changed = 0;

for (const item of fixes) {
  if (!fs.existsSync(item.file)) {
    console.log(`Nicht gefunden: ${item.file}`);
    continue;
  }

  const before = fs.readFileSync(item.file, "utf8");
  let after = before;

  for (const [from, to] of item.replacements) {
    after = after.replace(from, to);
  }

  if (after !== before) {
    fs.writeFileSync(item.file, after, "utf8");
    changed += 1;
    console.log(`Bereinigt: ${item.file}`);
  } else {
    console.log(`Kein Treffer: ${item.file}`);
  }
}

console.log(`Fertig. Geänderte Dateien: ${changed}`);