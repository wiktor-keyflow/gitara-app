// Chwyty. Jedyne źródło: dane/akordy.json. Tablice idą od struny 6 (indeks 0) do 1 (indeks 5).
import plik from "../dane/akordy.json" with { type: "json" };

export interface Akord {
  id: string;
  nazwa: string;
  pelnaNazwa: string;
  rodzaj: string;
  /** null = nie graj tej struny, 0 = pusta struna. */
  progi: (number | null)[];
  palce: (number | null)[];
  dzwieki: (string | null)[];
  midi: (number | null)[];
}

export const AKORDY: Akord[] = plik.akordy;

export interface Krok {
  palec: number;
  struny: number[];
  prog: number;
  opis: string;
}

/** Palec po palcu, od grubych strun do cienkich. */
export function kroki(a: Akord): Krok[] {
  const w: Krok[] = [];
  a.palce.forEach((palec, i) => {
    if (!palec) return;
    const byl = w.find((k) => k.palec === palec);
    if (byl) byl.struny.push(6 - i);
    else w.push({ palec, struny: [6 - i], prog: a.progi[i]!, opis: "" });
  });
  for (const k of w) k.opis = `Palec ${k.palec}: ${k.struny.length > 1 ? "struny" : "struna"} ${k.struny.join(" i ")}, próg ${k.prog}`;
  return w;
}
