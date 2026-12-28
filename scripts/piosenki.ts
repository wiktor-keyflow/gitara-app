// npm run piosenki: sprawdza wszystkie pliki w folderze piosenki.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { sprawdzPiosenke } from "../src/walidator.ts";

const folder = resolve(import.meta.dirname, "..", "piosenki");
const pliki = readdirSync(folder).filter((f) => f.endsWith(".json"));
let zle = pliki.length ? 0 : 1;
for (const plik of pliki) {
  let bledy: string[];
  try {
    bledy = sprawdzPiosenke(JSON.parse(readFileSync(join(folder, plik), "utf8")), plik);
  } catch (e) {
    bledy = [`nie da się odczytać pliku: ${(e as Error).message}`];
  }
  console.log(`${bledy.length ? "BŁĄD" : "OK  "} ${plik}`);
  for (const x of bledy) console.log(`     - ${x}`);
  if (bledy.length) zle++;
}
process.exitCode = zle ? 1 : 0;
