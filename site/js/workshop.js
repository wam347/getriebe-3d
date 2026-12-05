// Werkstatt-Logik: Zustand aller Teile, Demontage/Montage mit Reihenfolge und Werkzeug,
// Prüfen, Reinigen, Ersatzteile, Öl, Schrauben-Anzugsfolge und Probelauf.
import { PARTS, P, TOOL, WEAR, SEALS, BEARINGS, PLATE } from './data.js';

const name = (pos) => `${P[pos].name} (Pos. ${pos})`;
const short = (pos) => `${P[pos].name.replace(/ \(.*\)$/, '')} (${pos})`;
export const fmtNum = (n, d = 2) => (+n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });

/** Abhängigkeiten für die Montage: Y braucht X eingebaut, wenn X in deps[Y] steht */
const OILY = (q) => !['coupling', 'pulley', 'clamp', 'housing'].includes(q.type) && ![26, 28, 29, 31, 37, 38].includes(q.pos);
const NEEDS = Object.fromEntries(PARTS.map(p => [p.pos, PARTS.filter(y => y.deps.includes(p.pos)).map(y => y.pos)]));

export function createWorkshop({ onChange = () => { }, toast = () => { }, onAct = () => { } } = {}) {
  let ps, oil, flags, plan, errors, probe, mode;

  function reset(cfg = {}) {
    ps = {};
    for (const p of PARTS) ps[p.pos] = { st: cfg.allOut && !p.fixed ? 'out' : 'in', isNew: false, used: !!cfg.allOut, dirty: false, damaged: false, defect: null, found: false, removedOnce: !!cfg.allOut, outAt: cfg.allOut ? p.pos : 0 };
    oil = { l: cfg.oilL ?? (cfg.allOut ? 0 : 0.35), type: cfg.oilType || 'CLP 220', old: !!cfg.oilOld, sampleTaken: false };
    flags = { lock: !!cfg.allOut, wanne: false, psa: false, spill: false, spillCleaned: false, spills: 0, flangeOk: !cfg.allOut, flangeInfo: null, filled: false, levelChecked: false, drained: false, sightChecked: false, plateRead: false };
    plan = { dem: [], mont: [] };
    errors = [];
    probe = { runs: 0, last: null, lastOkAt: 0, changedAt: Date.now(), running: false, seenSymptom: false };
    mode = cfg.allOut ? 'mont' : 'dem';
    if (cfg.defects) for (const [pos, d] of Object.entries(cfg.defects)) ps[pos].defect = { ...d };
    onChange('reset');
  }

  const isIn = (pos) => ps[pos].st === 'in';
  /** Ist das Teil an seinem Platz im Getriebe (es und alle Träger eingebaut)? */
  function inPlace(pos) { for (let q = pos; q; q = P[q].parent) if (!isIn(q)) return false; return true; }
  /** Oberster ausgebauter Träger (Baugruppe auf der Ablage) oder null */
  function outAncestor(pos) { for (let q = pos; q; q = P[q].parent) if (!isIn(q)) return q; return null; }
  const changed = () => { probe.changedAt = Date.now(); };
  function err(text, kind = 'warn') { errors.push({ t: Date.now(), text }); toast(text, kind); onAct('Fehler: ' + text); }

  function canRemove(pos) {
    const p = P[pos];
    if (p.fixed) return { ok: false, why: 'Das Gehäuse bleibt stehen.' };
    if (!isIn(pos)) return { ok: false, why: 'Ist schon ausgebaut.' };
    const block = p.deps.filter(isIn);
    if (block.length) return { ok: false, why: `Erst ausbauen: ${block.map(short).join(', ')}`, block };
    return { ok: true };
  }
  function canInstall(pos) {
    const p = P[pos];
    if (isIn(pos)) return { ok: false, why: 'Ist schon eingebaut.' };
    const block = p.deps.filter(isIn);
    if (block.length) return { ok: false, why: `Geht nicht mehr – im Weg: ${block.map(short).join(', ')}. Diese Teile kommen erst danach.`, block };
    const need = NEEDS[pos].filter(q => !isIn(q));
    if (need.length) return { ok: false, why: `Erst einbauen: ${need.map(short).join(', ')}`, need };
    return { ok: true };
  }

  function addPlan(kind, text, tool, note = '') {
    const list = plan[kind];
    const tn = Array.isArray(tool) ? tool.map(t => TOOL[t]?.name || t).join(', ') : (TOOL[tool]?.name || tool || '');
    list.push({ nr: list.length + 1, text, tool: tn, note });
    onAct(`${kind === 'dem' ? 'Ausbau' : 'Einbau'}: ${text}${tn ? ' – ' + tn : ''}`);
  }

  // ---------------------------------------------------------------- Demontage
  function remove(pos, tool) {
    const p = P[pos];
    if (!flags.lock) { err('⚠ Unfallgefahr! Erst die Anlage freischalten und gegen Wiedereinschalten sichern (Hauptschalter aus, Vorhängeschloss, Schild).', 'warn'); return false; }
    if (probe.running) { err('Erst den Probelauf beenden.'); return false; }
    const c = canRemove(pos); if (!c.ok) { err(c.why); return false; }
    if ([28, 2, 23].includes(pos) && oil.l > 0.01) { err('🛢 Vor dem Zerlegen erst das Öl ablassen: Auffangwanne unterstellen, Verschlussschraube Pos. 32 herausdrehen.'); return false; }
    if (pos === 35 && inPlace(36) && !ps[36].loose) { err('Die Riemenscheibe sitzt noch fest: erst die Spannschrauben des Spannelements (Pos. 36) mit dem Innensechskantschlüssel lösen.'); return false; }
    if (!p.tool.includes(tool)) {
      if (p.bad?.[tool]) { // geht – aber mit Schaden
        err(p.bad[tool]);
        ps[pos].damaged = true;
      } else { err(`Mit „${TOOL[tool]?.name || tool}“ lässt sich ${p.name} (Pos. ${pos}) nicht fachgerecht ausbauen.`); return false; }
    }
    // Ölablass
    if (pos === 32 && oil.l > 0.01) {
      if (!flags.wanne) {
        flags.spill = true; flags.spills++;
        err('🛢 Öl läuft auf die Werkbank und den Boden! Sofort mit Ölbindemittel aufnehmen – und nächstes Mal die Auffangwanne unterstellen.', 'warn');
      } else toast(`Öl läuft in die Auffangwanne (${fmtNum(oil.l)} l).`, 'info');
      flags.drained = true; oil.drainedL = oil.l; oil.l = 0;
    }
    if (pos === 2 && oil.l > 0.01 && !flags.wanne) {
      // Deckel mit Öl abnehmen: Öl im Sumpf liegt unterhalb der Trennfuge → kein Auslaufen, aber Hinweis
      toast('Hinweis: Im Gehäuse ist noch Öl. Vor dem Öffnen sollte es abgelassen werden.', 'info');
    }
    ps[pos].st = 'out'; ps[pos].removedOnce = true; ps[pos].outAt = Date.now();
    for (const q of PARTS) if ((q.pos === pos || (isIn(q.pos) && outAncestor(q.pos) === pos)) && OILY(q)) ps[q.pos].dirty = true;
    if (SEALS.includes(pos)) ps[pos].used = true; // Dichtungen sind nach dem Ausbau verbraucht
    const note = pos === 32 ? (flags.wanne ? 'Öl in Auffangwanne ablassen' : 'Öl ausgelaufen!') : pos === 28 ? 'über Kreuz lösen' : pos === 2 ? 'mit leichten Schlägen lösen' : p.tip && /Zentrierbohrung|Stiftzieher/.test(p.tip) ? 'Stiftzieher in Zentrierbohrung' : '';
    addPlan('dem', `${p.name} (${pos}) ${verbOut(p)}`, tool, note);
    mode = 'dem';
    changed(); onChange('remove', pos); return true;
  }
  function verbOut(p) {
    return { screw: 'herausschrauben', ring: 'abnehmen', bearing: 'abziehen', seal: 'entfernen', key: 'heraushebeln', pin: 'austreiben', shaft: 'ausbauen', gear: 'abziehen', housing: 'abnehmen', coupling: 'abziehen', pulley: 'abnehmen', clamp: 'lösen und herausziehen', plain: 'entnehmen' }[p.type] || 'ausbauen';
  }
  function verbIn(p) {
    return { screw: 'eindrehen', ring: 'einsetzen', bearing: 'aufpressen / einpressen', seal: 'einbauen', key: 'einsetzen', pin: 'eintreiben', shaft: 'einbauen', gear: 'aufpressen', housing: 'aufsetzen', coupling: 'aufschieben', pulley: 'aufschieben', clamp: 'einsetzen und spannen', plain: 'einsetzen' }[p.type] || 'einbauen';
  }

  // ---------------------------------------------------------------- Montage
  function install(pos, tool, extra = {}) {
    const p = P[pos];
    if (probe.running) { err('Erst den Probelauf beenden.'); return false; }
    const c = canInstall(pos); if (!c.ok) { err(c.why); return false; }
    if (pos === 28 && !extra.tightened) return 'dialog';
    if (!p.toolIn.includes(tool)) {
      if (p.bad?.[tool]) { err(p.bad[tool]); ps[pos].damaged = true; }
      else { err(`Mit „${TOOL[tool]?.name || tool}“ lässt sich ${p.name} (Pos. ${pos}) nicht fachgerecht einbauen.`); return false; }
    }
    if (pos === 28) flags.flangeOk = extra.ok, flags.flangeInfo = extra.info;
    ps[pos].st = 'in'; ps[pos].outAt = 0;
    if (pos === 36) ps[36].loose = true;
    let note = '';
    if (BEARINGS.includes(pos)) note = tool === 'waermer' ? 'auf ca. 80 °C anwärmen' : 'Kraft nur über den Ring mit Festsitz';
    if (pos === 21 || pos === 22) note = 'Dichtlippe zum Öl, leicht einölen';
    if (pos === 7) note = 'Gewindestange M6 in Zentrierbohrung DM6';
    if (pos === 28) note = extra.info || '';
    if (pos === 32) note = ps[33].isNew ? 'mit neuem Dichtring' : 'Dichtring wiederverwendet!';
    if (pos === 36) note = 'Spannschrauben noch nicht angezogen';
    if (ps[pos].isNew) note = (note ? note + ' · ' : '') + 'Neuteil';
    addPlan('mont', `${p.name} (${pos}) ${verbIn(p)}`, tool, note);
    mode = 'mont';
    changed(); onChange('install', pos); return true;
  }

  // ---------------------------------------------------------------- Spannelement lösen / anziehen
  function loosen36(tool) {
    if (!flags.lock) { err('⚠ Unfallgefahr! Erst die Anlage freischalten und gegen Wiedereinschalten sichern.'); return false; }
    if (!inPlace(36) || ps[36].loose) { err('Die Spannschrauben sind schon gelöst.'); return false; }
    if (tool !== 'inbus') { err('Die Spannschrauben haben Innensechskant – Innensechskantschlüssel nehmen.'); return false; }
    ps[36].loose = true;
    addPlan('dem', 'Spannschrauben des Spannelements (36) über Kreuz lösen', tool, 'in mehreren Durchgängen');
    changed(); onChange('loosen', 36); return true;
  }
  function tighten36(tool) {
    if (!inPlace(36) || !ps[36].loose) { err('Das Spannelement ist nicht gelöst.'); return false; }
    if (!inPlace(35)) { err('Erst die Riemenscheibe (Pos. 35) aufschieben, dann das Spannelement spannen.'); return false; }
    if (tool !== 'drehmo') { err('Spannschrauben gleichmäßig mit dem Drehmomentschlüssel anziehen.'); return false; }
    ps[36].loose = false;
    addPlan('mont', 'Spannschrauben des Spannelements (36) über Kreuz anziehen', tool, 'in mehreren Durchgängen, Anziehmoment nach Hersteller');
    changed(); onChange('tighten', 36); return true;
  }

  // ---------------------------------------------------------------- Prüfen, Reinigen, Ersetzen
  function clean(pos) {
    const s = ps[pos];
    if (isIn(pos) && inPlace(pos)) { err('Reinigen geht erst nach dem Ausbau.'); return false; }
    if (!flags.psa) { err('⚠ Kaltreiniger: Erst Schutzbrille und Schutzhandschuhe anlegen (PSA)! Körperkontakt vermeiden, nicht essen, trinken oder rauchen.'); return false; }
    if (!s.dirty) { toast(`${short(pos)} ist schon sauber.`, 'info'); return true; }
    // ganze Baugruppe reinigen
    for (const q of PARTS) if (q.pos === pos || (outAncestor(q.pos) === pos && isIn(q.pos))) ps[q.pos].dirty = false;
    onAct(`Gereinigt: ${short(pos)}`);
    toast(`${short(pos)} mit Kaltreiniger gereinigt.`, 'info');
    onChange('clean', pos); return true;
  }
  function replace(pos) {
    const s = ps[pos];
    if (inPlace(pos)) { err('Ein Teil kann man nur im ausgebauten Zustand gegen ein Neuteil tauschen.'); return false; }
    if (s.isNew && !s.damaged) { toast('Das ist schon ein Neuteil.', 'info'); return true; }
    s.isNew = true; s.damaged = false; s.defect = null; s.dirty = false; s.used = false;
    onAct(`Neuteil: ${short(pos)}`);
    toast(`${short(pos)} durch Neuteil ersetzt (${P[pos].norm !== '—' ? P[pos].norm : 'Ersatzteil'}).`, 'info');
    changed(); onChange('replace', pos); return true;
  }

  /** Prüfen mit Prüfmittel. ctx: { running, hitPos } → { text, level: ok|warn|bad } */
  function inspect(pos, tool, ctx = {}) {
    const p = P[pos], s = ps[pos], d = s.defect;
    const placed = inPlace(pos), running = probe.running;
    const res = (text, level = 'ok') => { onAct(`Prüfung ${TOOL[tool]?.name}: ${short(pos)} – ${text}`); return { text, level }; };
    // Defekt gefunden?
    if (d && d.find) {
      for (const f of d.find) {
        if (!f.tools.includes(tool)) continue;
        if (f.when === 'running' && !running) continue;
        if (f.when === 'out' && placed) continue;
        if (f.when === 'clean' && (placed || s.dirty)) { if (!placed && s.dirty) return res('Das Teil ist ölverschmiert – erst mit Kaltreiniger reinigen, dann prüfen.', 'warn'); continue; }
        if (f.when === 'open' && isIn(2)) continue;
        if (f.when === 'assembled' && !placed) continue;
        s.found = true; onChange('found', pos);
        return res(f.text, 'bad');
      }
    }
    // indirekte Befunde (Defekt an anderem Teil, z. B. Ölprobe, Stethoskop am Gehäuse)
    if (ctx.indirect) for (const q of PARTS) {
      const dd = ps[q.pos].defect; if (!dd?.indirect) continue;
      for (const f of dd.indirect) if (f.tools.includes(tool) && (!f.at || f.at.includes(pos)) && (f.when !== 'running' || running)) { ps[q.pos].hint = true; return res(f.text, 'warn'); }
    }
    // Normalbefunde
    if (tool === 'stetho' || tool === 'thermo') {
      if (!running) return res('Das geht nur im Probelauf (Getriebe läuft).', 'warn');
      if (tool === 'thermo' && probeTemp(pos) > 70) flags.measuredHot = true;
      if (tool === 'thermo') return res(`${fmtNum(probeTemp(pos), 0)} °C – ${probeTemp(pos) > 70 ? 'zu warm!' : 'im normalen Bereich (bis ca. 60–70 °C).'}`, probeTemp(pos) > 70 ? 'bad' : 'ok');
      return res('Gleichmäßiges, leises Laufgeräusch.');
    }
    if (tool === 'oelprobe') {
      if (oil.l < 0.01) return res('Kein Öl im Getriebe.', 'warn');
      oil.sampleTaken = true;
      if (oil.type !== PLATE.oil) return res(`Öl ist dünnflüssig – laut Behälter ${oil.type}. Laut Typenschild gehört ${PLATE.oil} hinein!`, 'bad');
      if (oil.old) return res('Öl dunkel und verbraucht, riecht verbrannt – Wechselintervall überschritten.', 'warn');
      return res('Öl klar, bernsteinfarben, keine Späne, kein Wasser.');
    }
    if (tool === 'auge') {
      if (pos === 1 || ctx.sight) { flags.sightChecked = true; if (oil.l > 0.45) flags.sawHigh = true; return res(levelText(), Math.abs(oil.l - PLATE.liters) > 0.07 ? 'warn' : 'ok'); }
      if (placed && running && SEALS.includes(pos) && leakAt(pos)) return res('Öl tritt hier aus – undicht!', 'bad');
      if (placed) return res(`Von außen unauffällig${SEALS.includes(pos) ? ', keine Ölspuren' : ''}.`);
    }
    if (placed && !['auge', 'drehen'].includes(tool)) return res('Dafür muss das Teil ausgebaut sein.', 'warn');
    if (!placed && s.dirty && ['auge', 'drehen', 'messschieber', 'mikrometer'].includes(tool)) return res('Das Teil ist ölverschmiert – erst mit Kaltreiniger reinigen, dann prüfen.', 'warn');
    if (s.damaged) return res('Beschädigt (beim Aus- oder Einbau) – nicht mehr verwenden!', 'bad');
    switch (p.type) {
      case 'bearing':
        if (tool === 'drehen') return res(placed ? 'Welle lässt sich leicht und gleichmäßig drehen.' : 'Lager läuft leicht und gleichmäßig, kein Spiel spürbar.');
        if (tool === 'auge') return res(s.isNew ? 'Neuteil, einwandfrei.' : 'Laufbahnen blank, keine Pittings, keine Verfärbung.' + (s.used ? ' Restlebensdauer unbekannt – laut Instandhaltungsplan ersetzen.' : ''));
        if (tool === 'messschieber') return res(`d = ${p.brg[0]} mm, D = ${p.brg[1]} mm, B = ${p.brg[2]} mm`);
        break;
      case 'seal':
        if (tool === 'auge') return res(s.isNew ? 'Neuteil.' : s.used ? 'Beim Ausbau verformt bzw. beschädigt – muss ersetzt werden.' : 'Elastisch, keine Risse.' , s.used && !s.isNew ? 'warn' : 'ok');
        break;
      case 'gear':
        if (tool === 'auge') return res('Zahnflanken glatt, gleichmäßiges Tragbild, keine Ausbrüche.');
        if (tool === 'drehen' && placed) return res('Dreht sich zusammen mit der Welle – kein Spiel.');
        break;
      case 'shaft':
        if (tool === 'mikrometer' && p.seat) { const v = p.seat.val; return res(`Lagersitz Ø ${p.seat.d} ${p.seat.fit}: gemessen ${fmtNum(v, 3)} mm (zulässig ${fmtNum(p.seat.min, 3)} … ${fmtNum(p.seat.max, 3)}) → in Ordnung.`); }
        if (tool === 'messschieber' && p.seat) return res(`Ø ≈ ${fmtNum(p.seat.val, 2)} mm – für Lagersitze ist der Messschieber zu ungenau. Bügelmessschraube nehmen!`, 'warn');
        if (tool === 'auge') return res('Laufflächen glatt, Passfedernuten unbeschädigt, Zentrierbohrungen sauber.');
        if (tool === 'drehen') return res(placed ? 'Welle dreht leicht.' : 'Rundlauf in Ordnung (zwischen Spitzen geprüft).');
        break;
      case 'ring':
        if (tool === 'auge') return res(s.isNew ? 'Neuteil.' : 'Nicht sichtbar aufgeweitet – aber Sicherungsringe nach dem Ausbau besser ersetzen.', s.isNew ? 'ok' : 'warn');
        break;
      case 'key':
        if (tool === 'auge') return res('Passfeder sitzt stramm in der Nut, Flanken unbeschädigt.');
        if (tool === 'messschieber') return res(`b × h = ${p.norm.match(/(\d+) × (\d+)/)?.slice(1).join(' × ') || '?'} mm`);
        break;
      case 'pin':
        if (tool === 'auge') return res('Spannstift unbeschädigt, Schlitz nicht zusammengedrückt.');
        break;
      case 'screw':
        if (tool === 'auge') return res(pos === 28 ? 'Gewinde in Ordnung. Laut Instandhaltungsplan: Schrauben und Federringe ersetzen (bleibende Dehnung möglich).' : 'Gewinde in Ordnung.');
        break;
      case 'coupling':
        if (tool === 'auge') return res('Zahnkranz elastisch, keine Risse, kein Abrieb.');
        break;
    }
    if (tool === 'drehen') return res('Nichts Auffälliges.');
    return res('Keine Auffälligkeiten.');
  }
  function levelText() {
    const l = oil.l;
    if (l < 0.01) return 'Schauglas leer – kein Öl im Getriebe.';
    if (l < 0.29) return `Ölstand unter MIN (ca. ${fmtNum(l)} l). Öl nachfüllen und Ursache suchen!`;
    if (l > 0.42) return `Ölstand weit über MAX (ca. ${fmtNum(l)} l)${probe.running ? ' – das Öl schäumt' : ''}. Zu viel Öl!`;
    return `Ölstand zwischen MIN und MAX – in Ordnung (Sorte im Getriebe: ${oil.type}${oil.old ? ', alt und dunkel' : ''}).`;
  }

  // ---------------------------------------------------------------- Öl
  function fillOil(type, liters) {
    if (isIn(38)) { err('Erst die Einfüllschraube (Pos. 38) herausdrehen.'); return false; }
    if (!isIn(32)) { err('Die Ölablassschraube (Pos. 32) ist offen – das Öl läuft unten wieder heraus!'); flags.spill = true; flags.spills++; return false; }
    if (!isIn(2) || !isIn(23)) { err('Das Getriebe ist offen. Erst Lagerdeckel mit Dichtung montieren.'); return false; }
    oil.l = Math.min(1.2, oil.l + liters); oil.type = type; oil.old = false; flags.filled = true;
    addPlan('mont', `Getriebeöl einfüllen: ${fmtNum(liters)} l ${type}`, 'Messbecher, Trichter', oil.l > 0.42 ? 'zu viel!' : '');
    changed(); onChange('oil'); return true;
  }
  function drainSome(liters) { // überschüssiges Öl ablassen (Verschlussschraube kurz öffnen)
    if (!flags.lock) { err('⚠ Erst freischalten und sichern.'); return false; }
    if (isIn(32)) { err('Öl kann erst abgelassen werden, wenn die Verschlussschraube (Pos. 32) herausgedreht ist – vorher Auffangwanne unterstellen.'); return false; }
    if (oil.l < 0.005) { toast('Das Öl ist bereits vollständig abgelassen.', 'info'); return false; }
    if (!flags.wanne) { flags.spill = true; flags.spills++; err('🛢 Ohne Auffangwanne läuft das Öl auf die Werkbank!'); }
    oil.l = Math.max(0, oil.l - liters);
    addPlan('dem', `Überschüssiges Öl ablassen (${fmtNum(liters)} l)`, ['ring'], flags.wanne ? 'in Auffangwanne' : 'ausgelaufen!');
    changed(); onChange('oil'); return true;
  }
  // Verschüttetes Öl: 1. absichern, 2. Bindemittel aufstreuen und aufnehmen, 3. fachgerecht entsorgen
  function spillStep(step, tool) {
    if (!flags.spill) { toast('Hier ist nichts verschüttet.', 'info'); return false; }
    const cur = flags.spillStep || 0;
    if (step === 1) { flags.spillStep = 1; addPlan('dem', 'Ölfleck absichern (Warnaufsteller, Rutschgefahr)', 'Warnaufsteller'); toast('⚠ Bereich abgesichert – Rutschgefahr gekennzeichnet.', 'info'); }
    else if (step === 2) {
      if (cur < 1) { err('Erst den Bereich absichern (Rutschgefahr!), dann aufnehmen.'); return false; }
      if (tool !== 'bindemittel') { err('Öl nicht mit Lappen verschmieren – Ölbindemittel aufstreuen, einwirken lassen, aufkehren.'); return false; }
      flags.spillStep = 2; addPlan('dem', 'Öl mit Ölbindemittel aufnehmen', 'Ölbindemittel, Handfeger, Schaufel', 'Schutzhandschuhe');
      toast('🧂 Bindemittel aufgestreut und aufgekehrt.', 'info');
    } else if (step === 3) {
      if (cur < 2) { err('Erst das Öl mit Bindemittel aufnehmen.'); return false; }
      flags.spill = false; flags.spillCleaned = true; flags.spillStep = 0;
      addPlan('dem', 'Verschmutztes Bindemittel im gekennzeichneten Behälter entsorgen', 'Sammelbehälter „ölhaltige Betriebsmittel“', 'gefährlicher Abfall');
      toast('🗑 Fachgerecht entsorgt: Bindemittel im gekennzeichneten Sammelbehälter. Absicherung entfernt. ✓', 'info');
    }
    onChange('spill'); return true;
  }
  const cleanSpill = () => { const s = flags.spillStep || 0; return spillStep(s + 1, s === 1 ? 'bindemittel' : undefined); };

  // ---------------------------------------------------------------- Probelauf
  const allParts = () => PARTS.filter(p => !p.fixed && !p.optional);
  function missing() { return allParts().filter(p => !inPlace(p.pos)).map(p => p.pos).concat(PARTS.filter(p => p.optional && !inPlace(p.pos)).map(p => p.pos)); }
  /** Wo tritt Öl aus? */
  function leakAt(pos) {
    if (oil.l < 0.01) return false;
    const s = ps[pos];
    if (pos === 23) return (s.defect?.kind === 'leak') || (s.used && !s.isNew) || s.damaged || !flags.flangeOk;
    if (pos === 33) return (s.used && !s.isNew) || s.damaged;
    if (pos === 21 || pos === 22) return (s.defect?.kind === 'leak') || (s.used && !s.isNew) || s.damaged;
    return false;
  }
  function probeTemp(pos) {
    let t = 48;
    if (oil.l < 0.01) t = 95; else if (oil.l > 0.5) t = 86; else if (oil.l < 0.29) t = 62;
    if (oil.type !== PLATE.oil && oil.l > 0.01) t = Math.max(t, 74);
    if (pos && ps[pos]?.defect?.kind === 'pitting') t += 14;
    if (pos && BEARINGS.includes(pos) && ps[pos].damaged) t += 10;
    return t;
  }
  /** Befunde des Probelaufs */
  function evaluate() {
    const out = [];
    const add = (text, level = 'bad', key = '') => out.push({ text, level, key });
    if (oil.l < 0.01) add('Kein Öl im Getriebe – sofort abschalten! Zahnräder und Lager laufen trocken.', 'bad', 'oil');
    else if (oil.l > 0.45) add(`Ölstand weit über MAX: Öl schäumt, Gehäuse wird ${probeTemp(1)} °C heiß (Planschverluste).`, 'bad', 'oilhigh');
    else if (oil.l < 0.29) add('Ölstand unter MIN.', 'warn', 'oillow');
    if (oil.l > 0.01 && oil.type !== PLATE.oil) add(`Falsche Ölsorte (${oil.type} statt ${PLATE.oil}) – Temperatur steigt, Verschleiß im Mischreibungsgebiet.`, 'bad', 'oiltype');
    for (const pos of SEALS) if (leakAt(pos)) add(pos === 23 ? (!flags.flangeOk && !ps[23].used && !ps[23].defect ? 'Öl tritt an der Trennfuge aus – Schrauben nicht gleichmäßig / nicht über Kreuz angezogen.' : 'Öl tritt an der Trennfuge Gehäuse/Lagerdeckel aus (Flachdichtung).') : pos === 33 ? 'Ölablassschraube tropft (Dichtring wiederverwendet).' : `Ölverlust am Radialwellendichtring Pos. ${pos}.`, 'bad', 'leak' + pos);
    for (const pos of BEARINGS) {
      if (ps[pos].defect?.kind === 'pitting') add('Mahlendes, raues Laufgeräusch – eine Lagerstelle wird warm.', 'bad', 'noise');
      else if (ps[pos].damaged) add(`Lagergeräusch: Lager Pos. ${pos} wurde beim Aus- oder Einbau beschädigt.`, 'bad', 'dmg' + pos);
    }
    const d = (pos) => ps[pos].defect?.kind;
    if (d(30) === 'sheared') add('Motor läuft, aber Ritzel und Abtrieb stehen still – die Antriebswelle dreht durch.', 'bad', 'still');
    if (d(6) === 'broken') add('Periodisches Klopfen im Takt der Antriebswelle (ca. 23 Schläge je Sekunde).', 'bad', 'knock');
    if (d(27) === 'worn') add('Riemenscheibe ruckt beim Anlauf, Klacken bei jedem Lastwechsel (Verdrehspiel am Abtrieb).', 'bad', 'jerk');
    if (inPlace(36) && ps[36].loose) add('Die Riemenscheibe rutscht auf der Welle durch – Spannelement 36 ist nicht angezogen.', 'bad', 'clamp');
    if (d(34) === 'spider') add('Schläge beim Anlauf an der Kupplung, gelber Abrieb unter der Kupplung.', 'bad', 'coupling');
    for (const p of PARTS) if (ps[p.pos].damaged && !BEARINGS.includes(p.pos) && !SEALS.includes(p.pos)) add(`${short(p.pos)} ist beschädigt eingebaut.`, 'warn', 'dmg' + p.pos);
    return out;
  }
  function startProbe() {
    const miss = missing();
    if (miss.length) { err(`Probelauf nicht möglich – es fehlt: ${miss.map(short).join(', ')}`); return false; }
    if (flags.spill) { err('Erst den Ölfleck beseitigen: absichern, mit Bindemittel aufnehmen, fachgerecht entsorgen.'); return false; }
    probe.running = true; probe.runs++;
    const issues = evaluate();
    probe.issues = issues;
    if (issues.some(i => i.level === 'bad')) probe.seenSymptom = true;
    onAct('Probelauf gestartet');
    onChange('probe-start');
    return true;
  }
  function stopProbe() {
    if (!probe.running) return null;
    probe.running = false;
    const issues = probe.issues || evaluate();
    const ok = !issues.length;
    probe.last = { at: Date.now(), ok, issues };
    if (ok) probe.lastOkAt = Date.now();
    onAct(`Probelauf beendet: ${ok ? 'ohne Befund' : issues.map(i => i.text).join(' | ')}`);
    onChange('probe-stop');
    return probe.last;
  }
  /** Probelauf ohne Befund NACH der letzten Änderung? */
  const probeOk = () => !!probe.last?.ok && probe.lastOkAt >= probe.changedAt;

  function setFlag(k, v) {
    if (k === 'lock' && !v && probe.running) return;
    flags[k] = v; onAct(`${{ lock: v ? 'Anlage freigeschaltet und gesichert' : 'Sicherung entfernt, Anlage freigegeben', wanne: v ? 'Auffangwanne untergestellt' : 'Auffangwanne weggestellt', psa: v ? 'PSA angelegt (Schutzbrille, Handschuhe)' : 'PSA abgelegt' }[k] || k}`);
    if (k === 'lock' && v && !plan.dem.length && !plan.mont.length) addPlan('dem', 'Anlage abschalten, Hauptschalter mit Vorhängeschloss sichern, Warnschild anbringen', 'Vorhängeschloss, Warnschild', 'Stillstand prüfen');
    onChange('flag', k);
  }

  reset();
  return {
    reset, isIn, inPlace, loosen36, tighten36, spillStep, outAncestor, canRemove, canInstall, remove, install, clean, replace, inspect, fillOil, drainSome, cleanSpill,
    startProbe, stopProbe, probeOk, evaluate, leakAt, probeTemp, missing, setFlag, levelText,
    get ps() { return ps; }, get oil() { return oil; }, get flags() { return flags; }, get plan() { return plan; }, get errors() { return errors; }, get probe() { return probe; }, get mode() { return mode; },
    wearStatus() { const need = WEAR.filter(p => !P[p].optional); return { need, done: need.filter(p => ps[p].isNew) }; },
    allOut() { return PARTS.filter(p => !p.fixed && !p.optional).every(p => !isIn(p.pos)); },
    name, short,
  };
}
