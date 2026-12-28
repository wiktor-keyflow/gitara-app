// npm run obrazy [-- id...]: liczy ułożenia i zapisuje obrazy WebP w public/dlonie.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Vector3 } from "three";
import { chromium } from "playwright-core";
import { dopasuj, type Akord } from "./chwyt.ts";
import { skora, wczytajDlon, type Dlon, type Ulozenie } from "./dlon.ts";
import { kciukWDol, UDERZENIE_X } from "./prawa.ts";
import { AKORDY, POPRAWKI, WZORY } from "./uloz.ts";
import { GITARA, polSzerokosci, xOpuszki, xProgu, yStruny, zStrunyNacisnietej, zStrunyPustej } from "./wymiary.ts";

const DOKAD = 215;
export const WIDOKI: Record<string, { oko: number[]; cel: number[]; gora: number[]; kat?: number; tnij?: number }> = {
  "moimi-oczami": { oko: [66, -330, 520], cel: [66, 36, 8], gora: [0, 1, 0], kat: 15.5 },
  "od-przodu": { oko: [66, 40, 640], cel: [66, 34, 0], gora: [0, -1, 0], kat: 15 },
  "z-boku": { oko: [-420, -70, 190], cel: [40, 20, -4], gora: [0, -1, 0], kat: 16, tnij: 3 },
  "z-tylu": { oko: [66, -60, -640], cel: [66, 34, 0], gora: [0, -1, 0], kat: 15 },
};

function scena(d: Dlon, u: Ulozenie, a: Akord, grajace: number[]) {
  const tab = (v: Vector3) => v.toArray();
  const struny = [0, 1, 2, 3, 4, 5].map((i) => {
    const prog = a.progi[i] ?? 0;
    const pkt = (x: number, z: number) => [x, yStruny(i, x), z];
    const pocz = pkt(-3, 2.4);
    if (!prog) return [[-60, yStruny(i, 0) * 0.8, -1], pocz, pkt(DOKAD, zStrunyPustej(DOKAD))];
    const x = xOpuszki(prog, POPRAWKI[a.id]?.miejsce?.[a.palce[i]!]);
    return [[-60, yStruny(i, 0) * 0.8, -1], pocz, pkt(x, zStrunyNacisnietej), pkt(xProgu(prog), 1.3), pkt(DOKAD, zStrunyPustej(DOKAD))];
  });
  // Paznokieć leży na grzbiecie ostatniego członka.
  const paznokcie = [0, 1, 2, 3, 4].map((f) => {
    const nazwa = f < 4 ? `${["index", "middle", "ring", "pinky"][f]}-finger-phalanx-distal` : "thumb-phalanx-distal";
    const m = u.dlon.clone().multiply(u.g[f]![2]!);
    const os = u.p[f]![3]!.clone().sub(u.p[f]![2]!).normalize();
    const y = d.spoczynek[nazwa]!.y.clone().transformDirection(m).projectOnPlane(os).normalize();
    const x = y.clone().cross(os).normalize();
    const r = d.palce[f]!.r[2]!;
    return { x: tab(x), y: tab(y), z: tab(os), wym: [r * 0.72, r * 0.3, r * 0.95], p: tab(u.p[f]![3]!.clone().addScaledVector(y, r * 0.72).addScaledVector(os, -r * 0.05)), kolor: grajace.includes(f + 1) ? f : null };
  });
  return {
    skora: Array.from(skora(d, u)), palecPunktu: Array.from({ length: d.punkty.length / 3 }, (_, i) => glownyPalec(d, i)), trojkaty: Array.from(d.trojkaty), dokad: DOKAD, grubosc: GITARA.gruboscGryfu,
    szer: [polSzerokosci(0) * 2, polSzerokosci(1) * 2], progi: Array.from({ length: 12 }, (_, i) => xProgu(i + 1)), struny, paznokcie,
    nadgarstek: { p: tab(u.p0), z: tab(d.spoczynek.wrist!.z.clone().transformDirection(u.dlon)) },
    opuszki: grajace.map((p) => ({ palec: p, a: tab(u.p[p - 1]![2]!), b: tab(u.p[p - 1]![3]!), r: d.palce[p - 1]!.r[2]! })),
    etykiety: grajace.map((p) => ({ palec: p, p: tab(u.p[p - 1]![1]!.clone().lerp(u.p[p - 1]![2]!, 0.6)) })),
  };
}

/** Do którego palca (1-5, 0 = dłoń) należy punkt skóry. */
function glownyPalec(d: Dlon, i: number): number {
  let m = 0;
  for (let k = 1; k < 4; k++) if (d.wagi[i * 4 + k]! > d.wagi[i * 4 + m]!) m = k;
  const n = d.kosci[d.numery[i * 4 + m]!]!;
  return ["index", "middle", "ring", "pinky", "thumb"].findIndex((x) => n.startsWith(x)) + 1;
}

export async function zPrzegladarka<T>(praca: (rysuj: (s: unknown) => Promise<{ obraz: string; napisy: number[] }>) => Promise<T>): Promise<T> {
  const korzen = new URL("../", import.meta.url);
  const srv = createServer((q, o) => {
    if (q.url === "/") {
      o.setHeader("content-type", "text/html");
      return void o.end(`<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/","three-subdivide":"/node_modules/three-subdivide/build/index.module.js"}}</script><script type="module" src="/generator/scena.js"></script>`);
    }
    if (!/^\/(node_modules\/three(-subdivide)?|generator)\/[\w./-]+\.js$/.test(q.url ?? "") || q.url!.includes("..")) return void o.writeHead(404).end();
    o.setHeader("content-type", "text/javascript");
    o.end(readFileSync(new URL(`.${q.url}`, korzen)));
  }).listen(0, "127.0.0.1");
  await new Promise((g) => srv.once("listening", g));
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const s = await b.newPage();
    s.on("pageerror", (e) => console.error("błąd strony:", e.message));
    await s.goto(`http://127.0.0.1:${(srv.address() as AddressInfo).port}/`);
    await s.waitForFunction("window.gotowe", null, { timeout: 20000 });
    return await praca((dane) => s.evaluate((x) => (window as unknown as { rysuj: (x: unknown) => { obraz: string; napisy: number[] } }).rysuj(x), dane));
  } finally {
    await b.close();
    srv.close();
  }
}

async function prawaReka(rysuj: (s: unknown) => Promise<{ obraz: string }>, cel: URL) {
  const d = wczytajDlon("right");
  const koniec = 432;
  for (const chwila of ["przed", "po"] as const) {
    const u = kciukWDol(d, chwila);
    const s = scena(d, u, { id: "", nazwa: "", progi: [0, 0, 0, 0, 0, 0], palce: [0, 0, 0, 0, 0, 0], midi: [] }, []);
    const struny = [0, 1, 2, 3, 4, 5].map((i) => [[-3, yStruny(i, 0), 2.4], [632, yStruny(i, 632), 5]]);
    for (const nazwa of ["moimi-oczami", "od-przodu"] as const) {
      const widok = nazwa === "od-przodu" ? { oko: [470, -10, 1000], cel: [470, -14, 0], gora: [0, -1, 0], kat: 17 } : { oko: [470, -560, 830], cel: [470, -20, 10], gora: [0, 1, 0], kat: 17 };
      const x = UDERZENIE_X - 42;
      const o = await rysuj({ ...s, struny, dokad: koniec, pudlo: true, bezGlowki: true, widok, strzalka: chwila === "przed" ? [[x, -34, 8], [x, 36, 8]] : undefined });
      writeFileSync(new URL(`prawa-kciuk-${chwila}--${nazwa}.webp`, cel), Buffer.from(o.obraz.split(",")[1]!, "base64"));
      console.log("prawa ręka", chwila, nazwa);
    }
  }
}

if (import.meta.main) {
  const id = process.argv.slice(2);
  if (id[0] === "prawa") id.length = 0, (WZORY.length = 0);
  const zPrawa = process.argv.length < 3 || process.argv[2] === "prawa";
  const cel = new URL("../public/dlonie/", import.meta.url);
  mkdirSync(cel, { recursive: true });
  const d = wczytajDlon("left");
  await zPrzegladarka(async (rysuj) => {
    if (zPrawa) await prawaReka(rysuj, cel);
    for (const n of id.length ? id : WZORY) {
      const a = AKORDY.find((x) => x.id === n)!;
      const w = dopasuj(d, a, POPRAWKI[n]);
      const s = scena(d, w.u, a, w.cele.map((c) => c.palec));
      for (const [nazwa, widok] of Object.entries(WIDOKI)) {
        const o = await rysuj({ ...s, widok, bezGlowki: widok.tnij !== undefined });
        const bajty = Buffer.from(o.obraz.split(",")[1]!, "base64");
        writeFileSync(new URL(`${nazwaPliku(n)}--${nazwa}.webp`, cel), bajty);
        console.log(n, nazwa, `${Math.round(bajty.length / 1024)} kB`, "numery:", o.napisy.join(" "));
      }
    }
  });
}

/** Windows nie odróżnia wielkości liter w nazwach plików, a "e" i "E" to różne chwyty. */
export function nazwaPliku(id: string) {
  return /^[A-Z]/.test(id) ? `${id.toLowerCase()}-dur` : `${id}-moll`;
}
