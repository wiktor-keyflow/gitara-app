import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AKORDY } from "../src/akordy.ts";
import { DOMYSLNE, eksport, importuj, KLUCZ, otwarty, wczytaj, zapisz } from "../src/dane.ts";
import { obrazek } from "../src/obrazki.ts";
import { porady } from "../src/porady.ts";
import { ROZDZIALY } from "../src/rozdzialy.ts";
import { PIOSENKI } from "../src/spis-piosenek.ts";
import { podziel, SLOWNIK } from "../src/slownik.ts";

const pliki = (f: string): string[] => (statSync(f).isDirectory() ? readdirSync(f).flatMap((n) => pliki(join(f, n))) : [f]);

it("osobna pamięć niż piano-app (ten sam adres github.io)", () => {
  for (const p of ["src", "public", "scripts", "vite.config.ts", "index.html"].flatMap(pliki))
    if (!p.endsWith(".png")) expect(readFileSync(p, "utf8"), p).not.toContain("piano-");
  expect(KLUCZ.startsWith("gitara-")).toBe(true);
  expect(JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")).id.startsWith("gitara-")).toBe(true);
  expect(readFileSync("vite.config.ts", "utf8")).toContain('"gitara-');
  expect(readFileSync("src/sw-szablon.js", "utf8")).toContain('startsWith("gitara-")');
});

describe("podręcznik", () => {
  it("18 rozdziałów po kolei, pierwsze osiem napisane", () => {
    expect(ROZDZIALY.map((r) => r.nr)).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    for (const r of ROZDZIALY.slice(0, 8)) {
      expect(r.strony.length).toBeGreaterThanOrEqual(5);
      expect(r.strony.length).toBeLessThanOrEqual(9);
    }
  });

  it.each(ROZDZIALY.flatMap((r) => r.strony.map((s, i) => ({ ...s, gdzie: `${r.nr}.${i + 1}` }))))("strona $gdzie", (s) => {
    const zwykly = podziel(s.tekst).map((k) => k.tekst).join("");
    expect(zwykly.split(/[.!?](?:\s|$)/).filter(Boolean).length).toBeLessThanOrEqual(3);
    expect(zwykly).not.toMatch(/[{}|]/);
    for (const k of podziel(s.tekst)) if (k.haslo) expect(SLOWNIK).toHaveProperty([k.haslo]);
    expect(obrazek(s.obraz)).toContain("<svg");
  });

  it("słownik ma obrazki, a chwyty z rozdziałów istnieją", () => {
    for (const h of Object.values(SLOWNIK)) expect(obrazek(h.obraz)).toContain("<svg");
    const akcje = ROZDZIALY.flatMap((r) => r.strony.flatMap((s) => (s.akcja ? [s.akcja] : [])));
    for (const a of akcje) {
      if (a.typ === "piosenka") expect(PIOSENKI.map((p) => p.id)).toContain(a.id);
      if (a.typ === "bicie") expect(AKORDY.map((x) => x.id)).toContain(a.chwyt);
      if (a.typ === "chwyt") expect(AKORDY.map((x) => x.id)).toContain(a.id);
    }
    for (const id of ROZDZIALY.flatMap((r) => r.chwyty ?? [])) expect(AKORDY.map((a) => a.id)).toContain(id);
  });
});

it.each(AKORDY)("porady do chwytu $id: najwyżej 3, zgodne z danymi", (a) => {
  const p = porady(a);
  expect(p.length).toBeGreaterThan(0);
  expect(p.length).toBeLessThanOrEqual(3);
  const m = /Struna (\d) ma brzmieć pusto.*palec (\d)/.exec(p.join(" "));
  if (m) {
    const i = 6 - Number(m[1]);
    expect(a.progi[i]).toBe(0);
    expect(a.palce[i - 1]).toBe(Number(m[2]));
  }
});

it("rozdziały otwierają się po kolei, rodzic może otworzyć dowolny", () => {
  const d = structuredClone(DOMYSLNE);
  expect([otwarty(d, 1), otwarty(d, 2), otwarty(d, 3)]).toEqual([true, false, false]);
  d.ukonczone.push(1);
  d.odblokowane.push(3);
  expect([otwarty(d, 2), otwarty(d, 3)]).toEqual([true, true]);
});

it("zapis, eksport i import; obcy lub uszkodzony plik nic nie psuje", () => {
  let zapisane = "";
  const d = { ...structuredClone(DOMYSLNE), ukonczone: [1, 2] };
  zapisz(d, { setItem: (_, w) => void (zapisane = w) });
  expect(wczytaj({ getItem: () => zapisane })).toEqual(d);
  expect(importuj(eksport(d))).toEqual(d);
  expect(importuj('{"ukonczone":[1]}')).toBeNull();
  expect(importuj("zepsute")).toBeNull();
  expect(wczytaj({ getItem: () => "{zepsute" })).toEqual(DOMYSLNE);
});
