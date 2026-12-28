import { AKORDY } from "./akordy.ts";
import { biciaDla, uderzenia } from "./bicia.ts";
import { diagram } from "./diagram.ts";
import type { Dzwiek } from "./dzwiek.ts";
import { esc, klik, naglowek, przycisk } from "./html.ts";
import { gryf, pasAkordow, pasTabulatury, skala, SZEROKOSC, WYSOKOSC } from "./pas.ts";
import { dlugosc, metrum, wiersze, type Piosenka } from "./piosenka.ts";
import { Planista, type Zdarzenie } from "./planista.ts";
import { Silnik } from "./silnik.ts";

type Co = { midi: number } | { akord: (number | null)[] } | { stuk: boolean };
const EPS = 1e-6;
const akord = (id: string) => AKORDY.find((a) => a.id === id)!;

/** Zwraca funkcję sprzątającą: zatrzymuje granie. */
export function pokazPiosenke(cel: HTMLElement, o: { piosenka: Piosenka; dzwiek: Dzwiek; tempo?: number; wroc: () => void }): () => void {
  const p = o.piosenka;
  const { dzwiek } = o;
  const zAkordami = p.rodzaj === "akordy";
  const { licznik } = metrum(p.metrum);
  const dl = dlugosc(p);
  const linie = wiersze(p);
  const bicia = biciaDla(p);
  const x = skala(p);
  const wlaczone = { melodia: true, gitara: zAkordami, metronom: false };
  let bicie = 1;
  let fale = uderzenia(p, bicie);

  const silnik = new Silnik({ tempo: p.tempo, licznik, przedtakt: p.przedtakt, dlugosc: dl }, () => dzwiek.teraz);
  silnik.ustawTempo(o.tempo ?? 0.75);
  const planista = new Planista<Co>(silnik, () => dzwiek.teraz, {
    graj: (co, kiedy) => {
      if ("midi" in co) dzwiek.zagraj(co.midi, kiedy, { kanal: "melodia", glosnosc: 0.55 });
      else if ("akord" in co) dzwiek.akord(co.akord, kiedy, p.melodia.length && wlaczone.melodia ? 0.25 : 0.4);
      else dzwiek.stuk(kiedy, co.stuk);
    },
    stuk: (kiedy, pierwszy) => dzwiek.stuk(kiedy, pierwszy),
    cisza: () => dzwiek.cisza(),
  });
  let zdarzenia: Zdarzenie<Co>[] = [];
  const uloz = () => {
    fale = uderzenia(p, bicie);
    zdarzenia = [];
    if (wlaczone.melodia) for (const n of p.melodia) zdarzenia.push({ start: n.start, co: { midi: n.midi } });
    if (wlaczone.gitara) for (const u of fale) zdarzenia.push({ start: u.start, co: { akord: akord(u.chwyt).midi } });
    if (wlaczone.metronom) for (let b = p.przedtakt % 1; b < dl - EPS; b++) zdarzenia.push({ start: b, co: { stuk: Math.abs((b - p.przedtakt) % licznik) < EPS } });
    zdarzenia.sort((a, b) => a.start - b.start);
    narysowane = "";
  };
  let narysowane = "";
  let przygotowane = false;

  cel.innerHTML = `<main class="piosenka ${p.rodzaj}">${naglowek(p.tytul, `<span class="numer takt"></span>`)}
    <div class="gora">${zAkordami ? `<figure><figcaption>Teraz</figcaption><div class="teraz"></div></figure><div class="licz"></div><figure><figcaption>Potem</figcaption><div class="potem"></div></figure>` : `<div class="gryf"></div><div class="licz"></div>`}</div>
    <div class="pasy"></div>
    <footer>
      ${przycisk("p-start", "Od początku", "⏮")}
      ${przycisk("p-takt", "Cofnij o takt", "◀ takt")}
      ${przycisk("p-graj glowny", "Graj", "▶ Graj")}
      ${przycisk("p-petla", "Powtarzaj ten wiersz", "🔁 wiersz")}
      <div class="tempa" role="group" aria-label="Tempo">${[50, 75, 100].map((t) => przycisk(`t-${t}`, `Tempo ${t}%`, `${t}%`)).join("")}</div>
      ${przycisk("p-ustaw", "Co słychać", "🔊 Co słychać")}
    </footer></main>`;
  const el = (k: string) => cel.querySelector<HTMLElement>(k)!;
  const wpisz = (k: string, t: string) => {
    const e = el(k);
    if (e.dataset.stan !== t) {
      e.dataset.stan = t;
      e.innerHTML = t;
    }
  };
  const wcisniety = (k: string, tak: boolean) => el(k).setAttribute("aria-pressed", String(tak));

  function rysujPasy(i: number) {
    const w = [linie[i]!, linie[i + 1]].filter((v) => v !== undefined);
    const h = WYSOKOSC[p.rodzaj];
    el(".pasy").innerHTML = `<svg class="rysunek" viewBox="0 0 ${SZEROKOSC} ${2 * h + 10}"><rect x="0" y="0" width="${SZEROKOSC}" height="${h}" rx="14" fill="#fff"/><path class="kursor" d="M0 4V${h - 4}" stroke="#d6336c" stroke-width="5" opacity="0.75"/>
      ${w.map((v, k) => `<g transform="translate(0 ${k * (h + 10)})" ${k ? 'opacity="0.55"' : ""}>${zAkordami ? pasAkordow(p, v, fale) : pasTabulatury(p, v)}</g>`).join("")}</svg>`;
  }

  function rysuj() {
    const stan = silnik.stan;
    const poz = Math.min(silnik.pozycja, dl - EPS * 10);
    const i = Math.max(0, linie.findLastIndex((w) => w.od <= poz + EPS));
    const klucz = `${i}/${bicie}`;
    if (klucz !== narysowane) rysujPasy(i);
    narysowane = klucz;
    const gdzie = x(stan === "koniec" ? linie[i]!.do : poz, linie[i]!);
    el(".kursor").setAttribute("transform", `translate(${gdzie.toFixed(1)} 0)`);
    if (zAkordami) {
      const a = p.akordy.findIndex((v) => v.start <= poz + EPS && v.start + v.czas > poz + EPS);
      const teraz = p.akordy[Math.max(0, a)]!;
      const potem = p.akordy.slice(Math.max(0, a) + 1).find((v) => v.chwyt !== teraz.chwyt);
      wpisz(".teraz", diagram(akord(teraz.chwyt)));
      wpisz(".potem", potem ? diagram(akord(potem.chwyt)) : "<p>koniec</p>");
      el(".potem").classList.toggle("blisko", !!potem && stan === "gra" && potem.start - poz <= 1);
    } else {
      const n = p.melodia.findLastIndex((v) => v.start <= poz + EPS);
      wpisz(".gryf", gryf(p.melodia[n], p.melodia[n + 1]));
    }
    const odl = silnik.odliczanie;
    const liczba = odl || Math.floor((((poz - p.przedtakt) % licznik) + licznik) % licznik + EPS) + 1;
    wpisz(".licz", stan === "koniec" ? "<b>★</b>" : `<b class="${odl ? "przed" : ""}">${stan === "pauza" ? "" : liczba}</b><span>${Array.from({ length: licznik }, (_, k) => `<i class="${stan === "gra" && k + 1 === liczba ? "on" : ""}"></i>`).join("")}</span>`);
    wpisz(".takt", `takt ${Math.max(1, silnik.takt)} z ${Math.round((dl - p.przedtakt) / licznik)}`);
    const gra = stan === "gra" || stan === "odliczanie";
    wpisz(".p-graj", gra ? "⏸ Pauza" : stan === "koniec" ? "▶ Jeszcze raz" : "▶ Graj");
    el(".p-graj").setAttribute("aria-label", gra ? "Pauza" : "Graj");
    wcisniety(".p-petla", silnik.petla !== null);
    for (const t of [50, 75, 100]) wcisniety(`.t-${t}`, Math.abs(silnik.mnoznik * 100 - t) < 1);
  }

  klik(cel, ".p-wroc", o.wroc);
  klik(cel, ".p-start", () => silnik.odPoczatku());
  klik(cel, ".p-takt", () => silnik.taktWTyl());
  klik(cel, ".p-graj", () => {
    if (silnik.stan === "gra" || silnik.stan === "odliczanie") return silnik.pauza();
    dzwiek.obudz();
    // Liczenie dźwięków chwilę trwa, więc robimy to przed naliczaniem.
    if (!przygotowane) dzwiek.przygotuj([...p.melodia.map((n) => n.midi), ...p.akordy.flatMap((a) => akord(a.chwyt).midi.filter((m) => m !== null))]);
    przygotowane = true;
    silnik.graj();
  });
  klik(cel, ".p-petla", () => {
    const poz = Math.min(silnik.pozycja, dl - EPS * 10);
    silnik.ustawPetle(silnik.petla ? null : linie.findLast((w) => w.od <= poz + EPS)!);
  });
  for (const t of [50, 75, 100]) klik(cel, `.t-${t}`, () => silnik.ustawTempo(t / 100));

  const NAZWY = { melodia: "Melodia", gitara: "Gitara (akordy)", metronom: "Metronom" } as const;
  klik(cel, ".p-ustaw", () => {
    const okno = document.createElement("div");
    okno.className = "okno";
    const klucze = (["melodia", "gitara", "metronom"] as const).filter((k) => k !== "gitara" || zAkordami).filter((k) => k !== "melodia" || p.melodia.length);
    const wypelnij = () => {
      okno.innerHTML = `<div><h2>Co słychać</h2>${klucze.map((k) => `<button type="button" class="u-${k}" aria-pressed="${wlaczone[k]}">${wlaczone[k] ? "✓ " : ""}${NAZWY[k]}</button>`).join("")}
        ${zAkordami && bicia.length > 1 ? `<h2>Bicie</h2>${bicia.map((b) => `<button type="button" class="b-${b.nr}" aria-pressed="${b.nr === bicie}">${esc(b.nazwa)}</button>`).join("")}` : ""}
        ${przycisk("p-zamknij glowny", "Zamknij", "Gotowe")}</div>`;
      for (const k of klucze) klik(okno, `.u-${k}`, () => ((wlaczone[k] = !wlaczone[k]), uloz(), wypelnij()));
      for (const b of bicia) klik(okno, `.b-${b.nr}`, () => ((bicie = b.nr), uloz(), wypelnij()));
      klik(okno, ".p-zamknij", () => okno.remove());
    };
    silnik.pauza();
    wypelnij();
    cel.querySelector("main")!.append(okno);
  });

  uloz();
  let klatka = 0;
  const petla = () => {
    rysuj();
    klatka = requestAnimationFrame(petla);
  };
  petla();
  const licznikCzasu = window.setInterval(() => planista.krok(zdarzenia), 40);
  const widocznosc = () => {
    if (document.hidden) silnik.pauza();
  };
  document.addEventListener("visibilitychange", widocznosc);
  return () => {
    cancelAnimationFrame(klatka);
    clearInterval(licznikCzasu);
    document.removeEventListener("visibilitychange", widocznosc);
    dzwiek.cisza();
  };
}

