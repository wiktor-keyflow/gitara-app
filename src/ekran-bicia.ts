// Bicie: strzałki w równym pulsie. Znacznik ręki rusza się cały czas, także gdy nie ma uderzenia.
import { AKORDY } from "./akordy.ts";
import { BICIA } from "./bicia.ts";
import type { Dzwiek } from "./dzwiek.ts";
import { klik, naglowek, przycisk } from "./html.ts";
import { strzalkaWDol } from "./pas.ts";
import { Planista, type Zdarzenie } from "./planista.ts";
import { Silnik } from "./silnik.ts";

const LICZBY = ["raz", "dwa", "trzy", "cztery"];
const KOL = 235;
const X0 = 260;
const TEMPO = { min: 40, max: 120, krok: 5 };

/** Rysunek jednego taktu 4/4. `gra` = ćwierćnuta, która właśnie trwa. */
export function rysunekBicia(nr: number, znaczniki = false): string {
  const uderzenia = BICIA.find((b) => b.nr === nr)!.uderzenia[4]!;
  let s = "";
  if (znaczniki) {
    for (let i = 0; i < 6; i++) s += `<path d="M20 ${150 + i * 20}H190" stroke="#77716a" stroke-width="${6 - i * 0.8}"/>`;
    s += `<circle class="reka" cx="105" cy="90" r="30" fill="#e8a33d" stroke="#5b3a26" stroke-width="5"/><text x="105" y="390" text-anchor="middle" font-size="26" font-weight="700" fill="#666">ręka</text>`;
  }
  LICZBY.forEach((l, i) => {
    const x = X0 + i * KOL + 50;
    s += `<rect class="pole" data-i="${i}" x="${x - 60}" y="60" width="120" height="260" rx="22" fill="#f3e6d0"/>`;
    if (uderzenia.includes(i)) s += strzalkaWDol(x, 100, 180);
    else s += `<circle class="nad" cx="${x}" cy="190" r="9" fill="#a89f8f"/>`;
    s += `<text x="${x}" y="375" text-anchor="middle" font-size="42" font-weight="700" fill="#222">${l}</text><text x="${x + KOL / 2}" y="375" text-anchor="middle" font-size="34" fill="#888">i</text>`;
  });
  return `<svg class="rysunek" viewBox="${znaczniki ? "0 40 1220 360" : "230 40 990 360"}" role="img" aria-label="Bicie: uderzenia w dół na ${uderzenia.map((u) => LICZBY[u]).join(", ")}">${s}</svg>`;
}

/** Zwraca funkcję sprzątającą: zatrzymuje granie. */
export function pokazBicie(cel: HTMLElement, o: { dzwiek: Dzwiek; nr: number; chwyt: string; wroc: () => void }): () => void {
  const { dzwiek } = o;
  const akord = AKORDY.find((a) => a.id === o.chwyt)!;
  let nr = o.nr;
  let tempo = 50;
  type Co = "akord" | "raz" | "stuk";
  let zdarzenia: Zdarzenie<Co>[] = [];
  // Silnik liczy w tempie 60, a prawdziwe tempo ustawia mnożnik.
  const silnik = new Silnik({ tempo: 60, licznik: 4, przedtakt: 0, dlugosc: 4 }, () => dzwiek.teraz);
  silnik.ustawPetle({ od: 0, do: 4 });
  silnik.ustawTempo(tempo / 60);
  const planista = new Planista<Co>(silnik, () => dzwiek.teraz, {
    graj: (co, kiedy) => (co === "akord" ? dzwiek.akord(akord.midi, kiedy, 0.4) : dzwiek.stuk(kiedy, co === "raz")),
    stuk: (kiedy, pierwszy) => dzwiek.stuk(kiedy, pierwszy),
    cisza: () => dzwiek.cisza(),
  });

  cel.innerHTML = `<main class="bicie">${naglowek("Bicie", `<span class="numer">Akord: ${akord.nazwa}${akord.rodzaj === "maly" ? " mały, struny 3-2-1" : ""}</span>`)}
    <nav>${BICIA.map((b) => przycisk(`b-${b.nr}`, b.nazwa, b.nazwa)).join("")}</nav>
    <div class="obraz"></div>
    <footer>${przycisk("p-wolniej", "Wolniej", "− wolniej")}<span class="tempo"></span>${przycisk("p-szybciej", "Szybciej", "+ szybciej")}${przycisk("p-graj glowny", "Graj", "▶ Graj")}</footer></main>`;
  const el = (k: string) => cel.querySelector<HTMLElement>(k)!;

  function uloz() {
    const u = BICIA.find((b) => b.nr === nr)!.uderzenia[4]!;
    zdarzenia = [0, 1, 2, 3].flatMap((i): Zdarzenie<Co>[] => [{ start: i, co: i === 0 ? "raz" : "stuk" }, ...(u.includes(i) ? [{ start: i, co: "akord" as const }] : [])]);
    el(".obraz").innerHTML = rysunekBicia(nr, true);
    for (const b of BICIA) el(`.b-${b.nr}`).setAttribute("aria-pressed", String(b.nr === nr));
  }
  function ustawTempo(t: number) {
    tempo = Math.min(TEMPO.max, Math.max(TEMPO.min, t));
    silnik.ustawTempo(tempo / 60);
    el(".tempo").textContent = `tempo ${tempo}`;
  }

  let klatka = 0;
  const rysuj = () => {
    const stan = silnik.stan;
    const gra = stan === "gra";
    const poz = silnik.pozycja;
    // Na liczbę ręka mija struny w dół, na "i" wraca w górę.
    const y = gra ? 200 + 95 * Math.sin(2 * Math.PI * poz) : 105;
    el(".reka").setAttribute("cy", y.toFixed(1));
    cel.querySelectorAll<SVGElement>(".pole").forEach((p) => p.setAttribute("fill", gra && Number(p.dataset.i) === Math.floor(poz) ? "#ffd43b" : "#f3e6d0"));
    const napis = stan === "odliczanie" ? `Przygotuj się: ${silnik.odliczanie}` : gra ? "⏸ Pauza" : "▶ Graj";
    if (el(".p-graj").textContent !== napis) el(".p-graj").textContent = napis;
    klatka = requestAnimationFrame(rysuj);
  };

  klik(cel, ".p-wroc", o.wroc);
  for (const b of BICIA) klik(cel, `.b-${b.nr}`, () => ((nr = b.nr), uloz()));
  klik(cel, ".p-wolniej", () => ustawTempo(tempo - TEMPO.krok));
  klik(cel, ".p-szybciej", () => ustawTempo(tempo + TEMPO.krok));
  klik(cel, ".p-graj", () => {
    if (silnik.stan === "gra" || silnik.stan === "odliczanie") {
      silnik.pauza();
      silnik.odPoczatku();
    } else {
      dzwiek.obudz();
      silnik.graj();
    }
  });
  uloz();
  ustawTempo(tempo);
  rysuj();
  const licznik = window.setInterval(() => planista.krok(zdarzenia), 40);
  const widocznosc = () => {
    if (document.hidden) silnik.pauza();
  };
  document.addEventListener("visibilitychange", widocznosc);
  return () => {
    cancelAnimationFrame(klatka);
    clearInterval(licznik);
    document.removeEventListener("visibilitychange", widocznosc);
    dzwiek.cisza();
  };
}
