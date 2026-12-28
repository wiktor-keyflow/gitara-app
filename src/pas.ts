// Pas czasu: tekst z akordami i strzałkami albo tabulatura. Miejsce w poziomie = czas.
import { AKORDY } from "./akordy.ts";
import type { Uderzenie } from "./bicia.ts";
import { KOLORY_PALCOW } from "./diagram.ts";
import { esc } from "./html.ts";
import { metrum, wiersze, type Nuta, type Piosenka } from "./piosenka.ts";

export const SZEROKOSC = 1200;
const LEWY = 44;
const EPS = 1e-6;

export type Wiersz = { od: number; do: number };

export const nazwaChwytu = (id: string) => AKORDY.find((a) => a.id === id)!.nazwa;

/** Położenie w poziomie. Wszystkie wiersze mają tę samą skalę, żeby znacznik szedł równo. */
export function skala(p: Piosenka): (t: number, w: Wiersz) => number {
  const maks = Math.max(...wiersze(p).map((w) => w.do - w.od));
  return (t, w) => LEWY + ((t - w.od) / maks) * (SZEROKOSC - LEWY - 16);
}

const napis = (x: number, y: number, t: string, rozmiar: number, kolor = "#222", reszta = "") =>
  `<text x="${x.toFixed(1)}" y="${y}" font-size="${rozmiar}" font-weight="700" fill="${kolor}" ${reszta}>${esc(t)}</text>`;

/** Strzałka uderzenia w dół. */
export const strzalkaWDol = (x: number, y: number, h: number, kolor = "#1766b8") =>
  `<path class="uderzenie" d="M${x} ${y}V${y + h - 14}M${x - 13} ${y + h - 18}L${x} ${y + h}L${x + 13} ${y + h - 18}" stroke="${kolor}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

function kreskiTaktow(p: Piosenka, w: Wiersz, x: (t: number, w: Wiersz) => number, gora: number, dol: number) {
  const { takt } = metrum(p.metrum);
  let s = "";
  for (let b = p.przedtakt; b <= w.do + EPS; b += takt)
    if (b >= w.od - EPS) s += `<path d="M${(x(b, w) - 14).toFixed(1)} ${gora}V${dol}" stroke="#d5cab4" stroke-width="3"/>`;
  return s;
}

const w1 = (w: Wiersz) => (t: { start: number }) => t.start >= w.od - EPS && t.start < w.do - EPS;

function sylaby(p: Piosenka, w: Wiersz, y: number, rozmiar: number) {
  const x = skala(p);
  return p.tekst.filter(w1(w)).map((s) => napis(x(s.start, w), y, s.sylaba, rozmiar, "#222", `class="sylaba" data-t="${s.start}"`)).join("");
}

/** Wysokość pasa z akordami i pasa z tabulaturą. */
export const WYSOKOSC = { akordy: 150, melodia: 190 };

export function pasAkordow(p: Piosenka, w: Wiersz, uderzenia: Uderzenie[]): string {
  const x = skala(p);
  let s = kreskiTaktow(p, w, x, 8, 142);
  // Akord z poprzedniego wiersza powtarzamy na początku, żeby zawsze było widać, co grać.
  const trwa = p.akordy.find((a) => a.start < w.od - EPS && a.start + a.czas > w.od + EPS);
  for (const a of [...(trwa ? [{ ...trwa, start: w.od }] : []), ...p.akordy.filter(w1(w))])
    s += napis(x(a.start, w), 38, nazwaChwytu(a.chwyt), 38, "#c2255c", 'class="akord"');
  s += sylaby(p, w, 84, 34);
  for (const u of uderzenia.filter(w1(w))) s += strzalkaWDol(x(u.start, w) + 10, 98, 44);
  return s;
}

/** Tabulatura: struna 1 u góry, liczba = próg, kolor = palec. */
export function pasTabulatury(p: Piosenka, w: Wiersz): string {
  const x = skala(p);
  const y = (struna: number) => 22 + (struna - 1) * 23;
  let s = kreskiTaktow(p, w, x, y(1), y(6));
  for (let st = 1; st <= 6; st++) s += `<path d="M30 ${y(st)}H${SZEROKOSC}" stroke="#a89f8f" stroke-width="${1 + st * 0.35}"/>` + napis(6, y(st) + 7, String(st), 20, "#777");
  for (const n of p.melodia.filter(w1(w))) s += kropka(n, x(n.start, w) + 10, y(n.struna!));
  return s + sylaby(p, w, 180, 30);
}

export function kropka(n: Nuta, x: number, y: number, r = 17): string {
  const kolor = n.palec ? KOLORY_PALCOW[n.palec - 1]! : "#fff";
  return `<circle class="nuta" data-t="${n.start}" cx="${x.toFixed(1)}" cy="${y}" r="${r}" fill="${kolor}" stroke="${n.palec ? kolor : "#222"}" stroke-width="3"/>${napis(x, y + r * 0.45, String(n.prog), r * 1.4, n.palec ? "#fff" : "#222", 'text-anchor="middle"')}`;
}

const GX = [90, 200, 500, 790, 1080];
/** Gryf leżący, tak jak widzi go grający: główka po lewej, struna 6 u dołu. */
export function gryf(teraz: Nuta | undefined, potem: Nuta | undefined): string {
  const y = (st: number) => 30 + (st - 1) * 34;
  let s = `<rect x="${GX[1]}" y="14" width="${GX[4]! - GX[1]! + 60}" height="202" fill="#f3e6d0"/><rect x="${GX[1]! - 12}" y="10" width="14" height="210" fill="#222"/>`;
  for (let p = 1; p <= 3; p++) s += `<path d="M${GX[p + 1]} 14V216" stroke="#8d8d8d" stroke-width="7"/>` + napis(GX[p]! + (GX[p + 1]! - GX[p]!) / 2, 248, `próg ${p}`, 24, "#666", 'text-anchor="middle"');
  for (let st = 1; st <= 6; st++) s += `<path d="M${GX[1]} ${y(st)}H${GX[4]! + 60}" stroke="#444" stroke-width="${1 + st * 0.7}"/>` + napis(30, y(st) + 8, String(st), 24, "#777");
  const poz = (n: Nuta) => [n.prog === 0 ? 120 : GX[n.prog! + 1]! - 40, y(n.struna!)] as const;
  if (potem && !(teraz && teraz.midi === potem.midi)) {
    const [x, yy] = poz(potem);
    s += `<circle class="potem" cx="${x}" cy="${yy}" r="24" fill="none" stroke="${potem.palec ? KOLORY_PALCOW[potem.palec - 1] : "#555"}" stroke-width="5" stroke-dasharray="9 7"/>`;
  }
  if (teraz) {
    const [x, yy] = poz(teraz);
    const kolor = teraz.palec ? KOLORY_PALCOW[teraz.palec - 1]! : "#fff";
    s += `<circle class="teraz" cx="${x}" cy="${yy}" r="27" fill="${kolor}" stroke="${teraz.palec ? kolor : "#222"}" stroke-width="5"/>${napis(x, yy + 11, teraz.palec ? String(teraz.palec) : "0", 32, teraz.palec ? "#fff" : "#222", 'text-anchor="middle"')}`;
  }
  return `<svg class="rysunek" viewBox="0 0 1200 258" role="img" aria-label="Gryf z miejscem dla palca">${s}</svg>`;
}
