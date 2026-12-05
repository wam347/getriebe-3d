# Getriebe 3D – Instandhaltung Stirnradgetriebe

Interaktives 3D-Lernmodell für den Metall-Unterricht (Industriemechaniker, Zerspanungsmechaniker) – mit Schülerkonten,
Szenarien, Quiz und Bestenlisten. Alles läuft offline im Schulnetz. Ein einziger Container: Node.js liefert die Seite aus
und speichert die Daten in SQLite. Aufbau, Lehrer-Ansicht und Konten wie bei **Mainboard 3D**.

## Inhalt
- **3D-Modell des zweistufigen Stirnradgetriebes ST 2-45** (koaxial, i ≈ 10,17) mit allen 38 Positionen der Stückliste
  (Positionsnummern wie im Arbeitsblatt „Instandhaltung Getriebe“, Pos. 1–36, ergänzt um Gewindestift 37 und Einfüllschraube 38),
  Motor mit Rotex-Kupplung, Riemenscheibe mit Spannelement, Ölsumpf mit Schauglas, Typenschild
- **Lage und Außenform wie in der Zusammenbauzeichnung SG 150 (Blatt 1):** Abtrieb links, Trennfuge mit Lagerdeckel und Antrieb rechts,
  schräge Gehäuseoberkante, kegeliger Lagerdeckel, schräger Kammerboden (Ölsumpf an der Trennfuge), Lagerwand mit Kernaussparungen, Füße
- **Ansichten:** ✂ Halbschnitt wie in der Zusammenbauzeichnung (geschlossene, schraffierte Schnittflächen), 👻 Röntgen, ⇔ Explosion (Regler),
  🏷 Positionsnummern, ⟳ Drehen, 🧰 Blick auf die Werkbank
- **Werkstatt:** 25 Werkzeuge, Hilfs- und Prüfmittel. Jedes Teil hat seine Ausbau-Reihenfolge und das passende Werkzeug
  (Sicherungsringzange innen/außen, Abzieher, Stiftzieher, Splinttreiber, Montagehülse, Anwärmgerät, Gewindestange M6 …).
  Falsche Werkzeuge werden abgelehnt – oder beschädigen das Teil (z. B. Hammer auf ein Wälzlager → Lagergeräusch im Probelauf).
  Ausgebaute Teile und Baugruppen landen auf der Werkbank und können dort weiter zerlegt werden.
- **Arbeitssicherheit und Umwelt:** 🔒 Freischalten und sichern (ohne geht nichts), vor dem Öffnen des Gehäuses Öl ablassen,
  🛢 Auffangwanne (sonst läuft das Öl auf die Werkbank → Ölbindemittel), 🥽 PSA vor dem Kaltreiniger
- **Spannelement:** erst die Spannschrauben lösen, dann Riemenscheibe abnehmen, dann Spannelement abziehen – bei der Montage umgekehrt,
  zum Schluss Spannschrauben mit dem Drehmomentschlüssel anziehen
- **Prüfen:** Sichtprüfung, von Hand drehen, Stethoskop und IR-Thermometer im Probelauf, Messschieber, Bügelmessschraube
  (Lagersitze mit Toleranz), Ölprobe. Teile müssen vor der Sicht- und Maßkontrolle gereinigt werden.
- **Verschleißteile** nach Arbeitsblatt (Dichtungen, Sicherungsringe, Schrauben + Federringe, Wälzlager) durch Neuteile ersetzen
- **Montage:** Kreuzfolge und Anziehmoment der 6 Deckelschrauben (Dialog, M6 · 8.8 · 8,3 Nm), Stirnrad 7 mit Gewindestange
  aufpressen, Öl nach Typenschild (CLP 220, 0,35 l), Ölstand im Schauglas
- **Probelauf:** Wellen drehen mit den richtigen Übersetzungen, gemessene Abtriebsdrehzahl, Temperatur, Geräusch (Ton),
  Ölverlust (Pfützen). Befunde je nach Zustand: undicht, Klopfen, Lagergeräusch, Kraftfluss unterbrochen …
- **Demontage- und Montageplan** werden automatisch mitgeschrieben (Lfd. Nr., Arbeitsvorgang, Arbeitsmittel, Bemerkungen) –
  druckbar auf A4 im Format des Arbeitsblatts. Fehlerliste.
- **12 Szenarien:** Getriebe vollständig zerlegen · Montieren und in Betrieb nehmen · Ölwechsel nach Wartungsplan ·
  Ölfleck unter der Riemenscheibe (RWDR) · Getriebe wird zu heiß (überfüllt) · Öl an der Trennfuge (Flachdichtung, Kreuzfolge) ·
  Schläge beim Anlaufen (Rotex-Zahnkranz) · Motor läuft – Riemenscheibe steht (Spannstift abgeschert) ·
  Abtrieb ruckt (Passfeder ausgeschlagen) · Klopfen (Zahnbruch am Ritzel) · Mahlendes Geräusch (Pittings im Lager) ·
  Überraschungsfehler. Jeweils mit Aufgabenliste, 3 Hinweisen, Lösung und Instandhaltungsbericht.
- **⚡ Kraftfluss:** Animation Motor → … → Riemenscheibe mit Art der Verbindung, und „Selbst klicken“ (Antriebswelle 5 → … → Abtriebswelle 3)
- **🧮 Rechner:** Übersetzung und Drehzahl, Drehmoment und Leistung, Zahnradmaße, Passfeder-Flächenpressung,
  Spannstift-Abscherung, Umfangsgeschwindigkeit, Wälzlager- und RWDR-Kurzzeichen entschlüsseln – mit Rechenweg
- **📖 Lexikon** mit 13 Seiten (Aufbau, Kraftfluss, Zahnräder, Welle-Nabe, Normteile, Wälzlager, Dichtungen, Schmierung,
  Sicherheit/Umwelt, Demontage, Instandhaltung DIN 31051, Montage, Schrauben) und Kontrollfragen, druckbar
- **🧠 Quiz** mit 65 Fragen in 8 Themen + gemischt (auch ohne Server im Übungsmodus)
- **📄 Unterlagen:** PDFs/Bilder aus dem Ordner `unterlagen` (z. B. eure Zeichnung und Stückliste) direkt in der App öffnen
- **✅ Lernpfad:** 37 kleine Aufträge in 9 Unterrichtsstufen, werden automatisch abgehakt
- **Konten, Bestenlisten, Teams, Abzeichen (15), Wettkampf- und Prüfungsmodus, Freischalten nach Unterrichtsstand,
  Datensicherung, Lehrer-Konten** – genau wie in Mainboard 3D
- **Zweisprachig:** Deutsch + Englisch, Ukrainisch oder Türkisch (Oberfläche, Bauteile, Werkzeuge, Szenario-Titel)
- **📱 AR** auf iPhone/iPad (Quick Look), Offline-Betrieb über https (Service Worker), Tablet-/Handy-Ansicht

## Start mit Portainer
**Variante A – aus einem Git-Repository**
1. Diesen Ordner in ein GitHub-Repo hochladen (z. B. `getriebe-3d`).
2. Portainer → *Stacks* → *Add stack* → *Repository*.
3. Repository-URL eintragen, *Compose path*: `docker-compose.yml`.
4. Optional unter *Environment variables* `ADMIN_PASSWORD` setzen.
5. *Deploy the stack* → Aufruf: `http://<server-ip>:8094`

**Variante B – direkt auf dem Server**
```bash
docker compose up -d --build
```
Update: Stack neu bauen (*Pull and redeploy* bzw. `docker compose up -d --build`). Die Datenbank liegt im Volume `getriebe3d-data` und bleibt erhalten.

Läuft Mainboard 3D auf demselben Server, stören sich die beiden nicht (eigene Ports, eigene Datenbank, eigene Cookies).

## Erster Start (Lehrkraft)
1. `http://<server-ip>:8094/lehrer.html` öffnen.
2. Mit **`admin`** / **`lehrer`** (oder dem Wert aus `ADMIN_PASSWORD`) anmelden und **sofort das Passwort ändern**.
3. Klasse anlegen, z. B. „IM 10a“, Schuljahr „2026/2027“ → 6-stelliger **Klassencode**.
4. Code an die Tafel. Schüler klicken im 3D-Modell auf **Anmelden / Registrieren**.

Alle weiteren Funktionen der Lehrer-Ansicht (Lehrkräfte, Berechtigte, Teams, Wettkampf, Prüfung mit Bericht und Protokoll der
Arbeitsschritte, CSV, Beamer, Lernpfad, Auswertung, Datensicherung) sind wie in Mainboard 3D.

## Bedienung (Schüler)
1. Unten ein **Werkzeug** wählen (z. B. 🔧 Innensechskantschlüssel).
2. Ein **Bauteil anklicken** → Info-Fenster rechts: **⬆ Ausbauen / ⬇ Einbauen / 🔍 Prüfen / 🧴 Reinigen / ♻ Neuteil**.
   Doppelklick = Aktion mit dem gewählten Werkzeug. Mit einem Prüfmittel (👁 🔄 🩺 🌡 📏 📐 🧪) prüft schon ein Klick.
3. Ist etwas im Weg, sagt die App, welches Teil zuerst ab muss.
4. **▶ Probelauf** in der Werkstatt-Leiste (vorher Sicherung entfernen).
5. **🗒 Plan** zeigt den mitgeschriebenen Demontage-/Montageplan (Drucken).

## Unterrichtsstufen (Freischalten)
| Stufe | Thema | wird frei |
|---|---|---|
| 1 | Aufbau, Zeichnung, Stückliste | 3D-Modell, Lexikon/Quiz Aufbau |
| 2 | Kraftfluss und Getriebeberechnung | Kraftfluss, Rechner, Zahnräder |
| 3 | Welle-Nabe-Verbindungen, Normteile | Lexikon/Quiz WNV |
| 4 | Lager und Dichtungen | Lexikon/Quiz Lager, Dichtungen |
| 5 | Schmierung, Arbeitssicherheit, Umwelt | Szenarien Ölwechsel, Getriebe zu heiß |
| 6 | Demontage | Szenario Zerlegen |
| 7 | Prüfen, Reinigen, Austauschen | Lexikon/Quiz Instandhaltung |
| 8 | Montage und Inbetriebnahme | Szenario Montage, Quiz Montage |
| 9 | Störungen suchen und beheben | alle Störungs-Szenarien, Überraschungsfehler, Mix-Quiz |

Zuordnung in `site/js/stages.js`, Aufträge in `site/js/tasks.js`.

## Inhalte anpassen
| Datei | Inhalt |
|---|---|
| `site/js/data.js` | Stückliste: Benennung, Norm, Werkstoff, Funktion, Aus-/Einbau-Reihenfolge (`deps`), Werkzeuge |
| `site/js/scenarios.js` | Szenarien: Geschichte, Defekte, Aufgaben, Hinweise, Lösung |
| `site/js/lexikon.js` | Lexikon-Seiten |
| `server/quizbank.js` | Quizfragen (danach `node server/make-offline-quiz.js` für den Offline-Modus) |
| `site/js/model.js` | 3D-Geometrie (Maße in mm) |
| `site/data/i18n.json` | Übersetzungen (Schlüssel = deutscher Text), erzeugt mit `tools/make_i18n.py` – Korrekturen durch Muttersprachler gerne direkt eintragen |

**Hinweis zu den Maßen:** Das Modell ist ein Lernmodell, angelehnt an das Arbeitsblatt. Positionsnummern, Normbezeichnungen und
Abläufe folgen dem Arbeitsblatt; einzelne Durchmesser im 3D-Modell sind vereinfacht. Pos. 19/20 (Lager der Antriebswelle),
10, 15, 37 und 38 sind im Arbeitsblatt nicht benannt und wurden sinnvoll ergänzt.

## Datensicherung, Datenschutz, lokal testen
Wie bei Mainboard 3D: tägliche automatische Sicherung im Volume (`backups/`), Download/Einspielen in der Lehrer-Ansicht.
Gespeichert werden nur Vorname, erster Buchstabe des Nachnamens, Klasse, Schuljahr und Ergebnisse; Passwörter mit scrypt.

Lokal ohne Docker (Node.js 22+): `node server/server.js` → `http://localhost:8080`
