// Wymiary w milimetrach. Układ: x wzdłuż gryfu (0 = siodełko, rośnie w stronę pudła),
// y w poprzek (struna 6 ma y ujemne, struna 1 dodatnie), z od podstrunnicy w stronę patrzącego z przodu.

export const GITARA = { menzura: 630, siodelko: 48, przyPudle: 58, gruboscGryfu: 22, prog: 1 };

/** Od nadgarstka do czubka palca środkowego. Założenie do czasu pomiaru dłoni dziecka. */
export const DLON_MM = 150;

/** Gdzie między progami naciska opuszka: 0 = poprzedni próg, 1 = próg, przy którym naciskamy. */
export const MIEJSCE_W_PROGU = 0.8;

export const xProgu = (n: number) => GITARA.menzura * (1 - 2 ** (-n / 12));
export const xOpuszki = (prog: number, miejsce = MIEJSCE_W_PROGU) =>
  xProgu(prog - 1) + (xProgu(prog) - xProgu(prog - 1)) * miejsce;

/** Połowa szerokości gryfu w danym miejscu (gryf rozszerza się do 12. progu). */
export const polSzerokosci = (x: number) =>
  (GITARA.siodelko + ((GITARA.przyPudle - GITARA.siodelko) * Math.min(GITARA.menzura, Math.max(0, x))) / (GITARA.menzura / 2)) / 2;

/** Położenie struny w poprzek gryfu; indeks 0 = struna 6, 5 = struna 1. */
export const yStruny = (indeks: number, x: number) => (indeks / 5 - 0.5) * 2 * (polSzerokosci(x) - 3.5);

export const zStrunyPustej = (x: number) => 2 + x * 0.006;
export const zStrunyNacisnietej = GITARA.prog + 0.4;

/** Odległość punktu od gryfu: płaska podstrunnica i zaokrąglony tył. Ujemna = w środku. */
export function odGryfu(x: number, y: number, z: number): number {
  const w = polSzerokosci(x);
  if (z >= 0) return Math.hypot(Math.max(Math.abs(y) - w, 0), z);
  const t = GITARA.gruboscGryfu;
  const k = Math.hypot(y / w, z / t);
  const g = Math.hypot(y / (w * w), z / (t * t));
  return g < 1e-9 ? -t : (k * (k - 1)) / g;
}
