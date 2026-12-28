// Bicia 1-3 (docs/wiedza-gitara.md). Uderzenia w ćwierćnutach od początku taktu.
import { metrum, type Piosenka } from "./piosenka.ts";

export interface Bicie {
  nr: number;
  nazwa: string;
  uderzenia: Record<number, number[]>;
}

export const BICIA: Bicie[] = [
  { nr: 1, nazwa: "raz na takt", uderzenia: { 2: [0], 3: [0], 4: [0] } },
  { nr: 2, nazwa: "na raz i trzy", uderzenia: { 4: [0, 2] } },
  { nr: 3, nazwa: "na każdą liczbę", uderzenia: { 2: [0, 1], 3: [0, 1, 2], 4: [0, 1, 2, 3] } },
];

export interface Uderzenie {
  start: number;
  chwyt: string;
}

/** Bicia możliwe w tym metrum i nie trudniejsze niż w piosence. */
export const biciaDla = (p: Piosenka) => BICIA.filter((b) => b.nr <= p.bicie && b.uderzenia[metrum(p.metrum).licznik]);

/** Wszystkie uderzenia w piosence. Zmiana akordu w środku taktu zawsze dostaje własne uderzenie. */
export function uderzenia(p: Piosenka, nr: number): Uderzenie[] {
  const { licznik, takt } = metrum(p.metrum);
  const wzor = BICIA.find((b) => b.nr === nr)?.uderzenia[licznik] ?? [0];
  return p.akordy.flatMap((a, i) => {
    const w: Uderzenie[] = [];
    for (let b = p.przedtakt; b < a.start + a.czas; b += takt)
      for (const u of wzor) if (b + u >= a.start && b + u < a.start + a.czas) w.push({ start: b + u, chwyt: a.chwyt });
    const zmiana = i > 0 && p.akordy[i - 1]!.chwyt !== a.chwyt;
    if (zmiana && w[0]?.start !== a.start) w.unshift({ start: a.start, chwyt: a.chwyt });
    return w;
  });
}
