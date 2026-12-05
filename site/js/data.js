// Stirnradgetriebe ST 2-45 – Stückliste, Werkzeuge und Instandhaltungsdaten.
// Positionsnummern wie im Arbeitsblatt „Instandhaltung Getriebe“ (Pos. 1–36), ergänzt um Pos. 37 und 38.
// deps   = diese Teile müssen AUSGEBAUT sein, bevor das Teil ausgebaut werden kann (Montage: umgekehrt)
// parent = sitzt auf/in diesem Teil (Baugruppe – wird mitbewegt)
// support = liegt lose im Gehäuse, wenn dieses Teil fehlt
// tool / toolIn = geeignete Werkzeuge für Aus- und Einbau (das erste ist das beste)

export const GEAR = {
  m1: 1.25, z1: 17, z2: 55,          // 1. Stufe: Ritzel 6 / Stirnrad 7 (geradverzahnt)
  mn2: 1.5, z3: 14, z4: 44,          // 2. Stufe: Ritzelwelle 4 / Stirnrad 8 (schrägverzahnt)
  a: 45,                              // Achsabstand beider Stufen in mm
};
GEAR.i1 = GEAR.z2 / GEAR.z1;
GEAR.i2 = GEAR.z4 / GEAR.z3;
GEAR.i = GEAR.i1 * GEAR.i2;
GEAR.beta = Math.acos(GEAR.mn2 * (GEAR.z3 + GEAR.z4) / (2 * GEAR.a)) * 180 / Math.PI;

export const PLATE = {
  type: 'Stirnradgetriebe ST 2-45', serial: '26-0815', year: 2026,
  i: 10.17, n1: 1400, n2: 138, P1: 0.37, M2: 24,
  oil: 'CLP 220', oilNorm: 'DIN 51517-3', liters: 0.35, mass: 9.5,
};

export const TOOLS = [
  // Werkzeuge
  { id: 'hand', kind: 'tool', icon: '✋', short: 'Hand', name: 'Hand', desc: 'Lose Teile von Hand abnehmen, einlegen oder aufschieben.' },
  { id: 'inbus', kind: 'tool', icon: '🔧', short: 'Inbus', name: 'Innensechskantschlüssel', desc: 'Satz SW 2,5–6 für Zylinderschrauben, Gewindestifte und Spannschrauben.' },
  { id: 'ring', kind: 'tool', icon: '🔩', short: 'Schlüssel', name: 'Ring-/Maulschlüssel', desc: 'Für Sechskant: Verschlussschraube, Einfüllschraube.' },
  { id: 'drehmo', kind: 'tool', icon: '🎚', short: 'Drehmoment', name: 'Drehmomentschlüssel', desc: 'Schrauben mit vorgeschriebenem Anziehmoment festziehen.' },
  { id: 'srz_a', kind: 'tool', icon: '⟟', short: 'SR-Zange außen', name: 'Sicherungsringzange außen', desc: 'Für Wellen-Sicherungsringe DIN 471 (Zange spreizt beim Zudrücken).' },
  { id: 'srz_i', kind: 'tool', icon: '⟠', short: 'SR-Zange innen', name: 'Sicherungsringzange innen', desc: 'Für Bohrungs-Sicherungsringe DIN 472 (Zange zieht beim Zudrücken zusammen).' },
  { id: 'abzieher', kind: 'tool', icon: '🦀', short: 'Abzieher', name: 'Abzieher', desc: 'Zwei-/dreiarmiger Abzieher: Zahnräder, Naben und Lager von Wellen abziehen.' },
  { id: 'stiftzieher', kind: 'tool', icon: '🪝', short: 'Stiftzieher', name: 'Stiftzieher (Ausziehvorrichtung)', desc: 'Wird in das Gewinde der Zentrierbohrung (DM) geschraubt – Welle mit Schlaggewicht herausziehen.' },
  { id: 'durchschlag', kind: 'tool', icon: '📍', short: 'Splinttreiber', name: 'Splinttreiber + Hammer', desc: 'Spannstifte und Stifte aus- und eintreiben.' },
  { id: 'khammer', kind: 'tool', icon: '🔨', short: 'Kunststoff­hammer', name: 'Kunststoffhammer', desc: 'Weiche Schläge, z. B. Deckel lösen oder Passfedern einsetzen. Nie direkt auf Wälzlager!' },
  { id: 'presse', kind: 'tool', icon: '🗜', short: 'Presse', name: 'Presse mit Dorn', desc: 'Wellen und Lager gleichmäßig aus- und einpressen.' },
  { id: 'huelse', kind: 'tool', icon: '🥫', short: 'Montage­hülse', name: 'Montagehülse / Einpresswerkzeug', desc: 'Lager und Radialwellendichtringe gerade einbauen – Kraft nur über den Ring mit Festsitz.' },
  { id: 'waermer', kind: 'tool', icon: '♨', short: 'Anwärm­gerät', name: 'Induktions-Anwärmgerät', desc: 'Lager oder Naben auf ca. 80–100 °C erwärmen und warm aufschieben.' },
  { id: 'gewinde', kind: 'tool', icon: '🧵', short: 'Gewinde­stange', name: 'Gewindestange M6 + Scheibe + Mutter', desc: 'In die Zentrierbohrung DM6 schrauben und das Zahnrad mit der Mutter aufpressen.' },
  { id: 'schraubendreher', kind: 'tool', icon: '🪛', short: 'Schrauben­dreher', name: 'Schraubendreher / Hebel', desc: 'Passfedern heraushebeln, Radialwellendichtringe heraushebeln.' },
  { id: 'schaber', kind: 'tool', icon: '🗡', short: 'Schaber', name: 'Dichtungsschaber', desc: 'Reste der Flachdichtung von den Dichtflächen entfernen – ohne Riefen.' },
  // Hilfsmittel
  { id: 'reiniger', kind: 'aux', icon: '🧴', short: 'Kalt­reiniger', name: 'Kaltreiniger + Pinsel', desc: 'Teile vor der Sicht- und Maßkontrolle reinigen. Nur mit Schutzbrille und Schutzhandschuhen!' },
  { id: 'bindemittel', kind: 'aux', icon: '🧂', short: 'Binde­mittel', name: 'Ölbindemittel', desc: 'Verschüttetes Öl oder Reiniger aufnehmen und im gekennzeichneten Behälter entsorgen.' },
  // Prüfmittel
  { id: 'auge', kind: 'check', icon: '👁', short: 'Sicht', name: 'Sichtprüfung', desc: 'Ansehen: Undichtheit, Risse, Verschleiß, Ölstand im Schauglas.' },
  { id: 'drehen', kind: 'check', icon: '🔄', short: 'Drehen', name: 'Von Hand drehen', desc: 'Lager oder Wellen von Hand drehen: Laufgeräusch, Rauheit, Spiel.' },
  { id: 'stetho', kind: 'check', icon: '🩺', short: 'Stetho­skop', name: 'Stethoskop', desc: 'Im Probelauf an Lagerstellen horchen.' },
  { id: 'thermo', kind: 'check', icon: '🌡', short: 'Thermo­meter', name: 'IR-Thermometer', desc: 'Im Probelauf Temperaturen an Lagerstellen und Gehäuse messen.' },
  { id: 'messschieber', kind: 'check', icon: '📏', short: 'Mess­schieber', name: 'Messschieber', desc: 'Längen und Durchmesser auf 0,02 mm genau messen.' },
  { id: 'mikrometer', kind: 'check', icon: '📐', short: 'Mess­schraube', name: 'Bügelmessschraube', desc: 'Lagersitze auf 0,001 mm genau messen.' },
  { id: 'oelprobe', kind: 'check', icon: '🧪', short: 'Ölprobe', name: 'Ölprobe', desc: 'Öl ansehen: Farbe, Wasser, Metallabrieb.' },
];
export const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));

// Typen für Prüf-Texte
const BEARING = 'bearing', SEAL = 'seal', GEARP = 'gear', SHAFT = 'shaft', RING = 'ring', KEY = 'key', PIN = 'pin', SCREW = 'screw', PLAIN = 'plain';

export const PARTS = [
  { pos: 1, name: 'Gehäuse', norm: '—', mat: 'EN-GJL-250 (Gusseisen mit Lamellengraphit)', type: 'housing', fixed: true,
    func: 'Nimmt alle Lager, Wellen und das Getriebeöl auf. Leitet Kräfte über die Füße in das Fundament. Unten liegt der Ölsumpf.',
    tip: 'Dichtflächen und Lagerbohrungen nicht beschädigen – sie sind feinbearbeitet.' },
  { pos: 2, name: 'Lagerdeckel', norm: '—', mat: 'EN-GJL-250', type: 'housing', deps: [28], tool: ['khammer'], toolIn: ['hand', 'khammer'], pull: [1, 0, 0],
    func: 'Schließt das Gehäuse und nimmt die Antriebswelle mit ihren Lagern auf. Wird mit 6 Zylinderschrauben befestigt und durch 2 Spannstifte (Pos. 31) genau ausgerichtet.',
    tip: 'Nach dem Lösen der Schrauben mit leichten Schlägen des Kunststoffhammers lösen – nicht mit dem Schraubendreher in die Trennfuge hebeln (Dichtfläche!).' },
  { pos: 3, name: 'Abtriebswelle', norm: 'Zentrierbohrungen ISO 6411 – DM10 / DM6', mat: 'C45+QT (vergütet)', type: SHAFT, deps: [2, 39, 8, 24, 35, 36], tool: ['presse', 'khammer', 'stiftzieher'], toolIn: ['presse', 'khammer'], pull: [1, 0, 0], axis: 'A', seat: { d: 25, fit: 'k5', min: 25.002, max: 25.011, val: 25.007 },
    func: 'Gibt das Drehmoment über das Spannelement (Pos. 36) an die Riemenscheibe (Pos. 35) weiter. Gelagert mit Festlager (Pos. 11) und Lager (Pos. 12). Am inneren Ende sichert der Sicherungsring 39 das Stirnrad 8.',
    tip: 'Erst Riemenscheibe mit Spannelement und den Lagerdeckel abnehmen. Dann Sicherungsring 39, Stirnrad 8 mit Passfeder 27 und Passscheibe 24 ab. Danach die Welle nach rechts (zur Deckelseite) aus den Lagern drücken – die Lager bleiben im Gehäuse.' },
  { pos: 4, name: 'Ritzelwelle', norm: `z = 14, mₙ = 1,5, schrägverzahnt`, mat: '16MnCr5 (einsatzgehärtet)', type: SHAFT, deps: [3, 7, 18, 8], tool: ['stiftzieher', 'khammer'], toolIn: ['khammer'], pull: [1, 0, 0], axis: 'B', seat: { d: 17, fit: 'k5', min: 17.001, max: 17.009, val: 17.006 },
    func: 'Zwischenwelle: trägt das Stirnrad 7 (1. Stufe) und ist selbst das Ritzel der 2. Stufe. Gelagert in zwei Rillenkugellagern (Pos. 13 und 14), die sich mit den Außenringen an den äußeren Borden im Gehäuse abstützen.',
    tip: 'Erst ausbauen, wenn die Abtriebswelle draußen ist. Mit dem Stiftzieher (Zentrierbohrung DM6) zur Deckelseite herausziehen – die Lager kommen mit.' },
  { pos: 5, name: 'Antriebswelle', norm: '—', mat: 'C45+QT', type: SHAFT, parent: 2, deps: [2, 34, 26, 15], tool: ['presse', 'khammer'], toolIn: ['presse', 'khammer'], pull: [-1, 0, 0], axis: 'A', seat: { d: 20, fit: 'k5', min: 20.002, max: 20.011, val: 20.006 },
    func: 'Nimmt das Drehmoment des Motors über die Rotex-Kupplung (Pos. 34) auf und treibt über den Spannstift (Pos. 30) das Ritzel (Pos. 6) an.',
    tip: 'Mit dem Lagerdeckel als Baugruppe ausbauen. Danach nach innen aus dem Deckel pressen – vorher Kupplung, Passfeder, RWDR und Sicherungsring entfernen.' },
  { pos: 6, name: 'Ritzel', norm: `m = 1,25, z = 17, geradverzahnt`, mat: '16MnCr5', type: GEARP, parent: 5, deps: [30, 2], tool: ['hand', 'abzieher'], toolIn: ['hand'], pull: [-1, 0, 0],
    func: 'Treibendes Zahnrad der 1. Stufe. Formschlüssig über den Spannstift (Pos. 30) mit der Antriebswelle verbunden.' },
  { pos: 7, name: 'Stirnrad', norm: `m = 1,25, z = 55`, mat: 'C45', type: GEARP, parent: 4, deps: [16, 2], tool: ['abzieher'], toolIn: ['gewinde', 'presse'], pull: [1, 0, 0],
    bad: { khammer: 'Das Stirnrad sitzt mit Übermaß auf der Welle. Schläge beschädigen Zähne und Lager – Abzieher verwenden!' },
    func: 'Getriebenes Rad der 1. Stufe. Formschlüssig über die Passfeder (Pos. 25) mit der Ritzelwelle verbunden. Taucht ins Öl und schleudert es als Sprühnebel an die Lager.',
    tip: 'Montage: Gewindestange M6 in die Zentrierbohrung DM6 der Ritzelwelle schrauben und das Rad mit Scheibe und Mutter aufpressen.' },
  { pos: 8, name: 'Stirnrad (schrägverzahnt)', norm: `mₙ = 1,5, z = 44, β ≈ ${'14,8'}°`, mat: 'C45', type: GEARP, parent: 3, deps: [39], tool: ['abzieher', 'hand'], toolIn: ['presse', 'hand'], pull: [1, 0, 0],
    func: 'Getriebenes Rad der 2. Stufe, formschlüssig über die Passfeder (Pos. 27) mit der Abtriebswelle verbunden, axial durch den Sicherungsring 39 gesichert. Die Schrägverzahnung läuft leiser, erzeugt aber Axialkräfte.' },
  { pos: 9, name: 'Distanzbuchse (Abtrieb)', norm: '—', mat: 'S235JR', type: PLAIN, support: 3, deps: [3], tool: ['hand'], toolIn: ['hand'], pull: [1, 0, 0],
    func: 'Hält die Innenringe der Lager 11 und 12 auf Abstand. Axialkräfte der Schrägverzahnung gehen über den Innenring von Lager 12 und die Distanzbuchse zum Festlager 11 und ins Gehäuse.' },
  { pos: 10, name: 'Distanzbuchse (Antrieb)', norm: '—', mat: 'S235JR', type: PLAIN, parent: 5, deps: [19], tool: ['hand'], toolIn: ['hand'], pull: [1, 0, 0],
    func: 'Hält die beiden Lager der Antriebswelle auf Abstand.' },
  { pos: 11, name: 'Rillenkugellager (Festlager)', norm: 'DIN 625 – 6205-2RS', mat: '100Cr6', type: BEARING, wear: true, deps: [17, 3], tool: ['presse', 'abzieher'], toolIn: ['huelse', 'presse'], pull: [1, 0, 0], brg: [25, 52, 15],
    bad: { khammer: 'Schläge gehen über die Kugeln und hinterlassen Eindrücke in den Laufbahnen. Mit Dorn/Presse über den Außenring auspressen!' },
    func: 'Festlager der Abtriebswelle in der linken Gehäusebohrung: außen am Bund, innen vom Sicherungsring 17 gehalten. Beidseitig abgedichtet (2RS) und mit Lebensdauer-Fettschmierung. Nimmt Radial- und Axialkräfte auf.' },
  { pos: 12, name: 'Rillenkugellager', norm: 'DIN 625 – 6205', mat: '100Cr6', type: BEARING, wear: true, deps: [3, 9], tool: ['abzieher', 'presse'], toolIn: ['huelse'], pull: [1, 0, 0], brg: [25, 52, 15],
    func: 'Lager der Abtriebswelle in der Lagerwand. Offen – wird durch das Öl geschmiert, das das Stirnrad 7 beim Eintauchen hochschleudert (Sprühnebel).' },
  { pos: 13, name: 'Rillenkugellager (Ritzelwelle, hinten)', norm: 'DIN 625 – 6201', mat: '100Cr6', type: BEARING, wear: true, parent: 4, deps: [4], tool: ['abzieher'], toolIn: ['huelse', 'waermer'], pull: [-1, 0, 0], brg: [12, 32, 10],
    bad: { khammer: 'Nie mit dem Hammer auf ein Lager! Abzieher verwenden.' },
    func: 'Lagert die Ritzelwelle auf der Abtriebsseite. Stützt sich mit dem Außenring am Bord der Gehäusebohrung ab (angestellte Lagerung).' },
  { pos: 14, name: 'Rillenkugellager (Ritzelwelle, vorne)', norm: 'DIN 625 – 6203', mat: '100Cr6', type: BEARING, wear: true, parent: 4, deps: [4], tool: ['abzieher'], toolIn: ['huelse', 'waermer'], pull: [1, 0, 0], brg: [17, 40, 12],
    bad: { khammer: 'Nie mit dem Hammer auf ein Lager! Abzieher verwenden.' },
    func: 'Lagert die Ritzelwelle auf der Deckelseite in der Gehäuserippe. Wird die Welle im Betrieb warm, dehnt sie sich – die axiale Lagerluft wird kleiner, die Lagerbelastung steigt.' },
  { pos: 15, name: 'Sicherungsring für Bohrungen', norm: 'DIN 472 – 47 × 1,75', mat: 'Federstahl', type: RING, wear: true, parent: 2, deps: [22], tool: ['srz_i'], toolIn: ['srz_i'], pull: [1, 0, 0],
    func: 'Hält das äußere Lager der Antriebswelle axial im Lagerdeckel.' },
  { pos: 16, name: 'Sicherungsring für Wellen', norm: 'DIN 471 – 17 × 1', mat: 'Federstahl', type: RING, wear: true, parent: 4, deps: [2], tool: ['srz_a'], toolIn: ['srz_a'], pull: [1, 0, 0],
    func: 'Sichert das Stirnrad 7 axial auf der Ritzelwelle.' },
  { pos: 17, name: 'Sicherungsring für Bohrungen', norm: 'DIN 472 – 52 × 2', mat: 'Federstahl', type: RING, wear: true, deps: [3, 9, 12], tool: ['srz_i'], toolIn: ['srz_i'], pull: [1, 0, 0],
    func: 'Innen-Sicherungsring: hält das Festlager 11 axial in der Gehäusebohrung (auf der Innenseite des Lagers). Erst diesen Ring entfernen, dann lässt sich das Lager 11 auspressen.' },
  { pos: 18, name: 'Sicherungsring für Bohrungen', norm: 'DIN 472 – 40 × 1,75', mat: 'Federstahl', type: RING, wear: true, deps: [7, 2], tool: ['srz_i'], toolIn: ['srz_i'], pull: [1, 0, 0],
    func: 'Innen-Sicherungsring in der Lagernabe des Gehäuses: hält das Lager 14 der Ritzelwelle axial.' },
  { pos: 19, name: 'Rillenkugellager (Antrieb, außen)', norm: 'DIN 625 – 6204-2RS', mat: '100Cr6', type: BEARING, wear: true, parent: 5, deps: [5], tool: ['abzieher'], toolIn: ['huelse', 'waermer'], pull: [1, 0, 0], brg: [20, 47, 14],
    bad: { khammer: 'Nie mit dem Hammer auf ein Lager! Abzieher verwenden.' },
    func: 'Äußeres Lager der Antriebswelle im Lagerdeckel. Beidseitig abgedichtet, fettgeschmiert.' },
  { pos: 20, name: 'Rillenkugellager (Antrieb, innen)', norm: 'DIN 625 – 6204-2RS', mat: '100Cr6', type: BEARING, wear: true, parent: 5, deps: [10], tool: ['abzieher'], toolIn: ['huelse', 'waermer'], pull: [1, 0, 0], brg: [20, 47, 14],
    bad: { khammer: 'Nie mit dem Hammer auf ein Lager! Abzieher verwenden.' },
    func: 'Inneres Lager der Antriebswelle im Lagerdeckel.' },
  { pos: 21, name: 'Radialwellendichtring (Abtrieb)', norm: 'DIN 3760 – AS 30 × 42 × 7 – NBR', mat: 'NBR (Acrylnitril-Butadien-Kautschuk)', type: SEAL, wear: true, deps: [35, 36], tool: ['schraubendreher'], toolIn: ['huelse'], pull: [-1, 0, 0],
    bad: { hand: 'Der RWDR sitzt mit Presssitz in der Bohrung – mit einem Schraubendreher heraushebeln (er wird dabei zerstört und ohnehin ersetzt).' },
    func: 'Dynamische Dichtung: dichtet die drehende Abtriebswelle gegen das Gehäuse ab. Form AS: mit Dicht- und Schutzlippe (gegen Staub).',
    tip: 'Einbau mit Montagehülse, Dichtlippe zum Öl hin, Lippe leicht einölen. Nie über scharfe Kanten oder Passfedernuten schieben.' },
  { pos: 22, name: 'Radialwellendichtring (Antrieb)', norm: 'DIN 3760 – AS 20 × 47 × 7 – NBR', mat: 'NBR', type: SEAL, wear: true, parent: 2, deps: [34], tool: ['schraubendreher'], toolIn: ['huelse'], pull: [1, 0, 0],
    bad: { hand: 'Der RWDR sitzt mit Presssitz – mit einem Schraubendreher heraushebeln.' },
    func: 'Dynamische Dichtung an der Antriebswelle im Lagerdeckel.' },
  { pos: 23, name: 'Flachdichtung', norm: 'Bestellteil (Dichtungspapier 0,5 mm)', mat: 'Faserstoff', type: SEAL, wear: true, deps: [2], tool: ['schaber', 'hand'], toolIn: ['hand'], pull: [1, 0, 0],
    func: 'Statische Dichtung zwischen Gehäuse und Lagerdeckel.',
    tip: 'Immer neu. Dichtflächen mit dem Schaber säubern, Schrauben über Kreuz mit dem vorgeschriebenen Anziehmoment festziehen – nur so liegt die Dichtung gleichmäßig an.' },
  { pos: 24, name: 'Passscheibe', norm: 'DIN 988 – 25 × 35 × 0,3', mat: 'Federstahl', type: PLAIN, parent: 3, deps: [8], tool: ['hand'], toolIn: ['hand'], pull: [1, 0, 0],
    func: 'Zwischen Lager 12 und Stirnrad 8. Gleicht das axiale Spiel aus, das durch Fertigungstoleranzen der gefügten Bauteile entsteht.' },
  { pos: 25, name: 'Passfeder (Stirnrad 7)', norm: 'DIN 6885 – A 5 × 5 × 10', mat: 'C45+C', type: KEY, parent: 4, deps: [7], tool: ['schraubendreher'], toolIn: ['khammer', 'hand'], pull: [0, 1, 0],
    func: 'Formschlüssige Welle-Nabe-Verbindung zwischen Ritzelwelle und Stirnrad 7.' },
  { pos: 26, name: 'Passfeder (Kupplung)', norm: 'DIN 6885 – A 5 × 5 × 25', mat: 'C45+C', type: KEY, parent: 5, deps: [34], tool: ['schraubendreher'], toolIn: ['khammer', 'hand'], pull: [0, 1, 0],
    func: 'Formschlüssige Verbindung zwischen Antriebswelle und Rotex-Kupplung. Braucht eine axiale Sicherung – hier den Gewindestift (Pos. 37).' },
  { pos: 27, name: 'Passfeder (Stirnrad 8)', norm: 'DIN 6885 – A 8 × 7 × 14', mat: 'C45+C', type: KEY, parent: 3, deps: [8], tool: ['schraubendreher'], toolIn: ['khammer', 'hand'], pull: [0, 1, 0],
    func: 'Formschlüssige Verbindung zwischen Abtriebswelle und Stirnrad 8 (Ø 25 mm).' },
  { pos: 28, name: 'Zylinderschraube (6×)', norm: 'ISO 4762 – M6 × 20 – 8.8', mat: 'Stahl, Festigkeitsklasse 8.8', type: SCREW, wear: true, qty: 6, deps: [], tool: ['inbus'], toolIn: ['drehmo'], pull: [1, 0, 0],
    func: 'Verbinden Lagerdeckel und Gehäuse. Anziehmoment M6 / 8.8, leicht geölt: ca. 8,3 Nm (Tabellenbuch, µ ≈ 0,10).',
    tip: 'Über Kreuz lösen und über Kreuz in mehreren Stufen anziehen.' },
  { pos: 29, name: 'Federring (6×)', norm: 'DIN 127 – B 6', mat: 'Federstahl', type: RING, wear: true, qty: 6, parent: 28, deps: [28], tool: ['hand'], toolIn: ['hand'], pull: [1, 0, 0],
    func: 'Unter den Köpfen der Zylinderschrauben. Federringe können sich bleibend verformen – deshalb erneuern.' },
  { pos: 30, name: 'Spannstift', norm: 'ISO 8752 – 3 × 20 – St', mat: 'Federstahl', type: PIN, parent: 5, deps: [2], tool: ['durchschlag'], toolIn: ['durchschlag'], pull: [0, 1, 0],
    func: 'Welle-Nabe-Verbindung zwischen Antriebswelle (Ø 12 mm) und Ritzel. Wird auf Abscherung (zweischnittig) und Flächenpressung beansprucht.' },
  { pos: 31, name: 'Spannstift (2×)', norm: 'ISO 8752 – 6 × 20 – St', mat: 'Federstahl', type: PIN, qty: 2, optional: true, deps: [2], tool: ['durchschlag'], toolIn: ['khammer'], pull: [1, 0, 0],
    func: 'Stellen die Lage des Lagerdeckels zum Gehäuse sicher – auch nach einer Demontage. Müssen normalerweise nicht ausgebaut werden.' },
  { pos: 32, name: 'Verschlussschraube (Ölablass)', norm: 'DIN 910 – M12 × 1,5', mat: 'Stahl verzinkt', type: SCREW, deps: [], tool: ['hand', 'ring'], toolIn: ['hand', 'ring', 'drehmo'], pull: [0, 0, 1],
    func: 'Ölablassschraube vorne unten am Gehäuse. Vor dem Herausdrehen die Auffangwanne unterstellen!' },
  { pos: 33, name: 'Dichtring', norm: 'DIN 7603 – A 12 × 16 – Cu', mat: 'Kupfer', type: SEAL, wear: true, parent: 32, deps: [32], tool: ['hand'], toolIn: ['hand'], pull: [0, 0, 1],
    func: 'Statische Dichtung unter der Verschlussschraube. Wird beim Anziehen plastisch verformt – deshalb immer neu.' },
  { pos: 34, name: 'Rotex-Kupplung (Nabe mit Zahnkranz)', norm: 'ROTEX 19, Zahnkranz 92 Shore A', mat: 'Aluminium / Polyurethan', type: 'coupling', parent: 5, deps: [37], tool: ['abzieher'], toolIn: ['hand', 'waermer'], pull: [1, 0, 0],
    func: 'Drehelastische Klauenkupplung zwischen Motor und Antriebswelle. Der Zahnkranz dämpft Stöße und gleicht kleine Fluchtfehler aus. Formschlüssig über die Passfeder 26, axial gesichert durch den Gewindestift 37.' },
  { pos: 35, name: 'Riemenscheibe', norm: 'SPZ 100 × 2', mat: 'EN-GJL-200', type: 'pulley', parent: 3, deps: [], tool: ['hand'], toolIn: ['hand'], pull: [-1, 0, 0],
    func: 'Treibt über zwei Keilriemen die Arbeitsmaschine an.' },
  { pos: 36, name: 'Spannelement', norm: 'Spannsatz 30 × 55', mat: 'Stahl', type: 'clamp', parent: 35, deps: [35], tool: ['hand', 'inbus'], toolIn: ['hand'], pull: [-1, 0, 0],
    func: 'Kraftschlüssige (reibschlüssige) Welle-Nabe-Verbindung zwischen Abtriebswelle und Riemenscheibe. Hohe Rundlaufgenauigkeit, braucht keine Passfedernut und keine axiale Sicherung.',
    tip: 'Ausbau: erst die Spannschrauben über Kreuz lösen (Innensechskant), dann Riemenscheibe und Spannelement zusammen abnehmen, danach das Spannelement aus der Riemenscheibe ziehen. Einbau umgekehrt: Spannelement in die Riemenscheibe, beides aufschieben, Spannschrauben über Kreuz mit dem Drehmomentschlüssel anziehen.' },
  { pos: 37, name: 'Gewindestift', norm: 'ISO 4029 – M6 × 8 – 45H', mat: 'Stahl', type: SCREW, parent: 34, deps: [], tool: ['inbus'], toolIn: ['inbus'], pull: [0, 1, 0],
    func: 'Sichert die Kupplungsnabe axial auf der Antriebswelle.' },
  { pos: 38, name: 'Einfüll- und Entlüftungsschraube', norm: 'M16 × 1,5 mit Entlüftung', mat: 'Stahl', type: SCREW, deps: [], tool: ['ring'], toolIn: ['ring'], pull: [0, 1, 0],
    func: 'Hier wird das Getriebeöl eingefüllt. Die Bohrung gleicht den Druck im Gehäuse aus, wenn sich Öl und Luft erwärmen.' },
  { pos: 39, name: 'Sicherungsring für Wellen (Abtrieb)', norm: 'DIN 471 – 25 × 1,2', mat: 'Federstahl', type: RING, wear: true, parent: 3, deps: [2], tool: ['srz_a'], toolIn: ['srz_a'], pull: [1, 0, 0],
    func: 'Sichert das Stirnrad 8 axial am inneren Ende der Abtriebswelle.' },
];
export const P = Object.fromEntries(PARTS.map(p => [p.pos, p]));
for (const p of PARTS) { p.deps ||= []; p.tool ||= []; p.toolIn ||= []; p.kind = p.type; }

// AB-Liste „Teile, die nach der Demontage auszuwechseln sind“
export const WEAR = PARTS.filter(p => p.wear).map(p => p.pos);
export const BEARINGS = PARTS.filter(p => p.type === BEARING).map(p => p.pos);
export const SEALS = PARTS.filter(p => p.type === SEAL).map(p => p.pos);

// Kraftfluss vom Motor zur Arbeitsmaschine
export const FLOW = [
  { pos: 34, text: 'Der Motor treibt über die Klauen und den Zahnkranz die Kupplungsnabe an (formschlüssig, drehelastisch).' },
  { pos: 26, text: 'Passfeder 26: formschlüssig von der Kupplungsnabe auf die Antriebswelle.' },
  { pos: 5, text: 'Antriebswelle: überträgt das Drehmoment bis zum Ritzel.' },
  { pos: 30, text: 'Spannstift 30: formschlüssig von der Antriebswelle auf das Ritzel (Abscherung + Flächenpressung).' },
  { pos: 6, text: 'Ritzel 6 (z = 17) kämmt mit Stirnrad 7: Zahneingriff (formschlüssig), 1. Übersetzung i₁ = 55 : 17.' },
  { pos: 7, text: 'Stirnrad 7 (z = 55): die Drehzahl sinkt, das Drehmoment steigt.' },
  { pos: 25, text: 'Passfeder 25: formschlüssig vom Stirnrad 7 auf die Ritzelwelle.' },
  { pos: 4, text: 'Ritzelwelle 4 (z = 14) kämmt mit Stirnrad 8: 2. Übersetzung i₂ = 44 : 14.' },
  { pos: 8, text: 'Stirnrad 8 (z = 44, schrägverzahnt).' },
  { pos: 27, text: 'Passfeder 27: formschlüssig vom Stirnrad 8 auf die Abtriebswelle.' },
  { pos: 3, text: 'Abtriebswelle 3: dreht in dieselbe Richtung wie die Antriebswelle (zwei Stufen).' },
  { pos: 36, text: 'Spannelement 36: kraftschlüssig (reibschlüssig) auf die Riemenscheibe.' },
  { pos: 35, text: 'Riemenscheibe 35: über Keilriemen zur Arbeitsmaschine.' },
];
// Kurzaufgabe: Kraftfluss nach Arbeitsblatt (Antriebswelle → … → Abtriebswelle)
export const FLOW_AB = [5, 30, 6, 7, 25, 4, 8, 27, 3];
