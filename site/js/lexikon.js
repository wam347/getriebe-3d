// Lexikon: Fachwissen zum Stirnradgetriebe. <a data-pos="N"> springt zum Bauteil im 3D-Modell.
const pos = (n, t) => `<a href="#" data-pos="${n}">${t} (${n})</a>`;

export const PAGES = [
  { id: 'aufbau', icon: '🏗', title: 'Aufbau des Getriebes', html: `
    <p>Das <b>Stirnradgetriebe ST 2-45</b> ist ein <b>zweistufiges Getriebe</b>. Antriebswelle und Abtriebswelle liegen auf einer Achse (koaxial), die <b>Ritzelwelle</b> liegt darunter als Zwischenwelle. Der Achsabstand beider Stufen beträgt 45 mm.</p>
    <h4>Baugruppen</h4>
    <ul><li><b>Gehäuse</b> ${pos(1, 'Gehäuse')} mit Ölsumpf, Schauglas, Ölablass- ${pos(32, 'Verschlussschraube')} und Einfüllschraube ${pos(38, 'Entlüftung')}.</li>
    <li><b>Lagerdeckel</b> ${pos(2, 'Lagerdeckel')} mit der Antriebswelle ${pos(5, 'Antriebswelle')}, zwei Lagern, Ritzel ${pos(6, 'Ritzel')} und Kupplung ${pos(34, 'Rotex')}.</li>
    <li><b>Ritzelwelle</b> ${pos(4, 'Ritzelwelle')} mit Stirnrad ${pos(7, 'Stirnrad')} und den Lagern 13/14.</li>
    <li><b>Abtriebswelle</b> ${pos(3, 'Abtriebswelle')} mit Stirnrad ${pos(8, 'Stirnrad')}, Lagern 11/12, Distanzbuchse 9 und Riemenscheibe 35.</li></ul>
    <h4>Zeichnung und Stückliste lesen</h4>
    <p>Jedes Teil hat eine <b>Positionsnummer</b> (Pos.). In der Stückliste stehen Menge, Benennung, Norm-Kurzbezeichnung und Werkstoff. Normteile (Lager, Ringe, Schrauben) kauft man nach Norm – sie werden nicht gezeichnet, sondern bestellt.</p>
    <p>Im 3D-Modell: <b>🏷 Pos.</b> blendet die Positionsnummern ein, <b>✂ Schnitt</b> zeigt den Halbschnitt wie in der Zusammenbauzeichnung.</p>`,
    q: ['Welche Baugruppen entstehen, wenn man die 6 Zylinderschrauben löst?', 'Warum liegen An- und Abtriebswelle auf einer Achse?', 'Welche Angaben enthält eine Stückliste?'] },
  { id: 'kraftfluss', icon: '⚡', title: 'Kraftfluss', html: `
    <p>Der <b>Kraftfluss</b> beschreibt, über welche Bauteile das Drehmoment vom Motor zur Arbeitsmaschine übertragen wird. Vergiss die Verbindungselemente nicht!</p>
    <p class="formula">Antriebswelle (5) → Spannstift (30) → Ritzel (6) → Stirnrad (7) → Passfeder (25) → Ritzelwelle (4) → Stirnrad (8) → Passfeder (27) → Abtriebswelle (3)</p>
    <p>Davor: Motor → Rotex-Kupplung (34) → Passfeder (26) → Antriebswelle. Danach: Abtriebswelle → Spannelement (36) → Riemenscheibe (35) → Keilriemen.</p>
    <h4>Art der Übertragung</h4>
    <ul><li><b>Formschlüssig:</b> Passfedern, Spannstift, Zahneingriff, Klauen der Kupplung.</li><li><b>Kraftschlüssig (reibschlüssig):</b> Spannelement 36.</li></ul>
    <p>Wo der Kraftfluss unterbrochen ist (z. B. abgeschertes Verbindungselement), dreht sich „dahinter“ nichts mehr – ein wichtiges Werkzeug bei der Fehlersuche.</p>
    <p>Im 3D-Modell: <b>⚡ Kraftfluss</b> spielt den Weg ab, <b>Kraftfluss üben</b> lässt dich selbst klicken.</p>`,
    q: ['Schreibe den Kraftfluss von Pos. 5 bis Pos. 3 auf.', 'Welche Verbindungen im Kraftfluss sind formschlüssig, welche kraftschlüssig?', 'Hat die Abtriebswelle die gleiche Drehrichtung wie die Antriebswelle? Begründe.'] },
  { id: 'zahnrad', icon: '🦷', title: 'Zahnräder und Übersetzung', html: `
    <p>Zwei Zahnräder können nur zusammen laufen, wenn sie den <b>gleichen Modul m</b> (gleiche Teilung p) haben: <span class="formula">m = p / π = d / z</span></p>
    <table class="lx-t"><tr><th>Größe</th><th>Formel</th></tr><tr><td>Teilkreis d</td><td>m · z</td></tr><tr><td>Kopfkreis dₐ</td><td>d + 2m</td></tr><tr><td>Fußkreis d_f</td><td>d − 2,5m</td></tr><tr><td>Zahnhöhe h</td><td>2,25m</td></tr><tr><td>Kopfspiel c</td><td>0,25m</td></tr><tr><td>Achsabstand a</td><td>(d₁ + d₂) / 2</td></tr></table>
    <h4>Übersetzung</h4>
    <p class="formula">i = z₂ / z₁ = n₁ / n₂ &nbsp;·&nbsp; i_ges = i₁ · i₂</p>
    <p>1. Stufe: 55 : 17 = 3,235 · 2. Stufe: 44 : 14 = 3,143 · gesamt <b>i ≈ 10,17</b>. Die Drehzahl sinkt (ins Langsame), das Drehmoment steigt um denselben Faktor – minus Verluste (η). Die <b>Leistung</b> wird nicht größer: P = M · ω.</p>
    <p class="formula">M = 9550 · P / n &nbsp;(M in Nm, P in kW, n in 1/min)</p>
    <h4>Schrägverzahnung</h4>
    <p>Die 2. Stufe ist schrägverzahnt (β ≈ 14,8°). Vorteil: mehr Zähne gleichzeitig im Eingriff → leiser, höher belastbar. Nachteil: <b>Axialkräfte</b>, die die Lager aufnehmen müssen.</p>`,
    q: ['Berechne d, dₐ und d_f für das Stirnrad 7 (m = 1,25; z = 55).', 'Die Abtriebsdrehzahl soll 150 1/min sein. Welche Antriebsdrehzahl braucht der Motor?', 'Warum entstehen bei Schrägverzahnung Axialkräfte?'] },
  { id: 'wnv', icon: '🔗', title: 'Welle-Nabe-Verbindungen', html: `
    <p>Welle-Nabe-Verbindungen übertragen das Drehmoment zwischen einer Welle und einer Nabe (Zahnrad, Kupplung, Riemenscheibe).</p>
    <ul><li><b>Formschlüssig</b> – die Form überträgt die Kraft: ${pos(25, 'Passfeder')}, ${pos(27, 'Passfeder')}, ${pos(26, 'Passfeder')}, ${pos(30, 'Spannstift')}, Keilwelle, Polygon. Passfederverbindungen brauchen eine <b>axiale Sicherung</b> (Sicherungsring, Gewindestift ${pos(37, 'Gewindestift')}).</li>
    <li><b>Kraftschlüssig (reibschlüssig)</b> – Reibung überträgt die Kraft: ${pos(36, 'Spannelement')}, Pressverband, Kegelverbindung. Spannelemente haben eine hohe Rundlaufgenauigkeit und brauchen <b>keine Nut und keine axiale Sicherung</b>. Bei Überlast rutschen sie durch.</li>
    <li><b>Stoffschlüssig</b> – Kleben, Löten, Schweißen (nicht lösbar).</li></ul>
    <h4>Passfeder berechnen</h4>
    <p class="formula">F = 2 · M / d &nbsp;·&nbsp; p = F / ((h − t₁) · l_tr) &nbsp;·&nbsp; Form A: l_tr = l − b</p>
    <h4>Spannstift berechnen</h4>
    <p>Ein Querstift durch Welle und Nabe wird <b>zweischnittig auf Abscherung</b> und auf <b>Flächenpressung</b> beansprucht: <span class="formula">τ = F / (2 · π · d² / 4)</span></p>`,
    q: ['Beschreibe den Unterschied zwischen der Verbindung Rotex-Kupplung–Antriebswelle und Riemenscheibe–Abtriebswelle.', 'Warum braucht eine Passfederverbindung eine axiale Sicherung?', 'Wie wird der Spannstift 30 beansprucht?'] },
  { id: 'normteile', icon: '🔩', title: 'Normteile', html: `
    <table class="lx-t"><tr><th>Teil</th><th>Norm</th><th>Hinweis</th></tr>
    <tr><td>Sicherungsring für Wellen</td><td>DIN 471</td><td>Außenzange – spreizt</td></tr>
    <tr><td>Sicherungsring für Bohrungen</td><td>DIN 472</td><td>Innenzange – drückt zusammen</td></tr>
    <tr><td>Passfeder</td><td>DIN 6885</td><td>Form A rundstirnig, B geradstirnig</td></tr>
    <tr><td>Spannstift (schwere Ausführung)</td><td>ISO 8752</td><td>geschlitzt, federnd</td></tr>
    <tr><td>Zylinderschraube mit Innensechskant</td><td>ISO 4762</td><td>Festigkeitsklasse z. B. 8.8</td></tr>
    <tr><td>Gewindestift mit Ringschneide</td><td>ISO 4029</td><td>axiale Sicherung von Naben</td></tr>
    <tr><td>Passscheibe</td><td>DIN 988</td><td>Ausgleich von axialem Spiel</td></tr>
    <tr><td>Verschlussschraube mit Außensechskant</td><td>DIN 910</td><td>mit Dichtring DIN 7603 (Cu)</td></tr>
    <tr><td>Zentrierbohrung</td><td>ISO 6411</td><td>Form DM/DR mit Gewinde – zum Ausziehen und Aufpressen</td></tr></table>
    <p><b>Festigkeitsklasse 8.8:</b> Zugfestigkeit R_m = 8 · 100 = 800 N/mm², Streckgrenze R_e = 0,8 · 800 = 640 N/mm².</p>
    <p>Die ${pos(24, 'Passscheibe')} gleicht das axiale Spiel aus, das durch Fertigungstoleranzen der gefügten Teile entsteht.</p>`,
    q: ['Welche Zange brauchst du für Pos. 16, welche für Pos. 17?', 'Was bedeutet 8.8 bei einer Schraube?', 'Wozu dient die Passscheibe 24?'] },
  { id: 'lager', icon: '🔘', title: 'Wälzlager und Lagerung', html: `
    <p>Im Getriebe arbeiten <b>Rillenkugellager</b> nach DIN 625. Sie nehmen Radialkräfte und begrenzte Axialkräfte auf.</p>
    <h4>Bezeichnung 6205-2RS</h4>
    <ul><li><b>6</b> = Rillenkugellager</li><li><b>2</b> = Durchmesserreihe (Breitenreihe 0 wird nicht angegeben)</li><li><b>05</b> = Bohrungskennzahl · 5 = <b>d = 25 mm</b> (00 = 10, 01 = 12, 02 = 15, 03 = 17 mm)</li><li><b>2RS</b> = beidseitig Dichtscheiben, mit Lebensdauer-Fettschmierung</li></ul>
    <p>Abmessungen aus der Tabelle: 6205 → D = 52 mm, B = 15 mm.</p>
    <h4>Fest- und Loslager</h4>
    <p>Das <b>Festlager</b> ${pos(11, 'Lager')} führt die Abtriebswelle axial in beide Richtungen. Axialkräfte der Schrägverzahnung gehen über den Innenring von Lager 12, die Distanzbuchse 9 und das Festlager 11 ins Gehäuse. Die Ritzelwelle ist <b>angestellt</b> gelagert: Beide Außenringe stützen sich an äußeren Borden ab. Wird die Welle warm, dehnt sie sich → <b>axiale Lagerluft wird kleiner</b>, die Lagerbelastung steigt.</p>
    <h4>Umlaufverhältnisse und Passungen</h4>
    <p>Bei drehender Welle und stehender Last hat der <b>Innenring Umfangslast</b> → fester Sitz (z. B. Welle k5/k6). Der <b>Außenring</b> hat Punktlast → kann lockerer sitzen (z. B. Bohrung H7/J7).</p>
    <ul><li>Welle zu dünn (unteres Abmaß unterschritten): Innenring wandert auf der Welle.</li><li>Welle zu dick: Lagerluft zu klein, Lager läuft heiß.</li><li>Welle unrund: Innenring verformt sich, trägt ungleichmäßig → erhöhter Verschleiß.</li></ul>
    <h4>Montage</h4><p>Kraft nur über den Ring mit Festsitz! Nie über die Wälzkörper schlagen. Montagehülse oder Anwärmen (ca. 80–100 °C, nie über 120 °C).</p>`,
    q: ['Entschlüssele DIN 625 – 6203.', 'Wie wirkt sich die Erwärmung der Ritzelwelle auf die Lager 13 und 14 aus?', 'Welcher Ring hat Umfangslast und braucht den festen Sitz?'] },
  { id: 'dichtung', icon: '⭕', title: 'Dichtungen', html: `
    <ul><li><b>Statische Dichtungen</b> dichten ruhende Teile gegeneinander ab: ${pos(23, 'Flachdichtung')}, ${pos(33, 'Dichtring')}.</li>
    <li><b>Dynamische Dichtungen</b> dichten bewegte Teile ab: ${pos(21, 'RWDR')} und ${pos(22, 'RWDR')} an den drehenden Wellen.</li></ul>
    <h4>Radialwellendichtring DIN 3760 – AS 30 × 42 × 7 – NBR</h4>
    <ul><li>Form <b>A</b>: Mantel aus Elastomer · <b>S</b>: mit Schutzlippe gegen Staub</li><li>d₁ = 30 mm (Welle), d₂ = 42 mm (Bohrung), b = 7 mm</li><li><b>NBR</b> = Acrylnitril-Butadien-Kautschuk</li></ul>
    <p>Eine Schlauchfeder drückt die Dichtlippe auf die Welle. Die Dichtlippe zeigt zum Öl. Laufflächen dürfen keine Riefen haben.</p>
    <h4>Flachdichtung und Anziehen</h4><p>Beim Verschrauben einer Flachdichtung die Schrauben <b>über Kreuz</b> und mit dem <b>vorgeschriebenen Anziehmoment</b> anziehen – nur so liegt die Dichtung überall gleichmäßig an.</p>
    <p>Dichtungen sind <b>Verschleißteile</b>: Alterung und Versprödung kann man schlecht beurteilen – bei jeder Demontage erneuern.</p>`,
    q: ['Nenne die statischen und dynamischen Dichtungen im Getriebe.', 'Entschlüssele AS 30 × 42 × 7 – NBR.', 'Warum muss man die Flachdichtung immer erneuern?'] },
  { id: 'schmierung', icon: '🛢', title: 'Schmierung', html: `
    <p>Das Getriebe arbeitet mit <b>Tauchschmierung</b>: Das Stirnrad 7 taucht in den Ölsumpf und schleudert Öl an Zahnräder und das offene Lager 12 (Sprühnebel). Die abgedichteten Lager (2RS) haben eine <b>Lebensdauer-Fettfüllung</b>.</p>
    <h4>CLP 220 nach DIN 51517-3</h4>
    <ul><li><b>C</b> = Umlaufschmieröl</li><li><b>L</b> = Zusätze zur Erhöhung des Korrosionsschutzes und/oder der Alterungsbeständigkeit</li><li><b>P</b> = Zusätze zur Minderung von Reibung und Verschleiß im Mischreibungsgebiet</li><li><b>220</b> = Viskositätsklasse ISO VG 220 (220 mm²/s bei 40 °C)</li></ul>
    <p>Ölsorte und Menge stehen in der <b>Betriebsanleitung</b>, auf dem <b>Typenschild</b> und im <b>Wartungsplan</b>. Hier: CLP 220, 0,35 l, Ölstand Mitte Schauglas.</p>
    <h4>Zu viel oder zu wenig</h4><p>Zu wenig Öl → Mischreibung, Verschleiß, Fresser. Zu viel Öl → Planschverluste, Schaum, hohe Temperatur, Ölaustritt an den Dichtungen.</p>`,
    q: ['Wo findest du Ölsorte und Ölmenge?', 'Erkläre die Bezeichnung CLP 220.', 'Wie wird das Lager 12 geschmiert?'] },
  { id: 'sicherheit', icon: '🦺', title: 'Arbeitssicherheit und Umweltschutz', html: `
    <h4>Vor der Arbeit</h4><ul><li>Anlage <b>abschalten</b>, Hauptschalter <b>gegen Wiedereinschalten sichern</b> (Vorhängeschloss, Warnschild).</li><li><b>Stillstand prüfen</b>, Riemenspannung entlasten.</li></ul>
    <h4>Kaltreiniger</h4><ul><li>Informationen: <b>Betriebsanweisung</b> und Sicherheitsdatenblatt.</li><li>Körperkontakt vermeiden: <b>Schutzhandschuhe, Schutzbrille</b>, geeignete Arbeitskleidung.</li><li>Nicht essen, trinken oder rauchen. Für Lüftung sorgen.</li><li>Verspritzten Reiniger mit <b>Bindemittel</b> aufnehmen (Handschuhe!) und im gekennzeichneten Behälter sammeln.</li></ul>
    <h4>Altöl</h4><ul><li>Vor dem Öffnen der Ablassschraube <b>Auffangwanne</b> unterstellen.</li><li>Altöl getrennt sammeln, <b>nicht mit anderen Stoffen mischen</b>, über zugelassene Entsorger abgeben.</li><li>Ölverschmierte Teile, Lappen und Bindemittel als gefährlichen Abfall entsorgen.</li><li>Öl auf dem Boden: Rutschgefahr und Gefahr für Boden und Grundwasser → sofort binden.</li></ul>`,
    q: ['Was tust du, bevor du an einer Maschine arbeitest?', 'Bei der Reinigung verspritzt Reiniger auf den Boden. Was tust du?', 'Wo findest du Informationen zum Umgang mit dem Kaltreiniger?'] },
  { id: 'demontage', icon: '🔧', title: 'Demontage', html: `
    <ol><li>Freischalten und sichern.</li><li>Auffangwanne unterstellen, Öl ablassen (Pos. 32/33), Einfüllschraube 38 öffnen.</li><li>Außen: Gewindestift 37 → Kupplungsnabe 34 (Abzieher) → Passfeder 26; Spannschrauben von 36 lösen → Riemenscheibe 35 mit Spannelement abnehmen → Spannelement aus der Riemenscheibe ziehen.</li><li>6 Zylinderschrauben 28 über Kreuz lösen → Lagerdeckel 2 mit Antriebswelle als Baugruppe abnehmen.</li><li>Abtriebsseite (innen): Sicherungsring 39, Stirnrad 8 (Abzieher), Passfeder 27, Passscheibe 24 → <b>Abtriebswelle zuerst</b> nach rechts (zur Deckelseite) aus den Lagern drücken → Buchse 9, Lager 12, Innen-Sicherungsring 17, Lager 11 auspressen, RWDR 21 heraushebeln.</li><li>Ritzelwelle: Sicherungsring 16 → Stirnrad 7 (Abzieher) → Innen-Sicherungsring 18 in der Lagernabe → Welle mit Lagern zur Deckelseite herausziehen.</li><li>Baugruppen zerlegen: Lager abziehen, Deckel: Spannstift 30, Ritzel 6, RWDR 22, Ring 15, Antriebswelle auspressen.</li></ol>
    <p>Die App schreibt einen <b>Demontageplan</b> mit Lfd. Nr., Arbeitsvorgang, Arbeitsmittel und Bemerkungen – Reiter „Plan“, druckbar.</p>`,
    q: ['Welche Welle muss zuerst ausgebaut werden und warum?', 'Welche Teile kannst du nach dem Ausbau der Abtriebswelle entnehmen?', 'Wie wird ein Stiftzieher eingesetzt?'] },
  { id: 'instandhaltung', icon: '🛠', title: 'Instandhaltung (DIN 31051)', html: `
    <p>Instandhaltung = alle Maßnahmen, die den funktionsfähigen Zustand erhalten oder wiederherstellen. Vier Grundmaßnahmen:</p>
    <ul><li><b>Wartung</b> – Abbau des Abnutzungsvorrats verzögern: z. B. Ölwechsel, Abschmieren, Reinigen.</li><li><b>Inspektion</b> – Ist-Zustand feststellen und beurteilen: z. B. Schauglas, Geräusch, Temperatur, Ölprobe.</li><li><b>Instandsetzung</b> – Sollzustand wiederherstellen: z. B. Lager oder Dichtring tauschen.</li><li><b>Verbesserung</b> – Funktionssicherheit erhöhen, ohne die Funktion zu ändern: z. B. bessere Dichtung (FKM), Ölstandsüberwachung.</li></ul>
    <h4>Verschleißteile – immer erneuern</h4>
    <ul><li><b>Dichtungen</b> (Alterung, Versprödung schlecht beurteilbar)</li><li><b>Sicherungsringe</b> (können beim Ausbau zu stark aufgeweitet werden)</li><li><b>Zylinderschrauben und Federringe</b> (mögliche bleibende Verformung)</li><li><b>Wälzlager</b> (versteckte Oberflächenfehler, unbekannte Restlebensdauer)</li></ul>
    <p>Normteile sind billig im Vergleich zu einem ungeplanten Ausfall mit Stillstand und erneuter Demontage.</p>
    <h4>Prüfen</h4><p>Teile vor der Sicht- und Maßkontrolle reinigen. Lagersitze mit der <b>Bügelmessschraube</b> messen (Toleranz!), Lager von Hand drehen, Zahnflanken ansehen.</p>`,
    q: ['Nenne die vier Grundmaßnahmen der Instandhaltung mit je einem Beispiel am Getriebe.', 'Welche Teile ersetzt man bei jeder Demontage? Begründe.', 'Womit misst man einen Lagersitz?'] },
  { id: 'montage', icon: '🧱', title: 'Montage und Inbetriebnahme', html: `
    <ul><li>Alle Teile sauber, Verschleißteile neu, Passungen geprüft.</li><li>Lager mit <b>Montagehülse</b> oder <b>Anwärmgerät</b> – Kraft über den Ring mit Festsitz.</li><li>Stirnrad 7: Gewindestange M6 in die Zentrierbohrung DM6 der Ritzelwelle schrauben, Rad mit Scheibe und Mutter <b>aufpressen</b>.</li><li>RWDR mit Montagehülse, Dichtlippe zum Öl, leicht einölen.</li><li>Neue Flachdichtung, Deckel auf die Spannstifte 31 setzen, Schrauben <b>über Kreuz</b> in Stufen mit <b>8,3 Nm</b> anziehen (M6 · 8.8 · leicht geölt, µ ≈ 0,10, Tabellenbuch).</li><li>Spannelement einsetzen, Riemenscheibe aufschieben, Spannschrauben über Kreuz anziehen.</li><li>Verschlussschraube mit neuem Dichtring, Öl nach Typenschild, Ölstand prüfen.</li><li>Freigabe, <b>Probelauf</b>: Geräusch, Temperatur, Dichtheit, Drehzahl prüfen, dokumentieren.</li></ul>
    <p>Die App schreibt den <b>Montageplan</b> mit (Reiter „Plan“).</p>`,
    q: ['Beschreibe die Montage des Stirnrades 7.', 'Warum müssen die Deckelschrauben über Kreuz angezogen werden?', 'Was prüfst du beim Probelauf?'] },
  { id: 'schrauben', icon: '🎚', title: 'Schraubenverbindungen', html: `
    <p>Eine Schraube hält durch ihre <b>Vorspannkraft</b>. Das <b>Anziehmoment</b> M_A erzeugt diese Vorspannung – ein großer Teil des Moments geht aber in Reibung (Gewinde und Kopfauflage).</p>
    <ul><li>Je kleiner die Reibung (geölt), desto mehr Vorspannung bei gleichem Moment → geölt ist M_A kleiner.</li><li>Werte aus dem Tabellenbuch: abhängig von Gewinde, Festigkeitsklasse und Reibwert µ. Für M6 · 8.8 · µ ≈ 0,10 (leicht geölt, Stahl/Gusseisen) laut Arbeitsblatt: <b>M_A ≈ 8,3 Nm</b>.</li><li>Zu hohes Moment → Schraube wird über die Streckgrenze (0,2 %-Dehngrenze) gedehnt und verformt sich bleibend.</li></ul>
    <h4>Anziehreihenfolge</h4><p>Bei Flanschen mit Dichtung <b>über Kreuz</b> von innen nach außen bzw. diagonal gegenüber, in mindestens zwei Durchgängen (z. B. 50 %, dann 100 %).</p>`,
    q: ['Warum ist das Anziehmoment bei geölten Schrauben kleiner?', 'Was passiert, wenn man eine Schraube über die Streckgrenze anzieht?', 'Zeichne eine Anziehreihenfolge für 6 Schrauben.'] },
];
export const PAGE = Object.fromEntries(PAGES.map(p => [p.id, p]));
