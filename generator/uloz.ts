// npm run uloz [-- id...] [--dlon=mm]: liczy ułożenia i wypisuje, czy dłoń sięga.
import { readFileSync } from "node:fs";
import { dopasuj, przeswity, styk, ZAKRESY, type Akord, type Poprawki } from "./chwyt.ts";
import { wczytajDlon } from "./dlon.ts";
import { DLON_MM } from "./wymiary.ts";

const plik = (n: string) => JSON.parse(readFileSync(new URL(n, import.meta.url), "utf8"));
export const AKORDY: Akord[] = plik("../dane/akordy.json").akordy;
export const POPRAWKI: Record<string, Poprawki> = plik("./poprawki.json");
export const WZORY = ["C-maly", "e", "C", "G"];

if (import.meta.main) {
  const arg = process.argv.slice(2);
  const dlonMm = Number(arg.find((a) => a.startsWith("--dlon="))?.slice(7) ?? DLON_MM);
  const id = arg.filter((a) => !a.startsWith("--"));
  const d = wczytajDlon("left", dlonMm);
  for (const n of id.length ? id : WZORY) {
    const a = AKORDY.find((x) => x.id === n)!;
    const t = Date.now();
    const w = dopasuj(d, a, POPRAWKI[n]);
    const p = przeswity(d, w.u, a);
    const f1 = (x: number) => +x.toFixed(1);
    console.log(`\n${n} (dłoń ${dlonMm} mm) koszt ${f1(w.koszt)}, ${Date.now() - t} ms`);
    console.log("  opuszki od celu [mm]:", w.cele.map((c) => `${c.palec}: ${f1(styk(d, w.u, c.palec).distanceTo(c.punkt))}`).join("  "));
    console.log("  najmniejszy luz: struna", JSON.stringify(p.struny.reduce((m, s) => (s.mm < m.mm ? s : m)), (_, x) => (typeof x === "number" ? f1(x) : x)), "palce", p.palce.map((x) => f1(x.mm)).join(" "), "gryf", p.gryf.map((x) => f1(x.mm)).join(" "));
    const s = w.v.slice(6).map((x) => Math.round((x * 180) / Math.PI));
    console.log("  stawy:", [0, 4, 8, 12].map((i) => s.slice(i, i + 4).join("/")).join("  "), " kciuk", s.slice(16).join("/"), " poza zakresem:", s.filter((x, i) => x < ZAKRESY[i]![0] || x > ZAKRESY[i]![1]).length);
    console.log("  nadgarstek:", w.v.slice(0, 3).map(f1).join(", "), " obrót:", w.v.slice(3, 6).map((x) => Math.round(x * 57.3)).join("/"), " kciuk:", w.u.p[4]![3]!.toArray().map(f1).join(", "));
  }
}
