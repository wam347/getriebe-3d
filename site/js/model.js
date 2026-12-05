// 3D-Modell des Stirnradgetriebes ST 2-45. Maße in mm, die Wurzelgruppe wird auf 1/100 skaliert.
// Wellenachse = X. Achse A (y = 0): Antriebswelle (links) und Abtriebswelle (rechts), koaxial.
// Achse B (y = −45): Ritzelwelle. Trennfuge Deckel/Gehäuse bei x = 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { GEAR } from './data.js';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';

// ---------------------------------------------------------------- Boolesche Schnitte (echte Bohrungen und Nuten)
const csgEval = new Evaluator(); csgEval.attributes = ['position', 'normal']; csgEval.useGroups = false;
/** Geometrie (oder Mesh) minus Werkzeugkörper; Rückgabe: neue Geometrie */
function cut(base, ...tools) {
  const toBrush = (o) => { const g = (o.isMesh ? o.geometry : o).clone(); if (o.isMesh) { o.updateMatrix(); g.applyMatrix4(o.matrix); } for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); const b = new Brush(g.index ? g.toNonIndexed() : g); b.updateMatrixWorld(); return b; };
  let r = toBrush(base);
  for (const t of tools) { r = csgEval.evaluate(r, toBrush(t), SUBTRACTION); r.updateMatrixWorld(); }
  return r.geometry;
}
const cylY = (r, x, y0, y1, z = 0) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 32); g.translate(x, (y0 + y1) / 2, z); return g; };

export const AXIS = { A: new THREE.Vector3(0, 0, 0), B: new THREE.Vector3(0, -45, 0) };
export const BENCH_Y = -105;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- Werkstoffe
const MAT = {
  paint: { color: 0x47606e, roughness: 0.62, metalness: 0.15 },
  paintIn: { color: 0x8a6a3a, roughness: 0.8, metalness: 0.05 },
  machined: { color: 0xb9bec4, roughness: 0.35, metalness: 0.85 },
  steel: { color: 0xc8cdd3, roughness: 0.28, metalness: 0.9 },
  gear: { color: 0xa9aeb5, roughness: 0.38, metalness: 0.9 },
  gearHard: { color: 0x9fa2a3, roughness: 0.32, metalness: 0.92 },
  chrome: { color: 0xe3e7ec, roughness: 0.14, metalness: 1.0 },
  ball: { color: 0xf2f4f7, roughness: 0.08, metalness: 1.0 },
  sealRed: { color: 0x7a1f17, roughness: 0.7, metalness: 0.0 },
  rubber: { color: 0x1c1d20, roughness: 0.75, metalness: 0.0, side: THREE.DoubleSide },
  spring: { color: 0xd9c58a, roughness: 0.3, metalness: 0.9 },
  blackOx: { color: 0x2a2c30, roughness: 0.45, metalness: 0.7 },
  zinc: { color: 0xb7bcc0, roughness: 0.4, metalness: 0.8 },
  copper: { color: 0xc06a3b, roughness: 0.3, metalness: 0.9 },
  alu: { color: 0xd7dade, roughness: 0.35, metalness: 0.75 },
  spider: { color: 0xb9adc9, roughness: 0.75, metalness: 0.0 },
  cast: { color: 0x55595f, roughness: 0.7, metalness: 0.4 },
  gasket: { color: 0x9aa58a, roughness: 0.9, metalness: 0.0 },
  oil: { color: 0xb7791f, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.55 },
  oilOld: { color: 0x3b2a12, roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.8 },
  glass: { color: 0xbfe3ff, roughness: 0.05, metalness: 0.0, transparent: true, opacity: 0.35 },
  motor: { color: 0x2f5d8a, roughness: 0.55, metalness: 0.25 },
  plate: { color: 0xd8dde2, roughness: 0.4, metalness: 0.7 },
  bench: { color: 0x6b4f35, roughness: 0.85, metalness: 0.0 },
  mat: { color: 0x2d3a34, roughness: 0.95, metalness: 0.0 },
  belt: { color: 0x202124, roughness: 0.8, metalness: 0.0 },
  slot: { color: 0x25292e, roughness: 0.6, metalness: 0.6 },
};
export const CUT_COLOR = 0xd7864a;
function m(name, extra = {}) { return new THREE.MeshStandardMaterial({ ...MAT[name], ...extra }); }

// ---------------------------------------------------------------- Grundformen
/** Drehteil um die X-Achse. prof = [[r, x], …] als Umriss (r ≥ 0). */
function lathe(prof, mat, seg = 56) {
  const g = new THREE.LatheGeometry(prof.map(([r, x]) => new THREE.Vector2(Math.max(r, 0.001), x)), seg);
  g.rotateZ(-Math.PI / 2); // Lathe-Achse Y → X
  // Lathe dreht um Y; nach rotateZ(-90°) wird aus (r,y) → x=y, y=-r … Normale stimmen.
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
/** Rohr x0..x1, Radien ri..ro */
function tube(ri, ro, x0, x1, mat, seg = 56) {
  return lathe([[ri, x0], [ro, x0], [ro, x1], [ri, x1], [ri, x0]], mat, seg);
}
/** Extrudierte Kontur in der Y-Z-Ebene, Tiefe entlang X von x0 bis x1. shape-Koordinaten: (z, y) */
function slab(shape, x0, x1, mat, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
  // Extrusion entlang +Z (shape x = Welt z, shape y = Welt y). rotateY(−90°): (x,y,z) → (−z, y, x)
  g.rotateY(-Math.PI / 2);
  g.translate(x1, 0, 0);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
function roundRect(s, z0, y0, z1, y1, r) {
  s.moveTo(z0 + r, y0); s.lineTo(z1 - r, y0); s.quadraticCurveTo(z1, y0, z1, y0 + r);
  s.lineTo(z1, y1 - r); s.quadraticCurveTo(z1, y1, z1 - r, y1); s.lineTo(z0 + r, y1);
  s.quadraticCurveTo(z0, y1, z0, y1 - r); s.lineTo(z0, y0 + r); s.quadraticCurveTo(z0, y0, z0 + r, y0);
  return s;
}
const circlePath = (cz, cy, r, holeDir = true) => { const p = new THREE.Path(); p.absarc(cz, cy, r, 0, TAU, holeDir); return p; };

/** Zahnrad (Evolventen-Näherung). Achse X, Mitte (x0..x1) auf Achse ax. */
function gear({ m: mod, z, beta = 0, hand = 1, x0, x1, bore = 0, key = null, phase = 0, mat, hub = null, broken = false }) {
  const mt = mod / Math.cos(beta * Math.PI / 180);
  const r = mt * z / 2, ra = r + mod, rf = r - 1.25 * mod, rb = r * Math.cos(20 * Math.PI / 180);
  const inv = (a) => Math.tan(a) - a;
  const aP = Math.acos(rb / r), psi = Math.PI / (2 * z);
  const flank = [];
  const N = 6;
  for (let i = 0; i <= N; i++) {
    const rr = Math.max(rb, rf) + (ra - Math.max(rb, rf)) * i / N;
    const a = Math.acos(Math.min(1, rb / rr));
    flank.push([rr, psi + inv(aP) - inv(a)]);
  }
  const s = new THREE.Shape();
  let first = true;
  for (let k = 0; k < z; k++) {
    const c = phase + k * TAU / z;
    const pts = [];
    if (broken && k === 0) { // abgebrochener Zahn: nur Fußkreis
      pts.push([rf, c - TAU / z / 2 + 0.001], [rf, c + TAU / z / 2 - 0.001]);
    } else {
      pts.push([rf, c - flank[0][1] - 0.02]);
      for (const [rr, t] of flank) pts.push([rr, c - t]);
      for (let i = flank.length - 1; i >= 0; i--) pts.push([flank[i][0], c + flank[i][1]]);
      pts.push([rf, c + flank[0][1] + 0.02]);
    }
    for (const [rr, t] of pts) {
      const X = rr * Math.cos(t), Y = rr * Math.sin(t);
      if (first) { s.moveTo(X, Y); first = false; } else s.lineTo(X, Y);
    }
  }
  s.closePath();
  let holePath = null;
  if (bore) {
    const h = new THREE.Path();
    if (key) { // Bohrung mit Nabennut oben (+Y)
      const b = key.b / 2, top = bore / 2 + key.t2, rb = bore / 2;
      const a0 = Math.asin(b / rb), pts = [];
      for (let i = 0; i <= 48; i++) { const t = Math.PI / 2 + a0 + (TAU - 2 * a0) * i / 48; pts.push(new THREE.Vector2(rb * Math.cos(t), rb * Math.sin(t))); }
      pts.push(new THREE.Vector2(b, top), new THREE.Vector2(-b, top));
      h.setFromPoints(pts);
    } else h.absarc(0, 0, bore / 2, 0, TAU, true);
    holePath = h; if (beta) s.holes.push(h); // geradverzahnt: Bohrung per CSG (Triangulierung mit vielen Zähnen unzuverlässig)
  }
  const depth = x1 - x0, steps = beta ? 12 : 1;
  const g = new THREE.ExtrudeGeometry(s, { depth, steps, bevelEnabled: false, curveSegments: 20 });
  if (beta) { // Schrägverzahnung: Querschnitt entlang der Achse verdrehen
    const pos = g.attributes.position, tb = Math.tan(beta * Math.PI / 180) * hand;
    for (let i = 0; i < pos.count; i++) {
      const X = pos.getX(i), Y = pos.getY(i), Z = pos.getZ(i);
      const ang = (Z - depth / 2) * tb / r;
      const c = Math.cos(ang), sn = Math.sin(ang);
      pos.setXY(i, X * c - Y * sn, X * sn + Y * c);
    }
  }
  // shape (X,Y) → Welt (z = X, y = Y), Extrusion Z → Welt x
  g.rotateY(-Math.PI / 2); g.translate(x1, 0, 0);
  let geo = g;
  if (holePath && !beta) {
    const tool = new THREE.ExtrudeGeometry(new THREE.Shape(holePath.getPoints(48)), { depth: depth + 2, bevelEnabled: false });
    tool.translate(0, 0, -1); tool.rotateY(-Math.PI / 2); tool.translate(x1, 0, 0);
    geo = cut(g, tool);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  return mesh;
}
/** Passfeder Form A (rundstirnig) b × h × l, liegt oben auf der Welle */
function keyMesh(b, h, l, x0, yBottom, mat) {
  const s = new THREE.Shape();
  const r = b / 2;
  s.moveTo(x0 + r, -b / 2); s.lineTo(x0 + l - r, -b / 2); s.absarc(x0 + l - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(x0 + r, b / 2); s.absarc(x0 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 1 });
  // shape: x = Welt x, y = Welt z; Extrusion = Welt y
  g.rotateX(-Math.PI / 2); // Z → Y (nach oben), shape y → −z
  g.translate(0, yBottom, 0);
  return new THREE.Mesh(g, mat);
}
/** Sicherungsring (offen, mit Ösen). Achse X bei x, Radien ri..ro */
function circlip(x, ri, ro, t, mat, inner = false) {
  const s = new THREE.Shape();
  const gap = 0.55, a0 = Math.PI / 2 + gap / 2, a1 = Math.PI / 2 - gap / 2 + TAU;
  s.absarc(0, 0, ro, a0, a1, false);
  s.absarc(0, 0, ri, a1, a0, true);
  const g1 = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 40 });
  const parts = [g1];
  // Ösen
  for (const a of [a0 + 0.12, a1 - 0.12]) {
    const rr = inner ? ri - 1.6 : ro + 1.6, ey = Math.sin(a) * rr, ez = Math.cos(a) * rr;
    const e = new THREE.Shape(); e.absarc(ez, ey, 2.1, 0, TAU, false); e.holes.push(circlePath(ez, ey, 0.9));
    parts.push(new THREE.ExtrudeGeometry(e, { depth: t, bevelEnabled: false, curveSegments: 16 }));
  }
  const g = mergeGeometries(parts);
  g.rotateY(-Math.PI / 2); g.translate(x + t, 0, 0);
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
/** Kontur (shape: x = Welt z, y = Welt y) als Scheibe von x0 bis x1 */
function extrudeX(shape, x0, x1, opts = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: 24, ...opts });
  g.rotateY(-Math.PI / 2); g.translate(x1, 0, 0);
  return g;
}
/** Rillenkugellager d × D × B, Mitte xc */
function bearing(d, D, B, xc, mats, sealed) {
  const grp = new THREE.Group();
  const x0 = xc - B / 2, x1 = xc + B / 2, w = (D - d) / 2;
  const ri = d / 2, ro = D / 2, rIn = ri + w * 0.34, rOut = ro - w * 0.34, rp = (ri + ro) / 2, rb = w * 0.27;
  const ch = 0.6;
  grp.add(lathe([[rOut, x0 + ch], [rOut + ch, x0], [ro - ch, x0], [ro, x0 + ch], [ro, x1 - ch], [ro - ch, x1], [rOut + ch, x1], [rOut, x1 - ch],
    [rOut, xc + rb * 0.7], [rOut + rb * 0.35, xc], [rOut, xc - rb * 0.7], [rOut, x0 + ch]], mats.ring, 64));
  grp.add(lathe([[ri, x0 + ch], [ri + ch, x0], [rIn - ch, x0], [rIn, x0 + ch], [rIn, xc - rb * 0.7], [rIn - rb * 0.35, xc], [rIn, xc + rb * 0.7], [rIn, x1 - ch],
    [rIn - ch, x1], [ri + ch, x1], [ri, x1 - ch], [ri, x0 + ch]], mats.ring, 64));
  const n = Math.max(7, Math.floor(TAU * rp / (rb * 2.6)));
  const sg = new THREE.SphereGeometry(rb, 14, 10);
  const balls = [];
  for (let k = 0; k < n; k++) { const a = k / n * TAU; const g2 = sg.clone(); g2.translate(xc, Math.sin(a) * rp, Math.cos(a) * rp); balls.push(g2); }
  grp.add(new THREE.Mesh(mergeGeometries(balls), mats.ball));
  if (sealed) for (const x of [x0 + 0.8, x1 - 0.8]) grp.add(tube(rIn + 0.2, rOut - 0.2, x - 0.4, x + 0.4, mats.seal, 64));
  return grp;
}
/** Radialwellendichtring Form AS, Dichtlippe zur Seite lipDir (−1/+1 = zum Öl) */
function rwdr(d, D, b, x0, lipDir, mats) {
  const grp = new THREE.Group();
  const x1 = x0 + b, rS = d / 2, rD = D / 2, mid = (rS + rD) / 2;
  const L = (x) => lipDir > 0 ? x0 + (x1 - x0) * x : x1 - (x1 - x0) * x; // 0 = Luftseite, 1 = Ölseite
  grp.add(lathe([[rD - 0.2, L(0)], [rD, L(0.05)], [rD, L(0.95)], [rD - 0.2, L(1)], [mid + 1, L(1)], [mid + 1, L(0.85)], [rS + 1.5, L(0.75)], [rS - 0.15, L(0.62)],
    [rS + 0.4, L(0.48)], [rS + 1.2, L(0.42)], [rS + 0.3, L(0.25)], [rS - 0.1, L(0.12)], [rS + 1.5, L(0.05)], [mid, L(0)], [rD - 0.2, L(0)]], mats.rubber, 64));
  grp.add(tube(mid - 0.6, rD - 0.9, L(0.12), L(0.18), mats.metal, 64)); // Versteifungsring (angedeutet)
  const tor = new THREE.TorusGeometry(rS + 1.8, 0.55, 8, 48); tor.rotateY(Math.PI / 2); tor.translate(L(0.55), 0, 0);
  grp.add(new THREE.Mesh(tor, mats.spring));
  return grp;
}
/** Zylinderschraube ISO 4762 mit Innensechskant; Kopfauflage bei xHead, Schaft in +X-Richtung */
const hexPath = (s) => { const p = new THREE.Path(); const R = s / 2 / Math.cos(Math.PI / 6); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU; i ? p.lineTo(R * Math.cos(a), R * Math.sin(a)) : p.moveTo(R * Math.cos(a), R * Math.sin(a)); } return p; };
const DARK = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.9, metalness: 0.2 });
/** Zylinderschraube ISO 4762 mit echtem Innensechskant; Kopfauflage bei xHead, Schaft in dir-Richtung */
function capScrew(d, l, xHead, y, z, mat, dir = 1) {
  const dk = d * 1.5, k = d, s = d * 0.83, t = k * 0.55;
  const xo = xHead - dir * k;                    // Kopfoberseite
  const parts = [];
  const solid = new THREE.CylinderGeometry(dk / 2, dk / 2, k - t, 28); solid.rotateZ(Math.PI / 2); solid.translate((xHead + xo + dir * t) / 2, y, z); parts.push(solid.toNonIndexed());
  const ring = new THREE.Shape(); ring.absarc(0, 0, dk / 2, 0, TAU, false); ring.holes.push(hexPath(s));
  const rg = extrudeX(ring, Math.min(xo, xo + dir * t), Math.max(xo, xo + dir * t), { curveSegments: 28 }); rg.translate(0, y, z); parts.push(rg.toNonIndexed());
  const shank = new THREE.CylinderGeometry(d / 2 * 0.92, d / 2 * 0.92, l, 18); shank.rotateZ(Math.PI / 2); shank.translate(xHead + dir * l / 2, y, z); parts.push(shank.toNonIndexed());
  const grp = new THREE.Group();
  const g = mergeGeometries(parts); g.computeVertexNormals(); grp.add(new THREE.Mesh(g, mat));
  const bot = new THREE.CylinderGeometry(s / 2 / Math.cos(Math.PI / 6), s / 2 / Math.cos(Math.PI / 6), 0.2, 6); bot.rotateZ(Math.PI / 2); bot.translate(xo + dir * (t - 0.1), y, z);
  grp.add(new THREE.Mesh(bot, DARK));
  return grp;
}
/** Gewindestift mit Innensechskant, Achse Y, Stirnfläche oben bei yTop */
function setScrew(d, l, x, yTop, mat) {
  const s = d * 0.5, t = d * 0.6;
  const ring = new THREE.Shape(); ring.absarc(0, 0, d / 2, 0, TAU, false); ring.holes.push(hexPath(s));
  const rg = extrudeX(ring, 0, t, { curveSegments: 20 }).toNonIndexed();
  const solid = new THREE.CylinderGeometry(d / 2, d / 2, l - t, 18); solid.rotateZ(Math.PI / 2); solid.translate(t + (l - t) / 2, 0, 0);
  const g = mergeGeometries([rg, solid.toNonIndexed()]); g.rotateZ(-Math.PI / 2); g.translate(x, yTop, 0); g.computeVertexNormals();
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, mat));
  const bot = new THREE.CylinderGeometry(s / 2 / Math.cos(Math.PI / 6), s / 2 / Math.cos(Math.PI / 6), 0.2, 6); bot.translate(x, yTop - t + 0.1, 0); grp.add(new THREE.Mesh(bot, DARK));
  return grp;
}
/** Gewindebohrung (Innenfläche mit Gewindegängen), Achse X von x0 bis x1 */
function threadBore(r, x0, x1, pitch = 1.5) {
  const pr = []; for (let x = x0; x <= x1 + 1e-6; x += pitch / 2) pr.push([pr.length % 2 ? r - 0.55 : r, x]);
  return lathe(pr, new THREE.MeshStandardMaterial({ color: 0x5b6068, roughness: 0.5, metalness: 0.8, side: THREE.DoubleSide }), 40);
}
/** Lathe-Mesh mit Achse Y bzw. Z (statt X) */
const toY = (mesh) => { mesh.geometry.rotateZ(Math.PI / 2); return mesh; };
const toZ = (mesh) => { mesh.geometry.rotateY(-Math.PI / 2); return mesh; };
/** Rotex-Klaue (Sektor zwischen zwei Zahnkranz-Nocken) bei Winkel a */
function clawShape(a) {
  const s = new THREE.Shape(), h = 0.43; // halber Öffnungswinkel
  s.absarc(0, 0, 20, a - h, a + h, false); s.absarc(0, 0, 12.6, a + h * 0.82, a - h * 0.82, true); s.closePath(); return s;
}
/** Rotex-Zahnkranz: Kreuz mit 4 gerundeten Nocken, Mittelring und kleinen Noppen */
function spiderMesh(x0, x1, mat) {
  const s = new THREE.Shape(), w = 5.2, R = 19, rc = 4.2, ri = 12;
  const u0 = Math.sqrt(ri * ri - w * w);
  const P = (a, u, v) => [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v];
  let first = true;
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2;
    const pts = [[u0, -w], [R - rc, -w]];
    for (let i = 0; i <= 8; i++) { const t = -Math.PI / 2 + i / 8 * Math.PI / 2; pts.push([R - rc + Math.cos(t) * rc, -w + rc + Math.sin(t) * rc]); }
    for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI / 2; pts.push([R - rc + Math.cos(t) * rc, w - rc + Math.sin(t) * rc]); }
    pts.push([u0, w]);
    for (const [u, v] of pts) { const [x, y] = P(a, u, v); if (first) { s.moveTo(x, y); first = false; } else s.lineTo(x, y); }
    const aEnd = a + Math.atan2(w, u0), aNext = a + Math.PI / 2 - Math.atan2(w, u0);
    for (let i = 1; i < 8; i++) { const t = aEnd + (aNext - aEnd) * i / 8; s.lineTo(Math.cos(t) * ri, Math.sin(t) * ri); }
  }
  s.closePath(); s.holes.push(circlePath(0, 0, 8.2));
  const g = extrudeX(s, Math.min(x0, x1) + 0.8, Math.max(x0, x1) - 0.8, { bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 3, curveSegments: 12 });
  const parts = [g.toNonIndexed()];
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; for (const x of [Math.min(x0, x1) - 0.4, Math.max(x0, x1) + 0.4]) { const n = new THREE.CylinderGeometry(1.3, 1.3, 1.2, 12); n.rotateZ(Math.PI / 2); n.translate(x, Math.sin(a) * 15, Math.cos(a) * 15); parts.push(n.toNonIndexed()); } }
  const mg = mergeGeometries(parts); mg.computeVertexNormals();
  return new THREE.Mesh(mg, mat);
}
function hexHead(sw, h, cx, cy, cz, axis, mat) {
  const g = new THREE.CylinderGeometry(sw / 2 / Math.cos(Math.PI / 6), sw / 2 / Math.cos(Math.PI / 6), h, 6);
  if (axis === 'x') g.rotateZ(Math.PI / 2);
  g.translate(cx, cy, cz);
  return new THREE.Mesh(g, mat);
}

// ---------------------------------------------------------------- Umrisse nach Zusammenbauzeichnung SG 150 (Blatt 1)
// Lage wie in der Zeichnung: Abtrieb links (x < 0), Trennfuge x = 0, Lagerdeckel mit Antrieb rechts (x > 0).
const INN = { z0: -38, z1: 38, y0: -89, y1: 46, r: 6 };      // Öffnung an der Trennfuge
const FLG = { z0: -56, z1: 56, y0: -98, y1: 58, r: 10 };     // Flansch
const W_OUT = 46, W_IN = 38;                                  // Gehäusebreite außen/innen (halbe)
export const SCREW_POS = [[50, -50], [50, 50], [-45, 50], [-88, 50], [-88, -50], [-45, -50]].map(([y, z]) => ({ y, z }));
export const PIN_POS = [{ y: 28, z: -50 }, { y: -68, z: 50 }];
const outline = (o) => roundRect(new THREE.Shape(), o.z0, o.y0, o.z1, o.y1, o.r);
const innerPath = () => { const p = new THREE.Path(); roundRect(p, INN.z0, INN.y0, INN.z1, INN.y1, INN.r); return p; };
const topY = (x) => 41.8 + (x + 108) * (52 - 41.8) / 99;      // Oberkante Gehäuse (schräg wie in der Zeichnung)
const floorY = (x) => -63 + (x + 62) * (-31 / 62);           // schräger Boden der Zahnradkammer
/** Profil in der X-Y-Ebene (wie die Zeichnung), entlang Z von z0 bis z1 extrudiert */
function prof(points, z0, z1, mat, holes = []) {
  const s = new THREE.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
  for (const h of holes) { const p = new THREE.Path(); h.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
/** Lathe-Profil an der Ebene x = −2,5 spiegeln (für Teile, die früher auf der anderen Seite lagen) */
const mir = (pr) => pr.map(([r, x]) => [r, -x - 5]).reverse();
const MX = (x) => -x - 5;
const FX = -32; // Lage des Einfüllstutzens (Pos. 38) in x

// ---------------------------------------------------------------- Aufbau
/**
 * Baut alle Teile. Rückgabe: { root, parts: Map(pos → {obj, spin, meshes, home}), extras }
 * obj: Gruppe des Teils (wird verschoben), spin: Untergruppe mit Pivot auf der Wellenachse (wird gedreht)
 */
export function buildGearbox() {
  const root = new THREE.Group(); root.scale.setScalar(0.01); root.name = 'getriebe';
  const parts = new Map();
  const add = (pos, axis, build, opts = {}) => {
    const obj = new THREE.Group(); obj.name = 'pos' + pos;
    const spin = new THREE.Group();
    const piv = axis ? AXIS[axis] : new THREE.Vector3();
    spin.position.copy(piv);
    const inner = new THREE.Group(); inner.position.copy(piv).multiplyScalar(-1);
    spin.add(inner); obj.add(spin); root.add(obj);
    const res = build(inner) || {};
    const meshes = []; obj.traverse(o => { if (o.isMesh) { o.userData.pos = pos; o.castShadow = true; o.receiveShadow = true; meshes.push(o); } });
    const entry = { pos, obj, spin, inner, meshes, axis, ...res, ...opts };
    parts.set(pos, entry);
    return entry;
  };
  const M = () => ({ // eigene Materialien je Teil (für Hervorhebung)
    ring: m('chrome'), ball: m('ball'), seal: m('sealRed'), rubber: m('rubber'), metal: m('steel'), spring: m('spring'),
  });

  // ---------------- Pos. 1 Gehäuse (Abtriebsseite, links der Trennfuge)
  add(1, null, (g) => {
    const paint = m('paint'), mach = m('machined');
    // Seitenwände mit der Außenkontur der Zeichnung
    const side = [[-118, -95], [-8.5, -95], [-8.5, topY(-8.5)], [-108, 41.8], [-118, 31]];
    g.add(prof(side, W_IN, W_OUT, paint), prof(side, -W_OUT, -W_IN, paint));
    // Decke (schräg), Boden, linke Wand
    g.add(new THREE.Mesh(cut(prof([[-118, 31], [-108, 41.8], [-8.5, topY(-8.5)], [-8.5, topY(-8.5) - 7], [-110, 34]], -W_IN - 0.5, W_IN + 0.5, paint), cylY(8, FX, 20, 70)), paint));
    g.add(prof([[-118, -95], [-8.5, -95], [-8.5, -87.5], [-118, -87.5]], -W_IN - 0.5, W_IN + 0.5, paint));
    // schräger Kammerboden (Ölsumpf an der Trennfuge) mit Kernaussparung darunter
    g.add(prof([[-78, -70], [-62, -70], [-62, -63], [-8.5, floorY(-8.5)], [-8.5, -88], [-78, -88]], -W_IN - 0.5, W_IN + 0.5, paint));
    g.add(prof([[-110, -66], [-77, -66], [-77, -58], [-110, -58]], -W_IN - 0.5, W_IN + 0.5, paint)); // Rippe zwischen den Kernaussparungen
    const lw = new THREE.Shape(); roundRect(lw, -W_IN - 0.5, -95, W_IN + 0.5, 34, 3); lw.holes.push(circlePath(0, 0, 26));
    g.add(slab(lw, -118, -110, paint));
    // Lagerwand W1 (Abtriebslager rechts + Ritzelwellenlager links), unten in den schrägen Boden übergehend
    const w1 = new THREE.Shape(); roundRect(w1, -W_IN - 0.5, -70, W_IN + 0.5, 36, 2); w1.holes.push(circlePath(0, 0, 26)); w1.holes.push(circlePath(0, -45, 16));
    g.add(slab(w1, -78, -62, paint));
    // Lagernabe W2 für das Ritzelwellenlager an der Trennfuge (Rippe vom Boden)
    g.add(lathe([[20, -37], [25.5, -37], [25.5, -21], [20, -21], [20, -37]], paint, 64).translateY(-45));
    g.add(prof([[-36, -68], [-22, -68], [-22, floorY(-22) - 2], [-36, floorY(-36) - 2]], -5, 5, paint));
    // Lagerrohr der Abtriebswelle (zwischen linker Wand und W1) und Dichtungsbuckel außen
    g.add(tube(26, 33, -110, -78, paint));
    g.add(lathe([[21, -125.6], [31, -125.6], [33, -123], [33, -118], [26, -118], [26, -119.6], [21, -119.6], [21, -125.6]], paint, 64));
    // Flansch an der Trennfuge
    const fl = outline(FLG); fl.holes.push(innerPath());
    for (const p of [...SCREW_POS, ...PIN_POS]) fl.holes.push(circlePath(p.z, p.y, 3.2));
    g.add(slab(fl, -9, 0, mach));
    // Füße (Fußleisten links und rechts, Mitte freigestellt)
    g.add(prof([[-118, -105], [-96, -105], [-96, -99], [-32, -99], [-32, -105], [-8.5, -105], [-8.5, -94.6], [-118, -94.6]], -66, 66, paint));
    for (const z of [-54, 54]) for (const x of [-108, -20]) { const h = new THREE.CylinderGeometry(4.5, 4.5, 10.5, 20); h.translate(x, -100, z); g.add(new THREE.Mesh(h, new THREE.MeshStandardMaterial({ color: 0x111317 }))); }
    // Auge für die Ölablassschraube (vorne) und für die Einfüllschraube (oben an der Trennfuge)
    // Ölablass-Auge vorne: Ring mit Gewindebohrung M12 × 1,5
    const eye = toZ(lathe([[6, 0], [11, 0], [11, 3], [6, 3], [6, 0]], mach, 40)); eye.position.set(-26, -84, W_OUT); g.add(eye);
    const tb1 = toZ(threadBore(6, 0, 3)); tb1.position.set(-26, -84, W_OUT); g.add(tb1);
    const d1 = new THREE.Mesh(new THREE.CircleGeometry(6, 24), DARK); d1.position.set(-26, -84, W_OUT + 0.05); g.add(d1);
    // Einfüll-Auge oben: Ring mit Gewindebohrung M16 × 1,5
    const yb = topY(FX) - 1;
    const boss = toY(lathe([[8, 0], [14, 0], [13.5, 7], [8, 7], [8, 0]], mach, 40)); boss.position.set(FX, yb, 0); g.add(boss);
    const tb2 = toY(threadBore(8, -7, 7)); tb2.position.set(FX, yb, 0); g.add(tb2); // Gewinde durch Auge und Decke
    return { paint, mach };
  }, { clip: true });

  // Schauglas + Typenschild (gehören zum Gehäuse, werden beim Schnitt ausgeblendet)
  const extras = new THREE.Group(); root.add(extras);
  const sight = new THREE.Group(); extras.add(sight);
  const SX = -52, SZ = W_OUT;
  { const ring = toZ(lathe([[8, 0], [11, 0], [11, 3.5], [8, 3.5], [8, 0]], m('machined'), 48)); ring.position.set(SX, -70, SZ); sight.add(ring);
    const back = new THREE.Mesh(new THREE.CircleGeometry(8, 32), new THREE.MeshStandardMaterial({ color: 0xe8ecef, roughness: 0.6 })); back.position.set(SX, -70, SZ + 0.3); sight.add(back);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(8, 32), m('glass')); gl.position.set(SX, -70, SZ + 3.2); gl.renderOrder = 3; sight.add(gl);
    for (const y of [-66, -74]) { const l = new THREE.BoxGeometry(14, 0.6, 0.3); l.translate(SX, y, SZ + 3.4); sight.add(new THREE.Mesh(l, new THREE.MeshBasicMaterial({ color: 0xff4444 }))); }
    sight.userData.sight = true; }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(36, 20, 0.8), [m('plate'), m('plate'), m('plate'), m('plate'), new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.5, metalness: 0.3 }), m('plate')]);
  plate.position.set(-84, 12, W_OUT + 0.5); extras.add(plate);
  plate.userData.plate = true;
  const sightLevel = new THREE.Mesh(new THREE.BoxGeometry(16, 1, 0.4), new THREE.MeshStandardMaterial({ color: 0xc9862a, roughness: 0.25 }));
  const sightOld = new THREE.MeshStandardMaterial({ color: 0x3a2810, roughness: 0.25 }), sightNew = sightLevel.material;
  sightLevel.userData.sightOil = true; extras.add(sightLevel);

  // ---------------- Pos. 23 Flachdichtung (x 0..0,6)
  add(23, null, (g) => {
    const s = outline(FLG); s.holes.push(innerPath()); for (const p of [...SCREW_POS, ...PIN_POS]) s.holes.push(circlePath(p.z, p.y, 3.4));
    g.add(slab(s, 0, 0.6, m('gasket')));
  }, { clip: true });

  // ---------------- Pos. 2 Lagerdeckel (rechts): Flanschplatte + kegelige Haube mit Lagerbuckel
  add(2, null, (g) => {
    const paint = m('paint'), mach = m('machined');
    const s = outline(FLG); s.holes.push(circlePath(0, 0, 23.5)); for (const p of [...SCREW_POS, ...PIN_POS]) s.holes.push(circlePath(p.z, p.y, 3.3));
    g.add(slab(s, 0.6, 7, mach));
    g.add(lathe([[23.5, 7], [55, 7], [40, 56], [31.5, 60], [31.5, 74], [13, 74], [13, 72], [23.5, 72], [23.5, 48], [38.6, 44], [46.9, 17], [23.5, 17], [23.5, 7]], paint, 72));
    // Gewindebohrungen für Abdrück-/Aufhängeschrauben wie in der Zeichnung angedeutet
    return { paint, mach };
  }, { clip: true });

  // ---------------- Pos. 5 Antriebswelle (Achse A, rechts)
  add(5, 'A', (g) => {
    const st = m('steel');
    g.add(lathe([[0, -20], [5.5, -20], [6, -19.5], [6, 1], [10, 1.5], [10, 73], [8, 75], [8, 148.4], [7.4, 149], [0, 149]], st));
    const dm = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), new THREE.MeshStandardMaterial({ color: 0x111111 })); dm.rotation.y = Math.PI / 2; dm.position.set(149.1, 0, 0); g.add(dm);
    g.add(keyMesh(4.6, 3.03, 24.6, 119.2, 5, m('slot'))); // Passfedernut für Pos. 26
  });
  // Pos. 6 Ritzel
  add(6, 'A', (g) => {
    const mt = m('gearHard');
    const ok = gear({ m: GEAR.m1, z: GEAR.z1, x0: -16, x1: -2, bore: 12, phase: -Math.PI / 2, mat: mt });
    const br = gear({ m: GEAR.m1, z: GEAR.z1, x0: -16, x1: -2, bore: 12, phase: -Math.PI / 2 + 4 * TAU / GEAR.z1, mat: mt, broken: true }); br.visible = false;
    g.add(ok, br); return { gearOk: ok, gearBroken: br };
  });
  // Pos. 30 Spannstift durch Ritzel und Welle (senkrecht)
  add(30, 'A', (g) => {
    const c = new THREE.CylinderGeometry(1.5, 1.5, 20, 16, 1, true, 0.25, TAU - 0.5); c.translate(-9, 0, 0);
    g.add(new THREE.Mesh(c, m('blackOx', { side: THREE.DoubleSide })));
  });
  // Pos. 20 / 10 / 19 Lager + Buchse im Deckel
  add(20, null, (g) => { const k = M(); g.add(bearing(20, 47, 14, 10, k, true)); return { mats: k }; });
  add(10, 'A', (g) => { g.add(tube(10, 14, 17, 48, m('steel'))); });
  add(19, null, (g) => { const k = M(); g.add(bearing(20, 47, 14, 55, k, true)); return { mats: k }; });
  add(15, null, (g) => { g.add(circlip(62.3, 21.5, 25, 1.75, m('blackOx'), true)); });
  add(22, 'A', (g) => { const k = M(); g.add(rwdr(20, 47, 7, 64.6, -1, { ...k, rubber: m('rubber') })); });
  // Pos. 26 Passfeder Kupplung (Welle Ø16, t1 = 3)
  add(26, 'A', (g) => { g.add(keyMesh(5, 5, 25, 119, 5, m('steel'))); });
  // Pos. 34 Rotex-Nabe mit Zahnkranz
  add(34, 'A', (g) => {
    const alu = m('alu', { color: 0x9aa3ad, roughness: 0.45 }), sp = m('spider');
    const hubL = lathe(mir([[8, -150], [20, -150], [20, -122], [19, -120.5], [8, -120.5], [8, -150]]), alu, 48);
    const kw = new THREE.BoxGeometry(40, 3.3, 5.1); kw.translate(130, 8 + 3.3 / 2 - 0.6, 0);          // Nabennut für Passfeder 26 (durchgehend)
    g.add(new THREE.Mesh(cut(hubL, kw, cylY(3, MX(-135), 6, 25)), alu));                              // + radiale Gewindebohrung M6 für Pos. 37
    for (const a of [0, Math.PI]) g.add(new THREE.Mesh(extrudeX(clawShape(a), MX(-150), MX(-162)), alu)); // 2 Klauen
    const spm = spiderMesh(MX(-150.5), MX(-163.5), sp); g.add(spm);
    // radiale Gewindebohrung M6 für den Gewindestift Pos. 37
    const hb = toY(threadBore(3, 10.7, 20, 1)); hb.position.x = MX(-135); g.add(hb);
    return { spider: spm };
  });
  add(37, 'A', (g) => { g.add(setScrew(6, 8, MX(-135), 20, m('blackOx'))); });

  // ---------------- Ritzelwelle (Achse B)
  add(4, 'B', (g) => {
    const st = m('gearHard');
    g.add(lathe([[0, -75], [5.5, -75], [6, -74.5], [6, -62.5], [10, -62], [10, -37], [8.5, -36.5], [8.5, -1.1], [8, -0.6], [0, -0.6]], st).translateY(-45));
    g.add(gear({ m: GEAR.mn2, z: GEAR.z3, beta: GEAR.beta, hand: 1, x0: -61, x1: -37, bore: 0, phase: Math.PI / 2, mat: st }).translateY(-45));
    const dm = new THREE.Mesh(new THREE.CircleGeometry(2, 20), new THREE.MeshStandardMaterial({ color: 0x111111 })); dm.rotation.y = Math.PI / 2; dm.position.set(-0.5, -45, 0); g.add(dm);
    g.add(keyMesh(4.6, 3.03, 9.6, -12.8, 5.5, m('slot')).translateY(-45)); // Passfedernut für Pos. 25
  });
  add(7, 'B', (g) => { g.add(gear({ m: GEAR.m1, z: GEAR.z2, x0: -14, x1: -2, bore: 17, key: { b: 5, t2: 2.3 }, phase: Math.PI / 2 + Math.PI / GEAR.z2, mat: m('gear') }).translateY(-45)); });
  add(25, 'B', (g) => { g.add(keyMesh(5, 5, 10, -13, 5.5, m('steel')).translateY(-45)); });
  add(16, 'B', (g) => { g.add(circlip(-1.6, 8, 10.6, 1, m('blackOx')).translateY(-45)); });
  add(18, null, (g) => { g.add(circlip(-23.8, 18.4, 21.6, 1.75, m('blackOx'), true).translateY(-45)); });
  add(14, null, (g) => { const k = M(); const b = bearing(17, 40, 12, -30, k, false); b.position.y = -45; g.add(b); return { mats: k }; });
  add(13, null, (g) => { const k = M(); const b = bearing(12, 32, 10, -68, k, false); b.position.y = -45; g.add(b); return { mats: k }; });

  // ---------------- Abtriebswelle (Achse A, links)
  add(3, 'A', (g) => {
    const st = m('steel');
    g.add(lathe([[0, -193], [14.5, -193], [15, -192.5], [15, -119.6], [12.5, -119.6], [12.5, -45.6], [12, -45.6], [12, -44.2], [12.5, -44.2], [12.5, -38.5], [12, -38], [0, -38]], st));
    const dm = new THREE.Mesh(new THREE.CircleGeometry(3.5, 20), new THREE.MeshStandardMaterial({ color: 0x111111 })); dm.rotation.y = -Math.PI / 2; dm.position.set(-193.1, 0, 0); g.add(dm);
    g.add(keyMesh(7.6, 4.03, 13.6, -60.3, 8.5, m('slot'))); // Passfedernut für Pos. 27
    const dm2 = new THREE.Mesh(new THREE.CircleGeometry(2.6, 20), DARK); dm2.rotation.y = Math.PI / 2; dm2.position.set(-37.9, 0, 0); g.add(dm2); // Zentrierbohrung DM6
  });
  add(8, 'A', (g) => { g.add(gear({ m: GEAR.mn2, z: GEAR.z4, beta: GEAR.beta, hand: -1, x0: -61.5, x1: -45.5, bore: 25, key: { b: 8, t2: 3.3 }, phase: -Math.PI / 2 + Math.PI / GEAR.z4, mat: m('gear') })); });
  add(27, 'A', (g) => { g.add(keyMesh(8, 7, 14, -60.5, 8.5, m('steel'))); });
  add(39, 'A', (g) => { g.add(circlip(-45.5, 12, 14.8, 1.2, m('blackOx'))); });
  add(12, null, (g) => { const k = M(); g.add(bearing(25, 52, 15, -69.5, k, false)); return { mats: k }; });
  add(9, 'A', (g) => { g.add(tube(12.6, 16, -104.4, -77, m('steel'))); });
  add(11, null, (g) => { const k = M(); g.add(bearing(25, 52, 15, -112, k, true)); return { mats: k }; });
  add(24, 'A', (g) => { g.add(tube(12.6, 17.5, -62, -61.6, m('spring'))); });
  add(17, null, (g) => { g.add(circlip(-104.4, 23.5, 27.5, 2, m('blackOx'), true)); });
  add(21, 'A', (g) => { const k = M(); g.add(rwdr(30, 42, 7, -126.6, 1, { ...k, rubber: m('rubber') })); });
  // Riemenscheibe + Spannelement (links)
  add(35, 'A', (g) => {
    const c = m('cast');
    g.add(lathe(mir([[27.5, 140], [36, 140], [36, 152], [42, 152], [42, 141], [50, 141], [50, 142.5], [46.5, 146.5], [46.5, 147.5], [50, 151.5], [50, 153.5], [46.5, 157.5], [46.5, 158.5], [50, 162.5], [50, 164],
      [42, 164], [42, 160], [36, 160], [36, 176], [27.5, 176], [27.5, 140]]), c, 72));
    const belt = m('belt');
    for (const x of [MX(147), MX(158)]) { const t = new THREE.TorusGeometry(46.8, 2.6, 6, 48, Math.PI * 0.62); t.rotateY(Math.PI / 2); t.rotateX(Math.PI * 0.19); t.translate(x, 0, 0); g.add(new THREE.Mesh(t, belt)); }
  });
  add(36, 'A', (g) => {
    const s = m('steel'), bo = m('blackOx');
    g.add(tube(15, 27.3, -181, -148, s)); g.add(tube(15, 34, -187, -181.2, s));
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; g.add(capScrew(5, 30, -187, Math.sin(a) * 24.5, Math.cos(a) * 24.5, bo, 1)); }
  });

  // ---------------- Verbindungselemente
  add(28, null, (g) => { const bo = m('blackOx'); for (const p of SCREW_POS) g.add(capScrew(6, 18, 8.2, p.y, p.z, bo, -1)); });
  add(29, null, (g) => {
    const sp = m('blackOx');
    for (const p of SCREW_POS) { const t = new THREE.TorusGeometry(4.6, 1.2, 6, 18); t.rotateY(Math.PI / 2); t.translate(7.7, p.y, p.z); g.add(new THREE.Mesh(t, sp)); }
  });
  add(31, null, (g) => { const bo = m('blackOx', { side: THREE.DoubleSide }); for (const p of PIN_POS) { const c = new THREE.CylinderGeometry(3, 3, 18, 18, 1, true, 0.3, TAU - 0.6); c.rotateZ(Math.PI / 2); c.translate(-1, p.y, p.z); g.add(new THREE.Mesh(c, bo)); } });
  // Ölablass vorne unten (Achse Z)
  add(32, null, (g) => {
    const z = m('zinc');
    const h = new THREE.CylinderGeometry(17 / 2 / Math.cos(Math.PI / 6), 17 / 2 / Math.cos(Math.PI / 6), 6, 6); h.rotateX(Math.PI / 2); h.translate(-26, -84, W_OUT + 8); g.add(new THREE.Mesh(h, z));
    const fl = new THREE.CylinderGeometry(9, 9, 1.2, 24); fl.rotateX(Math.PI / 2); fl.translate(-26, -84, W_OUT + 4.4); g.add(new THREE.Mesh(fl, z));
    const sh = new THREE.CylinderGeometry(5.4, 5.4, 6, 20); sh.rotateX(Math.PI / 2); sh.translate(-26, -84, W_OUT + 1); g.add(new THREE.Mesh(sh, z));
  });
  add(33, null, (g) => { const r = new THREE.Mesh(new THREE.TorusGeometry(7, 1, 8, 32), m('copper')); r.scale.set(1, 1, 0.7); r.position.set(-26, -84, W_OUT + 3.4); g.add(r); });
  add(38, null, (g) => {
    const z = m('zinc'), y0 = topY(FX) + 6;
    const h = new THREE.CylinderGeometry(11, 11, 7, 6); h.translate(FX, y0 + 3.5, 0); g.add(new THREE.Mesh(h, z));
    const cap = new THREE.CylinderGeometry(5, 6, 5, 16); cap.translate(FX, y0 + 9.5, 0); g.add(new THREE.Mesh(cap, m('rubber')));
    const sh = new THREE.CylinderGeometry(7.3, 7.3, 12, 20); sh.translate(FX, y0 - 6, 0); g.add(new THREE.Mesh(sh, z));
  });

  // ---------------- Öl im Sumpf (Querschnitt folgt dem schrägen Kammerboden)
  const oilMat = m('oil'), oilOldMat = m('oilOld');
  const oil = new THREE.Mesh(new THREE.BufferGeometry(), oilMat);
  oil.userData.noPick = true; root.add(oil);
  const setOil = (liters, old = false) => {
    const lvl = oilLevelY(liters);
    oil.visible = liters > 0.005;
    oil.material = old ? oilOldMat : oilMat;
    const xl = Math.max(-61.5, Math.min(-0.5, -62 + (lvl + 63) * (62 / -31))); // Schnitt Ölspiegel/Boden
    const pts = lvl >= -63 ? [[-61.5, floorY(-61.5)], [-0.5, floorY(-0.5)], [-0.5, lvl], [-61.5, lvl]] : [[xl, lvl], [-0.5, floorY(-0.5)], [-0.5, lvl]];
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
    oil.geometry.dispose();
    oil.geometry = new THREE.ExtrudeGeometry(sh, { depth: 2 * W_IN - 1, bevelEnabled: false }); oil.geometry.translate(0, 0, -W_IN + 0.5);
    // Schauglas (y −78 … −62): sichtbarer Ölanteil
    const topL = Math.max(-78, Math.min(-62, lvl)), hh = topL + 78;
    sightLevel.visible = hh > 0.3; sightLevel.material = old ? sightOld : sightNew;
    sightLevel.scale.set(1, Math.max(0.01, hh), 1); sightLevel.position.set(SX, -78 + hh / 2, SZ + 1.2);
  };
  setOil(0.35);

  // ---------------- Motor (Kontext, kein Bauteil) – rechts an der Antriebsseite
  const motor = new THREE.Group(); motor.name = 'motor'; root.add(motor);
  { const mm = m('motor');
    motor.add(lathe(mir([[0, -330], [52, -330], [56, -326], [56, -205], [60, -205], [60, -195], [34, -195], [34, -186], [9, -186], [9, -175], [0, -175]]), mm, 64));
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; const f = new THREE.BoxGeometry(118, 3, 6); f.translate(MX(-266), 0, 0); const fm = new THREE.Mesh(f, mm); fm.position.set(0, Math.sin(a) * 57, Math.cos(a) * 57); fm.rotation.x = -a; motor.add(fm); }
    const box = new THREE.BoxGeometry(50, 22, 44); box.translate(MX(-250), 66, 0); motor.add(new THREE.Mesh(box, mm));
    const foot = new THREE.BoxGeometry(110, 12, 120); foot.translate(MX(-265), -99, 0); motor.add(new THREE.Mesh(foot, mm));
    const leg = new THREE.BoxGeometry(90, 42, 70); leg.translate(MX(-265), -72, 0); motor.add(new THREE.Mesh(leg, mm));
    const hub = m('alu', { color: 0x9aa3ad, roughness: 0.45 }); motor.add(lathe(mir([[0, -186], [20, -186], [20, -164], [0, -164]]), hub, 40));
    for (const a of [Math.PI / 2, -Math.PI / 2]) motor.add(new THREE.Mesh(extrudeX(clawShape(a), MX(-152), MX(-164)), hub));
    motor.traverse(o => { if (o.isMesh) { o.userData.motor = true; o.castShadow = true; } });
  }
  const motorSpin = motor;

  // Ölstrahl beim Ablassen und Warnaufsteller für den Ölfleck
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 1, 10), m('oilOld')); stream.visible = false; stream.userData.noPick = true; root.add(stream);
  const warn = new THREE.Group(); root.add(warn); warn.visible = false;
  { const y = new THREE.MeshStandardMaterial({ color: 0xf5c400, roughness: 0.6 });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(14, 40, 4), y); cone.position.set(40, BENCH_Y + 20, 150); warn.add(cone);
    const band = new THREE.Mesh(new THREE.ConeGeometry(9.5, 10, 4), new THREE.MeshStandardMaterial({ color: 0x111111 })); band.position.set(40, BENCH_Y + 22, 150); band.scale.set(1.06, 1, 1.06); warn.add(band);
    warn.traverse(o => o.userData.noPick = true); }

  // ---------------- Werkbank
  const bench = new THREE.Group(); bench.name = 'bench'; root.add(bench);
  { const top = new THREE.Mesh(new THREE.BoxGeometry(840, 30, 700), m('bench')); top.position.set(0, BENCH_Y - 15, 170); top.receiveShadow = true; top.userData.noPick = true; bench.add(top);
    const matG = new THREE.Mesh(new THREE.BoxGeometry(700, 1.2, 360), m('mat')); matG.position.set(30, BENCH_Y + 0.6, 305); matG.receiveShadow = true; matG.userData.noPick = true; bench.add(matG); }

  // Pfützen (Ölverlust / verschüttetes Öl)
  const puddleMat = new THREE.MeshStandardMaterial({ color: 0x1d1408, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 });
  const makePuddle = (x, z, r) => { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 36), puddleMat); p.rotation.x = -Math.PI / 2; p.position.set(x, BENCH_Y + 1.4, z); p.visible = false; p.userData.puddle = true; root.add(p); return p; };
  const puddles = { spill: makePuddle(-26, 95, 70), rwdr: makePuddle(-130, 30, 18), flange: makePuddle(3, 52, 22), drain: makePuddle(-26, 70, 16), rwdr2: makePuddle(70, 30, 14) };

  // Auffangwanne (unter der Ölablassschraube)
  const tray = new THREE.Group(); root.add(tray);
  { const w = m('zinc', { color: 0x8c9aa6, side: THREE.DoubleSide });
    const add2 = (sx, sy, sz, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), w); b.position.set(x, y, z); tray.add(b); };
    const cx = -26, cz = 99, y0 = BENCH_Y;                                    // nah am Gehäuse, damit ausgebaute Teile frei liegen
    add2(84, 1.5, 60, cx, y0 + 0.75, cz);                                    // Boden
    add2(84, 14, 1.5, cx, y0 + 7, cz - 29.25); add2(84, 14, 1.5, cx, y0 + 7, cz + 29.25); // Längswände
    add2(1.5, 14, 57, cx - 41.25, y0 + 7, cz); add2(1.5, 14, 57, cx + 41.25, y0 + 7, cz); // Stirnwände
    const o = new THREE.Mesh(new THREE.BoxGeometry(80, 4, 56), m('oilOld')); o.position.set(cx, y0 + 3.6, cz); o.userData.trayOil = true; tray.add(o); o.visible = false;
    tray.visible = false; tray.traverse(x => x.userData.noPick = true); }

  // Teilmittelpunkte und Bounding-Boxen im Grundzustand
  root.updateMatrixWorld(true);
  for (const e of parts.values()) {
    const b = new THREE.Box3();
    e.obj.updateMatrixWorld(true);
    // Box in Root-Koordinaten (mm)
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    e.meshes.forEach(ms => { ms.geometry.computeBoundingBox(); const bb = ms.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, ms.matrixWorld)); b.union(bb); });
    e.box = b; e.center = b.getCenter(new THREE.Vector3()); e.size = b.getSize(new THREE.Vector3());
  }
  return { root, parts, extras, sight, plate, oil, setOil, motor, bench, puddles, tray, motorSpin, stream, warn, DRAIN: new THREE.Vector3(-26, -84, W_OUT + 6) };
}

function plateTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 284; const x = c.getContext('2d');
  x.fillStyle = '#d9dde1'; x.fillRect(0, 0, 512, 284); x.strokeStyle = '#333'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 268);
  x.fillStyle = '#1b2430'; x.font = 'bold 34px Calibri, Arial'; x.fillText('ST 2-45', 26, 52); x.font = '24px Calibri, Arial'; x.fillText('Stirnradgetriebe', 200, 50);
  x.font = '25px Calibri, Arial';
  [['i', '10,17'], ['n₁ max', '1400 1/min'], ['P₁', '0,37 kW'], ['Öl', 'CLP 220'], ['Menge', '0,35 l']].forEach(([k, v], i) => { x.fillText(k, 26, 92 + i * 36); x.fillText(v, 170, 92 + i * 36); });
  x.font = '20px Calibri, Arial'; x.fillText('Nr. 26-0815 · 2026', 330, 262);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Ölstand: 0,35 l = Mitte Schauglas (y = −70), linear
export const oilLevelY = (l) => -94 + 24 * (l / 0.35);
