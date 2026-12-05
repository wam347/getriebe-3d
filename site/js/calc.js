// Rechner zu den Aufgaben des Arbeitsblatts: Übersetzung, Drehmoment, Zahnradmaße,
// Passfeder-Flächenpressung, Spannstift-Abscherung, Umfangsgeschwindigkeit, Wälzlager- und RWDR-Kurzzeichen.
import { GEAR, PLATE } from './data.js';
import { taskEvent } from './tasks.js';

const $ = (s) => document.querySelector(s);
const f = (n, d = 2) => Number.isFinite(n) ? n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
const num = (v) => parseFloat(String(v).replace(',', '.'));

const M1 = 9550 * PLATE.P1 / PLATE.n1;
const ETA = 0.96;
const M2 = M1 * GEAR.i * ETA;

export const CALCS = [
  { id: 'ratio', icon: '⚙', name: 'Übersetzung & Drehzahl',
    inputs: [['z1', 'z₁ Ritzel 6', GEAR.z1], ['z2', 'z₂ Stirnrad 7', GEAR.z2], ['z3', 'z₃ Ritzelwelle 4', GEAR.z3], ['z4', 'z₄ Stirnrad 8', GEAR.z4], ['n1', 'n₁ Antrieb in 1/min', PLATE.n1]],
    run: (v) => {
      const i1 = v.z2 / v.z1, i2 = v.z4 / v.z3, i = i1 * i2, n2 = v.n1 / i1, n3 = v.n1 / i;
      return [
        ['i₁ = z₂ / z₁', `${v.z2} / ${v.z1} = <b>${f(i1, 3)}</b>`],
        ['i₂ = z₄ / z₃', `${v.z4} / ${v.z3} = <b>${f(i2, 3)}</b>`],
        ['i = i₁ · i₂', `${f(i1, 3)} · ${f(i2, 3)} = <b>${f(i, 2)}</b>`],
        ['n Ritzelwelle = n₁ / i₁', `${f(v.n1, 0)} / ${f(i1, 3)} = <b>${f(n2, 1)} 1/min</b>`],
        ['n Abtrieb = n₁ / i', `${f(v.n1, 0)} / ${f(i, 2)} = <b>${f(n3, 1)} 1/min</b>`],
        ['Drehrichtung', 'Jede Stufe kehrt die Drehrichtung um → nach zwei Stufen dreht der Abtrieb <b>gleichsinnig</b> wie der Antrieb.'],
        ['Ergebnis', `Ins Langsame übersetzt: Drehzahl ↓, Drehmoment ↑ (Leistung bleibt – abzüglich Verluste).`],
      ];
    } },
  { id: 'torque', icon: '💪', name: 'Drehmoment & Leistung',
    inputs: [['P', 'P₁ in kW', PLATE.P1], ['n1', 'n₁ in 1/min', PLATE.n1], ['i', 'i gesamt', +GEAR.i.toFixed(2)], ['eta', 'η Wirkungsgrad', ETA]],
    run: (v) => {
      const M = 9550 * v.P / v.n1, Mab = M * v.i * v.eta, P2 = v.P * v.eta, n2 = v.n1 / v.i;
      return [
        ['M₁ = 9550 · P / n', `9550 · ${f(v.P, 2)} / ${f(v.n1, 0)} = <b>${f(M, 2)} Nm</b>`],
        ['M₂ = M₁ · i · η', `${f(M, 2)} · ${f(v.i, 2)} · ${f(v.eta, 2)} = <b>${f(Mab, 1)} Nm</b>`],
        ['P₂ = P₁ · η', `${f(v.P, 2)} kW · ${f(v.eta, 2)} = <b>${f(P2, 3)} kW</b>`],
        ['n₂ = n₁ / i', `<b>${f(n2, 1)} 1/min</b>`],
        ['Einheiten', 'P in kW, n in 1/min → M in Nm (Zahlenwertgleichung).'],
      ];
    } },
  { id: 'gear', icon: '🦷', name: 'Zahnradmaße (geradverzahnt)',
    inputs: [['m', 'Modul m in mm', GEAR.m1], ['z1', 'z Ritzel', GEAR.z1], ['z2', 'z Stirnrad', GEAR.z2]],
    run: (v) => {
      const p = Math.PI * v.m, ha = v.m, hf = 1.25 * v.m, h = ha + hf, c = 0.25 * v.m;
      const d1 = v.m * v.z1, d2 = v.m * v.z2;
      return [
        ['Teilung p = π · m', `<b>${f(p, 3)} mm</b>`],
        ['Kopfhöhe hₐ = m', `<b>${f(ha, 3)} mm</b>`], ['Fußhöhe h_f = 1,25 · m', `<b>${f(hf, 3)} mm</b>`],
        ['Zahnhöhe h = 2,25 · m', `<b>${f(h, 3)} mm</b>`], ['Kopfspiel c = 0,25 · m', `<b>${f(c, 3)} mm</b>`],
        ['d = m · z', `Ritzel <b>${f(d1, 2)}</b> · Stirnrad <b>${f(d2, 2)} mm</b>`],
        ['dₐ = d + 2m = m(z+2)', `Ritzel <b>${f(d1 + 2 * v.m, 2)}</b> · Stirnrad <b>${f(d2 + 2 * v.m, 2)} mm</b>`],
        ['d_f = d − 2,5m', `Ritzel <b>${f(d1 - 2.5 * v.m, 3)}</b> · Stirnrad <b>${f(d2 - 2.5 * v.m, 3)} mm</b>`],
        ['a = (d₁ + d₂) / 2', `<b>${f((d1 + d2) / 2, 2)} mm</b>`],
      ];
    } },
  { id: 'key', icon: '🔑', name: 'Passfeder: Flächenpressung',
    inputs: [['M', 'Drehmoment M in Nm', +M2.toFixed(1)], ['d', 'Wellen-Ø d in mm', 25], ['b', 'Breite b in mm', 8], ['h', 'Höhe h in mm', 7], ['t1', 'Wellennuttiefe t₁ in mm', 4], ['l', 'Länge l in mm', 14], ['n', 'Anzahl Passfedern', 1]],
    run: (v) => {
      const F = 2 * v.M * 1000 / v.d, ltr = v.l - v.b, A = (v.h - v.t1) * ltr * v.n, p = F / A;
      return [
        ['F = 2 · M / d', `2 · ${f(v.M, 1)} Nm · 1000 / ${f(v.d, 0)} mm = <b>${f(F, 0)} N</b>`],
        ['tragende Länge Form A: l_tr = l − b', `${f(v.l, 0)} − ${f(v.b, 0)} = <b>${f(ltr, 0)} mm</b>`],
        ['tragende Fläche A = (h − t₁) · l_tr · n', `(${f(v.h, 1)} − ${f(v.t1, 1)}) · ${f(ltr, 0)} · ${v.n} = <b>${f(A, 1)} mm²</b>`],
        ['p = F / A', `<b>${f(p, 1)} N/mm²</b>`],
        ['Bewertung', 'Mit der zulässigen Flächenpressung des schwächeren Werkstoffs (meist die Nabe) aus dem Tabellenbuch vergleichen.'],
      ];
    } },
  { id: 'pin', icon: '📍', name: 'Spannstift: Abscherung',
    inputs: [['M', 'Drehmoment M in Nm', +M1.toFixed(2)], ['d', 'Wellen-Ø d in mm', 12], ['ds', 'Stift-Ø in mm', 3], ['s', 'Anzahl Scherflächen', 2]],
    run: (v) => {
      const F = 2 * v.M * 1000 / v.d, A = v.s * Math.PI * v.ds ** 2 / 4, tau = F / A;
      return [
        ['Kraft am Stift F = 2 · M / d', `2 · ${f(v.M, 2)} · 1000 / ${f(v.d, 0)} = <b>${f(F, 1)} N</b>`],
        ['Scherfläche A = n · π · d_s² / 4', `${v.s} · π · ${f(v.ds, 1)}² / 4 = <b>${f(A, 2)} mm²</b>`],
        ['τ = F / A', `<b>${f(tau, 1)} N/mm²</b>`],
        ['Hinweis', 'Querstift durch Welle und Nabe: zweischnittig (2 Scherflächen). Zusätzlich Flächenpressung in Welle und Nabe prüfen. Vereinfachung: Vollquerschnitt.'],
      ];
    } },
  { id: 'speed', icon: '🌀', name: 'Umfangsgeschwindigkeit',
    inputs: [['d', 'Durchmesser d in mm', 100], ['n', 'Drehzahl n in 1/min', PLATE.n2]],
    run: (v) => {
      const vv = Math.PI * v.d * v.n / 60000;
      return [['v = π · d · n', `π · ${f(v.d, 0)} mm · ${f(v.n, 0)} 1/min / 60 000 = <b>${f(vv, 2)} m/s</b>`], ['Umrechnung', 'mm → m (: 1000), 1/min → 1/s (: 60)']];
    } },
  { id: 'brg', icon: '🔘', name: 'Wälzlager-Kurzzeichen', text: true, inputs: [['code', 'Kurzzeichen', '6205-2RS']], run: (v) => decodeBearing(v.code) },
  { id: 'rwdr', icon: '⭕', name: 'RWDR-Kurzzeichen', text: true, inputs: [['code', 'Kurzzeichen', 'AS 30 × 42 × 7 – NBR']], run: (v) => decodeRwdr(v.code) },
];

// Maßreihen Rillenkugellager (d / D / B in mm)
const DIMS = {
  60: [[10, 26, 8], [12, 28, 8], [15, 32, 9], [17, 35, 10], [20, 42, 12], [25, 47, 12], [30, 55, 13], [35, 62, 14], [40, 68, 15], [45, 75, 16], [50, 80, 16]],
  62: [[10, 30, 9], [12, 32, 10], [15, 35, 11], [17, 40, 12], [20, 47, 14], [25, 52, 15], [30, 62, 16], [35, 72, 17], [40, 80, 18], [45, 85, 19], [50, 90, 20]],
  63: [[10, 35, 11], [12, 37, 12], [15, 42, 13], [17, 47, 14], [20, 52, 15], [25, 62, 17], [30, 72, 19], [35, 80, 21], [40, 90, 23], [45, 100, 25], [50, 110, 27]],
};
const TYPES = { 1: 'Pendelkugellager', 2: 'Pendelrollenlager / Tonnenlager', 3: 'Kegelrollenlager', 4: 'Rillenkugellager, zweireihig', 5: 'Axial-Rillenkugellager', 6: 'Rillenkugellager (einreihig)', 7: 'Schrägkugellager', 8: 'Axial-Zylinderrollenlager', N: 'Zylinderrollenlager' };
export function decodeBearing(code) {
  const c = String(code).toUpperCase().replace(/DIN\s*625\s*[–-]?/, '').trim();
  const m = c.match(/^([1-8]|N[A-Z]*)\s*(\d)(\d{2})\s*[- ]?\s*([A-Z0-9]*)$/);
  if (!m) return [['Fehler', 'Bitte z. B. „6205-2RS“, „6203“ oder „6304-2Z“ eingeben.']];
  const [, t, ser, bc, suf] = m;
  const bore = { '00': 10, '01': 12, '02': 15, '03': 17 }[bc] ?? +bc * 5;
  const rows = [['Lagerart', `${t} = <b>${TYPES[t[0] === 'N' ? 'N' : t] || '?'}</b>`]];
  rows.push(['Maßreihe', `${t === '6' ? `Durchmesserreihe <b>${ser}</b> (Breitenreihe nicht angegeben)` : `<b>${ser}</b>`}`]);
  rows.push(['Bohrungskennzahl', bc === '00' || bc === '01' || bc === '02' || bc === '03' ? `${bc} → Sonderwert: <b>d = ${bore} mm</b>` : `${bc} · 5 = <b>d = ${bore} mm</b>`]);
  const tab = t === '6' ? DIMS['6' + ser] : null, row = tab?.find(r => r[0] === bore);
  if (row) rows.push(['Abmessungen (Tabelle)', `d = ${row[0]} mm · D = <b>${row[1]} mm</b> · B = <b>${row[2]} mm</b>`]);
  else rows.push(['Abmessungen', 'Außendurchmesser D und Breite B aus dem Tabellenbuch / Herstellerkatalog.']);
  const S = { '2RS': 'beidseitig berührende Dichtscheiben (abgedichtet, mit Fett gefüllt)', '2RS1': 'beidseitig berührende Dichtscheiben', '2RSR': 'beidseitig berührende Dichtscheiben', 'RS': 'einseitig Dichtscheibe', '2Z': 'beidseitig Deckscheiben (Spaltdichtung, mit Fett gefüllt)', '2ZR': 'beidseitig Deckscheiben', 'Z': 'einseitig Deckscheibe', '2LS': 'beidseitig Dichtscheiben (Lippendichtung)', 'C3': 'radiale Lagerluft größer als normal' };
  rows.push(['Nachsetzzeichen', suf ? (S[suf] ? `${suf} = <b>${S[suf]}</b>` : `${suf}: siehe Herstellerkatalog`) : 'keins → offenes Lager (Öl- oder Fettschmierung von außen)']);
  return rows;
}
export function decodeRwdr(code) {
  const c = String(code).toUpperCase().replace(/DIN\s*3760\s*[–-]?/, '').replace(/[×*]/g, 'X').replace(/[–]/g, '-').trim();
  const m = c.match(/^([ABC])(S?)\s*(\d+)\s*X\s*(\d+)\s*X\s*(\d+)\s*-?\s*([A-Z]*)$/);
  if (!m) return [['Fehler', 'Bitte z. B. „AS 30 × 42 × 7 – NBR“ eingeben.']];
  const [, form, s, d1, d2, b, mat] = m;
  const F = { A: 'Mantel aus Elastomer (gummiert) – gut für raue Bohrungen', B: 'Metallmantel (blank) – genauer Sitz', C: 'Metallmantel mit zusätzlicher Versteifung' };
  const MAT = { NBR: 'Acrylnitril-Butadien-Kautschuk (ca. −40 … +100 °C, Standard für Mineralöl)', FKM: 'Fluor-Kautschuk (ca. −20 … +200 °C, hohe Temperaturen)', FPM: 'Fluor-Kautschuk (ca. −20 … +200 °C)', ACM: 'Acrylat-Kautschuk (ca. −20 … +150 °C)', MVQ: 'Silikon-Kautschuk (große Temperaturspanne, wenig verschleißfest)' };
  return [
    ['Norm', 'DIN 3760 – Radialwellendichtring'],
    ['Form', `<b>${form}${s}</b>: ${F[form]}${s ? ', <b>mit Schutzlippe</b> (S) gegen Staub und Schmutz von außen' : ', ohne Schutzlippe'}`],
    ['Wellendurchmesser d₁', `<b>${d1} mm</b>`], ['Außendurchmesser d₂ (Bohrung)', `<b>${d2} mm</b>`], ['Breite b', `<b>${b} mm</b>`],
    ['Werkstoff', mat ? `<b>${mat}</b> = ${MAT[mat] || 'siehe Tabellenbuch'}` : '–'],
    ['Einbau', 'Dichtlippe zum abzudichtenden Medium (Öl), Lippe leicht einfetten, mit Montagehülse gerade einpressen.'],
  ];
}

export function initCalc({ toast }) {
  const box = $('#calc-body');
  let cur = CALCS[0].id;
  function render() {
    const c = CALCS.find(x => x.id === cur);
    box.innerHTML = `<nav class="calc-nav">${CALCS.map(x => `<button data-c="${x.id}" class="${x.id === cur ? 'active' : ''}">${x.icon} ${x.name}</button>`).join('')}</nav>
      <div class="calc-main"><h3>${c.icon} ${c.name}</h3>
        <form class="calc-form">${c.inputs.map(([k, l, d]) => `<label>${l}<input name="${k}" value="${String(d).replace('.', ',')}" ${c.text ? '' : 'inputmode="decimal"'}></label>`).join('')}
        <button class="primary">= Berechnen</button></form>
        <table class="calc-out"></table>
        <p class="calc-note">Werte des Getriebes ST 2-45 sind voreingetragen. Eigene Werte eintragen und neu berechnen – Komma oder Punkt geht beides.</p></div>`;
    box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cur = b.dataset.c; render(); });
    const form = box.querySelector('form');
    form.onsubmit = (e) => {
      e.preventDefault();
      const v = {}; for (const [k] of c.inputs) v[k] = c.text ? form[k].value : num(form[k].value);
      if (!c.text && Object.values(v).some(x => !Number.isFinite(x) || x <= 0)) { toast('Bitte nur positive Zahlen eingeben.', 'warn'); return; }
      const rows = c.run(v);
      box.querySelector('.calc-out').innerHTML = rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('');
      taskEvent('calc', { id: c.id });
    };
  }
  return { open(id) { if (id) cur = id; $('#calc').hidden = false; render(); } };
}
