import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BICIA, biciaDla, uderzenia } from "../src/bicia.ts";
import { DOMYSLNE } from "../src/dane.ts";
import { dlugosc, skrot, wiersze, type Piosenka } from "../src/piosenka.ts";
import { Planista, type Zdarzenie } from "../src/planista.ts";
import { Silnik } from "../src/silnik.ts";
import { PIOSENKI, widoczna } from "../src/spis-piosenek.ts";
import { sprawdzPiosenke } from "../src/walidator.ts";

const kopia = (id: string) => structuredClone(PIOSENKI.find((p) => p.id === id)!);

describe("pliki piosenek", () => {
  it("wszystkie pliki z folderu są w aplikacji i są poprawne", () => {
    const pliki = readdirSync("piosenki").filter((f) => f.endsWith(".json"));
    expect(PIOSENKI.length).toBe(pliki.length);
    for (const f of pliki) expect(sprawdzPiosenke(JSON.parse(readFileSync(`piosenki/${f}`, "utf8")), f), f).toEqual([]);
  });

  it("walidator łapie typowe błędy", () => {
    const zle = (id: string, zepsuj: (p: Piosenka) => void) => {
      const p = kopia(id);
      zepsuj(p);
      return sprawdzPiosenke(p).join("\n");
    };
    expect(zle("wlazl-kotek-melodia", (p) => (p.melodia[0]!.prog = 2))).toContain("nie dają dźwięku");
    expect(zle("wlazl-kotek-melodia", (p) => (p.melodia[0]!.palec = 5))).toContain("palec");
    expect(zle("wlazl-kotek-melodia", (p) => (p.melodia[3]!.czas = 2))).toContain("powinno w");
    expect(zle("wlazl-kotek", (p) => (p.akordy[0]!.chwyt = "Xyz"))).toContain("nieznany chwyt");
    expect(zle("wlazl-kotek", (p) => (p.akordy[0]!.chwyt = "C"))).toContain("poziom 2");
    expect(zle("wlazl-kotek", (p) => p.akordy.pop())).toContain("akordy: kończy się");
    expect(zle("wlazl-kotek", (p) => (p.tekst[2]!.start = 0.5))).toContain("nie po kolei");
    expect(zle("wlazl-kotek", (p) => (p.zrodlaNut = ["https://a.pl"]))).toContain("dwa źródła");
    expect(zle("oda-do-radosci", (p) => p.melodia.pop())).toContain("niepełny ostatni takt");
  });

  it("dziecko widzi tylko zatwierdzone, a zmiana nut cofa zatwierdzenie", () => {
    const p = kopia("panie-janie");
    p.status = "do-sprawdzenia";
    const d = structuredClone(DOMYSLNE);
    expect(widoczna(d, p)).toBe(false);
    d.zatwierdzone[p.id] = skrot(p);
    expect(widoczna(d, p)).toBe(true);
    p.akordy[0]!.chwyt = "G-maly";
    expect(widoczna(d, p)).toBe(false);
  });

  it.each(PIOSENKI)("$id: wiersze pokrywają całą piosenkę i zaczynają się na początku taktu", (p) => {
    const w = wiersze(p);
    expect(w[0]!.od).toBe(0);
    expect(w.at(-1)!.do).toBe(dlugosc(p));
    for (let i = 1; i < w.length; i++) {
      expect(w[i]!.od).toBe(w[i - 1]!.do);
      expect((w[i]!.od - p.przedtakt) % Number(p.metrum[0])).toBe(0);
    }
  });
});

describe("bicia", () => {
  it("wzory zgodne z docs/wiedza-gitara.md", () => {
    expect(BICIA.map((b) => b.uderzenia[4])).toEqual([[0], [0, 2], [0, 1, 2, 3]]);
  });
  it("raz na takt, a zmiana akordu w środku taktu dostaje własne uderzenie", () => {
    const p = kopia("panie-janie");
    expect(uderzenia(p, 1).slice(0, 7)).toEqual([0, 4, 8, 12].map((start) => ({ start, chwyt: "C-maly" })).concat([{ start: 16, chwyt: "G-maly" }, { start: 18, chwyt: "C-maly" }, { start: 20, chwyt: "G-maly" }]));
    expect(uderzenia(p, 3).map((u) => u.start)).toEqual(Array.from({ length: 32 }, (_, i) => i));
  });
  it("na 3/4 nie ma bicia na raz i trzy", () => {
    expect(biciaDla(kopia("wlazl-kotek")).map((b) => b.nr)).toEqual([1, 3]);
  });
});

describe("silnik i planista", () => {
  /** Przesuwa zegar małymi krokami i zbiera zaplanowane dźwięki. */
  function proba(petla: { od: number; do: number } | null, sekund: number) {
    let t = 10;
    const s = new Silnik({ tempo: 60, licznik: 4, przedtakt: 0, dlugosc: 8 }, () => t);
    const dzwieki: [string, number][] = [];
    const stuki: number[] = [];
    let cisze = 0;
    const pl = new Planista<string>(s, () => t, { graj: (co, k) => dzwieki.push([co, +(k - 14).toFixed(3)]), stuk: (k) => stuki.push(+(k - 14).toFixed(3)), cisza: () => cisze++ });
    // Dwa dźwięki w tej samej chwili (melodia i akord) muszą zabrzmieć oba.
    const z: Zdarzenie<string>[] = Array.from({ length: 8 }, (_, i) => [{ start: i, co: `a${i}` }, { start: i, co: `b${i}` }]).flat();
    pl.krok(z);
    s.ustawPetle(petla);
    s.graj();
    for (; t < 14 + sekund; t += 0.037) pl.krok(z);
    return { s, dzwieki, stuki, cisze, pl, z, czas: (x: number) => (t = x) };
  }

  it("odlicza cztery, a potem każdy dźwięk gra raz i o czasie", () => {
    const { dzwieki, stuki, s } = proba(null, 9);
    expect(stuki).toEqual([-4, -3, -2, -1]);
    expect(dzwieki).toEqual(Array.from({ length: 8 }, (_, i) => [[`a${i}`, i], [`b${i}`, i]]).flat());
    expect(s.stan).toBe("koniec");
  });

  it("pętla powtarza fragment bez dziur i podwójnych dźwięków", () => {
    const { dzwieki } = proba({ od: 4, do: 8 }, 11.5);
    expect(dzwieki.filter(([n]) => n.startsWith("a"))).toEqual(Array.from({ length: 12 }, (_, i) => [`a${4 + (i % 4)}`, i]));
    expect(dzwieki.length).toBe(24);
  });

  it("tempo 50% wydłuża czas dwa razy, cofnięcie wraca na początek taktu", () => {
    let t = 0;
    const s = new Silnik({ tempo: 60, licznik: 4, przedtakt: 0, dlugosc: 16 }, () => t);
    s.ustawTempo(0.5);
    s.graj();
    t = 8 + 12;
    expect(s.pozycja).toBeCloseTo(6);
    expect(s.takt).toBe(2);
    s.taktWTyl();
    expect(s.pozycja).toBeCloseTo(4);
    s.taktWTyl();
    expect(s.pozycja).toBeCloseTo(0);
    s.pauza();
    expect(s.stan).toBe("pauza");
  });
});
