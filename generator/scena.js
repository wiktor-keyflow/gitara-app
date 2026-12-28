// Strona renderująca (tylko na komputerze). Dostaje gotową siatkę dłoni i rysuje ją na gryfie.
import * as T from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { LoopSubdivision } from "three-subdivide";

export const KOLORY = ["#1f77d0", "#2a9d4a", "#f08018", "#8a4fc4"];
const SKORA = new T.Color("#eab492");
const SZER = 1600, WYS = 1000;
const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setSize(SZER, WYS);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
r.localClippingEnabled = true;
r.toneMapping = T.NoToneMapping;
const v3 = (a) => new T.Vector3(...a);

function dlon(s) {
  const g = new T.BufferGeometry();
  const kol = new Float32Array(s.skora.length);
  const c = new T.Color();
  for (let i = 0; i < kol.length / 3; i++) {
    c.copy(SKORA);
    const p = new T.Vector3().fromArray(s.skora, i * 3);
    for (const o of s.opuszki) {
      const [a, b] = [v3(o.a), v3(o.b)];
      const os = b.clone().sub(a), dl = os.length();
      os.normalize();
      const w = p.clone().sub(a);
      const t = w.dot(os) / dl;
      if (s.palecPunktu[i] === o.palec && t > 0 && w.addScaledVector(os, -w.dot(os)).length() < o.r * 1.35) c.lerp(new T.Color(KOLORY[o.palec - 1]), T.MathUtils.smoothstep(t, 0.15, 0.4) * 0.9);
    }
    c.toArray(kol, i * 3);
  }
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(s.skora), 3));
  g.setAttribute("color", new T.BufferAttribute(kol, 3));
  g.setIndex(s.trojkaty);
  let m = mergeVertices(g, 0.01);
  m = mergeVertices(LoopSubdivision.modify(m, 2, { split: false, uvSmooth: false, preserveEdges: false, flatOnly: false }), 0.001);
  m.computeVertexNormals();
  // Przedramię łagodnie znika, zamiast kończyć się ucięciem.
  const [n0, nz] = [v3(s.nadgarstek.p), v3(s.nadgarstek.z)];
  const [pp, kk] = [m.getAttribute("position"), m.getAttribute("color")];
  const rgba = new Float32Array(pp.count * 4);
  for (let i = 0; i < pp.count; i++) {
    const t = new T.Vector3().fromBufferAttribute(pp, i).sub(n0).dot(nz);
    rgba.set([kk.getX(i), kk.getY(i), kk.getZ(i), s.pudlo ? 1 : 1 - T.MathUtils.smoothstep(t, 95, 190)], i * 4);
  }
  m.setAttribute("color", new T.BufferAttribute(rgba, 4));
  return new T.Mesh(m, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, transparent: true }));
}

function gryf(s, grupa) {
  const drewno = new T.MeshStandardMaterial({ color: "#b98350", roughness: 0.6 });
  const deska = new T.MeshStandardMaterial({ color: "#4a3226", roughness: 0.7 });
  const [x0, x1] = [0, s.dokad];

  // Tył gryfu: zaokrąglony przekrój, rozszerza się w stronę pudła.
  const N = 40, poz = [], idx = [];
  for (const x of [x0, x1]) for (let i = 0; i <= N; i++) {
    const a = Math.PI * (i / N);
    poz.push(x, Math.cos(a) * s.pol(x), -Math.sin(a) * s.grubosc - 0.01);
  }
  for (let i = 0; i < N; i++) idx.push(i, i + 1, N + 1 + i, i + 1, N + 2 + i, N + 1 + i);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(poz, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  drewno.side = T.DoubleSide;
  grupa.add(new T.Mesh(g, drewno));
  const plyta = (xa, xb, wa, wb, z0, z1, mat) => {
    const sh = new T.Shape([[xa, -wa], [xb, -wb], [xb, wb], [xa, wa]].map((p) => new T.Vector2(...p)));
    const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false }), mat);
    m.position.z = z0;
    grupa.add(m);
  };
  plyta(x0, x1, s.pol(x0), s.pol(x1), -5, 0, deska);
  // Kawałek główki i siodełko.
  if (!s.bezGlowki) plyta(-70, -3, 33, s.pol(0), -16, -2, drewno);
  plyta(-4, 0, s.pol(0), s.pol(0), -5, 2.2, new T.MeshStandardMaterial({ color: "#f4efe2", roughness: 0.5 }));
  const metal = new T.MeshStandardMaterial({ color: "#d9dce0", roughness: 0.3, metalness: 0.35 });
  const walec = (a, b, rr, mat) => {
    const m = new T.Mesh(new T.CylinderGeometry(rr, rr, a.distanceTo(b), 12), mat);
    m.position.copy(a).lerp(b, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    grupa.add(m);
  };
  for (const x of s.progi) if (x < x1) walec(new T.Vector3(x, -s.pol(x), 0), new T.Vector3(x, s.pol(x), 0), 1, metal);
  s.struny.forEach((st, i) => {
    const mat = new T.MeshStandardMaterial(i < 3 ? { color: "#c9b48c", roughness: 0.35, metalness: 0.3 } : { color: "#f3f1ea", roughness: 0.3 });
    for (let k = 0; k + 1 < st.length; k++) walec(v3(st[k]), v3(st[k + 1]), [0.62, 0.55, 0.5, 0.55, 0.47, 0.42][i], mat);
  });
}

function pudlo(grupa, s, pol) {
  const drewno = new T.MeshStandardMaterial({ color: "#e2b878", roughness: 0.6 });
  const Z = -9, H = 480;
  const o = new T.Shape();
  o.moveTo(315, 0);
  o.bezierCurveTo(315, 95, 345, 135, 410, 135); o.bezierCurveTo(480, 135, 500, 108, 545, 112);
  o.bezierCurveTo(610, 118, 620, 172, 690, 172); o.bezierCurveTo(770, 172, 795, 90, 795, 0);
  o.bezierCurveTo(795, -90, 770, -172, 690, -172); o.bezierCurveTo(620, -172, 610, -118, 545, -112);
  o.bezierCurveTo(500, -108, 480, -135, 410, -135); o.bezierCurveTo(345, -135, 315, -95, 315, 0);
  const otwor = new T.Path(); otwor.absarc(H, 0, 41, 0, Math.PI * 2, true); o.holes.push(otwor);
  const plyta = new T.Mesh(new T.ExtrudeGeometry(o, { depth: 3, bevelEnabled: false, curveSegments: 60 }), drewno);
  plyta.position.z = Z - 3;
  const dno = new T.Mesh(new T.CircleGeometry(60, 60), new T.MeshStandardMaterial({ color: "#3a2417", roughness: 1 }));
  dno.position.set(H, 0, Z - 25);
  grupa.add(plyta, dno);
  for (const [a, b, c] of [[44, 47, "#5a3620"], [49, 55, "#a8552c"], [57, 59, "#5a3620"]]) {
    const m = new T.Mesh(new T.RingGeometry(a, b, 90), new T.MeshStandardMaterial({ color: c, roughness: 0.7 }));
    m.position.set(H, 0, Z + 0.15);
    grupa.add(m);
  }
  const mostek = new T.Mesh(new T.BoxGeometry(26, 170, 8), new T.MeshStandardMaterial({ color: "#4a3226", roughness: 0.7 }));
  mostek.position.set(636, 0, Z + 4);
  grupa.add(mostek);
}

window.rysuj = (s) => {
  const pol = (x) => (s.szer[0] + (s.szer[1] - s.szer[0]) * x) / 2;
  const sc = new T.Scene();
  const w = s.widok;
  const obiekty = new T.Group();
  if (s.pudlo) pudlo(obiekty, s, pol);
  gryf({ ...s, pol }, obiekty);
  const siatka = dlon(s);
  obiekty.add(siatka);
  for (const n of s.paznokcie) {
    const m = new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.MeshStandardMaterial({ color: n.kolor === null ? "#f7d3c0" : new T.Color(KOLORY[n.kolor]).lerp(new T.Color("#fff"), 0.3), roughness: 0.35 }));
    m.scale.set(...n.wym);
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(v3(n.x), v3(n.y), v3(n.z)));
    m.position.set(...n.p);
    obiekty.add(m);
  }
  obiekty.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  sc.add(obiekty);
  const cam = new T.PerspectiveCamera(w.kat ?? 22, SZER / WYS, 10, 5000);
  cam.position.set(...w.oko); cam.up.set(...w.gora); cam.lookAt(...w.cel); cam.updateMatrixWorld();
  if (w.tnij !== undefined) r.clippingPlanes = [new T.Plane(new T.Vector3(1, 0, 0), -w.tnij)];
  else r.clippingPlanes = [];
  sc.add(new T.HemisphereLight("#ffffff", "#c9b6a6", 1.9));
  const l = new T.DirectionalLight("#fff6ea", 2.1);
  const [px, py] = [new T.Vector3(), new T.Vector3()];
  cam.matrixWorld.extractBasis(px, py, new T.Vector3());
  // Światło zawsze z lewej góry kadru, żeby wszystkie obrazy wyglądały tak samo.
  l.position.copy(cam.position).addScaledVector(px, -450).addScaledVector(py, 500);
  l.target.position.set(...w.cel);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.6; l.shadow.radius = 5;
  Object.assign(l.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 3000 });
  sc.add(l, l.target);
  r.render(sc, cam);

  const p = document.createElement("canvas");
  p.width = SZER; p.height = WYS;
  const k = p.getContext("2d");
  k.drawImage(r.domElement, 0, 0);
  if (s.strzalka) {
    const [a, b] = s.strzalka.map((q) => { const n = v3(q).project(cam); return [((n.x + 1) / 2) * SZER, ((1 - n.y) / 2) * WYS]; });
    const kat = Math.atan2(b[1] - a[1], b[0] - a[0]);
    k.strokeStyle = k.fillStyle = "#d8344a"; k.lineWidth = 20; k.lineCap = "round";
    k.beginPath(); k.moveTo(...a); k.lineTo(b[0] - 40 * Math.cos(kat), b[1] - 40 * Math.sin(kat)); k.stroke();
    k.beginPath(); k.moveTo(...b);
    for (const o of [2.55, -2.55]) k.lineTo(b[0] + 72 * Math.cos(kat + o), b[1] + 72 * Math.sin(kat + o));
    k.fill();
  }
  const napisy = [];
  obiekty.updateMatrixWorld(true);
  for (const e of s.etykiety) {
    const q = v3(e.p);
    const ray = new T.Raycaster(cam.position, q.clone().sub(cam.position).normalize());
    const traf = ray.intersectObjects(obiekty.children)[0];
    if (traf && traf.distance < cam.position.distanceTo(q) - 14) continue;
    const n = q.project(cam);
    const [x, y] = [((n.x + 1) / 2) * SZER, ((1 - n.y) / 2) * WYS];
    k.beginPath(); k.arc(x, y, 27, 0, 7); k.fillStyle = KOLORY[e.palec - 1]; k.fill();
    k.lineWidth = 4; k.strokeStyle = "#fff"; k.stroke();
    k.fillStyle = "#fff"; k.font = "bold 37px Arial"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(e.palec, x, y + 3);
    napisy.push(e.palec);
  }
  sc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  return { obraz: p.toDataURL("image/webp", 0.9), napisy };
};
window.gotowe = true;
