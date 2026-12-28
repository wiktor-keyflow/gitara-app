// Układa dłoń do chwytu z dane/akordy.json: kinematyka odwrotna metodą najmniejszych kwadratów.
import { Matrix4, Quaternion, Vector3 } from "three";
import { ILE, uloz, type Dlon, type Pozycja, type Ulozenie } from "./dlon.ts";
import { odGryfu, xOpuszki, xProgu, yStruny, zStrunyNacisnietej, zStrunyPustej } from "./wymiary.ts";

export interface Akord {
  id: string;
  nazwa: string;
  progi: (number | null)[];
  palce: (number | null)[];
  midi: (number | null)[];
}
export interface Cel {
  palec: number;
  struny: number[];
  prog: number;
  punkt: Vector3;
}
/** Ręczne poprawki chwytu (generator/poprawki.json): miejsce w progu dla palca, przesunięcie w poprzek. */
export type Poprawki = { miejsce?: Record<string, number>; bok?: Record<string, number> };

const ST = Math.PI / 180;
/** Opuszka ugina się pod naciskiem, więc jej środek jest trochę bliżej niż promień. */
export const UGIECIE = 0.8;
const PROMIEN_STRUNY = 0.5;

export function cele(a: Akord, pop: Poprawki = {}): Cel[] {
  const w: Cel[] = [];
  for (let palec = 1; palec <= 4; palec++) {
    const struny = a.palce.flatMap((p, i) => (p === palec ? [i] : []));
    if (struny.length === 0) continue;
    const prog = a.progi[struny[0]!]!;
    const x = xOpuszki(prog, pop.miejsce?.[palec]);
    // Przy dwóch strunach naraz opuszka sięga dalszej (grubszej), a palec kładzie się na cieńszej.
    w.push({ palec, struny, prog, punkt: new Vector3(x, yStruny(struny[0]!, x) + (pop.bok?.[palec] ?? 0), zStrunyNacisnietej) });
  }
  return w;
}

// Zakresy stawów w stopniach: palce [nasada, bok, środek, koniec], kciuk [zgięcie, bok, skręt, środek, koniec].
export const ZAKRESY: [number, number][] = [
  ...[0, 1, 2, 3].flatMap((): [number, number][] => [[-15, 90], [-20, 20], [0, 105], [0, 70]]),
  [-30, 45], [-35, 35], [-25, 25], [-10, 55], [-20, 65],
];

/** Punkt styku opuszki: najbliższy podstrunnicy punkt kuli opuszki. */
export const styk = (d: Dlon, u: Ulozenie, palec: number) =>
  u.p[palec - 1]![3]!.clone().add(new Vector3(0, 0, -(d.palce[palec - 1]!.r[2]! - UGIECIE)));

/** Najmniejsza odległość dwóch odcinków. */
export function odcinki(a: Vector3, b: Vector3, c: Vector3, d: Vector3): number {
  const [u, v, w] = [b.clone().sub(a), d.clone().sub(c), a.clone().sub(c)];
  const [A, B, C, D, E] = [u.dot(u), u.dot(v), v.dot(v), u.dot(w), v.dot(w)];
  const m = A * C - B * B;
  const og = (x: number) => Math.min(1, Math.max(0, x));
  let s = m > 1e-9 ? og((B * E - C * D) / m) : 0;
  const t = og((B * s + E) / C);
  s = og((B * t - D) / A);
  return w.addScaledVector(u, s).addScaledVector(v, -t).length();
}

/** Odległość odcinka od struny biegnącej wzdłuż x (liczona w przekroju gryfu). */
function odStruny(a: Vector3, b: Vector3, nr: number): number {
  let naj = Infinity;
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const x = a.x + (b.x - a.x) * t;
    naj = Math.min(naj, Math.hypot(a.y + (b.y - a.y) * t - yStruny(nr, x), a.z + (b.z - a.z) * t - zStrunyPustej(x)));
  }
  return naj;
}

const PARY: [number, number][] = [[0, 1], [1, 2], [2, 3]];

/** Prześwity w mm (ujemne = kolizja). Te same liczby sprawdzają testy. */
export function przeswity(d: Dlon, u: Ulozenie, a: Akord) {
  const struny: { palec: number; struna: number; mm: number }[] = [];
  const puste = a.progi.flatMap((p, i) => (p === 0 ? [i] : []));
  for (let f = 0; f < 4; f++)
    for (const s of puste) {
      const mm = Math.min(...[0, 1, 2].map((k) => odStruny(u.p[f]![k]!, u.p[f]![k + 1]!, s) - d.palce[f]!.r[k]!)) - PROMIEN_STRUNY;
      struny.push({ palec: f + 1, struna: 6 - s, mm });
    }
  const palce = PARY.map(([f, h]) => {
    let mm = Infinity;
    // Nasady palców zawsze się stykają, dlatego odcinek 0-0 pomijamy.
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 3; k++)
        if (i + k > 0) mm = Math.min(mm, odcinki(u.p[f]![i]!, u.p[f]![i + 1]!, u.p[h]![k]!, u.p[h]![k + 1]!) - d.palce[f]!.r[i]! - d.palce[h]!.r[k]!);
    return { palce: [f + 1, h + 1], mm };
  });
  const gryf: { palec: number; mm: number }[] = [];
  for (let f = 0; f < 5; f++) {
    let mm = Infinity;
    for (let k = 0; k < 3; k++)
      for (let i = 0; i <= 4; i++) {
        const q = u.p[f]![k]!.clone().lerp(u.p[f]![k + 1]!, i / 4);
        // Podstawa kciuka jest w środku dłoni i ma zmienną grubość, więc bierzemy mniejszy promień.
        const r = f === 4 && k === 0 ? 11 : d.palce[f]!.r[k]!;
        mm = Math.min(mm, odGryfu(q.x, q.y, q.z) - r);
      }
    gryf.push({ palec: f + 1, mm });
  }
  return { struny, palce, gryf };
}

/** Ułożenie wyjściowe: dłoń od strony cienkich strun, palce wskazują w górę i nad gryf. */
export const BAZOWY = (() => {
  const s = Math.SQRT1_2;
  const m = new Matrix4().makeBasis(new Vector3(-1, 0, 0), new Vector3(0, s, s), new Vector3(0, s, -s));
  // Baza dłoni w spoczynku: x = oś zginania, y = grzbiet, z = w stronę nadgarstka.
  return (dl: Dlon) => {
    const w = dl.spoczynek.wrist!;
    return new Quaternion().setFromRotationMatrix(m.clone().multiply(new Matrix4().makeBasis(w.x, w.y, w.z).transpose()));
  };
})();

const LUZ = { nasada: 25, srodek: 55, koniec: 30 };

export function dopasuj(d: Dlon, a: Akord, pop: Poprawki = {}) {
  const cel = cele(a, pop);
  const baz = BAZOWY(d);
  const gra = [1, 2, 3, 4].map((p) => cel.find((c) => c.palec === p));
  const sr = cel.reduce((s, c) => s + c.punkt.x - (c.palec - 2) * 14, 0) / cel.length;
  const puste = a.progi.map((p) => p === 0);

  const reszty = (v: Pozycja): number[] => {
    const u = uloz(d, v, baz);
    const r: number[] = [];
    const min = (mm: number, ile: number, waga: number) => r.push(waga * Math.max(0, ile - mm));
    for (let f = 0; f < 4; f++) {
      const c = gra[f];
      const o = 6 + f * 4;
      const p = u.p[f]!;
      if (c) {
        const s = styk(d, u, f + 1);
        r.push(4 * (s.x - c.punkt.x), 4 * (s.y - c.punkt.y), 4 * (s.z - c.punkt.z));
        const os = p[3]!.clone().sub(p[2]!).normalize();
        // Ostatni członek stromo na strunę; przy dwóch strunach naraz leży prawie płasko.
        r.push(3 * (c.struny.length > 1 ? os.z + 0.25 : Math.max(0, os.z + 0.8)));
        r.push(2 * os.x);
      } else {
        r.push(0.35 * Math.max(0, 13 - (p[3]!.z - d.palce[f]!.r[2]!)), 0.2 * Math.max(0, p[3]!.z - 26));
        r.push(0.1 * (p[3]!.y - 8));
        // Wolne palce wiszą w swojej kolejności obok grających, nie nad nimi.
        const sasiad = cel.reduce((m, q) => (Math.abs(q.palec - f - 1) < Math.abs(m.palec - f - 1) ? q : m));
        r.push(0.2 * (p[3]!.x - sasiad.punkt.x - (f + 1 - sasiad.palec) * 20));
      }
      const w = c ? 0.6 : 1;
      r.push(w * (v[o]! - LUZ.nasada * ST), 4 * v[o + 1]!, w * (v[o + 2]! - LUZ.srodek * ST));
      // Staw przy opuszce zgina się razem ze środkowym.
      r.push(1.5 * (v[o + 3]! - v[o + 2]! * 0.55));
    }
    for (let i = 0; i < ZAKRESY.length; i++) {
      const [lo, hi] = ZAKRESY[i]!;
      r.push(30 * Math.max(0, (lo + 2) * ST - v[6 + i]!), 30 * Math.max(0, v[6 + i]! - (hi - 2) * ST));
    }
    const pr = przeswity(d, u, a);
    for (const s of pr.struny) min(s.mm, 0.8, 3);
    for (const p of pr.palce) min(p.mm, 0.3, 3);
    for (const g of pr.gryf.slice(0, 4)) min(g.mm, gra[g.palec - 1] ? -UGIECIE : 1, 3);
    // Wnętrze dłoni nie dotyka gryfu.
    for (const f of [0, 3]) for (const t of [0.35, 0.7]) {
      const q = u.p[f]![0]!.clone().lerp(new Vector3(v[0], v[1], v[2]), t);
      min(odGryfu(q.x, q.y, q.z) - 10, 3, 1);
    }
    // Kciuk: opuszką na tyle gryfu, naprzeciw palca 2.
    const k = u.p[4]!;
    const xk = gra[1]?.punkt.x ?? u.p[1]![3]!.x;
    r.push(2 * (odGryfu(k[3]!.x, k[3]!.y, k[3]!.z) - d.palce[4]!.r[2]! + UGIECIE), 0.25 * (k[3]!.x - xk), 0.15 * (k[3]!.y + 2));
    min(-k[3]!.z, 20, 0.5);
    // Kciuk dotyka gryfu opuszką, a nie bokiem: paznokieć patrzy do tyłu.
    const pazn = d.spoczynek["thumb-phalanx-distal"]!.y.clone().transformDirection(u.g[4]![2]!).transformDirection(u.dlon);
    r.push(2.5 * (pazn.z + 1), 1.5 * pazn.x);
    for (let i = 0; i < 2; i++) {
      const q = k[1]!.clone().lerp(k[2]!, i);
      min(odGryfu(q.x, q.y, q.z) - d.palce[4]!.r[1]!, 0, 3);
    }
    for (const [i, w] of [[22, 0.6], [23, 0.6], [24, 1.5], [25, 0.8], [26, 0.8]] as const) r.push(w * (v[i]! - (i > 24 ? 12 * ST : 0)));
    // Dłoń blisko ułożenia wyjściowego.
    r.push(2 * v[3]!, 3 * v[4]!, 3 * v[5]!, 0.01 * (v[0]! - sr));
    return r;
  };

  let naj: { v: Pozycja; koszt: number } | undefined;
  for (const [y, z, rx] of [[75, -25, 0], [80, -10, 0.4], [65, -40, -0.4], [95, -45, -0.2], [100, -20, 0.1], [85, -60, -0.6]] as const) {
    const v: Pozycja = Array.from({ length: ILE }, () => 0);
    v[0] = sr; v[1] = y; v[2] = z; v[3] = rx;
    for (let f = 0; f < 4; f++) { v[6 + f * 4] = LUZ.nasada * ST; v[8 + f * 4] = LUZ.srodek * ST; v[9 + f * 4] = LUZ.koniec * ST; }
    const w = lm(reszty, v);
    if (!naj || w.koszt < naj.koszt) naj = w;
  }
  const v = naj!.v;
  return { v, u: uloz(d, v, baz), cele: cel, koszt: naj!.koszt, puste };
}

/** Levenberg-Marquardt z pochodnymi liczonymi numerycznie. */
export function lm(f: (v: number[]) => number[], start: number[], kroki = 120) {
  let v = [...start];
  let r = f(v);
  let koszt = r.reduce((s, x) => s + x * x, 0);
  let mu = 0.01;
  const n = v.length;
  let bezZmian = 0;
  for (let it = 0; it < kroki && bezZmian < 4; it++) {
    const J = v.map((_, i) => {
      const h = i < 3 ? 1e-3 : 1e-5;
      const w = [...v];
      w[i]! += h;
      return f(w).map((x, k) => (x - r[k]!) / h);
    });
    const A = J.map((a) => J.map((b) => a.reduce((s, x, k) => s + x * b[k]!, 0)));
    const g = J.map((a) => a.reduce((s, x, k) => s + x * r[k]!, 0));
    let lepiej = false;
    for (let proba = 0; proba < 8 && !lepiej; proba++) {
      const krok = rozwiaz(A.map((w, i) => w.map((x, k) => (i === k ? x * (1 + mu) + 1e-9 : x))), g, n);
      const w = v.map((x, i) => x - krok[i]!);
      const rw = f(w);
      const kw = rw.reduce((s, x) => s + x * x, 0);
      if (kw < koszt) {
        bezZmian = koszt - kw < 1e-5 * koszt ? bezZmian + 1 : 0;
        [v, r, koszt, lepiej, mu] = [w, rw, kw, true, mu / 4];
      } else mu *= 4;
    }
    if (!lepiej) break;
  }
  return { v, koszt };
}

function rozwiaz(A: number[][], b: number[], n: number): number[] {
  const x = [...b];
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k]![i]!) > Math.abs(A[p]![i]!)) p = k;
    [A[i], A[p]] = [A[p]!, A[i]!];
    [x[i], x[p]] = [x[p]!, x[i]!];
    for (let k = i + 1; k < n; k++) {
      const m = A[k]![i]! / A[i]![i]!;
      for (let j = i; j < n; j++) A[k]![j]! -= m * A[i]![j]!;
      x[k]! -= m * x[i]!;
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) x[i]! -= A[i]![j]! * x[j]!;
    x[i]! /= A[i]![i]!;
  }
  return x;
}

export const szerokoscProgu = (n: number) => xProgu(n) - xProgu(n - 1);
