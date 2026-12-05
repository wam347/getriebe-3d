// Lernszenarien Instandhaltung: Wartung, Demontage, Montage und Störungssuche.
// tasks: [Text, (w) => erledigt?] – w ist die Werkstatt (workshop.js). goal(w) = Auftrag erfüllt.
import { WEAR, P, PLATE, PARTS } from './data.js';
import { SCENARIO_IDS } from './scenario-ids.js';

const outOf = (w, list) => list.every(p => !w.inPlace(p));
const complete = (w) => w.missing().length === 0;
const oilOk = (w) => w.oil.type === PLATE.oil && Math.abs(w.oil.l - PLATE.liters) <= 0.05 && !w.oil.old;
const lockedOnce = (w) => w.plan.dem.length > 0 || w.flags.lock;
const fixedPart = (pos) => (w) => w.ps[pos].isNew && !w.ps[pos].defect;
const noSpill = (w) => !w.flags.spill;
const sym = 'Probelauf: Störung beobachten und beschreiben';
const finalTask = ['Wieder vollständig montiert, Öl in Ordnung, Probelauf ohne Befund', (w) => w.probeOk()];

export const SCENARIOS = [
  {
    id: 'demontage', level: 1, title: 'Getriebe vollständig zerlegen', start: {},
    story: 'Das Stirnradgetriebe kommt zur Generalüberholung in die Werkstatt. Zerlege es vollständig und in der richtigen Reihenfolge – die App schreibt dabei deinen Demontageplan mit (Reiter „Plan“).',
    tasks: [
      ['Anlage freischalten und gegen Wiedereinschalten sichern', (w) => lockedOnce(w)],
      ['Auffangwanne unterstellen und Öl ablassen – ohne Öl zu verschütten', (w) => w.flags.drained && w.flags.spills === 0],
      ['Kupplungsnabe und Riemenscheibe abbauen', (w) => outOf(w, [34, 35, 36])],
      ['Lagerdeckel mit Antriebswelle abnehmen', (w) => !w.isIn(2)],
      ['Abtriebswelle ausbauen', (w) => !w.isIn(3)],
      ['Ritzelwelle ausbauen', (w) => !w.isIn(4)],
      ['Alle Baugruppen zerlegen (Lager abziehen, Ringe, Passfedern …)', (w) => w.allOut()],
    ],
    goal: (w) => w.allOut() && w.flags.drained && !w.flags.spill,
    hints: [
      'Vor jeder Arbeit: Hauptschalter aus und mit Schloss sichern (Knopf „🔒 Freischalten“). Dann Auffangwanne unterstellen und die Verschlussschraube Pos. 32 mit dem Ringschlüssel öffnen.',
      'Durch Lösen der 6 Zylinderschrauben (Pos. 28) zerfällt das Getriebe in die Baugruppen Gehäuse und Lagerdeckel. Vorher außen: Gewindestift 37 → Kupplung 34; Spannschrauben von 36 lösen → Riemenscheibe 35 mit Spannelement abnehmen.',
      'Abtriebswelle zuerst: Sicherungsring 39 (Außenzange), Stirnrad 8 (Abzieher), Passfeder 27, Passscheibe 24 – dann die Welle nach rechts aus den Lagern drücken. Danach Buchse 9, Lager 12, Innen-Sicherungsring 17, Lager 11. Ritzelwelle: Sicherungsring 16, Stirnrad 7, Innen-Sicherungsring 18, Welle zur Deckelseite.',
    ],
    solution: 'Reihenfolge z. B.: Freischalten → Wanne → 32/33 (Öl ab) → 38 → 37, 34, 26 → Spannschrauben 36 lösen, Riemenscheibe 35 mit Spannelement ab, 36 aus 35 → 28/29 → 2 (Deckel mit Antriebswelle) → 23 → 39, 8, 27, 24 → 3 (Abtriebswelle nach rechts) → 9, 12, 17, 11, 21 → 16, 7, 25, 18 → 4 (Ritzelwelle) → Lager 13, 14 abziehen → Deckel: 30, 6, 22, 15, Antriebswelle auspressen, 19, 10, 20 abziehen.',
  },
  {
    id: 'montage', level: 2, title: 'Getriebe montieren und in Betrieb nehmen', start: { allOut: true },
    story: 'Alle Teile liegen gereinigt auf der Werkbank. Ersetze die Verschleißteile, montiere das Getriebe fachgerecht, fülle das richtige Öl ein und nimm es mit einem Probelauf wieder in Betrieb. Die App schreibt deinen Montageplan mit.',
    tasks: [
      ['Alle Verschleißteile durch Neuteile ersetzt (Dichtungen, Sicherungsringe, Schrauben, Federringe, Wälzlager)', (w) => { const s = w.wearStatus(); return s.done.length === s.need.length; }],
      ['Ritzelwelle mit Lagern und Stirnrad 7 eingebaut', (w) => [4, 13, 14, 7, 16, 18, 25].every(w.inPlace)],
      ['Abtriebswelle mit Stirnrad 8 und Lagern eingebaut', (w) => [3, 8, 27, 9, 11, 12, 24, 17, 39].every(w.inPlace)],
      ['Lagerdeckel mit Antriebswelle montiert – Schrauben über Kreuz, 8,3 Nm', (w) => w.inPlace(28) && w.flags.flangeOk],
      ['Kupplung, Dichtringe, Riemenscheibe montiert, Spannelement angezogen', (w) => [21, 22, 34, 35, 36, 37].every(w.inPlace) && !w.ps[36].loose],
      ['Öl nach Typenschild eingefüllt (Sorte und Menge)', (w) => oilOk(w) && w.inPlace(38)],
      finalTask,
    ],
    goal: (w) => { const s = w.wearStatus(); return s.done.length === s.need.length && w.probeOk(); },
    hints: [
      'Neuteile: Teil auf der Ablage anklicken → „♻ Neuteil“. Laut Instandhaltungsplan: alle Dichtungen, Sicherungsringe, Zylinderschrauben mit Federringen und alle Wälzlager.',
      'Lager mit Montagehülse oder warm (Anwärmgerät) aufziehen – nie mit dem Hammer. Stirnrad 7 mit der Gewindestange M6 in der Zentrierbohrung aufpressen. Vor der Abtriebswelle: Lager 11, Innen-Sicherungsring 17, Lager 12 und Buchse 9 ins Gehäuse. Nach der Welle: Passscheibe 24, Passfeder 27, Stirnrad 8, Sicherungsring 39.',
      'Deckel erst schließen, wenn beide Wellen im Gehäuse sind und die Antriebswelle im Deckel steckt. Öl: Typenschild anklicken (CLP 220, 0,35 l). Vor dem Probelauf Sicherung entfernen.',
    ],
    solution: 'Umgekehrte Demontagereihenfolge: Lager auf die Wellen (Hülse/Anwärmen) → Ritzelwelle mit 13/14 einsetzen, Innenring 18, Passfeder 25, Stirnrad 7 (Gewindestange), Ring 16 → Lager 11, Ring 17, Lager 12, Buchse 9 → Abtriebswelle von rechts durchschieben → Passscheibe 24, Passfeder 27, Stirnrad 8, Ring 39 → RWDR 21 → Antriebswelle mit 20, 10, 19 in den Deckel pressen, Ring 15, RWDR 22, Ritzel 6 + Spannstift 30 → neue Flachdichtung 23 → Deckel aufsetzen → Federringe + Schrauben über Kreuz mit 8,3 Nm → Passfeder 26, Kupplung 34, Gewindestift 37 → Spannelement 36 einsetzen, Riemenscheibe 35 aufschieben, Spannschrauben anziehen → 33 + 32, Öl CLP 220 0,35 l, 38 → Freigeben → Probelauf.',
  },
  {
    id: 'oel', level: 1, title: 'Ölwechsel nach Wartungsplan', start: { oilOld: true },
    story: 'Laut Wartungsplan ist nach 10 000 Betriebsstunden ein Ölwechsel fällig. Wechsle das Getriebeöl fachgerecht und umweltgerecht. Welches Öl und wie viel? Steht auf dem Typenschild.',
    tasks: [
      ['Anlage freischalten und sichern', (w) => lockedOnce(w)],
      ['Ölzustand prüfen (Ölprobe oder Schauglas)', (w) => w.oil.sampleTaken || w.flags.sightChecked],
      ['Auffangwanne unterstellen, Altöl ablassen', (w) => w.flags.drained],
      ['Kein Öl verschüttet (oder sofort mit Bindemittel aufgenommen)', (w) => !w.flags.spill],
      ['Neuen Dichtring 33 einsetzen, Verschlussschraube 32 festziehen', (w) => w.ps[33].isNew && w.inPlace(32)],
      ['Öl nach Typenschild einfüllen, Einfüllschraube schließen', (w) => oilOk(w) && w.inPlace(38)],
      ['Ölstand im Schauglas prüfen und Probelauf ohne Befund', (w) => w.probeOk() && w.flags.sightChecked],
    ],
    goal: (w) => oilOk(w) && w.ps[33].isNew && w.probeOk() && !w.flags.spill,
    hints: ['Typenschild am Gehäuse anklicken: Ölsorte und Füllmenge.', 'Der Kupfer-Dichtring wird beim Anziehen plastisch verformt – immer erneuern. Einfüllschraube 38 öffnen, damit Luft nachströmen kann und du einfüllen kannst.', 'Ablauf: Freischalten → Wanne → 38 und 32 öffnen → 33 ab → Neuteil → 33, 32 (Drehmomentschlüssel) → „🛢 Öl einfüllen“ → 38 → Schauglas prüfen → Freigeben → Probelauf.'],
    solution: 'CLP 220 nach DIN 51517-3 (Umlauföl mit Zusätzen gegen Korrosion/Alterung und gegen Verschleiß im Mischreibungsgebiet, ISO VG 220), 0,35 l. Altöl getrennt sammeln, nicht mit anderen Stoffen mischen, über den Entsorger abgeben.',
  },
  {
    id: 'rwdr', level: 1, title: 'Ölfleck unter der Riemenscheibe', start: { oilL: 0.27, defects: { 21: { kind: 'leak', find: [
      { tools: ['auge'], when: 'assembled', text: 'Ölfilm an der Abtriebswelle direkt hinter der Riemenscheibe – der Radialwellendichtring Pos. 21 ist undicht.' },
      { tools: ['auge'], when: 'out', text: 'Dichtlippe verhärtet und eingerissen, Feder ausgeleiert – Radialwellendichtring defekt.' }] } } },
    story: 'Die Instandhaltung meldet: Unter dem Getriebe ist jeden Morgen ein Ölfleck auf dem Boden, rechts unter der Riemenscheibe. Finde die Ursache und behebe sie – möglichst ohne das ganze Getriebe zu zerlegen.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Ursache finden (Sichtprüfung)', (w) => w.ps[21].found],
      ['Defektes Teil durch Neuteil ersetzt', fixedPart(21)],
      ['Ölstand auf Sollwert ergänzt', (w) => oilOk(w)],
      finalTask,
    ],
    goal: (w) => fixedPart(21)(w) && oilOk(w) && w.probeOk(),
    hints: ['Starte einen Probelauf und sieh dir die Stelle an, wo das Öl herkommt (Werkzeug 👁 Sichtprüfung).', 'Der RWDR 21 sitzt hinter der Riemenscheibe. Dafür: Spannschrauben des Spannelements 36 lösen, Riemenscheibe 35 mit Spannelement abnehmen – der Deckel bleibt drauf.', 'Neuen RWDR mit der Montagehülse einpressen (Dichtlippe zum Öl). Danach Öl bis zur Schauglas-Mitte ergänzen (38 öffnen → „🛢 Öl einfüllen“).'],
    solution: 'Radialwellendichtring 21 verhärtet. Freischalten → Spannschrauben 36 lösen → Riemenscheibe mit Spannelement ab → 21 heraushebeln → Neuteil mit Montagehülse einpressen → Riemenscheibe mit Spannelement aufschieben, Spannschrauben anziehen (Drehmoment) → Öl CLP 220 ergänzen (ca. 0,08 l) → Freigeben → Probelauf: dicht.',
  },
  {
    id: 'heiss', level: 1, title: 'Getriebe wird zu heiß', start: { oilL: 0.8 },
    story: 'Nach einem Ölwechsel durch eine Fremdfirma wird das Gehäuse im Betrieb so heiß, dass man es nicht mehr anfassen kann. Was ist los?',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Ursache finden (Temperatur messen, Schauglas)', (w) => w.flags.sawHigh || w.flags.measuredHot],
      ['Ölstand korrigiert', (w) => Math.abs(w.oil.l - PLATE.liters) <= 0.05],
      finalTask,
    ],
    goal: (w) => oilOk(w) && w.probeOk(),
    hints: ['Miss im Probelauf die Temperatur (🌡) und sieh ins Schauglas (👁 auf das Gehäuse).', 'Zu viel Öl: Die Zahnräder tauchen zu tief ein und „planschen“ – das erzeugt Wärme und Schaum.', 'Freischalten, Auffangwanne unterstellen, Verschlussschraube Pos. 32 herausdrehen – erst dann läuft das Öl ab. Schraube mit neuem Dichtring Pos. 33 eindrehen, die Menge vom Typenschild (0,35 l) neu einfüllen.'],
    solution: 'Das Getriebe war mit ca. 0,8 l statt 0,35 l überfüllt (Planschverluste). Auffangwanne unterstellen, Verschlussschraube Pos. 32 herausdrehen und das Öl ablassen, Schraube mit neuem Dichtring wieder eindrehen, 0,35 l CLP 220 einfüllen (Ölstand Mitte Schauglas), Probelauf.',
  },
  {
    id: 'flach', level: 2, title: 'Öl an der Trennfuge', start: { defects: { 23: { kind: 'leak', find: [
      { tools: ['auge'], when: 'assembled', text: 'Öl tritt an der Trennfuge zwischen Gehäuse und Lagerdeckel aus.' },
      { tools: ['auge'], when: 'out', text: 'Flachdichtung versprödet und an zwei Stellen gerissen.' }] } } },
    story: 'An der Trennfuge zwischen Gehäuse und Lagerdeckel ist alles ölverschmiert. Ein Kollege hat schon „mal nachgezogen“ – ohne Erfolg. Repariere das Getriebe fachgerecht.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Ursache gefunden', (w) => w.ps[23].found],
      ['Neue Flachdichtung eingebaut, Dichtflächen gereinigt', fixedPart(23)],
      ['Zylinderschrauben über Kreuz mit 8,3 Nm angezogen', (w) => w.inPlace(28) && w.flags.flangeOk && w.ps[28].isNew],
      finalTask,
    ],
    goal: (w) => fixedPart(23)(w) && w.flags.flangeOk && w.probeOk(),
    hints: ['Für die Flachdichtung muss der Deckel ab. Vorher Öl ablassen und die Kupplung abziehen? Nein – der Deckel geht mit Kupplung und Antriebswelle als Baugruppe ab.', 'Alte Dichtungsreste mit dem Schaber entfernen. Neue Schrauben und Federringe (Verschleißteile).', 'Beim Anziehen erscheint ein Fenster: Schrauben in Kreuzfolge anklicken, Anziehmoment 8,3 Nm (M6, 8.8, leicht geölt).'],
    solution: 'Flachdichtung 23 versprödet. Öl ablassen → Schrauben 28/29 → Deckel ab → Dichtung mit Schaber entfernen → neue Dichtung → Deckel → neue Federringe/Schrauben über Kreuz 8,3 Nm → 32 mit neuem Dichtring → Öl CLP 220 0,35 l → Probelauf.',
  },
  {
    id: 'kupplung', level: 1, title: 'Schläge beim Anlaufen', start: { defects: { 34: { kind: 'spider', find: [{ tools: ['auge'], text: 'Zahnkranz der Rotex-Kupplung zerrieben, gelber Abrieb zwischen den Klauen.' }] } } },
    story: 'Jedes Mal, wenn die Anlage anläuft, gibt es einen harten Schlag zwischen Motor und Getriebe. Unter der Kupplung liegt gelbes Pulver.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Ursache gefunden', (w) => w.ps[34].found],
      ['Kupplungsnabe mit neuem Zahnkranz montiert und axial gesichert', (w) => fixedPart(34)(w) && w.inPlace(37)],
      finalTask,
    ],
    goal: (w) => fixedPart(34)(w) && w.probeOk(),
    hints: ['Sieh dir im Stillstand die Kupplung genau an (👁).', 'Gewindestift 37 lösen (Innensechskant), Nabe mit dem Abzieher abziehen.', 'Neuteil, aufschieben, Gewindestift festziehen, Probelauf.'],
    solution: 'Elastischer Zahnkranz der Rotex-Kupplung verschlissen → Klauen schlagen aufeinander. Gewindestift 37 lösen, Nabe 34 abziehen, Zahnkranz/Nabe erneuern, montieren, Gewindestift anziehen. Zusätzlich die Ausrichtung Motor–Getriebe prüfen (Fluchtfehler verschleißen den Zahnkranz).',
  },
  {
    id: 'stift', level: 2, title: 'Motor läuft – Riemenscheibe steht', start: { defects: { 30: { kind: 'sheared', find: [{ tools: ['auge', 'drehen'], when: 'open', text: 'Spannstift 30 abgeschert – die Antriebswelle dreht im Ritzel durch.' }], indirect: [{ tools: ['drehen'], at: [35, 3, 36], text: 'Riemenscheibe lässt sich nicht drehen? Doch – aber die Kupplung dreht nicht mit. Der Kraftfluss ist im Getriebe unterbrochen.' }] } } },
    story: 'Nach einer Blockade der Arbeitsmaschine läuft der Motor wieder, aber die Riemenscheibe bleibt stehen. Der Motorschutzschalter hat nicht ausgelöst.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Unterbrechung im Kraftfluss gefunden', (w) => w.ps[30].found],
      ['Defektes Verbindungselement ersetzt', fixedPart(30)],
      finalTask,
    ],
    goal: (w) => fixedPart(30)(w) && w.probeOk(),
    hints: ['Geh den Kraftfluss durch: Kupplung → Passfeder 26 → Antriebswelle → Spannstift 30 → Ritzel 6 → … Welches Element ist als „Sollbruchstelle“ am schwächsten?', 'Deckel abnehmen (Öl vorher ablassen) und am Ritzel prüfen (👁 oder 🔄).', 'Spannstift mit Splinttreiber austreiben, Neuteil eintreiben. Ritzel prüfen. Deckel mit neuer Dichtung montieren.'],
    solution: 'Der Spannstift 30 (ISO 8752 – 3 × 20) wurde bei der Blockade auf Abscherung überlastet. Öl ab → Deckel ab → Spannstift austreiben → neuen eintreiben → Deckel mit neuer Flachdichtung, Schrauben über Kreuz → Öl → Probelauf.',
  },
  {
    id: 'passfeder', level: 2, title: 'Abtrieb ruckt und klackt', start: { defects: { 27: { kind: 'worn', find: [{ tools: ['auge', 'messschieber'], when: 'out', text: 'Passfeder 27 ausgeschlagen: Flanken plastisch verformt, Nut im Stirnrad leicht aufgeweitet (Flächenpressung zu hoch).' }], indirect: [{ tools: ['drehen'], at: [35, 36, 3], text: 'Bei festgehaltener Kupplung lässt sich die Riemenscheibe einige Grad hin- und herdrehen – Verdrehspiel im Abtrieb!' }] } } },
    story: 'Bei jedem Lastwechsel klackt es im Getriebe, die Riemenscheibe ruckt beim Anlaufen. Die Lager klingen unauffällig.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Verschlissene Welle-Nabe-Verbindung gefunden', (w) => w.ps[27].found],
      ['Defektes Teil ersetzt', fixedPart(27)],
      finalTask,
    ],
    goal: (w) => fixedPart(27)(w) && w.probeOk(),
    hints: ['Halte die Antriebsseite fest und dreh an der Riemenscheibe (🔄): Wo ist Spiel?', 'Die Verbindung Stirnrad 8 – Abtriebswelle sitzt innen am Wellenende. Öl ab, Deckel ab, Sicherungsring 39 und Stirnrad 8 abziehen.', 'Nach dem Ausbau Passfeder 27 reinigen und prüfen (👁).'],
    solution: 'Passfeder 27 (A 8 × 7 × 14) ausgeschlagen. Öl ab → Deckel → Sicherungsring 39 → Stirnrad 8 abziehen → Passfeder 27 prüfen und ersetzen → in umgekehrter Reihenfolge montieren → Probelauf. Ursache prüfen: Flächenpressung p = F / ((h − t₁) · l_tr).',
  },
  {
    id: 'zahn', level: 3, title: 'Klopfen im Takt der Antriebswelle', start: { defects: { 6: { kind: 'broken', find: [{ tools: ['auge'], when: 'open', text: 'Am Ritzel 6 ist ein Zahn ausgebrochen!' }], indirect: [{ tools: ['oelprobe'], at: [32, 1, 38], text: 'In der Ölprobe glänzen grobe Metallsplitter!' }, { tools: ['stetho'], when: 'running', text: 'Klopfen von der Deckelseite, oben – im Takt der Antriebswelle.' }] } } },
    story: 'Seit gestern klopft das Getriebe regelmäßig – sehr schnell, etwa so schnell wie die Motordrehzahl. Der Bediener hat gehört, dass vorher etwas „geknackt“ hat.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Hinweis gesammelt (Ölprobe oder Stethoskop)', (w) => w.ps[6].hint || w.ps[6].found],
      ['Schadensursache gefunden', (w) => w.ps[6].found],
      ['Defektes Teil und sein Verbindungselement ersetzt', (w) => fixedPart(6)(w) && w.ps[30].isNew],
      ['Öl gewechselt (Späne!)', (w) => w.flags.drained && oilOk(w)],
      finalTask,
    ],
    goal: (w) => fixedPart(6)(w) && w.ps[30].isNew && oilOk(w) && w.flags.drained && w.probeOk(),
    hints: ['Klopfen mit Motordrehzahl → das Problem dreht sich mit der Antriebswelle. Ölprobe nehmen!', 'Öl ablassen, Deckel abnehmen und das Ritzel ansehen.', 'Spannstift 30 austreiben, Ritzel ersetzen, neuen Spannstift eintreiben. Stirnrad 7 auf Folgeschäden prüfen. Frisches Öl!'],
    solution: 'Zahnbruch am Ritzel 6 (Überlast). Öl ablassen (Späne!) → Deckel ab → Spannstift 30 austreiben → Ritzel 6 ersetzen → neuer Spannstift → Stirnrad 7 prüfen → Deckel mit neuer Dichtung und Schrauben → frisches Öl CLP 220 0,35 l → Probelauf.',
  },
  {
    id: 'lager', level: 3, title: 'Mahlendes Geräusch', start: { oilOld: true, defects: { 13: { kind: 'pitting', find: [{ tools: ['drehen', 'auge'], when: 'clean', text: 'Lager 13 läuft rau und rattert, Laufbahn mit Grübchen (Pittings) – Ermüdungsschaden.' }], indirect: [{ tools: ['stetho'], at: [1, 13, 4, 12], when: 'running', text: 'Mahlendes, raues Geräusch – am lautesten unten an der Abtriebsseite (Lagerstelle Ritzelwelle).' }, { tools: ['thermo'], at: [1, 13], when: 'running', text: 'Lagerstelle unten rechts: 72 °C – deutlich wärmer als der Rest des Gehäuses (52 °C).' }, { tools: ['oelprobe'], at: [32, 1, 38], text: 'Öl dunkel, feiner metallischer Abrieb glitzert in der Probe.' }] } } },
    story: 'Das Getriebe macht seit einigen Wochen ein mahlendes Geräusch, das langsam lauter wird. Finde das defekte Bauteil, bevor es blockiert.',
    tasks: [
      [sym, (w) => w.probe.seenSymptom],
      ['Lagerstelle eingegrenzt (Stethoskop, Thermometer, Ölprobe)', (w) => w.ps[13].hint || w.ps[13].found],
      ['Defektes Lager nach Reinigung eindeutig erkannt', (w) => w.ps[13].found],
      ['Beide Lager der Ritzelwelle erneuert', (w) => fixedPart(13)(w) && w.ps[14].isNew],
      ['Öl gewechselt', (w) => w.flags.drained && oilOk(w)],
      finalTask,
    ],
    goal: (w) => fixedPart(13)(w) && w.ps[14].isNew && oilOk(w) && w.probeOk(),
    hints: ['Starte einen Probelauf und horche mit dem Stethoskop an verschiedenen Stellen des Gehäuses.', 'Der Schaden sitzt an der Ritzelwelle, abtriebsseitig. Dafür muss erst die Abtriebswelle raus (Reihenfolge wie bei der Demontage).', 'Lager abziehen, reinigen (PSA!), dann 🔄 drehen. Beide Lager einer Welle immer zusammen tauschen.'],
    solution: 'Pittings am Rillenkugellager 13 (Ermüdung, begünstigt durch altes Öl). Komplette Demontage bis zur Ritzelwelle, Lager 13 und 14 erneuern (Montagehülse/Anwärmen), Montage mit neuen Dichtungen, Ölwechsel CLP 220 0,35 l, Probelauf.',
  },
  {
    id: 'mystery', level: 3, title: 'Überraschungsfehler', mystery: true, start: {},
    story: 'Die Anlage meldet eine Störung am Getriebe. Mehr weiß niemand. Finde heraus, was los ist, und setze das Getriebe instand.',
    tasks: [], goal: () => false, hints: [], solution: '',
  },
];
// Sicherheit: Reihenfolge wie in scenario-ids.js
SCENARIOS.sort((a, b) => SCENARIO_IDS.indexOf(a.id) - SCENARIO_IDS.indexOf(b.id));
