import { describe, expect, it } from "vitest";
import { cele, dopasuj, przeswity, styk, UGIECIE, ZAKRESY } from "../generator/chwyt.ts";
import { wczytajDlon } from "../generator/dlon.ts";
import { nazwaPliku } from "../generator/obrazy.ts";
import { AKORDY, POPRAWKI, WZORY } from "../generator/uloz.ts";
import { xProgu, yStruny } from "../generator/wymiary.ts";

const NAZWY = ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "B", "H"];
const STROJ = [40, 45, 50, 55, 59, 64];

describe("dane/akordy.json", () => {
  it.each(AKORDY)("$id: dźwięki, palce i skład akordu", (a) => {
    const dzwieki = (a as unknown as { dzwieki: (string | null)[] }).dzwieki;
    a.progi.forEach((p, i) => {
      expect(a.midi[i]).toBe(p === null ? null : STROJ[i]! + p);
      expect(dzwieki[i]).toBe(p === null ? null : NAZWY[a.midi[i]! % 12]);
      expect(a.palce[i] === null).toBe(p === null);
      expect(a.palce[i] === 0).toBe(p === 0);
    });
    const m = /^([A-Za-z]+?)(maj7|7)?$/.exec(a.nazwa)!;
    const moll = m[1] === m[1]!.toLowerCase();
    const pryma = NAZWY.indexOf(m[1]![0]!.toUpperCase() + m[1]!.slice(1));
    const sklad = [0, moll ? 3 : 4, 7, ...(m[2] === "7" ? [10] : m[2] ? [11] : [])].map((k) => (k + pryma) % 12);
    for (const n of a.midi) if (n !== null) expect(sklad).toContain(n % 12);
  });

  it("nazwy plików obrazów nie zlewają się w Windows", () => {
    expect(new Set(AKORDY.map((a) => nazwaPliku(a.id).toLowerCase())).size).toBe(AKORDY.length);
  });
});

it("progi są w prawdziwych odległościach", () => {
  expect(xProgu(12)).toBeCloseTo(315);
  expect(xProgu(1)).toBeCloseTo(35.36, 1);
});

describe.each(WZORY)("dłoń przy chwycie %s", (id) => {
  const a = AKORDY.find((x) => x.id === id)!;
  const d = wczytajDlon("left");
  const w = dopasuj(d, a, POPRAWKI[id]);
  const p = przeswity(d, w.u, a);

  it("opuszka najwyżej 2 mm od celu, na właściwej strunie i w progu", () => {
    expect(w.cele).toEqual(cele(a, POPRAWKI[id]));
    for (const c of w.cele) {
      const s = styk(d, w.u, c.palec);
      expect(s.distanceTo(c.punkt)).toBeLessThan(2);
      const najblizsza = [0, 1, 2, 3, 4, 5].reduce((m, i) => (Math.abs(yStruny(i, s.x) - s.y) < Math.abs(yStruny(m, s.x) - s.y) ? i : m));
      expect(a.palce[najblizsza]).toBe(c.palec);
      expect(s.x).toBeGreaterThan(xProgu(c.prog - 1));
      expect(s.x).toBeLessThan(xProgu(c.prog));
    }
  });
  it("palce nie dotykają strun, które mają brzmieć puste", () => {
    for (const s of p.struny) expect(s.mm, `palec ${s.palec}, struna ${s.struna}`).toBeGreaterThan(0.3);
  });
  it("palce nie przechodzą przez siebie ani przez gryf", () => {
    for (const x of p.palce) expect(x.mm, `palce ${x.palce}`).toBeGreaterThan(-0.3);
    for (const x of p.gryf) expect(x.mm, `palec ${x.palec}`).toBeGreaterThan(-UGIECIE - 0.3);
  });
  it("stawy w naturalnym zakresie", () => {
    w.v.slice(6).forEach((x, i) => {
      const st = (x * 180) / Math.PI;
      expect(st, `staw ${i}`).toBeGreaterThanOrEqual(ZAKRESY[i]![0]);
      expect(st, `staw ${i}`).toBeLessThanOrEqual(ZAKRESY[i]![1]);
    });
  });
  it("kciuk z tyłu gryfu, naprzeciw okolic palca 2", () => {
    const k = w.u.p[4]![3]!;
    expect(k.z).toBeLessThan(-20);
    expect(Math.abs(k.x - (w.cele.find((c) => c.palec === 2)?.punkt.x ?? w.u.p[1]![3]!.x))).toBeLessThan(15);
  });
});
