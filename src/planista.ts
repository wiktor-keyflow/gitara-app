// Zamienia miejsca w piosence na dokładne chwile dźwięków. Planuje krótko naprzód, wg zegara audio.
import type { Silnik } from "./silnik.ts";

export interface Zdarzenie<T> {
  start: number;
  co: T;
}

const NAPRZOD = 0.2;
const EPS = 1e-6;

export class Planista<T> {
  private wersja = -1;
  /** Do tego miejsca wszystko jest zaplanowane. Przy pętli każde powtórzenie dodaje jej długość. */
  private doKad = 0;
  private odliczone = 0;
  private readonly silnik: Silnik;
  private readonly zegar: () => number;
  private readonly o: { graj: (co: T, kiedy: number) => void; stuk: (kiedy: number, pierwszy: boolean) => void; cisza: () => void };

  constructor(silnik: Silnik, zegar: () => number, o: Planista<T>["o"]) {
    this.silnik = silnik;
    this.zegar = zegar;
    this.o = o;
  }

  /** Wołać często (co ok. 50 ms). Zdarzenia muszą być posortowane według startu. */
  krok(zdarzenia: Zdarzenie<T>[]) {
    const s = this.silnik;
    const stan = s.stan;
    if (s.wersja !== this.wersja) {
      // Po naturalnym końcu ostatni dźwięk ma wybrzmieć.
      if (this.wersja >= 0 && stan !== "koniec") this.o.cisza();
      this.wersja = s.wersja;
      this.doKad = s.pozycja + s.obieg * (s.petla ? s.petla.do - s.petla.od : 0);
      this.odliczone = 0;
    }
    if (stan !== "gra" && stan !== "odliczanie") return;
    const teraz = this.zegar();
    const granica = teraz + NAPRZOD;
    s.chwileOdliczania.forEach((c, i) => {
      if (i < this.odliczone || c > granica) return;
      this.odliczone = i + 1;
      this.o.stuk(Math.max(c, teraz), i === 0);
    });
    const { petla, obieg } = s;
    const dl = petla ? petla.do - petla.od : 0;
    let zrobione = this.doKad;
    obiegi: for (const k of petla ? [obieg, obieg + 1] : [0]) {
      for (const z of zdarzenia) {
        if (z.start >= s.kres - EPS || (petla && z.start < petla.od - EPS)) continue;
        const miejsce = z.start + k * dl;
        if (miejsce < this.doKad - EPS) continue;
        const chwila = s.chwilaDla(petla ? z.start + (k - obieg) * dl : z.start);
        if (chwila > granica) break obiegi;
        this.o.graj(z.co, Math.max(chwila, teraz));
        zrobione = miejsce + 2 * EPS;
      }
    }
    this.doKad = zrobione;
  }
}
