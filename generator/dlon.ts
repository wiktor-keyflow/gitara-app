// Model dłoni: siatka i kości z pliku GLB (MIT) oraz własny łańcuch stawów.
// W pliku kości nie są połączone, więc zgięcia liczymy sami jako przesunięcia od pozycji spoczynkowej.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { Matrix4, Quaternion, Vector3 } from "three";
import { DLON_MM } from "./wymiary.ts";

export const PALCE = ["index", "middle", "ring", "pinky"] as const;
const STAWY = ["phalanx-proximal", "phalanx-intermediate", "phalanx-distal", "tip"] as const;

export interface Staw {
  p: Vector3;
  x: Vector3;
  y: Vector3;
  z: Vector3;
}
export interface Dlon {
  punkty: Float32Array;
  trojkaty: Uint32Array;
  kosci: string[];
  wagi: Float32Array;
  numery: Uint8Array;
  spoczynek: Record<string, Staw>;
  /** Promień każdego odcinka palca i środek kuli opuszki; [4] to kciuk. */
  palce: { p: Vector3[]; r: number[]; katy: number[] }[];
  skala: number;
}

export function wczytajDlon(strona: "left" | "right", dlonMm = DLON_MM): Dlon {
  const paczka = dirname(createRequire(import.meta.url).resolve("@webxr-input-profiles/assets/package.json"));
  const b = readFileSync(join(paczka, `dist/profiles/generic-hand/${strona}.glb`));
  const dl = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + dl).toString());
  const bin = b.subarray(28 + dl);
  const czytaj = (nr: number): number[] => {
    const a = j.accessors[nr];
    const v = j.bufferViews[a.bufferView];
    const ile = ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 } as Record<string, number>)[a.type]!;
    const [roz, f] = ({
      5121: [1, (o: number) => bin.readUInt8(o)],
      5123: [2, (o: number) => bin.readUInt16LE(o)],
      5125: [4, (o: number) => bin.readUInt32LE(o)],
      5126: [4, (o: number) => bin.readFloatLE(o)],
    } as Record<number, [number, (o: number) => number]>)[a.componentType as number]!;
    const krok = v.byteStride ?? ile * roz;
    const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const w: number[] = [];
    for (let i = 0; i < a.count; i++) for (let k = 0; k < ile; k++) w.push(f(start + i * krok + k * roz));
    return w;
  };
  const prym = j.meshes[0].primitives[0];
  const skin = j.skins[0];
  const kosci: string[] = skin.joints.map((i: number) => j.nodes[i].name);
  const ibm = czytaj(skin.inverseBindMatrices);
  const surowe = Object.fromEntries(
    kosci.map((n, i) => [n, new Matrix4().fromArray(ibm.slice(i * 16, i * 16 + 16)).invert()]),
  );
  const poz = (n: string) => new Vector3().setFromMatrixPosition(surowe[n]!);
  const skala = dlonMm / poz("wrist").distanceTo(poz("middle-finger-tip"));
  const spoczynek: Record<string, Staw> = {};
  for (const n of kosci) {
    const [x, y, z] = [new Vector3(), new Vector3(), new Vector3()];
    surowe[n]!.extractBasis(x, y, z);
    spoczynek[n] = { p: poz(n).multiplyScalar(skala), x: x.normalize(), y: y.normalize(), z: z.normalize() };
  }
  const punkty = Float32Array.from(czytaj(prym.attributes.POSITION), (v) => v * skala);
  const numery = Uint8Array.from(czytaj(prym.attributes.JOINTS_0));
  let wagi = Float32Array.from(czytaj(prym.attributes.WEIGHTS_0));
  if (j.accessors[prym.attributes.WEIGHTS_0].componentType === 5121) wagi = wagi.map((w) => w / 255);

  const wierzcholki = (kosc: string) => {
    const k = kosci.indexOf(kosc);
    const w: Vector3[] = [];
    for (let i = 0; i < punkty.length / 3; i++)
      for (let m = 0; m < 4; m++)
        if (numery[i * 4 + m] === k && wagi[i * 4 + m]! > 0.5) w.push(new Vector3().fromArray(punkty, i * 3));
    return w;
  };
  const palce = [...PALCE.map((f) => STAWY.map((s) => `${f}-finger-${s}`)), ["thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip"]].map((nazwy, nr) => {
    const p = nazwy.map((n) => spoczynek[n]!.p.clone());
    const r = [0, 1, 2].map((i) => {
      const os = p[i + 1]!.clone().sub(p[i]!);
      const dl = os.length();
      os.normalize();
      const d = wierzcholki(nazwy[i]!)
        .map((w) => w.sub(p[i]!))
        .filter((w) => w.dot(os) > dl * 0.2 && w.dot(os) < dl * 0.9)
        .map((w) => w.addScaledVector(os, -w.dot(os)).length())
        .sort((a, b) => a - b);
      return d[Math.floor(d.length / 2)] ?? 6;
    });
    // Prawdziwy koniec palca wystaje poza ostatnią kość; środek kuli opuszki leży promień przed nim.
    const os = p[3]!.clone().sub(p[2]!).normalize();
    const koniec = Math.max(...[...wierzcholki(nazwy[2]!), ...wierzcholki(nazwy[3]!)].map((w) => w.sub(p[2]!).dot(os)));
    p[3] = p[2]!.clone().addScaledVector(os, koniec - r[2]!);
    const przed = nr < 4 ? spoczynek[`${PALCE[nr]}-finger-metacarpal`]!.p : spoczynek.wrist!.p;
    const odc = [p[0]!.clone().sub(przed), p[1]!.clone().sub(p[0]!), p[2]!.clone().sub(p[1]!), p[3].clone().sub(p[2]!)];
    // Kąt zgięcia w spoczynku, liczony wokół osi zginania danego stawu.
    const katy = [0, 1, 2].map((i) => {
      const o = spoczynek[nazwy[i]!]!.x;
      const a = odc[i]!.clone().projectOnPlane(o);
      const c = odc[i + 1]!.clone().projectOnPlane(o);
      return -Math.atan2(a.clone().cross(c).dot(o), a.dot(c));
    });
    return { p, r, katy };
  });
  return { ...przedluz({ punkty, wagi, numery, trojkaty: czytaj(prym.indices) }, spoczynek.wrist!, kosci.indexOf("wrist")), kosci, spoczynek, palce, skala };
}

/** Model kończy się płaskim denkiem tuż za nadgarstkiem. Zdejmujemy je i dobudowujemy przedramię z pierścieni. */
function przedluz(s: { punkty: Float32Array; wagi: Float32Array; numery: Uint8Array; trojkaty: number[] }, nad: Staw, kosc: number) {
  const pkt = (i: number) => new Vector3().fromArray(s.punkty, i * 3);
  const n = s.punkty.length / 3;
  const wzdluz = Array.from({ length: n }, (_, i) => pkt(i).sub(nad.p).dot(nad.z));
  const kraniec = Math.max(...wzdluz);
  const klucz = (i: number) => pkt(i).toArray().map((x) => x.toFixed(2)).join();
  // Denko jest ścięte ukośnie, więc poznajemy je po kierunku ścianki, a nie po położeniu.
  const denko = new Set<string>();
  const troj: number[] = [];
  for (let i = 0; i < s.trojkaty.length; i += 3) {
    const t = s.trojkaty.slice(i, i + 3);
    const [a, b, c] = t.map(pkt) as [Vector3, Vector3, Vector3];
    const norm = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    if (norm.dot(nad.z) > 0.7 && t.every((k) => wzdluz[k]! > kraniec - 15)) for (const k of t) denko.add(klucz(k));
    else troj.push(...t);
  }
  const srodek = new Vector3();
  const brzeg = new Map<string, Vector3>();
  for (const i of troj) if (denko.has(klucz(i))) brzeg.set(klucz(i), pkt(i));
  for (const p of brzeg.values()) srodek.addScaledVector(p, 1 / brzeg.size);
  const kat = (p: Vector3) => Math.atan2(p.clone().sub(srodek).dot(nad.y), p.clone().sub(srodek).dot(nad.x));
  const pier = [...brzeg.values()].sort((p, q) => kat(p) - kat(q));
  const nowe: number[] = [];
  const M = pier.length;
  const DLUGOSCI = [0, 6, 14, 28, 50, 80, 115, 150, 185, 220, 300];
  DLUGOSCI.forEach((dl, k) => {
    for (const p of pier) nowe.push(...srodek.clone().add(p.clone().sub(srodek).multiplyScalar(1 + (0.3 * dl) / 150)).addScaledVector(nad.z, dl).toArray());
    if (k === 0) return;
    for (let i = 0; i < M; i++) {
      const [a, b, c, d] = [(k - 1) * M + i, (k - 1) * M + ((i + 1) % M), k * M + i, k * M + ((i + 1) % M)].map((x) => x + n) as [number, number, number, number];
      troj.push(a, b, c, b, d, c);
    }
  });
  const ile = nowe.length / 3;
  const wagi = new Float32Array((n + ile) * 4);
  const numery = new Uint8Array((n + ile) * 4);
  wagi.set(s.wagi);
  numery.set(s.numery);
  for (let i = n; i < n + ile; i++) [wagi[i * 4], numery[i * 4]] = [1, kosc];
  return { punkty: Float32Array.from([...s.punkty, ...nowe]), wagi, numery, trojkaty: Uint32Array.from(troj) };
}

/**
 * Pozycja: 0-2 nadgarstek (mm), 3-5 obrót dłoni (wektor obrotu), dalej po 4 kąty na palec
 * [zgięcie u nasady, odchylenie w bok, zgięcie środkowe, zgięcie przy opuszce] i 5 na kciuk
 * [zgięcie, odchylenie, skręt, zgięcie środkowe, zgięcie końcowe]. Kąty w radianach, bezwzględne.
 */
export const ILE = 27;
export type Pozycja = number[];

export interface Ulozenie {
  dlon: Matrix4;
  /** Macierze od pozycji spoczynkowej: [palec][staw]. */
  g: Matrix4[][];
  /** Punkty palców w układzie gitary: nasada, środek, koniec, środek kuli opuszki. */
  p: Vector3[][];
  p0: Vector3;
}

const obrotWokol = (s: Staw, ...obroty: [Vector3, number][]) => {
  const q = new Quaternion();
  for (const [os, kat] of obroty) q.multiply(new Quaternion().setFromAxisAngle(os, kat));
  const m = new Matrix4().makeRotationFromQuaternion(q);
  const p = s.p.clone().sub(s.p.clone().applyMatrix4(m));
  return m.setPosition(p);
};

export function uloz(d: Dlon, v: Pozycja, bazowy: Quaternion): Ulozenie {
  const rv = new Vector3(v[3], v[4], v[5]);
  const kat = rv.length();
  const q = new Quaternion().setFromAxisAngle(kat > 1e-9 ? rv.divideScalar(kat) : new Vector3(1, 0, 0), kat).multiply(bazowy);
  const nad = d.spoczynek.wrist!.p;
  const dlon = new Matrix4().makeRotationFromQuaternion(q);
  dlon.setPosition(new Vector3(v[0], v[1], v[2]).sub(nad.clone().applyMatrix4(dlon)));
  const g: Matrix4[][] = [];
  const p: Vector3[][] = [];
  for (let f = 0; f < 5; f++) {
    const n = f < 4 ? STAWY.map((s) => `${PALCE[f]}-finger-${s}`) : ["thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal"];
    const s = n.map((x) => d.spoczynek[x]!);
    const o = 6 + f * 4;
    const k = d.palce[f]!.katy;
    const zgiecia = f < 4 ? [v[o]! - k[0]!, v[o + 2]! - k[1]!, v[o + 3]! - k[2]!] : [v[o]!, v[o + 3]! - k[1]!, v[o + 4]! - k[2]!];
    const bok = v[o + 1]!;
    const skret = f < 4 ? 0 : v[o + 2]!;
    const g0 = obrotWokol(s[0]!, [s[0]!.y, bok], [s[0]!.z, skret], [s[0]!.x, -zgiecia[0]!]);
    const g1 = g0.clone().multiply(obrotWokol(s[1]!, [s[1]!.x, -zgiecia[1]!]));
    const g2 = g1.clone().multiply(obrotWokol(s[2]!, [s[2]!.x, -zgiecia[2]!]));
    g.push([g0, g1, g2]);
    const r = d.palce[f]!.p;
    p.push([r[0]!.clone(), r[1]!.clone().applyMatrix4(g0), r[2]!.clone().applyMatrix4(g1), r[3]!.clone().applyMatrix4(g2)].map((x) => x.applyMatrix4(dlon)));
  }
  return { dlon, g, p, p0: new Vector3(v[0], v[1], v[2]) };
}

/** Powierzchnia skóry po ułożeniu, w układzie gitary. */
export function skora(d: Dlon, u: Ulozenie): Float32Array {
  const m = d.kosci.map((n) => {
    const f = n.startsWith("thumb") ? 4 : PALCE.findIndex((x) => n.startsWith(x));
    if (f < 0 || (f < 4 && n.endsWith("metacarpal"))) return new Matrix4();
    const staw = f < 4 ? (n.endsWith("proximal") ? 0 : n.endsWith("intermediate") ? 1 : 2) : n.endsWith("metacarpal") ? 0 : n.endsWith("proximal") ? 1 : 2;
    return u.g[f]![staw]!;
  });
  const wynik = new Float32Array(d.punkty.length);
  const a = new Vector3();
  const s = new Vector3();
  const t = new Vector3();
  for (let i = 0; i < d.punkty.length / 3; i++) {
    a.fromArray(d.punkty, i * 3);
    s.set(0, 0, 0);
    let suma = 0;
    for (let k = 0; k < 4; k++) {
      const w = d.wagi[i * 4 + k]!;
      if (w === 0) continue;
      s.addScaledVector(t.copy(a).applyMatrix4(m[d.numery[i * 4 + k]!]!), w);
      suma += w;
    }
    s.divideScalar(suma).applyMatrix4(u.dlon).toArray(wynik, i * 3);
  }
  return wynik;
}
