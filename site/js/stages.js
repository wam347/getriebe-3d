// Freischalten nach Unterrichtsstand: Die Lehrkraft stellt pro Klasse eine Stufe ein.
// Alles bis zu dieser Stufe ist frei, der Rest ist sichtbar, aber mit Schloss versehen.
export const ALL = 99;
export const STAGES = [
  { n: 1, title: 'Aufbau, Zeichnung und Stückliste', ref: 'LF Instandhaltung · Analyse' },
  { n: 2, title: 'Kraftfluss und Getriebeberechnung', ref: 'Übersetzung, Drehmoment, Zahnrad' },
  { n: 3, title: 'Welle-Nabe-Verbindungen und Normteile', ref: 'Passfeder, Stift, Spannelement, Sicherungsring' },
  { n: 4, title: 'Lager und Dichtungen', ref: 'Wälzlager, RWDR, Flachdichtung' },
  { n: 5, title: 'Schmierung, Arbeitssicherheit, Umweltschutz', ref: 'Öl, Kaltreiniger, Altöl' },
  { n: 6, title: 'Demontage planen und durchführen', ref: 'Demontageplan' },
  { n: 7, title: 'Prüfen, Reinigen, Austauschen', ref: 'Sicht- und Maßkontrolle, Verschleißteile' },
  { n: 8, title: 'Montage und Inbetriebnahme', ref: 'Montageplan, Anziehmomente, Probelauf' },
  { n: 9, title: 'Störungen suchen und beheben', ref: 'Instandsetzung, Fehlersuche' },
];
// Lexikon-Seiten und Quiz-Themen (gleiche IDs) → Stufe
const TOPIC = { aufbau: 1, kraftfluss: 2, berechnung: 2, zahnrad: 2, wnv: 3, normteile: 3, lager: 4, dichtung: 4, schmierung: 5, sicherheit: 5, demontage: 6, instandhaltung: 7, montage: 8, schrauben: 8, mix: 9 };
// Szenarien → Stufe
const SCEN = { oel: 5, heiss: 5, demontage: 6, montage: 8, rwdr: 9, flach: 9, kupplung: 9, stift: 9, passfeder: 9, zahn: 9, lager: 9, mystery: 9 };
// Funktionen → Stufe
const FEAT = { flow: 2, calc: 2, work: 6 };

let stage = ALL, bypass = false;
export const setStage = (s) => { stage = s == null ? ALL : +s; };
export const getStage = () => stage;
export const setBypass = (v) => { bypass = !!v; };   // z. B. während eines Wettkampfs / einer Prüfung

function need(kind, id) {
  if (kind === 'stage') return +id;
  const m = { topic: TOPIC, scen: SCEN, feat: FEAT }[kind];
  return m?.[id] ?? 1;
}
/** null = frei, sonst { stage, title, msg } */
export function locked(kind, id) {
  if (bypass || stage >= ALL) return null;
  const n = need(kind, id);
  if (n <= stage) return null;
  const s = STAGES.find(x => x.n === n);
  return { stage: n, title: s?.title || '', msg: `🔒 Kommt später im Unterricht: „${s?.title}“ – deine Lehrkraft schaltet es frei.` };
}
export const stageLabel = (n) => +n >= ALL || n == null ? 'alles frei' : `${n} · ${STAGES.find(s => s.n === +n)?.title || ''}`;
