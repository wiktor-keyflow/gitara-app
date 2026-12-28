import "./style.css";
import { AKORDY } from "./akordy.ts";
import { otwarty, wczytaj, zapisz } from "./dane.ts";
import { Dzwiek } from "./dzwiek.ts";
import { pilnujEkranu } from "./ekran.ts";
import { pokazChwyty, pokazKarte } from "./ekran-chwytow.ts";
import { pokazSpis } from "./ekran-spisu.ts";
import { pokazStroik } from "./ekran-stroika.ts";
import { pokazStrone } from "./ekran-strony.ts";
import { ROZDZIALY } from "./rozdzialy.ts";
import { pokazStrefeRodzica } from "./strefa-rodzica.ts";
import { postawStraznika, strzezWstecz } from "./wstecz.ts";

const cel = document.querySelector<HTMLElement>("#app")!;
const dane = wczytaj();
const dzwiek = new Dzwiek();

/** Co ma zrobić "wstecz". Bez tego jesteśmy na spisie treści. */
let wstecz: (() => void) | undefined;
let posprzataj: (() => void) | undefined;

function przejdz(ekran: { wstecz?: () => void; pilnuj?: boolean }) {
  posprzataj?.();
  posprzataj = undefined;
  wstecz = ekran.wstecz;
  if (wstecz) postawStraznika();
  pilnujEkranu(ekran.pilnuj ?? false);
}

function spis() {
  przejdz({});
  pokazSpis(cel, {
    dane,
    czytajDalej,
    rozdzial: (nr) => strona(nr, dane.ostatnio.rozdzial === nr ? dane.ostatnio.strona : 0),
    chwyty,
    stroik: () => stroik(6, spis),
    rodzic: () => {
      przejdz({ wstecz: spis });
      pokazStrefeRodzica(cel, { dane, dzwiek, wroc: spis });
    },
  });
}

function czytajDalej() {
  const { rozdzial, strona: nr } = dane.ostatnio;
  const nastepny = ROZDZIALY.find((r) => r.nr > rozdzial && r.strony.length && otwarty(dane, r.nr));
  if (dane.ukonczone.includes(rozdzial) && nastepny) strona(nastepny.nr, 0);
  else strona(rozdzial, nr);
}

function strona(nr: number, i: number) {
  const rozdzial = ROZDZIALY.find((r) => r.nr === nr && r.strony.length) ?? ROZDZIALY[0]!;
  const n = Math.min(Math.max(0, i), rozdzial.strony.length - 1);
  dane.ostatnio = { rozdzial: rozdzial.nr, strona: n };
  zapisz(dane);
  przejdz({ wstecz: spis, pilnuj: true });
  pokazStrone(cel, {
    rozdzial,
    strona: n,
    idz: (x) => strona(rozdzial.nr, x),
    wroc: spis,
    stroik: (s) => stroik(s, () => strona(rozdzial.nr, n)),
    umiem: () => {
      if (n < rozdzial.strony.length - 1) return strona(rozdzial.nr, n + 1);
      if (!dane.ukonczone.includes(rozdzial.nr)) dane.ukonczone.push(rozdzial.nr);
      dane.ostatnio = { rozdzial: rozdzial.nr, strona: 0 };
      zapisz(dane);
      spis();
    },
  });
}

function chwyty() {
  przejdz({ wstecz: spis });
  const poznane = new Set(ROZDZIALY.filter((r) => dane.ukonczone.includes(r.nr)).flatMap((r) => r.chwyty ?? []));
  pokazChwyty(cel, { poznane, wybierz: karta, wroc: spis });
}

function karta(id: string) {
  przejdz({ wstecz: chwyty, pilnuj: true });
  posprzataj = pokazKarte(cel, { akord: AKORDY.find((a) => a.id === id)!, dzwiek, wroc: chwyty });
}

function stroik(struna: number, wroc: () => void) {
  przejdz({ wstecz: wroc, pilnuj: true });
  posprzataj = pokazStroik(cel, { dzwiek, struna, wroc });
}

document.addEventListener("contextmenu", (e) => e.preventDefault());
strzezWstecz(
  () => wstecz?.(),
  () => wstecz !== undefined,
);
spis();

// Tryb offline tylko w zbudowanej aplikacji.
if (import.meta.env.PROD && "serviceWorker" in navigator) void navigator.serviceWorker.register("./sw.js");
