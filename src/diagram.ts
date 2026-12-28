// Diagram chwytu jak w śpiewnikach: siodełko u góry, struna 6 po lewej, x i kółka nad strunami.
import { kroki, type Akord } from "./akordy.ts";

/** Palce 1-4: niebieski, zielony, pomarańczowy, fioletowy. Numer jest zawsze widoczny. */
export const KOLORY_PALCOW = ["#1766b8", "#1f7f3b", "#c25a00", "#7a3fb5"] as const;
export const NAZWY_PALCOW = ["wskazujący", "środkowy", "serdeczny", "mały"] as const;

const PROGOW = 4;
const LEWA = 62;
const ODSTEP = 44;
const GORA = 66;
const PROG = 76;
const R = 19;

export interface OpcjeDiagramu {
  /** Ile palców już pokazać (tryb "palec po palcu"); bez tego wszystkie. Ostatni jest wyróżniony. */
  ile?: number;
  /** Struna (6-1), która właśnie brzmi. */
  gra?: number;
}

export function diagram(a: Akord, { ile, gra }: OpcjeDiagramu = {}): string {
  const x = (struna: number) => LEWA + (6 - struna) * ODSTEP;
  const y = (prog: number) => GORA + prog * PROG;
  const wszystkie = kroki(a);
  const palce = wszystkie.slice(0, ile ?? wszystkie.length);
  const s: string[] = [];
  const napis = (px: number, py: number, t: string | number, rozmiar: number, kolor: string) =>
    s.push(`<text x="${px}" y="${py}" text-anchor="middle" font-size="${rozmiar}" font-weight="700" fill="${kolor}">${t}</text>`);

  s.push(`<rect x="${x(6)}" y="${GORA}" width="${5 * ODSTEP}" height="${PROGOW * PROG}" fill="#f3e6d0"/>`);
  for (let p = 1; p <= PROGOW; p++) {
    s.push(`<path d="M${x(6)} ${y(p)}H${x(1)}" stroke="#8d8d8d" stroke-width="4"/>`);
    napis(24, y(p) - PROG / 2 + 7, p, 20, "#666");
  }
  s.push(`<rect x="${x(6) - 3}" y="${GORA - 9}" width="${5 * ODSTEP + 6}" height="10" fill="#222"/>`);
  for (let st = 6; st >= 1; st--) {
    s.push(`<path d="M${x(st)} ${GORA}V${y(PROGOW)}" stroke="#444" stroke-width="${1 + st * 0.6}"/>`);
    napis(x(st), y(PROGOW) + 28, st, 20, "#666");
    const p = a.progi[6 - st];
    if (p === null) s.push(`<path d="M${x(st) - 9} 25l18 18m0-18l-18 18" stroke="#222" stroke-width="4" stroke-linecap="round"/>`);
    else if (p === 0) s.push(`<circle cx="${x(st)}" cy="34" r="10" fill="none" stroke="#222" stroke-width="3.5"/>`);
  }
  if (gra) s.push(`<rect class="gra" x="${x(gra) - 9}" y="${GORA}" width="18" height="${PROGOW * PROG}" rx="9" fill="#ffd43b" opacity="0.7"/>`);
  palce.forEach((k, i) => {
    const kolor = KOLORY_PALCOW[k.palec - 1]!;
    // Kropka leży bliżej dolnej kreski, bo palec naciska tuż przed progiem.
    const cy = y(k.prog) - R - 6;
    const [x0, x1] = [x(Math.max(...k.struny)), x(Math.min(...k.struny))];
    const ramka = (o: number, atrybuty: string) => s.push(`<rect x="${x0 - R - o}" y="${cy - R - o}" width="${x1 - x0 + 2 * (R + o)}" height="${2 * (R + o)}" rx="${R + o}" ${atrybuty}/>`);
    if (ile !== undefined && i === palce.length - 1) ramka(5, `fill="none" stroke="${kolor}" stroke-width="4"`);
    ramka(0, `fill="${kolor}"`);
    napis((x0 + x1) / 2, cy + 9, k.palec, 26, "#fff");
  });
  const opis = `Chwyt ${a.nazwa}. ${palce.map((k) => k.opis).join(". ")}`;
  return `<svg class="diagram" viewBox="0 0 310 408" role="img" aria-label="${opis}">${s.join("")}</svg>`;
}
