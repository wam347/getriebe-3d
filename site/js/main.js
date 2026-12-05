// Getriebe 3D – Hauptprogramm: Szene, Bedienung, Werkstatt, Szenarien, Kraftfluss, Lexikon.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { buildGearbox, AXIS, BENCH_Y, CUT_COLOR, SCREW_POS } from './model.js';
import { PARTS, P, TOOLS, TOOL, GEAR, PLATE, FLOW, FLOW_AB, WEAR, BEARINGS } from './data.js';
import { createWorkshop, fmtNum } from './workshop.js';
import { SCENARIOS } from './scenarios.js';
import { MYSTERY_IDS } from './scenario-ids.js';
import { PAGES, PAGE } from './lexikon.js';
import { initCalc } from './calc.js';
import { initI18n } from './i18n.js';
import { initMobile } from './mobile.js';
import { locked, setStage, setBypass, ALL as STAGE_ALL } from './stages.js';
import { taskEvent, createTasks } from './tasks.js';
import { api, initOnline, isOnline, currentUser, scenarioStart, scenarioEvent, scenarioSolved, attemptStarted, bestFor, resultHTML, fmtTime, activeComp, openReport, examSkip, currentAttempt, openQuizTopic } from './online.js';

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let toastT;
function toast(msg, kind = 'info') { const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + kind; clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), kind === 'warn' ? 5200 : 3400); }

// ================================================================ Szene
const container = $('#canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
container.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer(); labelRenderer.setSize(innerWidth, innerHeight);
labelRenderer.domElement.id = 'labels-layer'; labelRenderer.domElement.classList.add('hidden');
document.body.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10151f);
scene.fog = new THREE.Fog(0x10151f, 14, 30);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xdbe8ff, 0x3a2c20, 0.55));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 7, 5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); sun.shadow.bias = -0.0004;
scene.add(sun);
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.05, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 0.6; controls.maxDistance = 14; controls.maxPolarAngle = Math.PI * 0.53;
const HOME = { pos: new THREE.Vector3(-0.35, 1.25, 6.4), target: new THREE.Vector3(-1.05, -0.45, 0.7) };
const TRAYVIEW = { pos: new THREE.Vector3(0.1, 7.2, 8.2), target: new THREE.Vector3(0.1, -1.05, 2.75) };
camera.position.copy(HOME.pos); controls.target.copy(HOME.target);

const G = buildGearbox();
scene.add(G.root);
const S = 0.01; // mm → Szene

// Schnittebene (vordere Hälfte weg) und Schnittflächen-Färbung
const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
const OUTER_PARTS = [1, 2, 3, 5, 21, 23, 28, 32, 34, 35, 36, 38];
const CLIP_PARTS = [1, 2, 23, 28, 29, 31, 32, 33];
// Geschlossene Schnittflächen mit Stencil-Verfahren: Rück-/Vorderseiten der Gehäuseteile zählen im Stencil-Puffer,
// danach wird die Schnittebene nur dort (schraffiert) gezeichnet, wo Material liegt – auch bei überlappenden Teilen.
const CAP_PARTS = [1, 2, 23];
const stencilMeshes = [];
const stMat = (side, op) => new THREE.MeshBasicMaterial({ depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc,
  side, clippingPlanes: [cutPlane], stencilFail: op, stencilZFail: op, stencilZPass: op });
const stBack = stMat(THREE.BackSide, THREE.IncrementWrapStencilOp), stFront = stMat(THREE.FrontSide, THREE.DecrementWrapStencilOp);
for (const pos of CAP_PARTS) for (const m of G.parts.get(pos).meshes) {
  if (m.material.side === THREE.DoubleSide || m.geometry.type === 'CircleGeometry') continue; // offene Flächen (Gewinde, Abdeckscheiben) nicht für die Schnittfläche zählen
  for (const mt of [stBack, stFront]) {
    const sm = new THREE.Mesh(m.geometry, mt); sm.renderOrder = 1; sm.visible = false; sm.userData.noPick = true; sm.userData.cap = true; sm.userData.capPos = pos;
    m.add(sm); stencilMeshes.push(sm);
  }
}
function hatchTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#d7864a'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#7a3f17'; x.lineWidth = 3;
  for (let k = -64; k <= 128; k += 32) { x.beginPath(); x.moveTo(k, 64); x.lineTo(k + 64, 0); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(560 / 9, 320 / 9); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const capPlane = new THREE.Mesh(new THREE.PlaneGeometry(560, 320), new THREE.MeshBasicMaterial({ map: hatchTexture(), stencilWrite: true, stencilRef: 0,
  stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp }));
capPlane.position.set(-20, -20, 0); capPlane.renderOrder = 1.1; capPlane.visible = false; capPlane.userData.noPick = true; capPlane.userData.cap = true;
capPlane.onAfterRender = (r) => r.clearStencil();
G.root.add(capPlane);

// ================================================================ Werkstatt
const slots = new Map(); // oberste ausgebaute Baugruppe → Platz auf der Werkbank
const W = createWorkshop({ onChange: wsChanged, toast: (m, k) => toast(m, k), onAct: (t) => { scenarioEvent('act', t); } });
const view = { section: false, xray: false, explode: 0, labels: false, names: false, rotate: false, motor: true };
let sel = null;          // ausgewählte Pos.
let hover = null;
let tool = 'hand';
let scenario = null;
let flowRun = null;      // Kraftfluss-Animation
let flowQuiz = null;     // Kraftfluss selbst klicken

// Teil-Zustände (Animation)
const anim = new Map(); // pos → { pos: V3, quat: Q, from, to, t0, dur }
for (const e of G.parts.values()) { e.curP = new THREE.Vector3(); e.curQ = new THREE.Quaternion(); e.tgtP = new THREE.Vector3(); e.tgtQ = new THREE.Quaternion(); e.tween = null; }

// Ablage-Plätze (Regal-Packen auf der Werkbank)
function groupBox(pos) {
  const b = new THREE.Box3();
  for (const p of PARTS) if (p.pos === pos || (W.isIn(p.pos) && W.outAncestor(p.pos) === pos)) b.union(G.parts.get(p.pos).box);
  return b;
}
function layoutSlot(pos) {
  const box = groupBox(pos), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const q = new THREE.Quaternion();
  const flat = size.x < 0.6 * Math.max(size.y, size.z) && size.y > 22; // Scheiben hinlegen
  if (flat) q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  const corners = []; for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new THREE.Vector3(x, y, z).sub(c).applyQuaternion(q));
  const rb = new THREE.Box3().setFromPoints(corners), rs = rb.getSize(new THREE.Vector3());
  // Belegte Rechtecke
  const used = [...slots.values()].map(s => s.rect);
  const X0 = -300, X1 = 370, Z0 = 140, Z1 = 470, gap = 12;
  let best = null;
  for (let z = Z0; z + rs.z <= Z1 + 200 && !best; z += 10) {
    for (let x = X0; x + rs.x <= X1; x += 10) {
      const r = { x0: x, z0: z, x1: x + rs.x, z1: z + rs.z };
      if (used.every(u => r.x1 + gap <= u.x0 || u.x1 + gap <= r.x0 || r.z1 + gap <= u.z0 || u.z1 + gap <= r.z0)) { best = r; break; }
    }
  }
  if (!best) best = { x0: X0, z0: Z1, x1: X0 + rs.x, z1: Z1 + rs.z };
  const target = new THREE.Vector3((best.x0 + best.x1) / 2, BENCH_Y + 1.2 - rb.min.y, (best.z0 + best.z1) / 2);
  slots.set(pos, { rect: best, q, target, c });
}
function partTarget(e) {
  const pos = e.pos;
  const top = W.outAncestor(pos);
  if (top) {
    if (!slots.has(top)) layoutSlot(top);
    const s = slots.get(top);
    e.tgtQ.copy(s.q); e.tgtP.copy(s.target).sub(s.c.clone().applyQuaternion(s.q));
    return;
  }
  e.tgtQ.identity(); e.tgtP.set(0, 0, 0);
  const p = P[pos];
  if (p.support && !W.isIn(p.support)) e.tgtP.y -= pos === 8 || pos === 27 ? 4 : 2; // liegt lose
  if (view.explode > 0 && !p.fixed) e.tgtP.add(explodeVec(e).multiplyScalar(view.explode));
}
const KEY_HOST = { 25: 4, 26: 5, 27: 3 }; // Passfedern schweben über der Nut ihrer Welle
function explodeVec(e) {
  if (KEY_HOST[e.pos]) { const v = explodeVec(G.parts.get(KEY_HOST[e.pos])); v.y += 40; return v; }
  const c = e.center, p = P[e.pos];
  if (p.fixed) return new THREE.Vector3();
  const v = new THREE.Vector3();
  const deckel = [2, 5, 6, 10, 15, 19, 20, 22, 26, 30, 34, 37, 28, 29, 31, 23].includes(e.pos);
  const ab = [3, 8, 9, 11, 12, 17, 21, 24, 27, 35, 36, 39].includes(e.pos);
  const rz = [4, 7, 13, 14, 16, 18, 25].includes(e.pos);
  if (deckel) v.x = 120 + Math.max(0, c.x) * 0.9;
  else if (ab) v.x = -40 + Math.min(0, c.x + 30) * 1.0;
  else if (rz) { v.x = 40 + (c.x + 30) * 1.1; v.y = 95; v.z = 110; } // nach vorne oben in die Luft
  else v.x = c.x * 0.5;
  if ([28, 29].includes(e.pos)) v.x += 60;
  if ([30, 37].includes(e.pos)) v.y += 40;
  if (e.pos === 16) v.x += 30;                     // Sicherungsring vor das Stirnrad 7, damit Bohrung und Nut sichtbar sind
  if (e.pos === 2) { v.x = 140; v.z = -190; }      // Lagerdeckel nach hinten: Antriebswelle liegt frei
  if ([32, 33].includes(e.pos)) { v.x = 0; v.y = 30; v.z = e.pos === 33 ? 30 : 45; }
  if (e.pos === 38) v.y = 50;
  if (e.pos === 23) v.x = 60;
  return v;
}
function updateTargets(animate = true) {
  // Plätze freigeben, deren Teil nicht mehr oberste ausgebaute Baugruppe ist
  for (const k of [...slots.keys()]) if (W.isIn(k) || W.outAncestor(k) !== k) slots.delete(k);
  // neue Plätze in Ausbau-Reihenfolge vergeben
  const tops = PARTS.filter(p => !W.isIn(p.pos) && W.outAncestor(p.pos) === p.pos && !slots.has(p.pos)).sort((a, b) => W.ps[a.pos].outAt - W.ps[b.pos].outAt);
  for (const p of tops) layoutSlot(p.pos);
  const now = performance.now();
  for (const e of G.parts.values()) {
    const oldP = e.tgtP.clone(), oldQ = e.tgtQ.clone();
    partTarget(e);
    if (oldP.distanceTo(e.tgtP) < 0.01 && oldQ.angleTo(e.tgtQ) < 1e-3) continue;
    if (!animate) { e.curP.copy(e.tgtP); e.curQ.copy(e.tgtQ); e.tween = null; continue; }
    const pull = new THREE.Vector3(...(P[e.pos].pull || [0, 1, 0]));
    e.tween = { fromP: e.curP.clone(), fromQ: e.curQ.clone(), t0: now, dur: 750 + Math.min(450, oldP.distanceTo(e.tgtP)), pull };
  }
}
function stepTweens(now) {
  for (const e of G.parts.values()) {
    if (e.tween) {
      const tw = e.tween, t = Math.min(1, (now - tw.t0) / tw.dur), k = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      e.curP.lerpVectors(tw.fromP, e.tgtP, k);
      const lift = Math.sin(Math.PI * t) * (tw.fromP.distanceTo(e.tgtP) > 80 ? 70 : 0);
      e.curP.y += lift;
      const pullAmt = Math.sin(Math.min(1, t * 2.2) * Math.PI) * 28;
      e.curP.addScaledVector(tw.pull, pullAmt * (1 - k));
      e.curQ.slerpQuaternions(tw.fromQ, e.tgtQ, k);
      if (t >= 1) { e.tween = null; e.curP.copy(e.tgtP); e.curQ.copy(e.tgtQ); }
    }
    e.obj.position.copy(e.curP); e.obj.quaternion.copy(e.curQ);
  }
}

// ================================================================ Darstellung
function applyView() {
  for (const pos of CLIP_PARTS) for (const m of G.parts.get(pos).meshes) {
    if (m.userData.cap) continue;
    const mat = m.material;
    mat.clippingPlanes = view.section && W.inPlace(pos) ? [cutPlane] : null;
    const housing = [1, 2, 23].includes(pos);
    mat.transparent = housing && view.xray && !view.section; mat.opacity = mat.transparent ? 0.18 : 1; mat.depthWrite = !mat.transparent;
    mat.needsUpdate = true;
  }
  stencilMeshes.forEach(c => c.visible = view.section && W.inPlace(c.userData.capPos)); capPlane.visible = view.section;
  G.extras.visible = !view.section;
  G.oil.visible = false; // Ölstand wird nur im Schauglas und in der Anzeige gezeigt
  G.motor.visible = view.motor; G.motor.position.x = view.explode * 300; // Motor rückt bei der Explosion mit weg
  document.querySelectorAll('[data-toggle]').forEach(b => b.classList.toggle('active', b.dataset.toggle === 'side' ? $('#side').classList.contains('open') : b.dataset.toggle === 'explode' ? view.explode > 0 : !!view[b.dataset.toggle]));
  $('#explode-slider').hidden = !(view.explode > 0);
  labelRenderer.domElement.classList.toggle('hidden', !view.labels && !view.names);
  for (const e of G.parts.values()) if (e.label) {
    const d = e.label.element, want = view.names ? (view.labels ? e.pos + ' · ' : '') + P[e.pos].name : String(e.pos);
    if (d.textContent !== want) d.textContent = want;
    d.classList.toggle('named', view.names);
    // Namen: im zusammengebauten Zustand nur außen sichtbare Teile beschriften (sonst überlagern sich die Schilder)
    const inner = (view.names || view.labels) && !(view.explode > 0 || view.section || view.xray) && W.inPlace(e.pos) && !OUTER_PARTS.includes(e.pos);
    e.label.visible = !inner;
  }
}
// Hervorhebung
const HL = { sel: new THREE.Color(0x38bdf8), hover: new THREE.Color(0x7dd3fc), flow: new THREE.Color(0xfacc15), ok: new THREE.Color(0x22c55e), bad: new THREE.Color(0xef4444) };
const glow = new Map(); // pos → {color, k}
function setGlow(pos, color, k = 0.45) { if (color) glow.set(pos, { color, k }); else glow.delete(pos); }
// Leucht-Überzug für den Kraftfluss: durch alle anderen Bauteile hindurch sichtbar
const glowMat = (pos) => new THREE.MeshBasicMaterial({ color: HL.flow, transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });
function glowOverlay(e) {
  if (e.overlay) return e.overlay;
  const mat = glowMat(); e.overlay = { mat, meshes: [] };
  for (const m of e.meshes) {
    const o = new THREE.Mesh(m.geometry, mat); o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale);
    o.renderOrder = 20; o.userData.cap = true; o.userData.noPick = true; o.raycast = () => {}; o.visible = false; m.parent.add(o); e.overlay.meshes.push(o);
  }
  return e.overlay;
}
function paintHighlights() {
  const now = performance.now(), pulse = 0.5 + 0.5 * Math.sin(now / 180);
  for (const e of G.parts.values()) {
    const fg = (flowRun || flowQuiz) && glow.get(e.pos);
    if (fg || e.overlay) {
      const ov = glowOverlay(e), on = !!fg && W.inPlace(e.pos);
      ov.meshes.forEach(o => o.visible = on);
      if (on) { const cur = fg.k >= 0.5; ov.mat.color.copy(fg.color); ov.mat.opacity = cur ? 0.35 + 0.4 * pulse : 0.3; }
    }
    let c = null, k = 0;
    if (glow.has(e.pos)) ({ color: c, k } = glow.get(e.pos));
    if (c && flowRun && k >= 0.5) k = 0.6 + 0.6 * pulse;
    if (e.pos === sel) { c = HL.sel; k = 0.35; }
    else if (e.pos === hover && !c) { c = HL.hover; k = 0.18; }
    for (const m of e.meshes) {
      const mat = m.material; if (!mat.emissive) continue;
      if (c) { mat.emissive.copy(c); mat.emissiveIntensity = k; } else { mat.emissive.setRGB(0, 0, 0); mat.emissiveIntensity = 0; }
    }
  }
}

// Positionsnummern
for (const e of G.parts.values()) {
  const d = document.createElement('div'); d.className = 'pos-label'; d.textContent = e.pos; d.title = P[e.pos].name;
  d.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); select(e.pos); });
  const l = new CSS2DObject(d);
  l.position.set(e.center.x, e.box.max.y + 4, e.center.z + (e.box.max.z - e.center.z) * 0.6);
  e.obj.add(l); e.label = l;
}

// ================================================================ Drehen (Probelauf)
const ang = { A: 0, B: 0, C: 0, M: 0 };
const GRP = { A: [5, 6, 30, 34, 26, 37, 10], B: [4, 7, 25, 16], C: [3, 8, 27, 9, 24, 39, 36, 35] };
function spinChain() {
  const ip = (p) => W.inPlace(p), d = (p) => W.ps[p].defect?.kind;
  const a = ip(34) && ip(26) && ip(5);
  const b = a && ip(30) && d(30) !== 'sheared' && ip(6) && ip(7) && ip(25) && ip(4);
  const c = b && ip(8) && ip(27) && ip(3);
  return { a, b, c };
}
let lastT = performance.now();
function stepSpin(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const run = W.probe.running;
  if (!run) return;
  const ch = spinChain(), w = 2 * Math.PI * 0.9;
  let jerk = 0;
  if (W.ps[27].defect?.kind === 'worn' || W.ps[34].defect?.kind === 'spider') jerk = Math.sin(now / 90) > 0.96 ? 0.12 : 0;
  ang.M += w * dt;
  if (ch.a) ang.A = ang.M;
  if (ch.b) ang.B -= w * dt * GEAR.z1 / GEAR.z2;
  if (ch.c) ang.C += w * dt * (GEAR.z1 / GEAR.z2) * (GEAR.z3 / GEAR.z4) + jerk * dt;
  for (const [k, list] of Object.entries(GRP)) for (const pos of list) { const e = G.parts.get(pos); if (W.inPlace(pos) && !(pos === 35 && W.ps[36].loose)) e.spin.rotation.x = ang[k]; }
}

// ================================================================ Auswahl / Picking
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const pickables = () => { const out = []; for (const e of G.parts.values()) out.push(...e.meshes); out.push(...G.plate ? [G.plate] : []); G.sight.traverse(o => o.isMesh && out.push(o)); Object.values(G.puddles).forEach(p => p.visible && out.push(p)); return out; };
function pick(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(pickables(), false).filter(h => {
    for (let x = h.object; x; x = x.parent) if (!x.visible) return false;
    if (h.object.userData.cap || h.object.userData.noPick) return false;
    const pos = h.object.userData.pos;
    if (view.section && CLIP_PARTS.includes(pos) && W.inPlace(pos) && h.point.z > 0.002) return false;
    return true;
  });
  if (!hits.length) return null;
  if (view.xray) { const inner = hits.find(h => ![1, 2, 23].includes(h.object.userData.pos)); if (inner) return inner; }
  return hits[0];
}
let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  const h = pick(e);
  onPick(h, e);
});
renderer.domElement.addEventListener('dblclick', (e) => { const h = pick(e); if (h?.object.userData.pos) quickAction(h.object.userData.pos); });
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const h = pick(e); const p = h?.object.userData.pos ?? null;
  if (p !== hover) { hover = p; container.classList.toggle('pointer-hover', !!(p || h?.object.userData.plate || h?.object.userData.puddle)); }
});
function onPick(h) {
  if (!h) { if (!flowQuiz) deselect(); return; }
  const o = h.object;
  if (o.userData.plate) { openPlate(); return; }
  if (o.userData.puddle) { if (W.flags.spill) { const st = W.flags.spillStep || 0; W.spillStep(st + 1, tool); refreshAll(false); } else toast('Hier tropft Öl – Ursache suchen (Dichtung?).', 'warn'); return; }
  if (o.userData.sight || o.parent?.userData.sight) { inspectAction(1, { sight: true }); return; }
  const pos = o.userData.pos; if (!pos) return;
  if (flowQuiz) { flowQuizClick(pos); return; }
  select(pos);
  const t = TOOL[tool];
  if (t && t.kind === 'check') inspectAction(pos, { hit: h.point });
  else if (tool === 'reiniger' && !W.inPlace(pos)) cleanAction(pos);
  else if (tool === 'bindemittel') { if (W.flags.spill) { W.spillStep(2, tool); refreshAll(false); } }
}
function quickAction(pos) {
  if (TOOL[tool].kind === 'check') return inspectAction(pos);
  if (pos === 36 && W.inPlace(36) && (tool === 'inbus' && !W.ps[36].loose || tool === 'drehmo' && W.ps[36].loose)) return clampAction();
  if (tool === 'reiniger') return cleanAction(pos);
  if (W.isIn(pos)) doRemove(pos); else doInstall(pos);
}

// ================================================================ Aktionen
function doRemove(pos) {
  if (flowRun || flowQuiz) stopFlow();
  const hadOil = pos === 32 && W.oil.l > 0.01;
  if (W.remove(pos, tool)) {
    taskEvent('remove', { pos, tool });
    if (hadOil) startStream();
    if (pos === 2 && !view.section && !view.xray) toast('Deckel ist ab. Tipp: ✂ Schnitt oder 👻 Röntgen zeigt das Innere.', 'info');
  }
  refreshAll();
}
function doInstall(pos, extra) {
  if (flowRun || flowQuiz) stopFlow();
  const r = W.install(pos, tool, extra);
  if (r === 'dialog') {
    if (!P[28].toolIn.includes(tool)) { W.install(pos, tool, { tightened: true, ok: false }); refreshAll(); return; }
    openFlange(); return;
  }
  if (r) taskEvent('install', { pos, tool });
  refreshAll();
}
function inspectAction(pos, ctx = {}) {
  let p = pos;
  // Stethoskop/Thermometer am Gehäuse: nächstgelegene Lagerstelle
  if ((tool === 'stetho' || tool === 'thermo') && ctx.hit && [1, 2].includes(pos)) {
    const local = ctx.hit.clone().divideScalar(S);
    let best = null, bd = 1e9;
    for (const b of BEARINGS) { const e = G.parts.get(b); if (!W.inPlace(b)) continue; const d = e.center.distanceTo(new THREE.Vector3(local.x, local.y, 0)); if (d < bd) { bd = d; best = b; } }
    if (best && bd < 45) p = best;
  }
  if (tool === 'oelprobe' && [1, 38, 32, 33].includes(pos)) p = 32;
  const r = W.inspect(p, TOOL[tool]?.kind === 'check' ? tool : 'auge', { ...ctx, indirect: true });
  showResult(p, r);
  taskEvent('inspect', { pos: p, tool, level: r.level });
  refreshAll(false);
}
function clampAction() {
  const ok = W.ps[36].loose ? W.tighten36(tool) : W.loosen36(tool);
  if (ok) toast(W.ps[36].loose ? '🔓 Spannschrauben gelöst – jetzt lässt sich die Riemenscheibe abnehmen.' : '🔒 Spannelement angezogen.', 'info');
  refreshAll(false);
}
function cleanAction(pos) { if (W.clean(pos)) taskEvent('clean', { pos }); refreshAll(false); }
function showResult(pos, r) {
  select(pos, true);
  const t = TOOL[tool];
  $('#inspector-result').innerHTML = `<div class="ins-res ${r.level}"><b>${t?.icon || '🔍'} ${esc(t?.kind === 'check' ? t.name : 'Sichtprüfung')}${pos !== sel ? '' : ''}</b>${esc(r.text)}</div>`;
  if (r.level === 'bad') setGlow(pos, HL.bad, 0.5);
}

// ================================================================ Info-Fenster
function select(pos, keepResult = false) {
  sel = pos;
  const p = P[pos], s = W.ps[pos];
  $('#inspector').classList.add('open');
  $('#inspector-tag').textContent = `POS. ${pos}${p.qty ? ' · ' + p.qty + ' Stück' : ''}`;
  $('#inspector-title').textContent = p.name;
  $('#inspector-subtitle').textContent = p.norm !== '—' ? p.norm : '';
  $('#inspector-desc').textContent = p.func;
  if (!keepResult) $('#inspector-result').innerHTML = '';
  renderInspector();
  taskEvent('select', { pos });
}
function renderInspector() {
  if (!sel) return;
  const pos = sel, p = P[pos], s = W.ps[pos], t = TOOL[tool];
  const placed = W.inPlace(pos), inn = W.isIn(pos);
  const chips = [];
  if (p.fixed) chips.push(['fix', 'feststehend']);
  else if (placed) chips.push(['in', 'eingebaut']);
  else if (inn) chips.push(['sub', `auf Baugruppe ${W.outAncestor(pos)}`]);
  else chips.push(['out', 'auf der Werkbank']);
  if (s.isNew) chips.push(['new', 'Neuteil']);
  else if (p.wear && s.removedOnce) chips.push(['wear', 'Verschleißteil']);
  if (s.dirty) chips.push(['dirty', 'ölverschmiert']);
  if (s.damaged) chips.push(['bad', 'beschädigt']);
  if (s.found && s.defect) chips.push(['bad', 'Befund!']);
  if (pos === 36 && placed) chips.push(W.ps[36].loose ? ['out', 'Schrauben gelöst'] : ['in', 'gespannt']);
  $('#inspector-chips').innerHTML = chips.map(([k, l]) => `<span class="chip ${k}">${l}</span>`).join('');
  const acts = [];
  const tn = `${t.icon} ${t.name}`;
  if (pos === 36 && placed) acts.push(W.ps[36].loose ? `<button class="act-btn" data-a="tight">🔒 Spannschrauben anziehen <small>mit ${esc(tn)}</small></button>` : `<button class="act-btn" data-a="loose">🔓 Spannschrauben lösen <small>mit ${esc(tn)}</small></button>`);
  if (!p.fixed) {
    if (inn) { const c = W.canRemove(pos); acts.push(`<button class="act-btn ${c.ok ? '' : 'dim'}" data-a="out" title="${esc(c.ok ? '' : c.why)}">⬆ Ausbauen <small>mit ${esc(tn)}</small></button>`); }
    else { const c = W.canInstall(pos); acts.push(`<button class="act-btn ${c.ok ? '' : 'dim'}" data-a="in" title="${esc(c.ok ? '' : c.why)}">⬇ Einbauen <small>mit ${esc(tn)}</small></button>`); }
  }
  acts.push(`<div class="act-row"><button class="act-btn sm" data-a="check" title="Mit dem gewählten Prüfmittel prüfen">🔍 Prüfen${t.kind === 'check' ? ' <small>' + esc(t.icon) + '</small>' : ''}</button>`
    + (!placed && !p.fixed ? `<button class="act-btn sm" data-a="clean">🧴 Reinigen</button><button class="act-btn sm" data-a="new">♻ Neuteil</button>` : '') + '</div>');
  $('#inspector-actions').innerHTML = acts.join('');
  $('#inspector-actions').querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'out') doRemove(pos); else if (a === 'in') doInstall(pos);
    else if (a === 'loose' || a === 'tight') clampAction();
    else if (a === 'check') inspectAction(pos);
    else if (a === 'clean') cleanAction(pos);
    else if (a === 'new') { if (W.replace(pos)) taskEvent('replace', { pos }); refreshAll(false); }
  });
  const free = !scenario || scenario.solved;
  const rows = [['Benennung', p.name], ['Norm / Daten', p.norm], ['Werkstoff', p.mat], ['Menge', (p.qty || 1) + ' Stück'], ['Verschleißteil', p.wear ? 'ja – bei Demontage ersetzen' : 'nein']];
  if (free && p.tool.length) rows.push(['Ausbau mit', p.tool.map(x => TOOL[x].name).join(' oder ')]);
  if (free && p.toolIn.length) rows.push(['Einbau mit', p.toolIn.map(x => TOOL[x].name).join(' oder ')]);
  $('#specs-grid').innerHTML = rows.map(([k, v]) => `<div class="spec"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('');
  const tip = $('#inspector-tip'); tip.hidden = !(p.tip && free); tip.textContent = p.tip || '';
}
function deselect() { sel = null; $('#inspector').classList.remove('open'); }
$('#btn-close').onclick = deselect;

// ================================================================ Werkzeugleiste
function renderDock() {
  const grp = { tool: 'Werkzeug', aux: 'Hilfsmittel', check: 'Prüfen' };
  $('#bottom-dock').innerHTML = Object.entries(grp).map(([k, n]) => `<div class="tgrp"><span class="tgrp-h no-tl">${n}</span>${TOOLS.filter(t => t.kind === k).map(t => `<button class="tool-btn ${t.id === tool ? 'on' : ''}" data-tool="${t.id}" title="${esc(t.name + ' – ' + t.desc)}"><span class="ic">${t.icon}</span><span class="tn">${t.short || esc(t.name)}</span></button>`).join('')}</div>`).join('');
  $('#bottom-dock').querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { tool = b.dataset.tool; renderDock(); renderInspector(); toast(`${TOOL[tool].icon} ${TOOL[tool].name}: ${TOOL[tool].desc}`, 'info'); });
}

// ================================================================ Seitenleiste
function setTab(t) {
  document.querySelectorAll('#side .tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  document.querySelectorAll('#side .tab-page').forEach(p => p.hidden = p.dataset.page !== t);
  $('#side').classList.add('open'); applyView();
  if (t === 'plan') renderPlan(); if (t === 'parts') { renderParts(); renderDocLinks(); }
}
document.querySelectorAll('#side .tab').forEach(b => b.onclick = () => setTab(b.dataset.tab));

function renderWorkPanel() {
  const f = W.flags, o = W.oil;
  $('#btn-lock').classList.toggle('on', f.lock); $('#btn-lock').innerHTML = f.lock ? '🔒 Gesichert <small>(zum Freigeben klicken)</small>' : '🔓 Freischalten &amp; sichern';
  $('#btn-wanne').classList.toggle('on', f.wanne); $('#btn-psa').classList.toggle('on', f.psa); $('#btn-psa').textContent = f.psa ? '🥽 PSA angelegt' : '🥽 PSA anlegen';
  const run = W.probe.running;
  $('#btn-probe').textContent = run ? '■ Probelauf beenden' : '▶ Probelauf starten';
  $('#btn-probe').classList.toggle('running', run);
  const pct = Math.max(0, Math.min(100, o.l / 0.7 * 100));
  $('#oil-box').innerHTML = `<div class="oil-gauge"><i style="height:${pct}%" class="${o.old ? 'old' : ''}"></i><span class="mx" style="bottom:${0.39 / 0.7 * 100}%">MAX</span><span class="mn" style="bottom:${0.31 / 0.7 * 100}%">MIN</span></div>
    <div><b>${o.l < 0.005 ? 'leer' : 'Ölstand im Schauglas: ' + (o.l > 0.42 ? 'über MAX' : o.l < 0.29 ? 'unter MIN' : 'zwischen MIN und MAX')}</b><small>Prüfen: Werkzeug 👁 und Schauglas oder Gehäuse anklicken.</small></div>`;
  const sst = f.spillStep || 0;
  $('#spill-box').hidden = !f.spill;
  if (f.spill) $('#spill-box').innerHTML = `<b class="bad">🛢 Öl ausgelaufen – Ölfleck beseitigen</b>
    <button class="ws-tog ${sst >= 1 ? 'done' : ''}" data-spill="1" ${sst >= 1 ? 'disabled' : ''}>⚠ 1. Bereich absichern</button>
    <button class="ws-tog ${sst >= 2 ? 'done' : ''}" data-spill="2" ${sst !== 1 ? 'disabled' : ''}>🧂 2. Mit Bindemittel aufnehmen</button>
    <button class="ws-tog" data-spill="3" ${sst !== 2 ? 'disabled' : ''}>🗑 3. Fachgerecht entsorgen</button>
    <small>Tipp: Werkzeug 🧂 wählen und den Fleck anklicken geht auch.</small>`;
  const miss = W.missing().filter(p => !P[p].optional);
  const ws = W.wearStatus();
  $('#ws-state').innerHTML = `<div>${miss.length ? `🔧 <b>${PARTS.length - 1 - miss.length}</b> von ${PARTS.length - 1} Positionen an ihrem Platz` : '✅ Getriebe vollständig montiert'}</div>
    <div>♻ Neuteile: <b>${ws.done.length}</b> von ${ws.need.length} Verschleißteilen</div>
    <div>🔁 Probeläufe: ${W.probe.runs}${W.probe.last ? ` · letzter: ${W.probe.last.ok ? '<span class="ok">ohne Befund</span>' : '<span class="bad">mit Befund</span>'}` : ''}</div>
    <div>⚠ Fehler: ${W.errors.length}</div>`;
}
$('#btn-lock').onclick = () => {
  if (W.probe.running) return toast('Erst den Probelauf beenden.', 'warn');
  if (W.flags.lock) { if (!W.missing().filter(p => !P[p].optional).length || confirm('Sicherung wirklich entfernen? Das Getriebe ist nicht vollständig montiert.')) W.setFlag('lock', false); }
  else { W.setFlag('lock', true); taskEvent('lock'); toast('🔒 Hauptschalter aus, mit Vorhängeschloss gesichert, Warnschild angebracht. Stillstand geprüft.', 'info'); }
  refreshAll(false);
};
$('#spill-box').onclick = (e) => { const b = e.target.closest('[data-spill]'); if (!b) return; const st = +b.dataset.spill; W.spillStep(st, st === 2 ? 'bindemittel' : tool); refreshAll(false); };
$('#btn-wanne').onclick = () => { W.setFlag('wanne', !W.flags.wanne); refreshAll(false); };
$('#btn-psa').onclick = () => { W.setFlag('psa', !W.flags.psa); refreshAll(false); };
$('#btn-probe').onclick = () => toggleProbe();
$('#btn-fill').onclick = () => {
  $('#oil-dlg-info').textContent = `Im Getriebe: ${fmtNum(W.oil.l)} l${W.oil.l > 0.005 ? ' ' + W.oil.type : ''}. Sorte und Menge stehen auf dem Typenschild.`;
  $('#oil-dlg').hidden = false;
};
$('#oil-form').onsubmit = (e) => {
  e.preventDefault(); const f = e.target; const l = parseFloat(f.l.value.replace(',', '.'));
  if (!(l > 0 && l < 2)) return toast('Bitte eine Menge zwischen 0 und 2 l eingeben.', 'warn');
  if (W.oil.l > 0.005 && W.oil.type !== f.type.value) toast('Achtung: Öle verschiedener Sorten nicht mischen!', 'warn');
  if (W.fillOil(f.type.value, l)) { $('#oil-dlg').hidden = true; toast(`${fmtNum(l)} l ${f.type.value} eingefüllt. Jetzt Ölstand im Schauglas prüfen.`, 'info'); taskEvent('oil'); }
  refreshAll(false);
};
$('#btn-drain').onclick = () => {
  if (W.isIn(32)) { toast('Öl kann erst abgelassen werden, wenn die Verschlussschraube (Pos. 32) herausgedreht ist. Auffangwanne unterstellen, dann Pos. 32 ausbauen – das Öl läuft dabei vollständig ab. Zu viel eingefüllt? Ablassen und die richtige Menge neu einfüllen.', 'warn'); select(32); return; }
  if (W.oil.l < 0.005) return toast('Das Öl ist bereits vollständig abgelassen (Verschlussschraube Pos. 32 ist offen).', 'info');
  const v = prompt('Wie viel Öl ablassen (in Liter)?', W.oil.l > 0.36 ? fmtNum(W.oil.l - 0.35) : '0,05'); if (v == null) return;
  const l = parseFloat(String(v).replace(',', '.')); if (!(l > 0)) return;
  W.drainSome(Math.min(l, W.oil.l)); refreshAll(false);
};
$('#btn-reset-in').onclick = () => { if (scenario && !confirmEnd()) return; endScenario(true); W.reset(); slots.clear(); refreshAll(); toast('Getriebe komplett montiert, Öl eingefüllt.', 'info'); };
$('#btn-reset-out').onclick = () => { if (scenario && !confirmEnd()) return; endScenario(true); W.reset({ allOut: true }); slots.clear(); refreshAll(); flyTo(TRAYVIEW.pos, TRAYVIEW.target); toast('Alle Teile liegen auf der Werkbank.', 'info'); };
const confirmEnd = () => !scenario || scenario.solved || confirm('Das beendet den laufenden Auftrag. Weiter?');

// Stückliste
function renderParts() {
  const q = ($('#parts-filter').value || '').toLowerCase().trim();
  const list = PARTS.filter(p => !q || String(p.pos) === q || (p.name + ' ' + p.norm + ' ' + p.mat).toLowerCase().includes(q));
  $('#parts-list').innerHTML = `<table class="parts-t"><thead><tr><th>Pos.</th><th>Menge</th><th>Benennung / Norm</th><th></th></tr></thead><tbody>${list.map(p => {
    const s = W.ps[p.pos], st = p.fixed ? '' : W.inPlace(p.pos) ? '<i class="st in" title="eingebaut">●</i>' : '<i class="st out" title="ausgebaut">○</i>';
    return `<tr data-pos="${p.pos}" class="${p.pos === sel ? 'sel' : ''}"><td><b>${p.pos}</b></td><td>${p.qty || 1}</td><td>${esc(p.name)}<small>${esc(p.norm)}</small></td><td>${st}${s.isNew ? '<i class="st new" title="Neuteil">♻</i>' : ''}</td></tr>`; }).join('')}</tbody></table>`;
  $('#parts-list').querySelectorAll('tr[data-pos]').forEach(r => r.onclick = () => { select(+r.dataset.pos); focusPart(+r.dataset.pos); renderParts(); });
}
$('#parts-filter').oninput = renderParts;
function focusPart(pos) {
  const e = G.parts.get(pos); const c = e.center.clone().add(e.curP).multiplyScalar(S);
  const dist = Math.max(0.9, e.size.length() * S * 2.6);
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(c.clone().addScaledVector(dir, dist), c, 0.8);
}

// Plan
let planTab = 'dem';
document.querySelectorAll('.plan-tabs button').forEach(b => b.onclick = () => { planTab = b.dataset.plan; document.querySelectorAll('.plan-tabs button').forEach(x => x.classList.toggle('active', x === b)); renderPlan(); });
function renderPlan() {
  if (planTab === 'err') {
    $('#plan-body').innerHTML = W.errors.length ? `<ol class="err-list">${W.errors.map(e => `<li>${esc(e.text)}</li>`).join('')}</ol>` : '<p class="mini-note">Noch keine Fehler. 👍</p>';
    return;
  }
  const list = W.plan[planTab];
  $('#plan-body').innerHTML = list.length ? `<table class="plan-t"><thead><tr><th>Nr.</th><th>Arbeitsvorgang</th><th>Arbeitsmittel</th><th>Bemerkungen</th></tr></thead><tbody>${list.map(r => `<tr><td>${r.nr}</td><td>${esc(r.text)}</td><td>${esc(r.tool)}</td><td>${esc(r.note)}</td></tr>`).join('')}</tbody></table>`
    : `<p class="mini-note">Der ${planTab === 'dem' ? 'Demontage' : 'Montage'}plan füllt sich automatisch, sobald du Teile ${planTab === 'dem' ? 'ausbaust' : 'einbaust'}.</p>`;
}
$('#btn-plan-print').onclick = () => printPlan();
$('#btn-plan-clear').onclick = () => { if (!confirm('Plan leeren?')) return; W.plan.dem.length = 0; W.plan.mont.length = 0; renderPlan(); };
function printPlan() {
  const u = currentUser();
  const tbl = (k, title) => { const l = W.plan[k]; if (!l.length) return ''; const rows = l.concat(Array(Math.max(0, 15 - l.length)).fill(null));
    return `<h2>${title}</h2><table><thead><tr><th style="width:8%">Lfd. Nr.</th><th style="width:40%">Arbeitsvorgang</th><th style="width:25%">Arbeitsmittel</th><th>Arbeitswerte / Bemerkungen</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r ? r.nr : i + 1}</td><td>${r ? esc(r.text) : ''}</td><td>${r ? esc(r.tool) : ''}</td><td>${r ? esc(r.note) : ''}</td></tr>`).join('')}</tbody></table>`; };
  $('#print-area').innerHTML = `<div class="pr-page"><div class="pr-head"><b>Instandhaltung Stirnradgetriebe ST 2-45</b><span>Name: ${esc(u?.name || '______________________')} &nbsp; Klasse: ${esc(u?.cls || '__________')} &nbsp; Datum: ${new Date().toLocaleDateString('de-DE')}</span></div>
    ${scenario ? `<p><b>Auftrag:</b> ${esc(scenario.mystery ? 'Überraschungsfehler' : scenario.def.title)}</p>` : ''}
    ${tbl('dem', 'Demontageplan')}${tbl('mont', 'Montageplan')}${!W.plan.dem.length && !W.plan.mont.length ? '<p>Noch keine Arbeitsschritte.</p>' : ''}</div>`;
  taskEvent('plan-print');
  document.body.classList.add('printing'); setTimeout(() => { try { window.print(); } catch { } document.body.classList.remove('printing'); }, 50);
}

// ================================================================ Probelauf
let audio = null;
function toggleProbe() {
  if (flowRun || flowQuiz) stopFlow();
  if (W.probe.running) { const r = W.stopProbe(); stopSound(); showProbeResult(r); refreshAll(false); return; }
  if (W.flags.lock) {
    const miss = W.missing();
    if (miss.length) { toast(`Probelauf nicht möglich – es fehlt noch: ${miss.slice(0, 8).map(p => P[p].name + ' (' + p + ')').join(', ')}${miss.length > 8 ? ' …' : ''}`, 'warn'); return; }
    if (!confirm('Vor dem Probelauf: Werkzeug weggeräumt, alle Schutzabdeckungen dran, niemand im Gefahrenbereich?\n\nSicherung entfernen und Anlage freigeben?')) return;
    W.setFlag('lock', false);
  }
  if (W.oil.l < 0.01 && !confirm('Im Getriebe ist KEIN Öl! Trotzdem einschalten?')) return;
  if (!W.startProbe()) { refreshAll(false); return; }
  startSound(); showProbePanel(); refreshAll(false);
  if (scenario && !scenario.solved) scenarioEvent('boot');
}
function showProbePanel() {
  const b = $('#seq-banner'); b.classList.add('open', 'probe');
  const issues = W.probe.issues || [];
  const ch = spinChain();
  const nAb = ch.c ? PLATE.n1 / GEAR.i : 0;
  $('#seq-kind').textContent = '▶ PROBELAUF'; $('#seq-count').textContent = '';
  $('#seq-bar').style.width = '100%';
  $('#seq-title').textContent = issues.length ? 'Das Getriebe läuft – aber etwas stimmt nicht' : 'Das Getriebe läuft';
  $('#seq-desc').innerHTML = `Antrieb ${fmtNum(PLATE.n1, 0)} 1/min · Abtrieb gemessen <b>${fmtNum(nAb, 0)} 1/min</b> · Gehäuse ${fmtNum(W.probeTemp(1), 0)} °C nach 10 min`;
  $('#seq-msg').className = 'seq-msg ' + (issues.length ? 'warn' : 'info');
  $('#seq-msg').innerHTML = issues.length ? '<b>Beobachtungen:</b><ul>' + issues.map(i => `<li>${esc(i.text)}</li>`).join('') + '</ul>Mit 🩺 Stethoskop, 🌡 Thermometer und 👁 Sichtprüfung kannst du jetzt an einzelnen Stellen prüfen.' : 'Ruhiger Lauf, keine Undichtheit, normale Temperatur. Mit „Probelauf beenden“ wird das Ergebnis festgehalten.';
  $('#seq-extra').innerHTML = '';
  ['#seq-prev', '#seq-play', '#seq-next'].forEach(s => $(s).hidden = true);
  $('#seq-close').innerHTML = '■ <span class="sq-l">Probelauf beenden</span>';
  $('#seq-close').onclick = () => toggleProbe();
}
function showProbeResult(r) {
  if (!r) return;
  $('#seq-kind').textContent = 'PROBELAUF BEENDET';
  $('#seq-title').textContent = r.ok ? '✅ Probelauf ohne Befund' : '⚠ Probelauf mit Befund';
  $('#seq-msg').className = 'seq-msg ' + (r.ok ? 'info' : 'err');
  $('#seq-msg').innerHTML = r.ok ? 'Dicht, ruhiger Lauf, Temperatur normal, Abtriebsdrehzahl stimmt. Ergebnis dokumentieren!' : '<ul>' + r.issues.map(i => `<li>${esc(i.text)}</li>`).join('') + '</ul>';
  $('#seq-close').innerHTML = '✕ <span class="sq-l">Schließen</span>';
  $('#seq-close').onclick = closeSeq;
  taskEvent('probe', { ok: r.ok });
  checkScenario();
}
function closeSeq() { $('#seq-banner').classList.remove('open', 'probe'); ['#seq-prev', '#seq-play', '#seq-next'].forEach(s => $(s).hidden = false); }
function startSound() {
  try {
    const ctx = audio?.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const g = ctx.createGain(); g.gain.value = 0.04; g.connect(ctx.destination);
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; o.connect(lp); lp.connect(g); o.start();
    const iss = W.probe.issues || [];
    let tick = null;
    if (iss.some(i => i.key === 'knock' || i.key === 'jerk' || i.key === 'coupling' || i.key === 'noise' || i.key.startsWith('dmg'))) {
      const rate = iss.some(i => i.key === 'knock') ? 90 : iss.some(i => i.key === 'noise' || i.key.startsWith('dmg')) ? 45 : 700;
      tick = setInterval(() => { const b = ctx.createOscillator(), bg = ctx.createGain(); b.type = 'square'; b.frequency.value = 900 + Math.random() * 400; bg.gain.setValueAtTime(0.05, ctx.currentTime); bg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04); b.connect(bg); bg.connect(ctx.destination); b.start(); b.stop(ctx.currentTime + 0.05); }, rate);
    }
    audio = { ctx, o, g, tick };
  } catch { }
}
function stopSound() { if (!audio) return; try { audio.o.stop(); clearInterval(audio.tick); audio.g.disconnect(); } catch { } audio = { ctx: audio.ctx }; }

// ================================================================ Schrauben anziehen (Kreuzfolge)
let flangePick = [];
const FC = { y: -20, z: 0 };
function openFlange() {
  flangePick = []; renderFlange(); $('#flange-form').ma.value = ''; $('#flange-dlg').hidden = false;
}
function renderFlange() {
  const W2 = 320, H2 = 300, sx = (z) => W2 / 2 + z * 2.3, sy = (y) => 150 - (y - FC.y) * 1.55;
  $('#flange-svg').innerHTML = `<svg viewBox="0 0 ${W2} ${H2}" class="flange-svg"><rect x="${sx(-56)}" y="${sy(58)}" width="${112 * 2.3}" height="${156 * 1.55}" rx="16" class="fl"/><circle cx="${sx(0)}" cy="${sy(0)}" r="${55 * 1.55}" class="hood"/><circle cx="${sx(0)}" cy="${sy(0)}" r="${26 * 1.55}" class="hole"/>
    ${SCREW_POS.map((p, i) => { const k = flangePick.indexOf(i); return `<g class="sc ${k >= 0 ? 'on' : ''}" data-i="${i}"><circle cx="${sx(p.z)}" cy="${sy(p.y)}" r="15"/><text x="${sx(p.z)}" y="${sy(p.y) + 5}">${k >= 0 ? k + 1 : ''}</text></g>`; }).join('')}</svg>`;
  $('#flange-svg').querySelectorAll('.sc').forEach(g => g.onclick = () => { const i = +g.dataset.i; if (!flangePick.includes(i)) { flangePick.push(i); renderFlange(); } });
}
$('#flange-undo').onclick = () => { flangePick.pop(); renderFlange(); };
$('#flange-form').onsubmit = (e) => {
  e.preventDefault();
  if (flangePick.length < SCREW_POS.length) return toast('Bitte alle 6 Schrauben in deiner Reihenfolge anklicken.', 'warn');
  const ma = parseFloat(e.target.ma.value.replace(',', '.'));
  const angle = (i) => Math.atan2(SCREW_POS[i].y - FC.y, SCREW_POS[i].z - FC.z);
  let cross = true;
  for (let k = 1; k < flangePick.length; k++) { let d = Math.abs(angle(flangePick[k]) - angle(flangePick[k - 1])); if (d > Math.PI) d = 2 * Math.PI - d; if (d < Math.PI * 0.5) cross = false; }
  const torqueOk = ma >= 7.5 && ma <= 9.5;
  if (ma > 12) { toast('⚠ Viel zu hoch! Die Schrauben werden über die Streckgrenze gedehnt.', 'warn'); }
  const ok = cross && torqueOk;
  const info = `Reihenfolge ${cross ? 'über Kreuz' : 'NICHT über Kreuz'}, M_A = ${fmtNum(ma, 1)} Nm${torqueOk ? '' : ' (Sollwert prüfen!)'}`;
  $('#flange-dlg').hidden = true;
  const r = W.install(28, tool, { tightened: true, ok, info });
  if (ma > 12 && r) W.ps[28].damaged = true;
  if (r) { taskEvent('install', { pos: 28, tool }); taskEvent('flange', { ok }); }
  refreshAll();
};

// ================================================================ Typenschild, Unterlagen
function openPlate() {
  W.flags.plateRead = true; taskEvent('plate');
  $('#info-title').textContent = '🏷 Typenschild';
  $('#info-body').innerHTML = `<div class="plate-big"><div class="pl-h"><b>${PLATE.type}</b><span>Nr. ${PLATE.serial} · Baujahr ${PLATE.year}</span></div>
    <table><tr><td>Übersetzung i</td><td>${fmtNum(PLATE.i)}</td></tr><tr><td>Antriebsdrehzahl n₁ max</td><td>${PLATE.n1} 1/min</td></tr><tr><td>Abtriebsdrehzahl n₂</td><td>${PLATE.n2} 1/min</td></tr>
    <tr><td>Antriebsleistung P₁</td><td>${fmtNum(PLATE.P1)} kW</td></tr><tr><td>Abtriebsmoment M₂</td><td>${PLATE.M2} Nm</td></tr><tr><td>Schmierstoff</td><td><b>${PLATE.oil}</b> (${PLATE.oilNorm})</td></tr><tr><td>Füllmenge</td><td><b>${fmtNum(PLATE.liters)} l</b> (Mitte Schauglas)</td></tr><tr><td>Masse</td><td>${fmtNum(PLATE.mass, 1)} kg</td></tr></table></div>
    <p class="mini-note">Zahnräder: Stufe 1 m = ${GEAR.m1} mm, z = ${GEAR.z1}/${GEAR.z2} · Stufe 2 mₙ = ${GEAR.mn2} mm, z = ${GEAR.z3}/${GEAR.z4}, β ≈ ${fmtNum(GEAR.beta, 1)}° · Achsabstand ${GEAR.a} mm</p>`;
  $('#info-dlg').hidden = false;
}
// Anzeigename und Symbol für Unterlagen (Dateiname ohne Endung, ae/oe/ue → ä/ö/ü)
const docTitle = (f) => f.replace(/\.[a-z]+$/i, '').replace(/_/g, ' ').replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/Ae/g, 'Ä').replace(/Oe/g, 'Ö').replace(/Ue/g, 'Ü');
const docIcon = (f) => /zeichnung/i.test(f) ? '📐' : /st(ü|ue)ckliste/i.test(f) ? '📋' : /^AB|arbeitsblatt/i.test(f) ? '📝' : /\.pdf$/i.test(f) ? '📄' : '🖼';
// Schnellzugriff im Reiter „Teile“: Gesamtzeichnung und Stückliste öffnen
async function renderDocLinks() {
  let list = []; try { list = await (await fetch('api/unterlagen')).json(); } catch { }
  const pick = list.filter(f => /zeichnung|st(ü|ue)ckliste/i.test(f));
  $('#parts-docs').innerHTML = pick.map(f => `<a class="doc-chip" href="unterlagen/${encodeURIComponent(f)}" target="_blank" rel="noopener">${docIcon(f)} ${esc(docTitle(f))}</a>`).join('');
  $('#parts-docs').hidden = !pick.length;
}
async function openDocs() {
  $('#info-title').textContent = '📄 Unterlagen';
  let list = [];
  try { list = await (await fetch('api/unterlagen')).json(); } catch { }
  $('#info-body').innerHTML = (list.length ? `<ul class="docs">${list.map(f => `<li><a href="unterlagen/${encodeURIComponent(f)}" target="_blank" rel="noopener">${docIcon(f)} ${esc(docTitle(f))}</a></li>`).join('')}</ul>` : '<p class="q-info">Noch keine Unterlagen hinterlegt.</p>')
    + `<p class="mini-note">Lehrkraft: PDFs (Zusammenbauzeichnung, Stückliste, Arbeitsblätter) in den Ordner <code>unterlagen</code> im Docker-Datenordner (<code>/data/unterlagen</code>) oder im Projektordner legen – sie erscheinen dann hier. Bitte nur Material verwenden, das ihr im Unterricht nutzen dürft.</p>`;
  $('#info-dlg').hidden = false;
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => $('#' + b.dataset.close).hidden = true);
document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', (e) => { if (e.target === m && m.id !== 'report') m.hidden = true; }));

// ================================================================ Kraftfluss
function stopFlow() {
  if (flowRun) { clearInterval(flowRun.timer); flowRun = null; }
  if (flowQuiz) flowQuiz = null;
  glow.clear(); closeSeq();
  if (view._prevSection !== undefined) { view.section = view._prevSection; delete view._prevSection; applyView(); }
}
function needAssembled() {
  const miss = FLOW.map(f => f.pos).filter(p => !W.inPlace(p));
  if (miss.length) { toast('Für den Kraftfluss muss das Getriebe zusammengebaut sein („⟲ Getriebe komplett“ in der Werkstatt).', 'warn'); return false; }
  return true;
}
function startFlow() {
  if (W.probe.running) toggleProbe();
  stopFlow(); if (!needAssembled()) return;
  view._prevSection = view.section; view.section = true; view.explode = 0; applyView(); updateTargets();
  flowRun = { i: 0, playing: true };
  const b = $('#seq-banner'); b.classList.add('open'); b.classList.remove('probe');
  $('#seq-kind').textContent = '⚡ KRAFTFLUSS'; $('#seq-extra').innerHTML = '';
  $('#seq-close').innerHTML = '✕ <span class="sq-l">Schließen</span>'; $('#seq-close').onclick = stopFlow;
  ['#seq-prev', '#seq-play', '#seq-next'].forEach(s => $(s).hidden = false);
  showFlowStep();
  flowRun.timer = setInterval(() => { if (flowRun?.playing) { if (flowRun.i < FLOW.length - 1) { flowRun.i++; showFlowStep(); } else { flowRun.playing = false; $('#seq-play').textContent = '▶'; taskEvent('flow'); } } }, 2600);
}
// Kamera wandert beim Kraftfluss mit: schräg von vorn auf das aktuelle Bauteil (bei Wellen etwas weiter weg)
function flowCam(pos) {
  const e = G.parts.get(pos); const c = e.center.clone().add(e.curP).multiplyScalar(S);
  const dist = THREE.MathUtils.clamp(e.size.length() * S * 3.2 + 1.2, 2.4, 4.0); // genug Abstand, damit die Umgebung sichtbar bleibt
  const dir = new THREE.Vector3(0.25, 0.35, 1).normalize();
  flyTo(c.clone().addScaledVector(dir, dist), c, 1.1);
}
function showFlowStep() {
  const f = FLOW[flowRun.i];
  glow.clear();
  FLOW.slice(0, flowRun.i).forEach(x => setGlow(x.pos, HL.flow, 0.12));
  setGlow(f.pos, HL.bad, 0.7); // aktuelles Bauteil rot, bereits durchlaufene bleiben gelb
  flowCam(f.pos);
  $('#seq-count').textContent = `${flowRun.i + 1} / ${FLOW.length}`;
  $('#seq-bar').style.width = ((flowRun.i + 1) / FLOW.length * 100) + '%';
  $('#seq-title').textContent = `${P[f.pos].name} (Pos. ${f.pos})`;
  $('#seq-desc').textContent = f.text;
  $('#seq-msg').className = 'seq-msg'; $('#seq-msg').textContent = '';
  $('#seq-play').textContent = flowRun.playing ? '⏸' : '▶';
}
$('#seq-prev').onclick = () => { if (flowRun) { flowRun.playing = false; flowRun.i = Math.max(0, flowRun.i - 1); showFlowStep(); } };
$('#seq-next').onclick = () => { if (flowRun) { flowRun.playing = false; flowRun.i = Math.min(FLOW.length - 1, flowRun.i + 1); showFlowStep(); if (flowRun.i === FLOW.length - 1) taskEvent('flow'); } };
$('#seq-play').onclick = () => { if (flowRun) { flowRun.playing = !flowRun.playing; showFlowStep(); } };
function startFlowQuiz() {
  stopFlow(); if (!needAssembled()) return;
  view._prevSection = view.section; view.section = true; view.explode = 0; applyView(); updateTargets();
  flyTo(new THREE.Vector3(-0.75, 0.5, 3.4), new THREE.Vector3(-0.55, -0.3, 0), 1);
  flowQuiz = { i: 0, errors: 0 };
  setGlow(FLOW_AB[0], HL.ok, 0.6);
  const b = $('#seq-banner'); b.classList.add('open'); b.classList.remove('probe');
  $('#seq-kind').textContent = '⚡ KRAFTFLUSS ÜBEN';
  ['#seq-prev', '#seq-play', '#seq-next'].forEach(s => $(s).hidden = true);
  $('#seq-close').innerHTML = '✕ <span class="sq-l">Abbrechen</span>'; $('#seq-close').onclick = stopFlow;
  renderFlowQuiz();
}
function renderFlowQuiz() {
  $('#seq-count').textContent = `${flowQuiz.i} / ${FLOW_AB.length - 1}`;
  $('#seq-bar').style.width = (flowQuiz.i / (FLOW_AB.length - 1) * 100) + '%';
  $('#seq-title').textContent = 'Klicke das nächste Bauteil im Kraftfluss an';
  $('#seq-desc').innerHTML = FLOW_AB.slice(0, flowQuiz.i + 1).map(p => `${esc(P[p].name.replace(/ \(.*\)/, ''))} <b>(${p})</b>`).join(' → ') + ' → <b>?</b>';
  $('#seq-msg').className = 'seq-msg'; $('#seq-msg').textContent = 'Tipp: Verbindungselemente (Passfedern, Stifte) nicht vergessen. Mit 🏷 Pos. siehst du die Nummern.';
}
function flowQuizClick(pos) {
  const want = FLOW_AB[flowQuiz.i + 1];
  if (pos === want) {
    flowQuiz.i++; setGlow(pos, HL.ok, 0.6);
    if (flowQuiz.i >= FLOW_AB.length - 1) {
      $('#seq-title').textContent = `✅ Richtig! Kraftfluss vollständig${flowQuiz.errors ? ` (${flowQuiz.errors} Fehlversuche)` : ' – ohne Fehler!'}`;
      $('#seq-desc').innerHTML = FLOW_AB.map(p => `${esc(P[p].name.replace(/ \(.*\)/, ''))} <b>(${p})</b>`).join(' → ');
      $('#seq-msg').className = 'seq-msg info'; $('#seq-msg').textContent = 'Formschlüssig: Spannstift, Zahneingriffe, Passfedern.';
      taskEvent('flowquiz', { errors: flowQuiz.errors }); flowQuiz = null; return;
    }
    renderFlowQuiz();
  } else {
    flowQuiz.errors++;
    setGlow(pos, HL.bad, 0.6); setTimeout(() => { if (glow.get(pos)?.color === HL.bad) glow.delete(pos); }, 700);
    $('#seq-msg').className = 'seq-msg err'; $('#seq-msg').textContent = `${P[pos].name} (${pos}) ist nicht das nächste Glied. ${P[pos].fixed ? 'Das Gehäuse überträgt das Drehmoment nicht weiter.' : ''}`;
  }
}

// ================================================================ Bereiche (oben)
function setArea(a) {
  document.querySelectorAll('#areas [data-area]').forEach(b => b.classList.toggle('on', b.dataset.area === a || (a === 'work' && b.dataset.area === 'work')));
  if (a === 'work') { stopFlow(); closeDetail(); setTab('work'); }
}
document.querySelectorAll('#areas [data-area]').forEach(b => b.addEventListener('click', () => {
  const a = b.dataset.area;
  if (b.classList.contains('locked')) return;
  if (a === 'work') setArea('work');
  else if (a === 'flow') openFlowMenu();
  else if (a === 'calc') calc.open();
  else if (a === 'lex') openDetail();
  else if (a === 'docs') openDocs();
  // quiz/scores: online.js hängt eigene Handler an
}));
function openFlowMenu() {
  $('#info-title').textContent = '⚡ Kraftfluss';
  $('#info-body').innerHTML = `<p class="q-info">Über welche Bauteile wird die Bewegungsenergie von der Antriebswelle (5) zur Abtriebswelle (3) übertragen?</p>
    <div class="flow-choice"><button id="fl-show" class="primary">▶ Animation ansehen</button><button id="fl-quiz" class="primary">✋ Selbst klicken (üben)</button></div>`;
  $('#info-dlg').hidden = false;
  $('#fl-show').onclick = () => { $('#info-dlg').hidden = true; startFlow(); };
  $('#fl-quiz').onclick = () => { $('#info-dlg').hidden = true; startFlowQuiz(); };
}

// ================================================================ Lexikon
function openDetail(id) {
  if (activeComp()?.kind === 'exam' && !activeComp()?.options?.lexikon) return toast('Während der Prüfung ist das Lexikon gesperrt.', 'warn');
  $('#detail').hidden = false;
  $('#d-nav').innerHTML = PAGES.map(p => { const lk = locked('topic', p.id); return `<button data-p="${p.id}" class="${lk ? 'locked' : ''}" ${lk ? `data-lock="${esc(lk.msg)}"` : ''}>${p.icon} ${esc(p.title)}</button>`; }).join('');
  $('#d-nav').querySelectorAll('[data-p]').forEach(b => b.onclick = () => showPage(b.dataset.p));
  showPage(id || PAGES.find(p => !locked('topic', p.id))?.id || 'aufbau');
}
function showPage(id) {
  const p = PAGE[id]; if (!p) return;
  if (locked('topic', id)) return toast(locked('topic', id).msg, 'warn');
  document.querySelectorAll('#d-nav button').forEach(b => b.classList.toggle('active', b.dataset.p === id));
  $('#d-article').innerHTML = `<h1>${p.icon} ${esc(p.title)}</h1>${p.html}<div class="kq"><h3>Kontrollfragen</h3><ol>${p.q.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
    <div class="lx-btns"><button class="d-btn" data-quiz="${id}">🧠 Quiz zum Thema</button></div>`;
  $('#d-article').querySelectorAll('[data-pos]').forEach(a => a.onclick = (e) => { e.preventDefault(); closeDetail(); select(+a.dataset.pos); focusPart(+a.dataset.pos); });
  const qb = $('#d-article [data-quiz]'); const qt = { kraftfluss: 'aufbau', zahnrad: 'berechnung', normteile: 'wnv', sicherheit: 'schmierung', demontage: 'montage', schrauben: 'montage' }[id] || id;
  qb.onclick = () => { closeDetail(); openQuizTopic(qt); };
  $('#d-article').scrollTop = 0;
  taskEvent('page', { page: id });
}
function closeDetail() { $('#detail').hidden = true; }
$('#d-back').onclick = closeDetail;
$('#d-print').onclick = () => window.print();

// ================================================================ Szenarien
function startScenario(def, mystery = false, comp = null) {
  if (!comp && activeComp()?.kind === 'exam') return toast('Während der Prüfung kannst du keine anderen Szenarien starten.', 'warn');
  if (!comp && activeComp() && scenario?.comp && !scenario.solved) return toast('Gerade läuft ein Wettkampf!', 'warn');
  if (def.mystery) { const pick = MYSTERY_IDS[Math.floor(Math.random() * MYSTERY_IDS.length)]; return startScenario(SCENARIOS.find(s => s.id === pick), true, comp); }
  if (W.probe.running) { W.stopProbe(); stopSound(); }
  stopFlow(); closeSeq();
  W.reset(structuredClone(def.start || {}));
  slots.clear();
  scenario = { def, mystery, hints: 0, solved: false, showSolution: false, result: null, tracked: false, comp };
  scenarioStart(mystery ? 'mystery' : def.id, mystery ? def.id : null, comp?.id).then(a => { if (scenario?.def === def) { scenario.tracked = !!a; renderScenario(); } });
  view.explode = 0; applyView();
  updateTargets(false);
  deselect();
  flyTo(def.start?.allOut ? TRAYVIEW.pos : HOME.pos, def.start?.allOut ? TRAYVIEW.target : HOME.target, 1);
  setTab('scen'); refreshAll();
  // sichtbare Ölspuren beim Start
  scenario.startLeak = true;
}
function endScenario(silent) {
  if (scenario?.comp && activeComp() && (!scenario.solved || scenario.comp.kind === 'exam')) { if (!silent) toast('Während eines Wettkampfs oder einer Prüfung kannst du nicht aussteigen.', 'warn'); return false; }
  scenario = null; renderScenario(); return true;
}
function scenTasks() {
  const d = scenario.def;
  if (scenario.mystery) {
    const fix = d.tasks[d.tasks.length - 2]?.[1] || (() => false);
    return [['Probelauf: Störung beobachten', (w) => w.probe.seenSymptom], ['Ursache gefunden und behoben', fix], ['Vollständig montiert, Probelauf ohne Befund', (w) => w.probeOk()]];
  }
  return d.tasks;
}
function checkScenario() {
  if (!scenario || scenario.solved) return;
  if (scenario.def.goal(W)) {
    scenario.solved = true; scenario.showSolution = true;
    renderScenario(); setTab('scen');
    toast('Auftrag erfüllt! 🎉', 'info');
    const sc = scenario;
    taskEvent('scen', { id: sc.mystery ? 'mystery' : sc.def.id });
    if (sc.mystery) taskEvent('scen', { id: sc.def.id });
    scenarioSolved().then(r => {
      sc.result = r; sc.attemptId = currentAttempt()?.id; if (scenario === sc) renderScenario();
      if (r && sc.comp?.kind === 'exam') openReport({ attemptId: sc.attemptId, mandatory: true, title: sc.mystery ? 'Überraschungsfehler' : sc.def.title }).then(() => { sc.reported = true; renderScenario(); });
    });
  }
}
function renderScenario() {
  const list = $('#scen-list'), act = $('#scen-active');
  if (!scenario) { act.hidden = true; list.hidden = false; renderScenList(); return; }
  list.hidden = true; act.hidden = false;
  const d = scenario.def, title = scenario.mystery ? 'Überraschungsfehler' : d.title;
  const tasks = scenTasks();
  act.innerHTML = `
    <div class="scen-head"><span class="lvl">Stufe ${'●'.repeat(scenario.mystery ? 3 : d.level)}${'○'.repeat(3 - (scenario.mystery ? 3 : d.level))}</span><h3>${esc(title)}</h3></div>
    ${scenario.comp && scenario.comp.kind !== 'exam' ? `<div class="scen-comp">🏁 Wettkampf: <b>${esc(scenario.comp.title)}</b></div>` : ''}
    ${scenario.comp?.kind === 'exam' ? `<div class="scen-comp">📝 Prüfung: <b>${esc(scenario.comp.title)}</b> · Aufgabe ${(scenario.comp.examTask?.idx ?? 0) + 1} von ${scenario.comp.tasks}</div>` : ''}
    <div class="scen-track">${scenario.tracked ? `<span class="live">● wird gewertet</span> <span id="sc-timer">${scenario.result ? fmtTime(scenario.result.duration) : ''}</span>` : isOnline() ? (currentUser() ? '' : '<span class="off">Gast – nicht gewertet</span>') : '<span class="off">Übungsmodus</span>'}</div>
    <p class="story">${esc(scenario.mystery ? SCENARIOS.find(x => x.id === 'mystery').story : d.story)}</p>
    <h4>Aufgaben</h4>
    <ul class="tasks">${tasks.map(([t, fn]) => { let ok = false; try { ok = fn(W); } catch { } return `<li class="${ok ? 'done' : ''}"><span></span><div>${esc(t)}</div></li>`; }).join('')}</ul>
    <div class="hints">${(scenario.mystery ? [] : d.hints).slice(0, scenario.hints).map((h, i) => `<p><b>Hinweis ${i + 1}:</b> ${esc(h)}</p>`).join('')}</div>
    ${scenario.solved ? `<div class="solved"><b>Auftrag erfüllt!</b><small>Probeläufe: ${W.probe.runs} · Hinweise: ${scenario.hints} · Fehler: ${W.errors.length}</small>${scenario.tracked ? (scenario.result ? resultHTML(scenario.result) : '<div class="res-note">Ergebnis wird gespeichert …</div>') : resultHTML(null)}</div>` : ''}
    ${scenario.showSolution ? `<div class="solution"><b>${scenario.mystery ? 'Es war: ' + esc(d.title) : 'Lösung'}</b><p>${esc(d.solution)}</p></div>` : ''}
    <div class="scen-btns">
      ${scenario.mystery ? '' : (!scenario.comp || scenario.comp.hints ? `<button id="sc-hint" ${scenario.hints >= d.hints.length ? 'disabled' : ''}>💡 Hinweis (${d.hints.length - scenario.hints})</button>` : '<button disabled>💡 Hinweise aus</button>')}
      ${!scenario.comp || (scenario.solved && scenario.comp?.kind !== 'exam') ? `<button id="sc-solution">${scenario.showSolution ? 'Lösung ausblenden' : 'Lösung zeigen'}</button>` : ''}
      ${scenario.comp?.kind === 'exam' && !scenario.solved && !scenario.skipped ? '<button id="sc-skip">⏭ Überspringen</button>' : ''}
      ${scenario.solved && scenario.tracked && scenario.result && !scenario.comp ? `<button id="sc-report">📝 ${scenario.reported ? 'Bericht bearbeiten' : 'Bericht schreiben'}</button>` : ''}
      <button id="sc-plan">🗒 Plan ansehen</button>
      ${!scenario.comp ? '<button id="sc-restart">↺ Neu starten</button>' : ''}
      <button id="sc-end">✕ ${scenario.comp ? 'Schließen' : 'Beenden'}</button>
    </div>`;
  $('#sc-hint') && ($('#sc-hint').onclick = () => { scenario.hints++; scenarioEvent('hint'); renderScenario(); });
  $('#sc-solution') && ($('#sc-solution').onclick = () => {
    if (!scenario.showSolution && !scenario.solved && scenario.tracked && !confirm('Wenn du dir die Lösung ansiehst, gibt es für diesen Versuch keine Sterne. Trotzdem anzeigen?')) return;
    if (!scenario.showSolution && !scenario.solved) scenarioEvent('solution');
    scenario.showSolution = !scenario.showSolution; renderScenario();
  });
  $('#sc-skip') && ($('#sc-skip').onclick = async () => {
    if (!confirm('Diese Aufgabe wirklich überspringen? Sie zählt dann als nicht gelöst.')) return;
    const sc = scenario; await examSkip(); sc.skipped = true; renderScenario();
    openReport({ attemptId: currentAttempt()?.id, mandatory: true, skipped: true, title: sc.mystery ? 'Überraschungsfehler' : sc.def.title });
  });
  $('#sc-report') && ($('#sc-report').onclick = () => openReport({ attemptId: scenario.attemptId, mandatory: false, title: scenario.mystery ? 'Überraschungsfehler' : scenario.def.title }).then(ok => { if (ok) { scenario.reported = true; renderScenario(); } }));
  $('#sc-plan').onclick = () => setTab('plan');
  $('#sc-restart') && ($('#sc-restart').onclick = () => startScenario(scenario.mystery ? SCENARIOS.find(x => x.id === 'mystery') : d));
  $('#sc-end').onclick = () => { if (endScenario()) renderScenario(); };
}
function renderScenList() {
  $('#scen-list').innerHTML = `<p class="intro">Instandhaltungsaufträge: Wartung, Demontage, Montage und Störungssuche. Ergebnisse zählen für die Bestenliste, wenn du angemeldet bist.</p>` + SCENARIOS.map(d => {
    const best = bestFor(d.id), lk = locked('scen', d.id);
    return `<button class="scen-card ${lk ? 'locked' : ''}" data-s="${d.id}" ${lk ? `data-lock="${esc(lk.msg)}"` : ''}>
      <span class="lvl">Stufe ${'●'.repeat(d.level)}${'○'.repeat(3 - d.level)}</span>
      ${best ? `<span class="my-best" title="Dein bestes Ergebnis">${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)}${best.best ? ' · ' + fmtTime(best.best) : ''}</span>` : ''}
      <b>${esc(d.title)}</b><small>${esc(d.story.slice(0, 96))}…</small></button>`;
  }).join('');
  $('#scen-list').querySelectorAll('.scen-card').forEach(b => b.onclick = () => { if (!b.classList.contains('locked')) startScenario(SCENARIOS.find(x => x.id === b.dataset.s)); });
}
setInterval(() => { const t = $('#sc-timer'); const st = attemptStarted(); if (t && st && scenario && !scenario.solved) t.textContent = fmtTime(Date.now() - st); }, 1000);
// Bericht: Plan übernehmen
$('#rep-plan').onclick = () => {
  const f = $('#rep-form'); const lines = [...W.plan.dem, ...W.plan.mont].map(r => `${r.text}${r.tool ? ' (' + r.tool + ')' : ''}`);
  f.action.value = (f.action.value ? f.action.value + '\n' : '') + lines.join('; ').slice(0, 1900);
};

// ================================================================ Gesamtaktualisierung
function wsChanged(kind) {
  if (kind === 'reset') { slots.clear(); }
}
function refreshAll(animate = true) {
  updateTargets(animate);
  G.setOil(W.oil.l, W.oil.old);
  // Pfützen / Wanne
  const run = W.probe.running, ran = W.probe.runs > 0 || scenario?.startLeak;
  const sst = W.flags.spillStep || 0;
  G.puddles.spill.visible = W.flags.spill; if (!streamAnim) G.puddles.spill.scale.setScalar(1);
  G.puddles.spill.material = G.puddles.spill.userData.mat ||= G.puddles.spill.material.clone();
  G.puddles.spill.material.color.set(sst >= 2 ? 0x9b8f78 : 0x1d1408); G.puddles.spill.material.opacity = sst >= 2 ? 0.95 : 0.85;
  G.warn.visible = W.flags.spill && sst >= 1;
  G.puddles.rwdr.visible = W.leakAt(21) && ran && W.inPlace(21);
  G.puddles.rwdr2.visible = W.leakAt(22) && ran && W.inPlace(22);
  G.puddles.flange.visible = W.leakAt(23) && ran && W.inPlace(23) && W.inPlace(2);
  G.puddles.drain.visible = W.leakAt(33) && ran && W.inPlace(32);
  G.tray.visible = W.flags.wanne;
  if (!streamAnim) G.tray.traverse(o => { if (o.userData.trayOil) { o.visible = W.flags.wanne && W.flags.drained; o.scale.setScalar(1); } });
  // Defekt-Optik
  const r6 = G.parts.get(6); r6.gearOk.visible = W.ps[6].defect?.kind !== 'broken'; r6.gearBroken.visible = !r6.gearOk.visible;
  const sp = G.parts.get(34).spider; const spBad = W.ps[34].defect?.kind === 'spider'; sp.material.color.set(spBad ? 0x6e5a4a : 0xb9adc9); sp.scale.set(1, spBad ? 0.92 : 1, spBad ? 0.92 : 1);
  applyView();
  renderWorkPanel(); renderInspector();
  if (!$('#side .tab-page[data-page="plan"]').hidden) renderPlan();
  if (!$('#side .tab-page[data-page="parts"]').hidden) renderParts();
  // Status oben
  const led = $('#power-led'), st = $('#system-status-text');
  led.className = 'status-led ' + (run ? 'on' : W.flags.lock ? 'busy' : '');
  st.textContent = run ? 'PROBELAUF' : W.flags.lock ? 'FREIGESCHALTET · GESICHERT 🔒' : W.missing().filter(p => !P[p].optional).length ? 'TEILWEISE ZERLEGT' : 'BEREIT';
  if (scenario) { renderScenario(); checkScenario(); }
}

// ================================================================ Kamera
let fly = null;
function flyTo(pos, target, dur = 1) { fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: target.clone(), s: performance.now(), d: dur * 1000 }; }
function stepFly(now) {
  if (!fly) return;
  const t = Math.min(1, (now - fly.s) / fly.d), k = 1 - Math.pow(1 - t, 3);
  camera.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.t0, fly.t1, k);
  if (t >= 1) fly = null;
}
$('#btn-overview').onclick = () => flyTo(HOME.pos, HOME.target);
$('#btn-tray').onclick = () => flyTo(TRAYVIEW.pos, TRAYVIEW.target);

// Ansicht-Schalter
document.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.toggle;
  if (k === 'side') { $('#side').classList.toggle('open'); applyView(); return; }
  if (k === 'explode') { view.explode = view.explode > 0 ? 0 : +$('#explode-range').value / 100; updateTargets(); applyView(); return; }
  view[k] = !view[k];
  if (k === 'section' && view.section) { view.xray = false; taskEvent('section'); }
  if (k === 'xray' && view.xray) view.section = false;
  if (k === 'rotate') controls.autoRotate = view.rotate;
  applyView();
}));
$('#explode-range').oninput = (e) => { view.explode = +e.target.value / 100; updateTargets(); applyView(); };
controls.autoRotateSpeed = 0.8;

addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select')) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { deselect(); stopFlow(); document.querySelectorAll('.modal').forEach(m => { if (m.id !== 'report') m.hidden = true; }); }
  else if (k === 's') document.querySelector('[data-toggle="section"]').click();
  else if (k === 'x') document.querySelector('[data-toggle="xray"]').click();
  else if (k === 'e') document.querySelector('[data-toggle="explode"]').click();
  else if (k === 'l') document.querySelector('[data-toggle="labels"]').click();
  else if (k === 'n') document.querySelector('[data-toggle="names"]').click();
  else if (k === 'r') document.querySelector('[data-toggle="rotate"]').click();
  else if (k === 'home') $('#btn-overview').click();
  else if (k === 'p') toggleProbe();
});

// AR (iPhone/iPad: Quick Look mit USDZ)
$('#btn-ar').onclick = async () => {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return toast('AR funktioniert auf iPhone und iPad (Safari): Knopf dort antippen – das Getriebe erscheint in Originalgröße auf dem Tisch.', 'info');
  toast('AR-Modell wird erstellt …', 'info');
  try {
    const { USDZExporter } = await import('three/addons/USDZExporter.js');
    const grp = new THREE.Group();
    for (const e of G.parts.values()) if (W.inPlace(e.pos)) { const c = e.obj.clone(true); c.position.set(0, 0, 0); c.quaternion.identity(); c.traverse(o => { if (o.userData.cap || o.isCSS2DObject) o.visible = false; }); grp.add(c); }
    grp.scale.setScalar(0.001); grp.position.y = 0.105;
    const data = await new USDZExporter().parseAsync(grp);
    const url = URL.createObjectURL(new Blob([data], { type: 'model/vnd.usdz+zip' }));
    const a = document.createElement('a'); a.rel = 'ar'; a.href = url; a.appendChild(document.createElement('img')); a.click();
  } catch (err) { toast('AR geht hier leider nicht: ' + err.message, 'warn'); }
};

// ================================================================ Ölstrahl beim Ablassen
let streamAnim = null;
function startStream() { streamAnim = { s: performance.now(), d: 2600, wanne: W.flags.wanne }; G.stream.visible = true; }
function stepStream(now) {
  if (!streamAnim) return;
  const t = (now - streamAnim.s) / streamAnim.d;
  if (t >= 1) { G.stream.visible = false; streamAnim = null; refreshAll(false); return; }
  const a = G.DRAIN.clone(), b = streamAnim.wanne ? new THREE.Vector3(-26, BENCH_Y + 5, 92) : new THREE.Vector3(-26, BENCH_Y + 1.5, 95);
  const thin = t > 0.75 ? 1 - (t - 0.75) / 0.25 * 0.7 : 1;
  const mid = a.clone().lerp(b, 0.5), len = a.distanceTo(b);
  G.stream.position.copy(mid); G.stream.scale.set(thin, len, thin);
  G.stream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
  // Wanne bzw. Fleck füllt sich während des Ablassens
  const k = Math.min(1, t * 1.4);
  if (streamAnim.wanne) G.tray.traverse(o => { if (o.userData.trayOil) { o.visible = true; o.scale.set(Math.max(0.05, k), Math.max(0.05, k), Math.max(0.05, k)); } });
  else { G.puddles.spill.visible = true; G.puddles.spill.scale.setScalar(Math.max(0.05, k)); }
}

// ================================================================ Hauptschleife
function loop(now) {
  stepFly(now); controls.update(); stepStream(now);
  stepTweens(now); stepSpin(now); paintHighlights();
  renderer.render(scene, camera); labelRenderer.render(scene, camera);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight); });

// ================================================================ Start
const calc = initCalc({ toast });
renderDock(); renderScenList(); setTab('work');
refreshAll(false);
$('#loader').classList.add('done');
renderer.setAnimationLoop(loop);

initOnline({
  toast,
  onCompStart: (c) => {
    deselect(); closeDetail(); ['auth', 'quiz', 'scores', 'calc', 'info-dlg'].forEach(id => $('#' + id).hidden = true);
    const def = SCENARIOS.find(x => x.id === (c.actual || c.scenario)); if (!def) return;
    if (scenario) scenario.comp = null;
    startScenario(def, !!c.mystery, c);
    toast('🏁 Los geht\'s!', 'info');
  },
  onCompEnd: () => { if (scenario?.comp && !scenario.solved) { if (W.probe.running) { W.stopProbe(); stopSound(); } toast('Die Zeit ist um.', 'warn'); } },
  onExamTask: (c, task) => {
    deselect(); closeDetail(); ['auth', 'quiz', 'scores', 'calc', 'info-dlg'].forEach(id => $('#' + id).hidden = true);
    const def = SCENARIOS.find(x => x.id === (task.actual || task.scenario)); if (!def) return;
    if (scenario) scenario.comp = null;
    startScenario(def, task.scenario === 'mystery', { ...c, examTask: task });
    toast(`📝 Aufgabe ${task.idx + 1} von ${c.tasks}: ${task.scenario === 'mystery' ? 'Überraschungsfehler' : def.title}`, 'info');
  },
  onExamReport: (attemptId) => { const sc = scenario; openReport({ attemptId, mandatory: true, skipped: !!sc?.skipped, title: sc ? (sc.mystery ? 'Überraschungsfehler' : sc.def.title) : '' }); },
});
document.addEventListener('mb3d-user', () => { renderScenList(); if (scenario) renderScenario(); });

// Freischalten nach Unterrichtsstand
function applyLocks() {
  setStage(currentUser()?.stage ?? STAGE_ALL);
  setBypass(!!activeComp());
  const mark = (el, lk) => { if (!el) return; el.classList.toggle('locked', !!lk); if (lk) el.dataset.lock = lk.msg; else delete el.dataset.lock; };
  mark(document.querySelector('#areas [data-area="flow"]'), locked('feat', 'flow'));
  mark(document.querySelector('#areas [data-area="calc"]'), locked('feat', 'calc'));
  document.querySelectorAll('#d-nav button[data-p]').forEach(b => mark(b, locked('topic', b.dataset.p)));
  if (!scenario) renderScenList(); window.__tasks?.render();
}
document.addEventListener('click', e => {
  const el = e.target.closest?.('.locked[data-lock]'); if (!el) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); toast(el.dataset.lock, 'warn');
}, true);
document.addEventListener('mb3d-user', applyLocks);
setInterval(applyLocks, 5000);
const taskBoard = createTasks({
  getState: () => ({}), api, isOnline, currentUser, toast, esc,
  go: (kind, arg) => {
    if (kind === 'page') openDetail(arg);
    else if (kind === 'quiz') openQuizTopic(arg);
    else if (kind === 'scen') { const d = SCENARIOS.find(x => x.id === arg); if (d) startScenario(d); }
    else if (kind === 'calc') calc.open(arg);
    else if (kind === 'flow') startFlow();
    else if (kind === 'flowquiz') startFlowQuiz();
    else if (kind === 'plate') { flyTo(new THREE.Vector3(-0.7, 0.25, 1.7), new THREE.Vector3(-0.84, 0.1, 0.45)); openPlate(); }
    else if (kind === 'select') { select(+arg); focusPart(+arg); }
    else if (kind === 'section') document.querySelector('[data-toggle="section"]').click();
    else setTab('work');
  },
});
taskBoard.load(); window.__tasks = taskBoard;
applyLocks();
initMobile({ onDoubleTap: (e) => { const h = pick(e); if (h?.object.userData.pos) quickAction(h.object.userData.pos); } });
initI18n();
window.__gt = { W, G, view, select, startScenario, SCENARIOS, flyTo, camera, controls, refreshAll, toggleProbe, doRemove, startFlow, setTool: (t) => { tool = t; renderDock(); } };
// Offline-Betrieb (nur über https oder localhost)
{
  const b = document.createElement('button'); b.id = 'btn-offline'; b.title = 'App für den Offline-Betrieb speichern';
  $('#areas').appendChild(b);
  let swReady = false;
  const status = () => {
    b.classList.toggle('ready', swReady && navigator.onLine); b.classList.toggle('off', !navigator.onLine);
    b.innerHTML = navigator.onLine ? (swReady ? '<span class="ic">✅</span> Offline bereit' : '<span class="ic">📥</span> Offline') : '<span class="ic">📴</span> Offline-Modus';
  };
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const done = () => { swReady = true; status(); };
      if (reg.active) done();
      navigator.serviceWorker.ready.then(done);
    }).catch(e => console.warn('Service Worker:', e));
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('Eine neue Version wurde geladen. Seite neu laden, um sie zu benutzen.', 'info'); had = true; });
    navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'docs-cached') toast(e.data.n ? `Die Unterlagen (${e.data.n}) sind jetzt auch offline verfügbar.` : 'Es sind keine Unterlagen hinterlegt.', 'info'); });
  }
  b.onclick = async () => {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return toast('Offline-Betrieb geht nur über https:// (oder localhost).', 'warn');
    if (!swReady) return toast('Die App wird gerade für den Offline-Betrieb gespeichert – einen Moment …', 'info');
    if (!navigator.onLine) return toast('Du bist offline. Werkstatt, Kraftfluss, Rechner, Lexikon und Quiz-Übung funktionieren. Anmelden, Bestenliste und Aufträge abgeben gehen erst wieder mit Netz.', 'info');
    toast('Die App ist offline verfügbar. Jetzt werden noch die Unterlagen gespeichert …', 'info');
    (await navigator.serviceWorker.ready).active.postMessage('cache-docs');
  };
  addEventListener('online', () => { status(); toast('Wieder online.', 'info'); });
  addEventListener('offline', () => { status(); toast('Offline – die App läuft weiter. Anmelden, Bestenliste und Ergebnisse speichern gehen erst wieder mit Netz.', 'warn'); });
  status();
}
