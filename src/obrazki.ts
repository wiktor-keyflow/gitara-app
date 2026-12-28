// Płaskie ilustracje SVG. Gitara widziana od przodu: główka po prawej, struna 6 u góry.
import { AKORDY } from "./akordy.ts";
import { uderzenia } from "./bicia.ts";
import { diagram, KOLORY_PALCOW, NAZWY_PALCOW } from "./diagram.ts";
import { rysunekBicia } from "./ekran-bicia.ts";
import { pasAkordow, pasTabulatury, SZEROKOSC, WYSOKOSC } from "./pas.ts";
import { wiersze } from "./piosenka.ts";
import { PIOSENKI } from "./spis-piosenek.ts";

const DREWNO = "#d99a54", CIEMNE = "#5b3a26", JASNE = "#f0c88a", STRUNA = "#77716a", AKCENT = "#d6336c";

const svg = (tresc: string, opis: string, box = "0 0 800 450") => `<svg class="rysunek" viewBox="${box}" role="img" aria-label="${opis}">${tresc}</svg>`;
const napis = (x: number, y: number, t: string, rozmiar = 28, kolor = "#222", kotwica = "middle") =>
  `<text x="${x}" y="${y}" font-size="${rozmiar}" font-weight="700" fill="${kolor}" text-anchor="${kotwica}">${t}</text>`;
const linia = (x1: number, y1: number, x2: number, y2: number, kolor: string, grubosc: number, dodatkowe = "") =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${kolor}" stroke-width="${grubosc}" fill="none" stroke-linecap="round" ${dodatkowe}/>`;
const kolo = (x: number, y: number, r: number, wypelnienie: string, obrys = "none", grubosc = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${wypelnienie}" stroke="${obrys}" stroke-width="${grubosc}"/>`;
const strzalka = (x1: number, y1: number, x2: number, y2: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const g = (o: number) => `${x2 - 22 * Math.cos(a + o)},${y2 - 22 * Math.sin(a + o)}`;
  return linia(x1, y1, x2, y2, AKCENT, 7) + `<polygon points="${x2},${y2} ${g(0.5)} ${g(-0.5)}" fill="${AKCENT}"/>`;
};

/** Sama gitara: pudło po lewej, główka po prawej, w układzie 800 x 300. */
function gitaraKsztalt(czesc?: "pudlo" | "gryf" | "glowka" | "mostek"): string {
  const k = (n: string, zwykly: string) => (czesc === n ? AKCENT : zwykly);
  let s = `<path d="M30 150C30 60 80 40 140 40C200 40 215 82 250 82C285 82 290 70 330 74C385 80 400 115 400 150C400 185 385 220 330 226C290 230 285 218 250 218C215 218 200 260 140 260C80 260 30 240 30 150Z" fill="${k("pudlo", DREWNO)}" stroke="${CIEMNE}" stroke-width="6"/>`;
  s += kolo(290, 150, 38, "#2b1a10", JASNE, 8);
  s += `<rect x="330" y="128" width="330" height="44" fill="${k("gryf", CIEMNE)}"/>`;
  for (let i = 1; i <= 12; i++) {
    const x = 660 - 420 * (1 - 2 ** (-i / 12));
    if (x > 332) s += linia(x, 129, x, 171, "#d8d8d8", 3);
  }
  s += `<path d="M660 128L760 116C775 116 780 125 780 150C780 175 775 184 760 184L660 172Z" fill="${k("glowka", DREWNO)}" stroke="${CIEMNE}" stroke-width="5"/>`;
  for (const x of [682, 714, 746]) s += kolo(x, 106, 9, "#eee", CIEMNE, 3) + kolo(x, 194, 9, "#eee", CIEMNE, 3);
  s += `<rect x="128" y="112" width="24" height="76" rx="6" fill="${k("mostek", CIEMNE)}"/>`;
  for (let i = 0; i < 6; i++) s += linia(140, 133 + i * 6.8, 662, 133 + i * 6.8, "#fff", 2.2 - i * 0.25);
  return s;
}

function gitara(czesc?: "pudlo" | "gryf" | "glowka" | "mostek"): string {
  const opisy = `${linia(160, 330, 160, 290, "#888", 3)}${napis(160, 365, "pudło", 34)}
    ${linia(510, 250, 510, 305, "#888", 3)}${napis(510, 340, "gryf", 34)}
    ${linia(725, 120, 725, 90, "#888", 3)}${napis(725, 75, "główka", 34)}
    ${czesc === "mostek" ? linia(140, 182, 140, 90, "#888", 3) + napis(140, 70, "mostek", 34) + linia(290, 205, 290, 90, "#888", 3) + napis(290, 70, "otwór", 34) : ""}`;
  return svg(`<g transform="translate(0 50)">${gitaraKsztalt(czesc)}</g>${opisy}`, "Gitara i jej części", "0 0 800 420");
}

/** Główka od przodu, z siodełkiem na dole. Klucz struny `wyroznij` świeci. */
export function klucze(wyroznij?: number): string {
  const miejsca: Record<number, [number, number]> = { 6: [-1, 0], 5: [-1, 1], 4: [-1, 2], 1: [1, 0], 2: [1, 1], 3: [1, 2] };
  let s = `<path d="M300 390L285 90C285 55 320 30 400 30C480 30 515 55 515 90L500 390Z" fill="${DREWNO}" stroke="${CIEMNE}" stroke-width="7"/>`;
  s += `<rect x="300" y="390" width="200" height="60" fill="${CIEMNE}"/><rect x="298" y="384" width="204" height="12" fill="#eee8d8"/>`;
  for (const [nr, [strona, i]] of Object.entries(miejsca)) {
    const n = Number(nr);
    const y = 300 - i * 90;
    const x = 400 + strona * 68;
    const dol = 325 + (6 - n) * 30;
    const aktywny = n === wyroznij;
    s += linia(dol, 450, x, y, aktywny ? AKCENT : STRUNA, aktywny ? 7 : 1.5 + n * 0.55);
    s += linia(x, y, 400 + strona * 160, y, CIEMNE, 8) + kolo(x, y, 14, "#eee8d8", CIEMNE, 4);
    s += `<ellipse cx="${400 + strona * 180}" cy="${y}" rx="34" ry="28" fill="${aktywny ? AKCENT : "#eee"}" stroke="${CIEMNE}" stroke-width="5"/>`;
    s += napis(400 + strona * 180, y + 11, nr, 32, aktywny ? "#fff" : "#222");
  }
  s += napis(90, 415, "od przodu", 26, "#666");
  return svg(s, wyroznij ? `Główka gitary, klucz struny ${wyroznij}` : "Główka gitary z sześcioma kluczami");
}

function gryfProgi(): string {
  let s = `<rect x="40" y="110" width="720" height="240" fill="${CIEMNE}"/>`;
  const progi = [700, 505, 320, 145];
  s += `<rect x="700" y="100" width="18" height="260" fill="#eee8d8"/>`;
  for (let i = 0; i < 6; i++) s += linia(40, 130 + i * 40, 760, 130 + i * 40, "#f4f1ea", 2 + (5 - i) * 0.6);
  for (let i = 1; i <= 3; i++) {
    const x = progi[i]!;
    s += `<rect x="${x - 5}" y="110" width="10" height="240" fill="#d8d8d8"/>`;
    s += kolo((x + progi[i - 1]!) / 2, 395, 28, "#222") + napis((x + progi[i - 1]!) / 2, 406, String(i), 32, "#fff");
  }
  return svg(s + napis(700, 75, "główka →", 26, "#666", "end") + napis(400, 75, "progi", 34), "Gryf z pierwszym, drugim i trzecim progiem");
}

/** Gryf pionowy, jak na diagramie: struna 6 po lewej. */
function strunyNumery(): string {
  let s = `<rect x="230" y="50" width="340" height="340" fill="#f3e6d0"/><rect x="220" y="36" width="360" height="16" fill="#222"/>`;
  for (let i = 0; i < 6; i++) {
    const x = 255 + i * 58;
    s += linia(x, 52, x, 385, "#444", 1.5 + (5 - i) * 1.5);
    s += kolo(x, 420, 24, i === 0 || i === 5 ? AKCENT : "#222") + napis(x, 430, String(6 - i), 28, "#fff");
  }
  return svg(s + napis(130, 215, "najgrubsza", 26, "#222") + napis(680, 215, "najcieńsza", 26, "#222"), "Sześć strun z numerami");
}

function strunySufit(): string {
  let s = `<rect x="80" y="120" width="640" height="210" fill="${CIEMNE}"/>`;
  for (let i = 0; i < 6; i++) {
    const y = 140 + i * 34;
    s += linia(80, y, 720, y, "#f4f1ea", 1.5 + (5 - i) * 1.1);
    s += kolo(48, y, 16, "#222") + napis(48, y + 7, String(6 - i), 20, "#fff");
  }
  return svg(s + napis(400, 55, "↑ sufit", 36) + napis(400, 410, "↓ podłoga", 36) + napis(720, 90, "główka →", 26, "#666", "end"), "Struna 6 jest u góry, struna 1 u dołu");
}

const czlowiek = (x: number) =>
  `${kolo(x, 80, 46, "#f2c59b")}<path d="M${x - 48} 66C${x - 40} 16 ${x + 40} 16 ${x + 48} 66C${x + 20} 46 ${x - 20} 46 ${x - 48} 66Z" fill="#6b4226"/>`;
const koszulka = "#4a7fb5", spodnie = "#44546a", skora = "#f2c59b";

function postawaPrzod(): string {
  let s = `<rect x="250" y="285" width="300" height="18" fill="${CIEMNE}"/>${linia(268, 303, 268, 430, CIEMNE, 14)}${linia(532, 303, 532, 430, CIEMNE, 14)}`;
  s += `<path d="M340 140H460L475 290H325Z" fill="${koszulka}"/>` + czlowiek(400);
  s += linia(360, 285, 335, 340, spodnie, 40) + linia(440, 285, 465, 340, spodnie, 40) + linia(335, 340, 335, 420, spodnie, 34) + linia(465, 340, 465, 420, spodnie, 34);
  s += linia(318, 430, 345, 430, "#222", 22) + linia(455, 430, 482, 430, "#222", 22);
  s += `<g transform="translate(232 188) rotate(-11 160 60) scale(0.52)">${gitaraKsztalt()}</g>`;
  s += linia(345, 160, 290, 215, koszulka, 32) + linia(290, 215, 350, 248, skora, 24);
  s += linia(455, 160, 540, 235, koszulka, 30) + linia(540, 235, 528, 205, skora, 22);
  s += linia(150, 430, 650, 430, "#999", 4);
  return svg(s, "Dziecko siedzi prosto na krześle z gitarą, widok od przodu");
}

function postawaBok(): string {
  const osoba = (x: number, dobrze: boolean) => {
    let s = linia(x - 90, 285, x + 30, 285, CIEMNE, 16) + linia(x - 80, 290, x - 80, 420, CIEMNE, 12) + linia(x + 15, 290, x + 15, 420, CIEMNE, 12);
    s += linia(x - 30, 270, dobrze ? x - 30 : x + 5, 150, koszulka, 58);
    s += czlowiek(dobrze ? x - 18 : x + 45);
    s += linia(x - 30, 275, x + 75, 278, spodnie, 36) + linia(x + 75, 278, x + 75, 415, spodnie, 30) + linia(x + 70, 425, x + 105, 425, "#222", 18);
    const kat = dobrze ? 0 : -28;
    s += `<g transform="rotate(${kat} ${x + 30} 260)"><rect x="${x + 12}" y="165" width="34" height="100" rx="14" fill="${DREWNO}" stroke="${CIEMNE}" stroke-width="5"/></g>`;
    s += dobrze ? kolo(x + 130, 80, 34, "#2a9d4a") + napis(x + 130, 93, "✓", 40, "#fff") : kolo(x + 130, 80, 34, "#c92a2a") + napis(x + 130, 93, "✕", 40, "#fff");
    return s;
  };
  return svg(osoba(190, true) + osoba(560, false) + linia(20, 435, 780, 435, "#999", 4), "Z boku: gitara stoi pionowo, a nie przechylona do góry");
}

function rekaPrawa(): string {
  let s = `<g transform="translate(0 40) scale(1.25)">${gitaraKsztalt()}</g>`;
  s += linia(100, 40, 250, 120, koszulka, 62) + linia(250, 120, 362, 205, skora, 44) + kolo(365, 212, 34, skora);
  s += napis(330, 45, "przedramię na brzegu pudła", 30, "#222", "start") + strzalka(345, 60, 255, 100);
  s += napis(520, 420, "dłoń nad otworem", 30, "#222", "start") + strzalka(510, 410, 400, 250);
  return svg(s, "Prawe przedramię leży na pudle, dłoń jest nad otworem", "0 0 1000 450");
}

/** Przekrój gryfu z boku: struny z przodu, kciuk z tyłu, wolne miejsce przy dłoni. */
function gryfKciuk(): string {
  let s = `<path d="M270 70V370C500 370 570 300 570 220C570 140 500 70 270 70Z" fill="${DREWNO}" stroke="${CIEMNE}" stroke-width="7"/>`;
  s += `<rect x="240" y="70" width="34" height="300" fill="${CIEMNE}"/>`;
  for (let i = 0; i < 6; i++) s += kolo(228, 95 + i * 50, 3 + (5 - i) * 0.9, STRUNA);
  s += kolo(604, 220, 46, "#2b8a3e") + napis(604, 232, "kciuk", 28, "#fff");
  s += strzalka(720, 130, 640, 190) + napis(700, 110, "z tyłu", 34, "#222", "middle");
  s += napis(120, 230, "struny", 34) + napis(420, 232, "gryf", 40, "#fff");
  return svg(s, "Przekrój gryfu: kciuk z tyłu, struny z przodu");
}

function palce(): string {
  const s = NAZWY_PALCOW.map((n, i) => {
    const x = 110 + i * 193;
    return kolo(x, 200, 80, KOLORY_PALCOW[i]!) + napis(x, 232, String(i + 1), 90, "#fff") + napis(x, 340, n, 34);
  }).join("");
  return svg(s + napis(400, 60, "lewa ręka", 34, "#666"), "Palce lewej ręki: 1 wskazujący, 2 środkowy, 3 serdeczny, 4 mały");
}

/** Skala stroika ze wskazówką; `centy` = null chowa wskazówkę. */
export function tarcza(centy: number | null, dobrze = false): string {
  const kat = Math.max(-60, Math.min(60, (centy ?? 0) * 1.2));
  let s = `<path d="M80 330A340 340 0 0 1 720 330" fill="none" stroke="#ddd3c0" stroke-width="28"/>`;
  s += `<path d="M370 66A340 340 0 0 1 430 66" fill="none" stroke="#2b8a3e" stroke-width="28"/>`;
  s += napis(120, 395, "za nisko", 30, "#666") + napis(680, 395, "za wysoko", 30, "#666");
  if (centy !== null) s += `<g class="wskazowka" transform="rotate(${kat} 400 400)">${linia(400, 400, 400, 90, dobrze ? "#2b8a3e" : AKCENT, 14)}</g>`;
  s += kolo(400, 400, 28, "#222");
  return svg(s, "Wskazówka stroika", "0 0 800 440");
}

/** Struny widziane od przodu (6 u góry); strzałka przechodzi przez struny od `od` do `doStruny`. */
function szarpniecie(od: number, doStruny: number): string {
  const y = (st: number) => 110 + (6 - st) * 46;
  let s = `<circle cx="400" cy="225" r="205" fill="#2b1a10" stroke="${JASNE}" stroke-width="16"/>`;
  for (let st = 6; st >= 1; st--) {
    const gra = st <= od && st >= doStruny;
    s += linia(70, y(st), 780, y(st), gra ? AKCENT : "#cfc8bb", 2.5 + st * 1.1) + kolo(36, y(st), 20, gra ? AKCENT : "#222") + napis(36, y(st) + 9, String(st), 26, "#fff");
  }
  s += `<g>${strzalka(400, y(od) - 62, 400, y(doStruny) + 50)}</g>`;
  return svg(s + napis(700, 45, "↑ sufit", 26, "#666") + napis(700, 440, "↓ podłoga", 26, "#666"), od === doStruny ? `Kciuk trąca strunę ${od} w dół` : `Uderzenie w dół przez struny ${od} do ${doStruny}`);
}

function puls(): string {
  const s = ["raz", "dwa", "trzy", "cztery"].map((l, i) => kolo(115 + i * 190, 190, 62, i ? "#1766b8" : AKCENT) + napis(115 + i * 190, 212, String(i + 1), 62, "#fff") + napis(115 + i * 190, 320, l, 38)).join("");
  return svg(linia(40, 190, 760, 190, "#ddd3c0", 10) + s, "Cztery równe uderzenia: raz, dwa, trzy, cztery");
}

/** Dwa progi w pionie, główka u góry. Palec tuż przed kreską jest dobrze. */
function nacisk(zle: "na kresce" | "za daleko"): string {
  const pole = (x: number, dobrze: boolean, y: number, opis: string) => {
    let s = `<rect x="${x - 90}" y="70" width="180" height="300" fill="#f3e6d0"/><rect x="${x - 96}" y="58" width="192" height="14" fill="#222"/>`;
    for (const k of [-60, 0, 60]) s += linia(x + k, 72, x + k, 370, "#444", 4);
    s += `<rect x="${x - 90}" y="262" width="180" height="14" fill="#8d8d8d"/>` + kolo(x, y, 30, KOLORY_PALCOW[0]) + napis(x, y + 13, "1", 38, "#fff");
    s += kolo(x + 150, 110, 32, dobrze ? "#2a9d4a" : "#c92a2a") + napis(x + 150, 124, dobrze ? "✓" : "✕", 40, "#fff");
    return s + napis(x, 418, opis, 30);
  };
  return svg(napis(400, 40, "główka ↑", 26, "#666") + pole(200, true, 226, "tuż przed kreską") + pole(570, false, zle === "na kresce" ? 269 : 110, zle), `Dobrze: palec tuż przed kreską. Źle: palec ${zle}`);
}

/** Struny w przekroju: czubek dotyka jednej, płaski palec kilku. */
function czubek(): string {
  const pole = (x: number, dobrze: boolean) => {
    const c = KOLORY_PALCOW[0];
    let s = dobrze ? `<path d="M${x - 34} 90V235A34 34 0 0 0 ${x + 34} 235V90Z" fill="${c}"/>` : `<rect x="${x - 130}" y="201" width="260" height="68" rx="34" fill="${c}"/>`;
    s += napis(x, dobrze ? 180 : 249, "1", 44, "#fff") + `<rect x="${x - 160}" y="292" width="320" height="50" rx="8" fill="${CIEMNE}"/>`;
    for (const k of [-90, 0, 90]) s += kolo(x + k, 281, 11, (dobrze ? k === 0 : true) ? AKCENT : STRUNA);
    s += kolo(x + 125, 90, 34, dobrze ? "#2a9d4a" : "#c92a2a") + napis(x + 125, 104, dobrze ? "✓" : "✕", 40, "#fff");
    return s + napis(x, 400, dobrze ? "czubek: jedna struna" : "płasko: trzy struny", 30);
  };
  return svg(pole(200, true) + pole(600, false), "Czubek palca dotyka jednej struny, płaski palec dotyka trzech");
}

const DZWIEKI: Record<string, [midi: number, struna: number, prog: number, palec: number | null]> = {
  h: [59, 2, 0, null], c: [60, 2, 1, 1], d: [62, 2, 3, 3], e: [64, 1, 0, null], f: [65, 1, 1, 1], g: [67, 1, 3, 3],
};
/** Kilka dźwięków w tabulaturze, z nazwami pod spodem. */
function dzwieki(nazwy: string[], opisy = false): string {
  const krok = 520 / nazwy.length;
  const y = (st: number) => 80 + (st - 1) * 42;
  let s = "";
  for (let st = 1; st <= 6; st++) s += linia(100, y(st), 760, y(st), "#a89f8f", 1.5 + st * 0.5) + napis(60, y(st) + 10, String(st), 28, "#777");
  nazwy.forEach((n, i) => {
    const [, struna, prog, palec] = DZWIEKI[n]!;
    const x = 160 + krok * (i + 0.5);
    s += kolo(x, y(struna), 28, palec ? KOLORY_PALCOW[palec - 1]! : "#fff", palec ? "none" : "#222", palec ? 0 : 4) + napis(x, y(struna) + 13, String(prog), 38, palec ? "#fff" : "#222");
    s += napis(x, 358, n, 48) + napis(x, 400, palec ? `palec ${palec}` : "pusta", 26, "#666");
  });
  if (opisy) s += napis(60, 40, "struna", 26, "#666") + napis(500, 40, "liczba = próg", 28, "#666");
  return svg(s, `Tabulatura: ${nazwy.map((n) => `${n} to struna ${DZWIEKI[n]![1]}, próg ${DZWIEKI[n]![2]}`).join("; ")}`, "20 0 760 420");
}

/** Gryf od przodu obrócony do pionu staje się diagramem. */
function obrot(): string {
  let s = `<rect x="40" y="160" width="270" height="130" fill="#f3e6d0"/><rect x="306" y="156" width="10" height="138" fill="#222"/><path d="M316 160L400 146V304L316 290Z" fill="${DREWNO}" stroke="${CIEMNE}" stroke-width="4"/>`;
  for (const x of [226, 146, 66]) s += linia(x, 160, x, 290, "#8d8d8d", 4);
  // Struna 6 u góry; po obrocie w lewo trafia na lewą stronę.
  for (let i = 0; i < 6; i++) s += linia(40, 170 + i * 22, 306, 170 + i * 22, "#444", 4 - i * 0.5);
  s += kolo(246, 170 + 4 * 22, 13, KOLORY_PALCOW[0]) + napis(246, 170 + 4 * 22 + 7, "1", 18, "#fff") + napis(358, 233, "główka", 20, "#fff");
  s += `<path d="M420 330C480 330 500 290 500 240" fill="none" stroke="${AKCENT}" stroke-width="8" stroke-linecap="round"/><polygon points="500,212 482,246 518,246" fill="${AKCENT}"/>`;
  s += `<path d="M592 92L578 22H732L718 92Z" fill="${DREWNO}" stroke="${CIEMNE}" stroke-width="4"/>` + napis(655, 64, "główka", 24, "#fff");
  s += `<rect x="590" y="100" width="130" height="270" fill="#f3e6d0"/><rect x="586" y="92" width="138" height="10" fill="#222"/>`;
  for (const y of [180, 260, 340]) s += linia(590, y, 720, y, "#8d8d8d", 4);
  for (let i = 0; i < 6; i++) s += linia(600 + i * 22, 102, 600 + i * 22, 370, "#444", 4 - i * 0.5) + napis(600 + i * 22, 396, String(6 - i), 18, "#666");
  s += kolo(600 + 4 * 22, 160, 13, KOLORY_PALCOW[0]) + napis(600 + 4 * 22, 167, "1", 18, "#fff");
  return svg(s + napis(200, 100, "gitara od przodu", 28) + napis(655, 432, "tak wygląda diagram", 28), "Gryf obrócony tak, że główka jest u góry, wygląda jak diagram");
}

const chwyt = (id: string) => AKORDY.find((a) => a.id === id)!;
const wstaw = (d: string, x: number, y: number, w: number, h: number) => d.replace('<svg class="diagram"', `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);

function diagramOpis(): string {
  // Diagram małego C zajmuje 296 x 390, czyli skala 390/408.
  const k = 390 / 408;
  const [dx, dy] = [250, 40];
  const p = (x: number, y: number) => [dx + x * k, dy + y * k] as const;
  const [krzX, krzY] = p(62, 34);
  const [kolX, kolY] = p(62 + 5 * 44, 34);
  const [krX, krY] = p(62 + 4 * 44, 117);
  let s = wstaw(diagram(chwyt("C-maly")), dx, dy, 310 * k, 390);
  s += napis(105, 90, "nie graj", 32) + strzalka(175, 80, krzX - 16, krzY);
  s += napis(690, 90, "pusta struna", 32) + strzalka(585, 80, kolX + 16, kolY);
  s += napis(690, 240, "tu naciśnij", 32) + napis(690, 278, "palcem 1", 32, KOLORY_PALCOW[0]) + strzalka(600, 230, krX + 24, krY + 4);
  return svg(s, "Opis diagramu: krzyżyk, kółko i kropka z numerem palca");
}

const zmiana = (a: string, b: string) =>
  svg(`${wstaw(diagram(chwyt(a)), 60, 50, 290, 390)}${wstaw(diagram(chwyt(b)), 450, 50, 290, 390)}${napis(215, 38, chwyt(a).nazwa, 42, "#c2255c")}${napis(605, 38, chwyt(b).nazwa, 42, "#c2255c")}${strzalka(355, 245, 445, 245)}`, `Zmiana chwytu z ${chwyt(a).nazwa} na ${chwyt(b).nazwa}`);

function takty(): string {
  let s = "";
  for (let t = 0; t < 2; t++) {
    s += `<rect x="${30 + t * 380}" y="110" width="360" height="220" rx="20" fill="#f3e6d0"/>` + napis(210 + t * 380, 390, `takt ${t + 1}`, 34, "#666");
    for (let i = 0; i < 3; i++) s += kolo(90 + t * 380 + i * 120, 220, i ? 40 : 52, i ? "#1766b8" : AKCENT) + napis(90 + t * 380 + i * 120, 236, String(i + 1), 46, "#fff");
  }
  return svg(s + napis(90, 80, "raz", 34, AKCENT) + napis(470, 80, "raz", 34, AKCENT), "Dwa takty, w każdym trzy liczby");
}

/** Początek piosenki tak, jak wygląda na ekranie Piosenka. */
function fragment(id: string): string {
  const p = PIOSENKI.find((x) => x.id === id)!;
  const h = WYSOKOSC[p.rodzaj] + 16;
  const ile = p.rodzaj === "akordy" ? 4 : 2;
  const s = wiersze(p).slice(0, ile).map((w, i) => `<g transform="translate(0 ${i * h})">${p.rodzaj === "akordy" ? pasAkordow(p, w, uderzenia(p, 1)) : pasTabulatury(p, w)}</g>`).join("");
  return svg(s, `Początek piosenki ${p.tytul}`, `0 0 ${SZEROKOSC} ${ile * h}`);
}

export function obrazek(nazwa: string): string {
  const [, rodzaj, reszta] = /^(chwyt|zmiana|bicie|dzwieki|spiewnik|melodia)-(.+)$/.exec(nazwa) ?? [];
  if (rodzaj === "chwyt") return diagram(chwyt(reszta!));
  if (rodzaj === "zmiana") {
    const [, a, b] = /^(.+-maly|[^-]+)-(.+-maly|[^-]+)$/.exec(reszta!)!;
    return zmiana(a!, b!);
  }
  if (rodzaj === "bicie") return rysunekBicia(Number(reszta));
  if (rodzaj === "dzwieki") return dzwieki(reszta!.split("-"));
  if (rodzaj === "spiewnik") return fragment(reszta!);
  if (rodzaj === "melodia") return fragment(`wlazl-${reszta}-melodia`);
  switch (nazwa) {
    case "szarpniecie-6": return szarpniecie(6, 6);
    case "szarpniecie-3": return szarpniecie(3, 3);
    case "uderzenie-male": return szarpniecie(3, 1);
    case "puls": return puls();
    case "nacisk": return nacisk("na kresce");
    case "nacisk-brzeczy": return nacisk("za daleko");
    case "czubek": return czubek();
    case "struna-2": return dzwieki(["h", "c", "d"]);
    case "tabulatura": return dzwieki(["e", "c", "d"], true);
    case "obrot": return obrot();
    case "diagram-opis": return diagramOpis();
    case "takty": return takty();
    case "gitara": return gitara();
    case "gitara-gryf": return gitara("gryf");
    case "gitara-pudlo": return gitara("pudlo");
    case "gitara-glowka": return gitara("glowka");
    case "gitara-mostek": return gitara("mostek");
    case "klucze": return klucze(6);
    case "gryf-progi": return gryfProgi();
    case "struny-numery": return strunyNumery();
    case "struny-sufit": return strunySufit();
    case "postawa-przod": return postawaPrzod();
    case "postawa-bok": return postawaBok();
    case "reka-prawa": return rekaPrawa();
    case "gryf-kciuk": return gryfKciuk();
    case "palce": return palce();
    case "stroik": return tarcza(-25);
    case "zawolaj": return svg(`${kolo(400, 190, 150, "#c92a2a")}${napis(400, 240, "!", 180, "#fff")}${napis(400, 410, "Zawołaj tatę", 56)}`, "Zawołaj tatę");
    default: throw new Error(`Nieznany obrazek: ${nazwa}`);
  }
}
