import fs from "node:fs";

const fixes = [
  {
    file: "app/admin/anfragen/page.tsx",
    from: `Hier siehst und bearbeitest Du die Anfragen, die über das Formular
                “Individuelle Bestellung“ eingegangen sind. Status, interne Notizen,`,
    to: `Hier siehst und bearbeitest Du die Anfragen, die über das Formular „Individuelle Bestellung“ eingegangen sind. Status, interne Notizen,`,
  },
  {
    file: "app/admin/klassiker-bestellungen/page.tsx",
    from: `Für echte Kundenanfragen besser
                        “Archivieren“ verwenden.`,
    to: `Für echte Kundenanfragen besser „Archivieren“ verwenden.`,
  },
  {
    file: "app/admin/website-content/page.tsx",
    from: `setMessage(\`
“\${block.section_key}“ wurde gespeichert.\`);`,
    to: `setMessage(\`„\${block.section_key}“ wurde gespeichert.\`);`,
  },
  {
    file: "app/admin/website-content/page.tsx",
    from: `setMessage(\`
“\${sectionKey}“ wurde lokal angelegt. Bitte anschließend speichern.\`
    );`,
    to: `setMessage(\`„\${sectionKey}“ wurde lokal angelegt. Bitte anschließend speichern.\`);`,
  },
  {
    file: "app/admin/website-content/page.tsx",
    from: `<strong>
“Speichern“</strong> klicken.`,
    to: `<strong>„Speichern“</strong> klicken.`,
  },
  {
    file: "app/admin/page.tsx",
    from: `Pflege erfolgt unter "
                    “Techniker-Service“ und "
                    “Techniker-Anfragen“.`,
    to: `Pflege erfolgt unter „Techniker-Service“ und „Techniker-Anfragen“.`,
  },
  {
    file: "app/api/individuelle-bestellung/route.ts",
    from: `Neue Anfrage über "
“Individuelle Bestellung“ auf BSS-Bestellung.de.`,
    to: `Neue Anfrage über „Individuelle Bestellung“ auf BSS-Bestellung.de.`,
  },
  {
    file: "app/components/AdminRequestEditor.tsx",
    from: `Abläufe ist "
“Archiviert“ oft besser als Löschen.`,
    to: `Abläufe ist „Archiviert“ oft besser als Löschen.`,
  },

  // bereits bekannte public Fehler zur Sicherheit
  {
    file: "app/components/CashRegisterInquiryForm.tsx",
    from: `text="Kein Problem, wenn Du etwas nicht weißt. "
“Unsicher“ ist besser als falsche Angaben."`,
    to: `text="Kein Problem, wenn Du etwas nicht weißt. „Unsicher“ ist besser als falsche Angaben."`,
  },
  {
    file: "app/api/cash-register-inquiries/route.ts",
    from: `message: "Bitte wähle eine Kassenart aus oder wähle "
“noch unsicher“.",`,
    to: `message: "Bitte wähle eine Kassenart aus oder wähle „noch unsicher“.",`,
  },
  {
    file: "app/components/CashRegisterInquiryForm.tsx",
    from: `window.alert("Bitte wähle eine Kassenart aus oder wähle "
“noch unsicher“.");`,
    to: `window.alert("Bitte wähle eine Kassenart aus oder wähle „noch unsicher“.");`,
  },
  {
    file: "app/techniker-service/page.tsx",
    from: `"Ja. Wähle "
“Sonstige Anfrage“, wenn Dein Thema nicht eindeutig passt.",`,
    to: `"Ja. Wähle „Sonstige Anfrage“, wenn Dein Thema nicht eindeutig passt.",`,
  },
];

let changed = 0;

for (const fix of fixes) {
  if (!fs.existsSync(fix.file)) {
    console.log(`Nicht gefunden: ${fix.file}`);
    continue;
  }

  const before = fs.readFileSync(fix.file, "utf8");
  let after = before;

  after = after.replaceAll(fix.from, fix.to);
  after = after.replaceAll(fix.from.replaceAll("\n", "\r\n"), fix.to);

  if (after !== before) {
    fs.writeFileSync(fix.file, after, "utf8");
    changed += 1;
    console.log(`Gefixt: ${fix.file}`);
  } else {
    console.log(`Kein Treffer in: ${fix.file}`);
  }
}

console.log(`Fertig. Geänderte Dateien: ${changed}`);