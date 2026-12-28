import { describe, expect, it } from "vitest";
import { AKORDY, kroki } from "../src/akordy.ts";
import { diagram } from "../src/diagram.ts";

const NAZWY = ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "B", "H"];
const STROJ = [40, 45, 50, 55, 59, 64];
const chwyt = (id: string) => AKORDY.find((a) => a.id === id)!;

describe.each(AKORDY)("chwyt $id", (a) => {
  it("dźwięki, palce i skład akordu", () => {
    a.progi.forEach((p, i) => {
      expect(a.midi[i]).toBe(p === null ? null : STROJ[i]! + p);
      expect(a.dzwieki[i]).toBe(p === null ? null : NAZWY[a.midi[i]! % 12]);
      expect(a.palce[i] === null).toBe(p === null);
      expect(a.palce[i] === 0).toBe(p === 0);
    });
    const m = /^([A-Za-z]+?)(maj7|7)?$/.exec(a.nazwa)!;
    const moll = m[1] === m[1]!.toLowerCase();
    const pryma = NAZWY.indexOf(m[1]![0]!.toUpperCase() + m[1]!.slice(1));
    const sklad = [0, moll ? 3 : 4, 7, ...(m[2] === "7" ? [10] : m[2] ? [11] : [])].map((k) => (k + pryma) % 12);
    for (const n of a.midi) if (n !== null) expect(sklad).toContain(n % 12);
  });

  it("diagram pokazuje dokładnie to, co jest w danych", () => {
    const svg = diagram(a);
    const ile = (w: RegExp) => svg.match(w)?.length ?? 0;
    expect(ile(/<circle/g)).toBe(a.progi.filter((p) => p === 0).length);
    expect(ile(/stroke-linecap/g)).toBe(a.progi.filter((p) => p === null).length);
    // Położenie każdej kropki odczytane z rysunku musi dać z powrotem strunę, próg i palec.
    const kropki = [...svg.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="38" rx="19"[^>]*\/><text[^>]*>(\d)</g)];
    const progi = a.progi.map((p) => (p ? 0 : p));
    const palce = a.palce.map((p) => (p ? 0 : p));
    for (const [, x, y, w, palec] of kropki) {
      const prog = Math.ceil((Number(y) + 19 - 66) / 76);
      for (let sx = Number(x) + 19; sx <= Number(x) + Number(w) - 19; sx += 44) {
        const i = (sx - 62) / 44;
        progi[i] = prog;
        palce[i] = Number(palec);
      }
    }
    expect(progi).toEqual(a.progi);
    expect(palce).toEqual(a.palce);
  });

  it("każdy palec naciska jeden próg na sąsiednich strunach", () => {
    for (const k of kroki(a)) {
      for (const s of k.struny) expect(a.progi[6 - s]).toBe(k.prog);
      expect(k.struny[0]! - k.struny.at(-1)!).toBe(k.struny.length - 1);
      expect(k.prog).toBeLessThanOrEqual(4);
    }
  });
});

it("palec po palcu: opisy i kolejne kropki", () => {
  expect(kroki(chwyt("C")).map((k) => k.opis)).toEqual(["Palec 3: struna 5, próg 3", "Palec 2: struna 4, próg 2", "Palec 1: struna 2, próg 1"]);
  expect(kroki(chwyt("F-latwe")).at(-1)!.opis).toBe("Palec 1: struny 2 i 1, próg 1");
  expect(diagram(chwyt("C"), { ile: 1 }).match(/rx="19"/g)).toHaveLength(1);
});
