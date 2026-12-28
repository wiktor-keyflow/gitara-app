// Prawa ręka: uderzenie kciukiem w dół, przed i po. Dłoń luźno nad otworem, przedramię od strony górnej krawędzi pudła.
import { Matrix4, Quaternion, Vector3 } from "three";
import { lm } from "./chwyt.ts";
import { ILE, uloz, type Dlon } from "./dlon.ts";
import { yStruny } from "./wymiary.ts";

export const UDERZENIE_X = 470;
const ST = Math.PI / 180;

export function kciukWDol(d: Dlon, chwila: "przed" | "po") {
  const w = d.spoczynek.wrist!;
  // Palce wskazują w dół (y) i trochę w stronę gryfu; grzbiet dłoni do patrzącego z przodu.
  const z = new Vector3(0.55, -0.82, 0.12).normalize();
  const y = new Vector3(-0.1, 0, 1).projectOnPlane(z).normalize();
  const baz = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(y.clone().cross(z), y, z).multiply(new Matrix4().makeBasis(w.x, w.y, w.z).transpose()));
  const cel = chwila === "przed" ? new Vector3(UDERZENIE_X, yStruny(0, UDERZENIE_X) - 8, 8) : new Vector3(UDERZENIE_X + 3, yStruny(5, UDERZENIE_X) + 10, 9);
  const luz = [28, 0, 42, 22, 34, 0, 46, 24, 38, 0, 50, 26, 40, 0, 50, 26].map((k) => k * ST);
  const start = Array.from({ length: ILE }, (_, i) => (i < 6 ? [500, -90, 50, 0, 0, 0][i]! : i < 22 ? luz[i - 6]! : 0));
  const { v } = lm((v) => {
    const u = uloz(d, v, baz);
    const k = u.p[4]![3]!;
    const r = [2 * (k.x - cel.x), 2 * (k.y - cel.y), 2 * (k.z - cel.z)];
    for (let i = 0; i < 16; i++) r.push(4 * (v[6 + i]! - luz[i]!));
    // Palce wiszą nad strunami i ich nie dotykają.
    for (let f = 0; f < 4; f++) r.push(2 * Math.max(0, 14 - (u.p[f]![3]!.z - d.palce[f]!.r[2]!)));
    r.push(3 * (v[22]! + 5 * ST), 3 * (v[23]! - 0 * ST), 4 * v[24]!, 3 * (v[25]! - 8 * ST), 3 * (v[26]! - 5 * ST), 4 * v[3]!, 4 * v[4]!, 4 * v[5]!);
    return r;
  }, start);
  return uloz(d, v, baz);
}
