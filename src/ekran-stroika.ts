import { czestotliwosc, type Dzwiek } from "./dzwiek.ts";
import { klik, naglowek, przycisk } from "./html.ts";
import { sluchaj, type Nasluch } from "./mikrofon.ts";
import { klucze, tarcza } from "./obrazki.ts";
import { centy, ocen, SLOWA, STRUNY, Wygladzanie } from "./stroik.ts";

/** Zwraca funkcję sprzątającą: wyłącza mikrofon. */
export function pokazStroik(cel: HTMLElement, o: { dzwiek: Dzwiek; struna: number; wroc: () => void }): () => void {
  let nr = o.struna;
  let nasluch: Nasluch | undefined;
  let koniec = false;
  let proba = 0;
  let cichoDo = 0;
  let wygladzanie = new Wygladzanie();

  cel.innerHTML = `<main class="stroik">${naglowek("Stroik")}
    <div class="struny">${STRUNY.map((s) => przycisk(`struna-${s.nr}`, `Struna ${s.nr}`, `<b>${s.nr}</b>${s.nazwa}`)).join("")}</div>
    <div class="srodek"><div class="tarcza"></div><div class="klucz"></div></div>
    <p class="slowa" role="status"></p>
    ${przycisk("p-wzor", "Posłuchaj, jak ma brzmieć", "🔊 Posłuchaj, jak ma brzmieć")}</main>`;
  const el = (k: string) => cel.querySelector<HTMLElement>(k)!;
  const napisz = (t: string, stan = "") => {
    el(".slowa").textContent = t;
    el(".slowa").dataset.stan = stan;
  };
  let narysowane = "";
  const rysuj = (c: number | null) => {
    const ocena = c === null ? undefined : ocen(c);
    const klucz = `${c === null ? "-" : Math.round(c)}`;
    if (klucz !== narysowane) el(".tarcza").innerHTML = tarcza(c, ocena === "dobrze");
    narysowane = klucz;
    if (ocena) napisz(SLOWA[ocena], ocena);
  };

  function wybierz(n: number) {
    nr = n;
    wygladzanie = new Wygladzanie();
    for (const s of STRUNY) el(`.struna-${s.nr}`).setAttribute("aria-pressed", String(s.nr === nr));
    el(".klucz").innerHTML = klucze(nr);
    narysowane = "";
    rysuj(null);
    if (nasluch) napisz(`Szarpnij strunę ${nr}.`);
  }

  const midi = () => STRUNY.find((s) => s.nr === nr)!.midi;

  async function wlacz() {
    const moja = ++proba;
    napisz("Włączam mikrofon…");
    try {
      const n = await sluchaj(o.dzwiek.obudz(), (hz) => {
        // Aplikacja nie słucha, gdy sama gra.
        if (Date.now() < cichoDo) return;
        rysuj(wygladzanie.dodaj(hz === null ? null : centy(hz, midi())));
      });
      if (koniec || moja !== proba || document.hidden) return n.stop();
      nasluch = n;
      napisz(`Szarpnij strunę ${nr}.`);
    } catch {
      napisz("Nie słyszę. Poproś tatę, żeby włączył mikrofon.");
    }
  }
  const wylacz = () => {
    proba++;
    nasluch?.stop();
    nasluch = undefined;
  };
  const widocznosc = () => (document.hidden ? wylacz() : void wlacz());
  document.addEventListener("visibilitychange", widocznosc);

  klik(cel, ".p-wroc", o.wroc);
  for (const s of STRUNY) klik(cel, `.struna-${s.nr}`, () => wybierz(s.nr));
  klik(cel, ".p-wzor", () => {
    cichoDo = Date.now() + 3000;
    wygladzanie = new Wygladzanie();
    o.dzwiek.cisza();
    o.dzwiek.nuta(midi(), 0, 2.8);
    napisz(`${Math.round(czestotliwosc(midi()))} Hz: tak brzmi struna ${nr}.`);
  });

  wybierz(nr);
  void wlacz();
  return () => {
    koniec = true;
    wylacz();
    o.dzwiek.cisza();
    document.removeEventListener("visibilitychange", widocznosc);
  };
}
