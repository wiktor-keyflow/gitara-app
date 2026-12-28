// Wszystkie pliki z folderu piosenki trafiają do aplikacji same, bez zmian w kodzie.
import type { Dane } from "./dane.ts";
import { skrot, type Piosenka } from "./piosenka.ts";

const pliki = import.meta.glob<Piosenka>("../piosenki/*.json", { eager: true, import: "default" });

/** Im mniej zmian akordu lub nut, tym wcześniej na liście. */
const dlugoscListy = (p: Piosenka) => p.akordy.length || p.melodia.length;

export const PIOSENKI: Piosenka[] = Object.values(pliki).sort((a, b) => a.poziom - b.poziom || dlugoscListy(a) - dlugoscListy(b));

/** Dziecko widzi piosenkę dopiero, gdy rodzic ją zatwierdzi (w pliku albo na tablecie). */
export const widoczna = (dane: Dane, p: Piosenka) => p.status === "zatwierdzona" || dane.zatwierdzone[p.id] === skrot(p);
