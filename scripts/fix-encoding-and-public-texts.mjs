import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const folders = ["app", "lib"]
  .map((folder) => path.join(root, folder))
  .filter((folder) => fs.existsSync(folder));

const extensions = new Set([".ts", ".tsx", ".js", ".jsx"]);

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
      continue;
    }

    if (extensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

const replacements = [
  // Accidentally inserted PowerShell text
  [/System\.Collections\.Hashtable\[\(S @\(0x00E2,0x20AC,0x0153\)\)\] =\s*/g, ""],

  // Common mojibake: German umlauts
  [/\u00C3\u00A4/g, "\u00E4"], // ae
  [/\u00C3\u00B6/g, "\u00F6"], // oe
  [/\u00C3\u00BC/g, "\u00FC"], // ue
  [/\u00C3\u201E/g, "\u00C4"], // Ae
  [/\u00C3\u2013/g, "\u00D6"], // Oe
  [/\u00C3\u0152/g, "\u00DC"], // Ue
  [/\u00C3\u0178/g, "\u00DF"], // sz

  // Sometimes already partly repaired combinations
  [/\u00E4\u00C3\u0178/g, "\u00E4\u00DF"],
  [/\u00F6\u00C3\u0178/g, "\u00F6\u00DF"],
  [/\u00FC\u00C3\u0178/g, "\u00FC\u00DF"],

  // Punctuation / symbols
  [/\u00C2\u00B7/g, "\u00B7"], // middle dot
  [/\u00C2\u00A9/g, "\u00A9"], // copyright
  [/\u00C2\u00A7/g, "\u00A7"], // paragraph sign
  [/\u00E2\u20AC\u201C/g, "\u2013"], // en dash
  [/\u00E2\u20AC\u201D/g, "\u2014"], // em dash
  [/\u00E2\u20AC\u017E/g, "\u201E"], // German opening quote
  [/\u00E2\u20AC\u0153/g, "\u201C"], // left quote
  [/\u00E2\u20AC\u009D/g, "\u201D"], // right quote
  [/\u00E2\u20AC\u2122/g, "\u2019"], // apostrophe

  // Checkmark / cross
  [/\u00E2\u0153\u201C/g, "\u2713"],
  [/\u00E2\u0153\u2022/g, "\u2715"],

  // Public wording cleanup
  [
    /Moderner, wertiger und deutlich sauberer als eine alte Onepage-Struktur/g,
    "B\u00FCrotechnik, Service und Bestellung klar an einem Ort",
  ],
  [
    /Vorbereitet f\u00FCr Warenwirtschafts-Export/g,
    "Gesammelt anfragen statt einzeln nachfragen",
  ],
  [
    /Deine Anfrage wird mit allen Positionen gespeichert und kann sp\u00E4ter im Adminbereich f\u00FCr Warenwirtschaft\/Export weiterverarbeitet werden\./g,
    "Deine Anfrage wird mit allen Positionen an BSS gesendet. Wir pr\u00FCfen die Angaben und melden uns mit dem passenden n\u00E4chsten Schritt.",
  ],
  [
    /Lege die Produkte im Adminbereich an, damit sie hier erscheinen\./g,
    "Aktuell sind noch keine Produkte sichtbar. Bitte kontaktiere BSS direkt.",
  ],
  [
    /Sp\u00E4ter k\u00F6nnen weitere Klassiker im Adminbereich erg\u00E4nzt werden\./g,
    "Weitere Klassiker k\u00F6nnen bei Bedarf direkt \u00FCber BSS angefragt werden.",
  ],
  [/Interner Themen-Schl\u00FCssel/g, "Themenzuordnung"],
];

let changedCount = 0;

for (const folder of folders) {
  const files = walk(folder);

  for (const file of files) {
    const oldContent = fs.readFileSync(file, "utf8");
    let newContent = oldContent;

    for (const [searchValue, replaceValue] of replacements) {
      newContent = newContent.replace(searchValue, replaceValue);
    }

    if (newContent !== oldContent) {
      fs.writeFileSync(file, newContent, "utf8");
      changedCount += 1;
      console.log(`Repariert: ${path.relative(root, file)}`);
    }
  }
}

console.log(`Fertig. Geänderte Dateien: ${changedCount}`);