// Logika stroika bez ekranu i mikrofonu.
import { czestotliwosc } from "./dzwiek.ts";

/** Od struny 6 (najgrubsza) do 1. */
export const STRUNY = [
  { nr: 6, nazwa: "E", midi: 40 },
  { nr: 5, nazwa: "a", midi: 45 },
  { nr: 4, nazwa: "d", midi: 50 },
  { nr: 3, nazwa: "g", midi: 55 },
  { nr: 2, nazwa: "h", midi: 59 },
  { nr: 1, nazwa: "e", midi: 64 },
] as const;

export type Ocena = "za-nisko" | "za-wysoko" | "dobrze" | "daleko";

export const DOKLADNOSC = 6;
const DALEKO = 300;

/** Odchylenie w centach (100 = półton) od dźwięku struny. */
export const centy = (hz: number, midi: number) => 1200 * Math.log2(hz / czestotliwosc(midi));

export const ocen = (c: number): Ocena =>
  Math.abs(c) > DALEKO ? "daleko" : Math.abs(c) <= DOKLADNOSC ? "dobrze" : c < 0 ? "za-nisko" : "za-wysoko";

export const SLOWA: Record<Ocena, string> = {
  "za-nisko": "Za nisko. Kręć, żeby podnieść.",
  "za-wysoko": "Za wysoko. Poluzuj.",
  dobrze: "Dobrze!",
  daleko: "Zawołaj tatę.",
};

/** Wygładza odczyty: mediana z ostatnich kilku. Cisza po chwili czyści historię. */
export class Wygladzanie {
  private odczyty: number[] = [];
  private pusto = 0;

  dodaj(c: number | null): number | null {
    if (c === null) {
      if (++this.pusto > 40) this.odczyty = [];
    } else {
      this.pusto = 0;
      this.odczyty.push(c);
      if (this.odczyty.length > 7) this.odczyty.shift();
    }
    if (this.odczyty.length < 3) return null;
    return [...this.odczyty].sort((a, b) => a - b)[Math.floor(this.odczyty.length / 2)]!;
  }
}
