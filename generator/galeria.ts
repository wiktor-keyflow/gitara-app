// npm run galeria: tworzy galeria.html do oglądania na komputerze (nie jest częścią aplikacji).
import { writeFileSync } from "node:fs";
import type { Akord } from "./chwyt.ts";
import { nazwaPliku, WIDOKI } from "./obrazy.ts";
import { AKORDY, WZORY } from "./uloz.ts";

const KOLORY = ["#1f77d0", "#2a9d4a", "#f08018", "#8a4fc4"];
const NAZWY: Record<string, string> = { "moimi-oczami": "Moimi oczami", "od-przodu": "Od przodu", "z-boku": "Z boku", "z-tylu": "Z tyłu" };

/** Diagram jak w śpiewnikach: struna 6 po lewej, siodełko u góry. */
export function diagram(a: Akord): string {
  const x = (i: number) => 30 + i * 28;
  const y = (p: number) => 40 + p * 40;
  const s: string[] = [`<rect x="28" y="34" width="144" height="7" fill="#222"/>`];
  for (let i = 0; i < 6; i++) s.push(`<path d="M${x(i)} 40V200" stroke="#555" stroke-width="${3.2 - i * 0.4}"/>`);
  for (let p = 1; p <= 4; p++) s.push(`<path d="M30 ${y(p)}H170" stroke="#999" stroke-width="2"/>`);
  a.progi.forEach((p, i) => {
    if (p === null) s.push(`<path d="M${x(i) - 6} 13l12 12m0-12l-12 12" stroke="#222" stroke-width="2.5"/>`);
    else if (p === 0) s.push(`<circle cx="${x(i)}" cy="19" r="7" fill="none" stroke="#222" stroke-width="2.5"/>`);
    else s.push(`<circle cx="${x(i)}" cy="${y(p) - 20}" r="13" fill="${KOLORY[a.palce[i]! - 1]}"/><text x="${x(i)}" y="${y(p) - 14}" text-anchor="middle" font-size="17" font-weight="bold" fill="#fff">${a.palce[i]}</text>`);
  });
  return `<svg viewBox="0 0 200 210" width="200">${s.join("")}</svg>`;
}

/** "Palec 2: struna 4, próg 2" dla każdego grającego palca. */
export const opis = (a: Akord) =>
  [1, 2, 3, 4].flatMap((palec) => a.palce.flatMap((p, i) => (p === palec ? [`Palec ${palec}: struna ${6 - i}, próg ${a.progi[i]}`] : [])));

if (import.meta.main) {
  const karta = (tytul: string, bok: string, obrazy: [string, string][]) =>
    `<section><h2>${tytul}</h2><div class="k"><aside>${bok}</aside><div class="o">${obrazy.map(([n, o]) => `<figure><a href="public/dlonie/${n}.webp"><img src="public/dlonie/${n}.webp" alt=""></a><figcaption>${o}</figcaption></figure>`).join("")}</div></div></section>`;
  const chwyty = WZORY.map((id) => {
    const a = AKORDY.find((x) => x.id === id)!;
    const cicho = a.progi.flatMap((p, i) => (p === null ? [6 - i] : []));
    const bok = `${diagram(a)}<ul>${opis(a).map((o) => `<li>${o}</li>`).join("")}</ul>${cicho.length ? `<p>Nie graj strun: ${cicho.join(", ")}.</p>` : ""}`;
    return karta(id === "C-maly" ? "C małe (trzy cienkie struny)" : a.nazwa, bok, Object.keys(WIDOKI).map((w) => [`${nazwaPliku(id)}--${w}`, NAZWY[w]!]));
  });
  const prawa = karta("Prawa ręka: kciuk w dół", "<p>„W dół” znaczy w stronę podłogi, od grubych strun do cienkich.</p><p>W widoku „Moimi oczami” podłoga jest u góry obrazka, dlatego strzałka idzie tam do góry.</p>",
    ["przed", "po"].flatMap((c) => ["moimi-oczami", "od-przodu"].map((w): [string, string] => [`prawa-kciuk-${c}--${w}`, `${NAZWY[w]}: ${c === "przed" ? "przed uderzeniem" : "po uderzeniu"}`])));
  writeFileSync(new URL("../galeria.html", import.meta.url), `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Galeria dłoni</title><style>
body{font:18px/1.45 system-ui,sans-serif;margin:0 auto;padding:16px;max-width:1500px;background:#fbf7ef;color:#222}h2{margin:28px 0 8px}
.k{display:grid;grid-template-columns:230px 1fr;gap:20px}.o{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0;background:#fff;border-radius:10px;overflow:hidden}img{width:100%;display:block}figcaption{padding:6px 12px 10px;font-weight:600}ul{padding-left:18px;margin:8px 0}
</style><h1>Galeria dłoni, Etap 1</h1><p>Kliknij obraz, żeby go powiększyć. Puste kółko nad struną: struna brzmi bez naciskania. Krzyżyk: nie graj tej struny.</p>${chwyty.join("")}${prawa}</html>`);
  console.log("galeria.html gotowa");
}
