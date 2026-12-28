// Sprawdzanie plików piosenek. Używane przez "npm run piosenki" i testy.
import { AKORDY } from "./akordy.ts";
import { BICIA } from "./bicia.ts";
import { dlugosc, metrum, STROJ, type Piosenka } from "./piosenka.ts";

const EPS = 1e-6;
const liczba = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const calkowita = (x: unknown, min: number, max: number) => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;

/** Zwraca listę błędów; pusta = plik jest poprawny. */
export function sprawdzPiosenke(dane: unknown, nazwaPliku?: string): string[] {
  const b: string[] = [];
  if (typeof dane !== "object" || dane === null) return ["plik nie zawiera piosenki"];
  const p = dane as Piosenka;

  // --- Budowa pliku. Przy błędach tutaj dalsze sprawdzanie nie ma sensu. ---
  if (p.wersjaFormatu !== 1) b.push("wersjaFormatu musi być równa 1");
  for (const pole of ["id", "tytul", "zrodlo", "tonacja"] as const) if (typeof p[pole] !== "string" || !p[pole]) b.push(`brakuje pola "${pole}"`);
  if (!/^[a-z0-9-]+$/.test(p.id ?? "")) b.push("id może mieć tylko małe litery bez polskich znaków, cyfry i myślniki");
  if (nazwaPliku !== undefined && nazwaPliku !== `${p.id}.json`) b.push(`plik powinien nazywać się ${p.id}.json`);
  if (!calkowita(p.poziom, 1, 5)) b.push("poziom musi być od 1 do 5");
  if (p.rodzaj !== "melodia" && p.rodzaj !== "akordy") b.push(`nieznany rodzaj "${p.rodzaj}"`);
  if (p.status !== "do-sprawdzenia" && p.status !== "zatwierdzona") b.push(`nieznany status "${p.status}"`);
  if (!p.prawa?.opis || !/^https?:/.test(p.prawa?.link ?? "")) b.push('pole "prawa" musi mieć opis i link');
  if (!Array.isArray(p.zrodlaNut) || p.zrodlaNut.length < 2) b.push("potrzebne są co najmniej dwa źródła (zrodlaNut)");
  if (!liczba(p.tempo) || p.tempo < 40 || p.tempo > 200) b.push("tempo musi być od 40 do 200");
  if (!BICIA.some((x) => x.nr === p.bicie)) b.push(`nieznane bicie "${p.bicie}"`);
  let takt = 0;
  try {
    takt = metrum(p.metrum).takt;
  } catch {
    b.push(`nieznane metrum "${p.metrum}"`);
  }
  if (!liczba(p.przedtakt) || p.przedtakt < 0 || p.przedtakt >= takt) b.push("przedtakt musi być krótszy niż takt");
  for (const pole of ["akordy", "melodia", "tekst"] as const) if (!Array.isArray(p[pole])) b.push(`brakuje listy "${pole}"`);
  if (b.length) return b;
  for (const pole of ["akordy", "melodia"] as const)
    p[pole].forEach((x, i) => {
      if (!liczba(x.start) || x.start < 0 || !liczba(x.czas) || x.czas <= 0) b.push(`${pole} ${i + 1}: zły start lub czas`);
    });
  if (!p[p.rodzaj].length) b.push(`rodzaj "${p.rodzaj}" wymaga niepustej listy "${p.rodzaj}"`);
  if (b.length) return b;

  // --- Rytm: bez dziur i nakładania, same pełne takty. ---
  const koniec = dlugosc(p);
  for (const pole of ["akordy", "melodia"] as const) {
    if (!p[pole].length) continue;
    let k = pole === "akordy" ? p.przedtakt : 0;
    p[pole].forEach((x, i) => {
      if (Math.abs(x.start - k) > EPS) b.push(`${pole} ${i + 1}: zaczyna się w ${x.start}, a powinno w ${k}`);
      k = x.start + x.czas;
    });
    if (Math.abs(k - koniec) > EPS) b.push(`${pole}: kończy się w ${k}, a piosenka w ${koniec}`);
  }
  const takty = (koniec - p.przedtakt) / takt;
  // Ostatni takt może być skrócony o przedtakt - tak zapisuje się nuty.
  const caleTakty = [takty, takty + p.przedtakt / takt].some((t) => Math.abs(t - Math.round(t)) < EPS);
  if (!caleTakty) b.push(`niepełny ostatni takt: piosenka trwa ${koniec} ćwierćnut, takt ma ${takt}`);

  // --- Melodia ---
  p.melodia.forEach((n, i) => {
    const gdzie = `melodia ${i + 1}`;
    if (!calkowita(n.midi, 40, 84)) b.push(`${gdzie}: dźwięk ${n.midi} poza gitarą`);
    if (p.rodzaj === "akordy" && n.struna === undefined) return;
    if (!calkowita(n.struna, 1, 6) || !calkowita(n.prog, 0, 12)) return void b.push(`${gdzie}: zła struna lub próg`);
    if (STROJ[n.struna!]! + n.prog! !== n.midi) b.push(`${gdzie}: struna ${n.struna} i próg ${n.prog} nie dają dźwięku ${n.midi}`);
    if (n.prog === 0 ? n.palec !== null : !calkowita(n.palec, 1, 4)) b.push(`${gdzie}: palec ma być od 1 do 4, a przy pustej strunie null`);
  });

  // --- Akordy ---
  const chwyty = [...new Set(p.akordy.map((a) => a.chwyt))];
  for (const id of chwyty) if (!AKORDY.some((a) => a.id === id)) b.push(`nieznany chwyt "${id}"`);

  // --- Tekst: po kolei, a każda sylaba na początku jakiejś nuty. ---
  p.tekst.forEach((s, i) => {
    const gdzie = `sylaba ${i + 1} ("${s.sylaba}")`;
    if (!s.sylaba?.trim() || !liczba(s.start)) return void b.push(`${gdzie}: zły zapis`);
    if (i > 0 && s.start <= p.tekst[i - 1]!.start) b.push(`${gdzie}: nie po kolei`);
    if (p.melodia.length && !p.melodia.some((n) => Math.abs(n.start - s.start) < EPS)) b.push(`${gdzie}: nie zaczyna się razem z nutą`);
  });
  if (p.tekst.length && !p.tekst[0]!.nowaLinia) b.push("pierwsza sylaba musi zaczynać nową linię");

  sprawdzPoziom(p, chwyty, b);
  return b;
}

function sprawdzPoziom(p: Piosenka, chwyty: string[], b: string[]) {
  const zle = (co: string) => b.push(`poziom ${p.poziom}: ${co}`);
  const male = chwyty.filter((id) => AKORDY.find((a) => a.id === id)?.rodzaj === "maly").length;
  const f = chwyty.some((id) => id.startsWith("F"));
  if (p.poziom === 1) {
    if (p.rodzaj !== "melodia") zle("tylko melodia");
    if (new Set(p.melodia.map((n) => n.struna)).size > 2) zle("najwyżej 2 struny");
  } else if (p.poziom < 5 && p.rodzaj !== "akordy") zle("ma mieć akordy");
  if (p.poziom === 2 && (male !== chwyty.length || chwyty.length > 2)) zle("najwyżej 2 chwyty, tylko małe");
  if (p.poziom === 3 && (male || chwyty.length > 3 || f)) zle("najwyżej 3 duże chwyty, bez F");
  if (p.poziom === 4 && chwyty.length > 4) zle("najwyżej 4 chwyty");
}
