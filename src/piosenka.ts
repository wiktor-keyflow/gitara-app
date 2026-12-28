// Format pliku piosenki (piosenki/<id>.json). Czas w ćwierćnutach.

export interface AkordPiosenki {
  start: number;
  czas: number;
  /** id z dane/akordy.json */
  chwyt: string;
}

export interface Nuta {
  start: number;
  czas: number;
  midi: number;
  /** Tylko w melodiach do grania: struna 6-1, próg i palec (null = pusta struna). */
  struna?: number;
  prog?: number;
  palec?: number | null;
}

export interface Sylaba {
  start: number;
  /** Myślnik na końcu = słowo trwa dalej. */
  sylaba: string;
  nowaLinia?: boolean;
}

export interface Piosenka {
  wersjaFormatu: 1;
  id: string;
  tytul: string;
  poziom: 1 | 2 | 3 | 4 | 5;
  rodzaj: "melodia" | "akordy";
  zrodlo: string;
  prawa: { opis: string; link: string };
  zrodlaNut: string[];
  status: "do-sprawdzenia" | "zatwierdzona";
  metrum: string;
  tempo: number;
  przedtakt: number;
  tonacja: string;
  akordy: AkordPiosenki[];
  melodia: Nuta[];
  tekst: Sylaba[];
  /** Najtrudniejsze bicie (numer z src/bicia.ts), jakie pasuje do tej piosenki. */
  bicie: number;
}

export const STROJ: Record<number, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };

export function metrum(zapis: string): { licznik: number; takt: number } {
  const m = /^([234])\/4$/.exec(zapis);
  if (!m) throw new Error(`Nieznane metrum: ${zapis}`);
  return { licznik: Number(m[1]), takt: Number(m[1]) };
}

export const dlugosc = (p: Piosenka) => Math.max(0, ...[...p.akordy, ...p.melodia].map((x) => x.start + x.czas));

/** Skrót treści. Gdy plik piosenki się zmieni, rodzic zatwierdza ją od nowa. */
export function skrot(p: Piosenka): string {
  let h = 5381;
  for (const z of JSON.stringify([p.metrum, p.tempo, p.przedtakt, p.akordy, p.melodia, p.tekst])) h = ((h * 33) ^ z.charCodeAt(0)) >>> 0;
  return h.toString(36);
}

/** Wiersze na ekranie: granice wyznacza nowaLinia w tekście, a bez tekstu co 2 takty. */
export function wiersze(p: Piosenka): { od: number; do: number }[] {
  const koniec = dlugosc(p);
  const { takt } = metrum(p.metrum);
  const starty = p.tekst.filter((s) => s.nowaLinia).map((s) => s.start);
  const granice = starty.length ? [0, ...starty.filter((s) => s > 0)] : [];
  if (!starty.length) for (let b = 0; b < koniec; b = b === 0 && p.przedtakt ? p.przedtakt + 2 * takt : b + 2 * takt) granice.push(b);
  return granice.map((od, i) => ({ od, do: granice[i + 1] ?? koniec }));
}
