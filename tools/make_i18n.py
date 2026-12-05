# Erzeugt site/data/i18n.json: allgemeine Texte aus Mainboard 3D (Konto, Quiz, Bestenliste, Wettkampf)
# + Getriebe-Texte. Schlüssel = deutscher Text (genau so, wie er auf der Seite steht).
import json, glob, os, sys
src = sys.argv[1]; root = sys.argv[2]
old = json.load(open(src))
site = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(root + '/site/js/*.js') + [root + '/site/index.html'])
out = {l: {} for l in ('en', 'uk', 'tr')}
for l in out:
    for k, v in old[l].items():
        if len(k) >= 3 and k in site: out[l][k] = v
T = [
# Bereiche / Leisten
('Werkstatt','Workshop','Майстерня','Atölye'),('Kraftfluss','Power flow','Потік потужності','Güç akışı'),('Rechner','Calculator','Калькулятор','Hesaplayıcı'),
('Unterlagen','Documents','Документи','Belgeler'),('Schnitt','Section','Розріз','Kesit'),('Röntgen','X-ray','Рентген','Röntgen'),('Pos.','Item no.','Поз.','Poz.'),('Namen','Names','Назви','Adlar'),
('Motor','Motor','Двигун','Motor'),('Ansicht','View','Вигляд','Görünüm'),('Ablage','Bench','Стіл','Tezgâh'),
('🔧 Werkstatt','🔧 Workshop','🔧 Майстерня','🔧 Atölye'),('🎓 Aufträge','🎓 Jobs','🎓 Завдання','🎓 Görevler'),('📋 Teile','📋 Parts','📋 Деталі','📋 Parçalar'),
('🗒 Plan','🗒 Plan','🗒 План','🗒 Plan'),('✅ Lernpfad','✅ Learning path','✅ Навчальний шлях','✅ Öğrenme yolu'),
('Werkzeug','Tools','Інструмент','Takım'),('Hilfsmittel','Aids','Допоміжні засоби','Yardımcı malzeme'),('Prüfen','Inspect','Перевірка','Kontrol'),
# Werkstatt-Panel
('🔓 Freischalten & sichern','🔓 Isolate & lock out','🔓 Знеструмити й заблокувати','🔓 Enerjiyi kes ve kilitle'),('🔒 Gesichert','🔒 Locked out','🔒 Заблоковано','🔒 Kilitli'),
('🛢 Auffangwanne','🛢 Drip tray','🛢 Піддон для масла','🛢 Yağ toplama kabı'),('🥽 PSA anlegen','🥽 Put on PPE','🥽 Одягнути ЗІЗ','🥽 KKD giy'),('🥽 PSA angelegt','🥽 PPE on','🥽 ЗІЗ одягнено','🥽 KKD giyildi'),
('▶ Probelauf starten','▶ Start test run','▶ Пробний пуск','▶ Deneme çalıştırması'),('■ Probelauf beenden','■ Stop test run','■ Зупинити пробний пуск','■ Denemeyi bitir'),
('Öl','Oil','Масло','Yağ'),('Zustand','Status','Стан','Durum'),('Übungsstand','Practice setup','Стан для вправ','Alıştırma durumu'),
('🛢 Öl einfüllen …','🛢 Fill oil …','🛢 Залити масло …','🛢 Yağ doldur …'),('⬇ Überschüssiges Öl ablassen','⬇ Drain excess oil','⬇ Злити зайве масло','⬇ Fazla yağı boşalt'),
('⟲ Getriebe komplett','⟲ Gearbox assembled','⟲ Редуктор зібраний','⟲ Dişli kutusu komple'),('⟲ Alles zerlegt','⟲ All disassembled','⟲ Усе розібрано','⟲ Tamamen sökülmüş'),
# Info-Fenster
('⬆ Ausbauen','⬆ Remove','⬆ Демонтувати','⬆ Sök'),('⬇ Einbauen','⬇ Install','⬇ Встановити','⬇ Tak'),('🔍 Prüfen','🔍 Inspect','🔍 Перевірити','🔍 Kontrol et'),
('🧴 Reinigen','🧴 Clean','🧴 Очистити','🧴 Temizle'),('♻ Neuteil','♻ New part','♻ Нова деталь','♻ Yeni parça'),
('eingebaut','installed','встановлено','takılı'),('auf der Werkbank','on the bench','на верстаті','tezgâhta'),('Neuteil','new part','нова деталь','yeni parça'),
('Verschleißteil','wear part','швидкозношувана деталь','aşınma parçası'),('ölverschmiert','oily','в маслі','yağlı'),('beschädigt','damaged','пошкоджено','hasarlı'),('Befund!','Finding!','Дефект!','Bulgu!'),
('Benennung','Designation','Найменування','Adı'),('Norm / Daten','Standard / data','Стандарт / дані','Standart / veri'),('Werkstoff','Material','Матеріал','Malzeme'),('Menge','Quantity','Кількість','Adet'),
('Ausbau mit','Remove with','Демонтаж за допомогою','Sökme aracı'),('Einbau mit','Install with','Монтаж за допомогою','Takma aracı'),
# Plan
('Demontageplan','Disassembly plan','План демонтажу','Sökme planı'),('Montageplan','Assembly plan','План монтажу','Montaj planı'),('Fehler','Mistakes','Помилки','Hatalar'),
('Arbeitsvorgang','Operation','Операція','İşlem'),('Arbeitsmittel','Tools/equipment','Засоби праці','İş araçları'),('Bemerkungen','Remarks','Примітки','Açıklamalar'),
('🖨 Drucken (A4)','🖨 Print (A4)','🖨 Друк (A4)','🖨 Yazdır (A4)'),('✕ Leeren','✕ Clear','✕ Очистити','✕ Temizle'),
# Probelauf
('Das Getriebe läuft','The gearbox is running','Редуктор працює','Dişli kutusu çalışıyor'),('Das Getriebe läuft – aber etwas stimmt nicht','The gearbox is running – but something is wrong','Редуктор працює – але щось не так','Dişli kutusu çalışıyor – ama bir sorun var'),
('✅ Probelauf ohne Befund','✅ Test run without findings','✅ Пробний пуск без зауважень','✅ Deneme sorunsuz'),('⚠ Probelauf mit Befund','⚠ Test run with findings','⚠ Пробний пуск із зауваженнями','⚠ Denemede sorun var'),
('Klicke das nächste Bauteil im Kraftfluss an','Click the next part in the power flow','Клацни наступну деталь у потоці потужності','Güç akışındaki sonraki parçaya tıkla'),
('Zylinderschrauben anziehen','Tighten cap screws','Затягнути гвинти','Cıvataları sık'),('Anziehen','Tighten','Затягнути','Sık'),('Einfüllen','Fill','Залити','Doldur'),('Ölsorte','Oil type','Сорт масла','Yağ türü'),
('Menge in Liter','Amount in litres','Кількість у літрах','Miktar (litre)'),('Anziehmoment M_A in Nm','Tightening torque M_A in Nm','Момент затягування M_A у Н·м','Sıkma torku M_A (Nm)'),
('= Berechnen','= Calculate','= Обчислити','= Hesapla'),('Typenschild','Nameplate','Заводська табличка','Etiket'),
('Instandhaltungsbericht','Maintenance report','Звіт з технічного обслуговування','Bakım raporu'),('Bericht speichern','Save report','Зберегти звіт','Raporu kaydet'),
('Auftrag erfüllt!','Job done!','Завдання виконано!','Görev tamamlandı!'),('Aufgaben','Tasks','Завдання','Görevler'),
('💡 Hinweis','💡 Hint','💡 Підказка','💡 İpucu'),('Lösung zeigen','Show solution','Показати розв’язок','Çözümü göster'),('🗒 Plan ansehen','🗒 View plan','🗒 Переглянути план','🗒 Planı gör'),
('↺ Neu starten','↺ Restart','↺ Почати знову','↺ Yeniden başlat'),('✕ Beenden','✕ Quit','✕ Завершити','✕ Bitir'),
]
PARTS = [
('Gehäuse','Housing','Корпус','Gövde'),('Lagerdeckel','Bearing cover','Кришка підшипника','Yatak kapağı'),('Abtriebswelle','Output shaft','Вихідний вал','Çıkış mili'),
('Ritzelwelle','Pinion shaft','Вал-шестерня','Pinyon mili'),('Antriebswelle','Input shaft','Вхідний вал','Giriş mili'),('Ritzel','Pinion','Шестерня','Pinyon'),
('Stirnrad','Spur gear','Циліндричне зубчасте колесо','Düz dişli'),('Stirnrad (schrägverzahnt)','Helical gear','Косозубе колесо','Helisel dişli'),
('Distanzbuchse (Abtrieb)','Spacer sleeve (output)','Дистанційна втулка (вихід)','Mesafe burcu (çıkış)'),('Distanzbuchse (Antrieb)','Spacer sleeve (input)','Дистанційна втулка (вхід)','Mesafe burcu (giriş)'),
('Rillenkugellager (Festlager)','Deep groove ball bearing (locating)','Радіальний кульковий підшипник (фіксуючий)','Sabit bilyalı rulman (sabit yatak)'),
('Rillenkugellager','Deep groove ball bearing','Радіальний кульковий підшипник','Sabit bilyalı rulman'),
('Rillenkugellager (Ritzelwelle, hinten)','Deep groove ball bearing (pinion shaft, rear)','Кульковий підшипник (вал-шестерня, задній)','Rulman (pinyon mili, arka)'),
('Rillenkugellager (Ritzelwelle, vorne)','Deep groove ball bearing (pinion shaft, front)','Кульковий підшипник (вал-шестерня, передній)','Rulman (pinyon mili, ön)'),
('Rillenkugellager (Antrieb, außen)','Deep groove ball bearing (input, outer)','Кульковий підшипник (вхід, зовнішній)','Rulman (giriş, dış)'),
('Rillenkugellager (Antrieb, innen)','Deep groove ball bearing (input, inner)','Кульковий підшипник (вхід, внутрішній)','Rulman (giriş, iç)'),
('Sicherungsring für Bohrungen','Retaining ring for bores','Стопорне кільце для отворів','Delik segmanı'),('Sicherungsring für Wellen','Retaining ring for shafts','Стопорне кільце для валів','Mil segmanı'),
('Sicherungsring für Wellen (Abtrieb)','Retaining ring for shafts (output)','Стопорне кільце для валів (вихідний вал)','Mil segmanı (çıkış)'),('⚠ 1. Bereich absichern','⚠ 1. Secure the area','⚠ 1. Огородити зону','⚠ 1. Alanı güvenceye al'),('🧂 2. Mit Bindemittel aufnehmen','🧂 2. Absorb with binder','🧂 2. Зібрати сорбентом','🧂 2. Emici ile topla'),('🗑 3. Fachgerecht entsorgen','🗑 3. Dispose of properly','🗑 3. Утилізувати належним чином','🗑 3. Usulüne uygun bertaraf et'),
('Radialwellendichtring (Abtrieb)','Radial shaft seal (output)','Манжета вала (вихід)','Mil keçesi (çıkış)'),('Radialwellendichtring (Antrieb)','Radial shaft seal (input)','Манжета вала (вхід)','Mil keçesi (giriş)'),
('Flachdichtung','Flat gasket','Плоска прокладка','Düz conta'),('Passscheibe','Shim washer','Регулювальна шайба','Ayar pulu'),
('Passfeder (Stirnrad 7)','Parallel key (gear 7)','Призматична шпонка (колесо 7)','Kama (dişli 7)'),('Passfeder (Kupplung)','Parallel key (coupling)','Призматична шпонка (муфта)','Kama (kaplin)'),
('Passfeder (Stirnrad 8)','Parallel key (gear 8)','Призматична шпонка (колесо 8)','Kama (dişli 8)'),('Zylinderschraube (6×)','Socket head cap screw (6×)','Гвинт з циліндричною головкою (6×)','Alyan cıvata (6×)'),
('Federring (6×)','Spring washer (6×)','Пружинна шайба (6×)','Yaylı rondela (6×)'),('Spannstift','Spring pin','Пружинний штифт','Yaylı pim'),('Spannstift (2×)','Spring pin (2×)','Пружинний штифт (2×)','Yaylı pim (2×)'),
('Verschlussschraube (Ölablass)','Plug screw (oil drain)','Пробка (злив масла)','Tapa (yağ boşaltma)'),('Dichtring','Sealing ring','Ущільнювальне кільце','Sızdırmazlık halkası'),
('Rotex-Kupplung (Nabe mit Zahnkranz)','Rotex coupling (hub with spider)','Муфта Rotex (маточина із зірочкою)','Rotex kaplin (göbek ve yıldız)'),('Riemenscheibe','V-belt pulley','Шків','Kasnak'),
('Spannelement','Locking assembly','Затискний елемент','Sıkma elemanı'),('Gewindestift','Set screw','Установочний гвинт','Setskur'),('Einfüll- und Entlüftungsschraube','Filler and breather plug','Заливна пробка із сапуном','Doldurma ve havalandırma tapası'),
]
TOOLS = [
('Hand','Hand','Рука','El'),('Innensechskantschlüssel','Hex key','Шестигранний ключ','Alyan anahtarı'),('Ring-/Maulschlüssel','Ring/open-end spanner','Накидний/ріжковий ключ','Yıldız/açık ağız anahtar'),
('Drehmomentschlüssel','Torque wrench','Динамометричний ключ','Tork anahtarı'),('Sicherungsringzange außen','External circlip pliers','Знімач стопорних кілець (зовнішніх)','Dış segman pensesi'),
('Sicherungsringzange innen','Internal circlip pliers','Знімач стопорних кілець (внутрішніх)','İç segman pensesi'),('Abzieher','Puller','Знімач','Çektirme'),
('Stiftzieher (Ausziehvorrichtung)','Slide hammer puller','Зворотний молоток','Kayar çekiç çektirme'),('Splinttreiber + Hammer','Pin punch + hammer','Вибивач + молоток','Pim zımbası + çekiç'),
('Kunststoffhammer','Plastic mallet','Пластиковий молоток','Plastik çekiç'),('Presse mit Dorn','Press with mandrel','Прес з оправкою','Pres ve mandrel'),
('Montagehülse / Einpresswerkzeug','Fitting sleeve','Монтажна втулка','Montaj burcu'),('Induktions-Anwärmgerät','Induction heater','Індукційний нагрівач','İndüksiyonlu ısıtıcı'),
('Gewindestange M6 + Scheibe + Mutter','Threaded rod M6 + washer + nut','Різьбова шпилька M6 + шайба + гайка','M6 dişli çubuk + pul + somun'),('Schraubendreher / Hebel','Screwdriver / lever','Викрутка / важіль','Tornavida / levye'),
('Dichtungsschaber','Gasket scraper','Шкребок для прокладок','Conta kazıyıcı'),('Kaltreiniger + Pinsel','Cold cleaner + brush','Холодний очисник + пензель','Soğuk temizleyici + fırça'),
('Ölbindemittel','Oil absorbent','Сорбент для масла','Yağ emici'),('Sichtprüfung','Visual inspection','Візуальний огляд','Gözle kontrol'),('Von Hand drehen','Turn by hand','Провернути рукою','Elle çevir'),
('Stethoskop','Stethoscope','Стетоскоп','Stetoskop'),('IR-Thermometer','IR thermometer','ІЧ-термометр','Kızılötesi termometre'),('Messschieber','Vernier caliper','Штангенциркуль','Kumpas'),
('Bügelmessschraube','Micrometer','Мікрометр','Mikrometre'),('Ölprobe','Oil sample','Проба масла','Yağ numunesi'),
]
SCEN = [
('Getriebe vollständig zerlegen','Fully disassemble the gearbox','Повністю розібрати редуктор','Dişli kutusunu tamamen sök'),
('Getriebe montieren und in Betrieb nehmen','Assemble and commission the gearbox','Зібрати редуктор і ввести в експлуатацію','Dişli kutusunu monte et ve devreye al'),
('Ölwechsel nach Wartungsplan','Oil change per maintenance plan','Заміна масла за планом ТО','Bakım planına göre yağ değişimi'),
('Ölfleck unter der Riemenscheibe','Oil stain under the pulley','Масляна пляма під шківом','Kasnağın altında yağ lekesi'),
('Getriebe wird zu heiß','Gearbox runs too hot','Редуктор перегрівається','Dişli kutusu çok ısınıyor'),('Öl an der Trennfuge','Oil at the joint','Масло на роз’ємі','Ayırma yüzeyinde yağ'),
('Schläge beim Anlaufen','Knocks on start-up','Удари під час пуску','Kalkışta darbeler'),('Motor läuft – Riemenscheibe steht','Motor runs – pulley stands still','Двигун працює – шків стоїть','Motor çalışıyor – kasnak duruyor'),
('Abtrieb ruckt und klackt','Output jerks and clicks','Вихід смикається і клацає','Çıkış sarsılıyor ve tıkırdıyor'),('Klopfen im Takt der Antriebswelle','Knocking in step with the input shaft','Стук у такт вхідного вала','Giriş mili ritminde vuruntu'),
('Mahlendes Geräusch','Grinding noise','Скреготливий шум','Öğütme sesi'),('Überraschungsfehler','Mystery fault','Несподівана несправність','Sürpriz arıza'),
]
LEX = [('Aufbau des Getriebes','Design of the gearbox','Будова редуктора','Dişli kutusunun yapısı'),('Zahnräder und Übersetzung','Gears and ratio','Зубчасті колеса і передаточне число','Dişliler ve çevrim oranı'),
('Welle-Nabe-Verbindungen','Shaft-hub connections','З’єднання вал–маточина','Mil-göbek bağlantıları'),('Normteile','Standard parts','Стандартні деталі','Standart parçalar'),
('Wälzlager und Lagerung','Rolling bearings','Підшипники кочення','Rulmanlar ve yataklama'),('Dichtungen','Seals','Ущільнення','Contalar ve keçeler'),('Schmierung','Lubrication','Змащування','Yağlama'),
('Arbeitssicherheit und Umweltschutz','Safety and environment','Охорона праці та довкілля','İş güvenliği ve çevre'),('Demontage','Disassembly','Демонтаж','Sökme'),
('Instandhaltung (DIN 31051)','Maintenance (DIN 31051)','Технічне обслуговування (DIN 31051)','Bakım (DIN 31051)'),('Montage und Inbetriebnahme','Assembly and commissioning','Монтаж і введення в експлуатацію','Montaj ve devreye alma'),
('Schraubenverbindungen','Bolted joints','Різьбові з’єднання','Cıvata bağlantıları'),('Kontrollfragen','Review questions','Контрольні питання','Kontrol soruları')]
for de, en, uk, tr in T + PARTS + TOOLS + SCEN + LEX:
    out['en'][de] = en; out['uk'][de] = uk; out['tr'][de] = tr
import re
for l in out:
    for k, v in list(out[l].items()):
        m = re.match(r'^([^\w\s(„"]+)\s+', k)
        if m and v.startswith(m.group(1)): out[l][k] = v[len(m.group(0)):] if v[len(m.group(1)):len(m.group(0))].strip() == '' else v
os.makedirs(root + '/site/data', exist_ok=True)
json.dump(out, open(root + '/site/data/i18n.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print({l: len(v) for l, v in out.items()})
