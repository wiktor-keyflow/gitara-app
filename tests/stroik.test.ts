import { PitchDetector } from "pitchy";
import { describe, expect, it } from "vitest";
import { struna } from "../src/dzwiek.ts";
import { wykryj } from "../src/mikrofon.ts";
import { centy, ocen, STRUNY, Wygladzanie } from "../src/stroik.ts";

/** Powtarzalny "los", żeby test zawsze liczył to samo. */
function los() {
  let z = 1;
  return () => (z = (z * 48271) % 2147483647) / 2147483647;
}

describe.each([44100, 48000])("próbkowanie %i", (hz) => {
  it.each(STRUNY)("struna $nr: syntetyczny dźwięk jest w stroju i stroik go rozpoznaje", (s) => {
    const probki = struna(440 * 2 ** ((s.midi - 69) / 12), hz, 1, los());
    const odczyt = wykryj(PitchDetector.forFloat32Array(4096), probki.slice(hz * 0.2, hz * 0.2 + 4096), hz);
    expect(odczyt).not.toBeNull();
    expect(Math.abs(centy(odczyt!, s.midi))).toBeLessThan(5);
  });
});

it("cisza niczego nie pokazuje", () => {
  expect(wykryj(PitchDetector.forFloat32Array(4096), new Float32Array(4096), 48000)).toBeNull();
});

it("słowa stroika", () => {
  expect(ocen(0)).toBe("dobrze");
  expect(ocen(-40)).toBe("za-nisko");
  expect(ocen(40)).toBe("za-wysoko");
  expect(ocen(300)).toBe("za-wysoko");
  expect(ocen(301)).toBe("daleko");
  expect(ocen(-301)).toBe("daleko");
});

it("pojedynczy dziwny odczyt nie rusza wskazówki", () => {
  const w = new Wygladzanie();
  for (const c of [-20, -20, -20]) w.dodaj(c);
  expect(w.dodaj(1200)).toBe(-20);
});
