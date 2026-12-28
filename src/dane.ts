// Postęp dziecka. Wszystko zostaje tylko na tym tablecie (localStorage).

export const KLUCZ = "gitara-dane";

export interface Dane {
  /** Ukończone rozdziały (numery). */
  ukonczone: number[];
  /** Rozdziały otwarte przez rodzica poza kolejnością. */
  odblokowane: number[];
  /** Piosenki zatwierdzone przez rodzica na tym tablecie: id i skrót treści, którą odsłuchał. */
  zatwierdzone: Record<string, string>;
  /** Miejsce, w którym dziecko skończyło czytać. */
  ostatnio: { rozdzial: number; strona: number };
}

export const DOMYSLNE: Dane = { ukonczone: [], odblokowane: [], zatwierdzone: {}, ostatnio: { rozdzial: 1, strona: 0 } };

export function wczytaj(magazyn: Pick<Storage, "getItem"> = localStorage): Dane {
  try {
    return z(JSON.parse(magazyn.getItem(KLUCZ) ?? "{}"));
  } catch {
    return structuredClone(DOMYSLNE);
  }
}

/** Z dowolnego obiektu bierze tylko poprawne pola. */
export function z(d: unknown): Dane {
  const w = structuredClone(DOMYSLNE);
  const o = (typeof d === "object" && d !== null ? d : {}) as Partial<Dane>;
  const numery = (x: unknown) => (Array.isArray(x) ? x.filter((n): n is number => Number.isInteger(n)) : []);
  w.ukonczone = numery(o.ukonczone);
  w.odblokowane = numery(o.odblokowane);
  if (typeof o.zatwierdzone === "object" && o.zatwierdzone !== null)
    w.zatwierdzone = Object.fromEntries(Object.entries(o.zatwierdzone).filter((x) => typeof x[1] === "string"));
  if (Number.isInteger(o.ostatnio?.rozdzial) && Number.isInteger(o.ostatnio?.strona)) w.ostatnio = { ...o.ostatnio! };
  return w;
}

export function zapisz(dane: Dane, magazyn: Pick<Storage, "setItem"> = localStorage) {
  magazyn.setItem(KLUCZ, JSON.stringify(dane));
}

export const eksport = (dane: Dane) => JSON.stringify({ aplikacja: "gitara", wersjaEksportu: 1, ...dane }, null, 2);

/** Zwraca dane z pliku albo null, gdy to nie jest plik tej aplikacji. */
export function importuj(tekst: string): Dane | null {
  try {
    const o = JSON.parse(tekst) as { aplikacja?: string };
    return o.aplikacja === "gitara" ? z(o) : null;
  } catch {
    return null;
  }
}

/** Rozdział jest otwarty, gdy jest pierwszy, poprzedni jest ukończony albo otworzył go rodzic. */
export const otwarty = (dane: Dane, nr: number) =>
  nr === 1 || dane.ukonczone.includes(nr - 1) || dane.ukonczone.includes(nr) || dane.odblokowane.includes(nr);
