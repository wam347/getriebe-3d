// Lernpfad: kleine Aufträge je Unterrichtsstufe (Getriebe 3D), werden automatisch geprüft.
// Jeder Auftrag reagiert auf ein Ereignis (ev.type) und prüft ggf. den Zustand (st).
import { STAGES, locked } from './stages.js';

export const TASKS = [
  // 1 Aufbau
  { id: '1-lex', stage: 1, title: 'Aufbau nachlesen', text: 'Öffne im Lexikon die Seite „Aufbau des Getriebes“.', on: 'page', test: e => e.page === 'aufbau', go: ['page', 'aufbau'] },
  { id: '1-plate', stage: 1, title: 'Typenschild ablesen', text: 'Klicke das Typenschild am Gehäuse an: Welche Übersetzung, welches Öl, wie viel?', on: 'plate', go: ['plate'] },
  { id: '1-list', stage: 1, title: 'Stückliste nutzen', text: 'Suche in der Stückliste (Reiter „Teile“) den Radialwellendichtring der Abtriebswelle und klicke ihn an.', on: 'select', test: e => e.pos === 21, go: ['select', 21] },
  { id: '1-cut', stage: 1, title: 'Schnittansicht', text: 'Schalte die Schnittansicht ein (✂ rechts) und sieh dir an, wie die Wellen gelagert sind.', on: 'section', go: ['section'] },
  { id: '1-quiz', stage: 1, title: 'Quiz Aufbau', text: 'Löse das Quiz „Aufbau und Stückliste“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'aufbau' && e.correct >= 4, go: ['quiz', 'aufbau'] },
  // 2 Kraftfluss & Berechnung
  { id: '2-flow', stage: 2, title: 'Kraftfluss ansehen', text: 'Spiele die Kraftfluss-Animation bis zum Ende ab.', on: 'flow', go: ['flow'] },
  { id: '2-click', stage: 2, title: 'Kraftfluss selbst klicken', text: 'Klicke im Modus „Kraftfluss üben“ alle Bauteile von der Antriebswelle (5) bis zur Abtriebswelle (3) in der richtigen Reihenfolge an.', on: 'flowquiz', go: ['flowquiz'] },
  { id: '2-ratio', stage: 2, title: 'Übersetzung berechnen', text: 'Berechne im Rechner die Gesamtübersetzung und die Drehzahl der Ritzelwelle.', on: 'calc', test: e => e.id === 'ratio', go: ['calc', 'ratio'] },
  { id: '2-gear', stage: 2, title: 'Zahnradmaße', text: 'Berechne die Maße von Ritzel 6 und Stirnrad 7 (m = 1,25).', on: 'calc', test: e => e.id === 'gear', go: ['calc', 'gear'] },
  { id: '2-quiz', stage: 2, title: 'Quiz Berechnungen', text: 'Löse das Quiz „Getriebeberechnung“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'berechnung' && e.correct >= 4, go: ['quiz', 'berechnung'] },
  // 3 Welle-Nabe-Verbindungen
  { id: '3-lex', stage: 3, title: 'Welle-Nabe-Verbindungen', text: 'Lies im Lexikon: formschlüssig, kraftschlüssig, stoffschlüssig.', on: 'page', test: e => e.page === 'wnv', go: ['page', 'wnv'] },
  { id: '3-key', stage: 3, title: 'Flächenpressung Passfeder', text: 'Berechne die Flächenpressung der Passfeder 27 (Abtriebswelle Ø 25 mm).', on: 'calc', test: e => e.id === 'key', go: ['calc', 'key'] },
  { id: '3-pin', stage: 3, title: 'Abscherung Spannstift', text: 'Berechne die Scherspannung im Spannstift 30 (Ø Welle 12 mm).', on: 'calc', test: e => e.id === 'pin', go: ['calc', 'pin'] },
  { id: '3-quiz', stage: 3, title: 'Quiz Welle-Nabe', text: 'Löse das Quiz „Welle-Nabe-Verbindungen“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'wnv' && e.correct >= 4, go: ['quiz', 'wnv'] },
  // 4 Lager & Dichtungen
  { id: '4-brg', stage: 4, title: 'Wälzlager entschlüsseln', text: 'Entschlüssele die Bezeichnung 6205-2RS im Rechner „Wälzlager“.', on: 'calc', test: e => e.id === 'brg', go: ['calc', 'brg'] },
  { id: '4-rwdr', stage: 4, title: 'RWDR entschlüsseln', text: 'Entschlüssele DIN 3760 – AS 30 × 42 × 7 – NBR.', on: 'calc', test: e => e.id === 'rwdr', go: ['calc', 'rwdr'] },
  { id: '4-quiz', stage: 4, title: 'Quiz Lager', text: 'Löse das Quiz „Wälzlager und Lagerung“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'lager' && e.correct >= 4, go: ['quiz', 'lager'] },
  { id: '4-quiz2', stage: 4, title: 'Quiz Dichtungen', text: 'Löse das Quiz „Dichtungen“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'dichtung' && e.correct >= 4, go: ['quiz', 'dichtung'] },
  // 5 Schmierung, Sicherheit
  { id: '5-lock', stage: 5, title: 'Freischalten und sichern', text: 'Schalte die Anlage frei und sichere sie gegen Wiedereinschalten.', on: 'lock', go: ['work'] },
  { id: '5-oil', stage: 5, title: 'Ölwechsel', text: 'Löse das Szenario „Ölwechsel nach Wartungsplan“.', on: 'scen', test: e => e.id === 'oel', go: ['scen', 'oel'] },
  { id: '5-quiz', stage: 5, title: 'Quiz Schmierung', text: 'Löse das Quiz „Schmierung und Umweltschutz“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'schmierung' && e.correct >= 4, go: ['quiz', 'schmierung'] },
  // 6 Demontage
  { id: '6-cover', stage: 6, title: 'Lagerdeckel abnehmen', text: 'Baue den Lagerdeckel mit der Antriebswelle als Baugruppe aus.', on: 'remove', test: e => e.pos === 2, go: ['work'] },
  { id: '6-out', stage: 6, title: 'Abtriebswelle ausbauen', text: 'Baue die Abtriebswelle mit dem Stiftzieher aus.', on: 'remove', test: e => e.pos === 3 && e.tool === 'stiftzieher', go: ['work'] },
  { id: '6-scen', stage: 6, title: 'Vollständig zerlegen', text: 'Löse das Szenario „Getriebe vollständig zerlegen“ und drucke deinen Demontageplan.', on: 'scen', test: e => e.id === 'demontage', go: ['scen', 'demontage'] },
  // 7 Prüfen
  { id: '7-clean', stage: 7, title: 'Reinigen mit PSA', text: 'Reinige ein ausgebautes Teil mit Kaltreiniger – mit Schutzbrille und Handschuhen.', on: 'clean', go: ['work'] },
  { id: '7-mic', stage: 7, title: 'Lagersitz messen', text: 'Miss einen Lagersitz einer ausgebauten Welle mit der Bügelmessschraube.', on: 'inspect', test: e => e.tool === 'mikrometer' && [3, 4, 5].includes(e.pos), go: ['work'] },
  { id: '7-new', stage: 7, title: 'Verschleißteil ersetzen', text: 'Ersetze ein Verschleißteil durch ein Neuteil.', on: 'replace', go: ['work'] },
  { id: '7-quiz', stage: 7, title: 'Quiz Instandhaltung', text: 'Löse das Quiz „Instandhaltung“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'instandhaltung' && e.correct >= 4, go: ['quiz', 'instandhaltung'] },
  // 8 Montage
  { id: '8-brg', stage: 8, title: 'Lager fachgerecht einbauen', text: 'Baue ein Wälzlager mit Montagehülse oder Anwärmgerät ein.', on: 'install', test: e => ['huelse', 'waermer'].includes(e.tool) && [11, 12, 13, 14, 19, 20].includes(e.pos), go: ['work'] },
  { id: '8-screw', stage: 8, title: 'Über Kreuz anziehen', text: 'Ziehe die Deckelschrauben über Kreuz mit dem richtigen Anziehmoment an.', on: 'flange', test: e => e.ok, go: ['work'] },
  { id: '8-scen', stage: 8, title: 'Montage und Probelauf', text: 'Löse das Szenario „Getriebe montieren und in Betrieb nehmen“.', on: 'scen', test: e => e.id === 'montage', go: ['scen', 'montage'] },
  { id: '8-quiz', stage: 8, title: 'Quiz Montage', text: 'Löse das Quiz „Montage und Schrauben“ mit mindestens 4 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'montage' && e.correct >= 4, go: ['quiz', 'montage'] },
  // 9 Störungen
  { id: '9-rwdr', stage: 9, title: 'Ölfleck', text: 'Löse das Szenario „Ölfleck unter der Riemenscheibe“.', on: 'scen', test: e => e.id === 'rwdr', go: ['scen', 'rwdr'] },
  { id: '9-stift', stage: 9, title: 'Kraftfluss unterbrochen', text: 'Löse das Szenario „Motor läuft – Riemenscheibe steht“.', on: 'scen', test: e => e.id === 'stift', go: ['scen', 'stift'] },
  { id: '9-lager', stage: 9, title: 'Lagerschaden', text: 'Löse das Szenario „Mahlendes Geräusch“.', on: 'scen', test: e => e.id === 'lager', go: ['scen', 'lager'] },
  { id: '9-mystery', stage: 9, title: 'Überraschungsfehler', text: 'Löse das Szenario „Überraschungsfehler“.', on: 'scen', test: e => e.id === 'mystery', go: ['scen', 'mystery'] },
  { id: '9-mix', stage: 9, title: 'Gemischtes Quiz', text: 'Löse das gemischte Quiz mit mindestens 10 richtigen Antworten.', on: 'quiz', test: e => e.topic === 'mix' && e.correct >= 10, go: ['quiz', 'mix'] },
];

export const taskEvent = (type, d = {}) => document.dispatchEvent(new CustomEvent('mb3d-task', { detail: { type, ...d } }));

/** Lernpfad-Steuerung: hört auf Ereignisse, merkt sich Erledigtes (Server oder lokal) und zeichnet die Liste */
export function createTasks({ getState, api, isOnline, currentUser, toast, esc, go}) {
  let done = new Set();
  const LS = 'gt3d-tasks';
  const loadLocal = () => { try { done = new Set(JSON.parse(localStorage.getItem(LS) || '[]')); } catch { done = new Set(); } };
  const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify([...done])); } catch { } };

  async function load() {
    if (isOnline() && currentUser()) { try { done = new Set((await api('tasks/mine')).done); } catch { } }
    else loadLocal();
    render();
  }
  async function complete(t) {
    if (done.has(t.id)) return;
    done.add(t.id); render();
    toast(`📋 Auftrag erledigt: ${t.title}`, 'info');
    if (isOnline() && currentUser()) { try { await api('tasks/done', { taskId: t.id }); } catch { } } else saveLocal();
  }
  document.addEventListener('mb3d-task', e => {
    const ev = e.detail; let st = null;
    for (const t of TASKS) {
      if (t.on !== ev.type || done.has(t.id) || locked('stage', t.stage)) continue;
      if (t.after && !done.has(t.after)) continue;   // Reihenfolge einhalten
      st = st || getState();
      try { if (!t.test || t.test(ev, st)) complete(t); } catch { }
    }
  });
  document.addEventListener('mb3d-user', load);

  const ICON = { page: '📖', quiz: '🧠', scen: '🛠', calc: '🧮', flow: '⚡', flowquiz: '⚡', plate: '🏷', work: '🔧', select: '🔍', section: '✂' };
  function goOf(t) { return t.go ? [t.go[0], t.go[1], ICON[t.go[0]] || '→'] : null; }
  function render() {
    const box = document.querySelector('#task-list'); if (!box) return;
    const n = TASKS.filter(t => done.has(t.id)).length;
    const head = document.querySelector('#task-progress');
    if (head) head.innerHTML = `<b>${n}</b> von ${TASKS.length} erledigt<div class="tk-bar"><i style="width:${Math.round(n / TASKS.length * 100)}%"></i></div>`;
    box.innerHTML = STAGES.map(s => {
      const list = TASKS.filter(t => t.stage === s.n); if (!list.length) return '';
      const lk = locked('stage', s.n), k = list.filter(t => done.has(t.id)).length;
      return `<details class="tk-stage ${lk ? 'locked' : ''}" ${lk ? `data-lock="${esc(lk.msg)}"` : ''} ${!lk && k < list.length ? 'open' : ''}>
        <summary><span class="tk-n">${s.n}</span><b>${esc(s.title)}</b><em>${k}/${list.length}</em></summary>
        <ul>${list.map(t => `<li class="${done.has(t.id) ? 'ok' : ''}"><span class="tk-c">${done.has(t.id) ? '✓' : '○'}</span><div><b>${esc(t.title)}</b><small>${esc(t.text)}</small></div>${!done.has(t.id) && !lk && go && goOf(t) ? `<button class="tk-go" data-task="${t.id}" title="Direkt dorthin">${goOf(t)[2]} →</button>` : ''}</li>`).join('')}</ul></details>`;
    }).join('');
    box.querySelectorAll('.tk-go').forEach(b => b.onclick = (e) => { e.preventDefault(); const t = TASKS.find(x => x.id === b.dataset.task); const g = goOf(t); if (g) go(g[0], g[1]); });
  }
  return { load, render, done: () => done };
}
