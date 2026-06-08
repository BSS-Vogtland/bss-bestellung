import fs from "node:fs";

const fixes = [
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