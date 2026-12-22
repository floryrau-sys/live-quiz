# Live-Quiz

Eigenes Live-Quiz für den Unterricht (wie ein Klassen-Quizspiel). Lehrkraft öffnet `…/#lehrer` am Beamer, wählt ein Quiz, Schüler scannen den QR-Code und spielen mit Spitznamen am iPad mit. Kein Konto, nichts wird gespeichert. Echtzeit über öffentliche MQTT-Server (shiftr.io, HiveMQ, EMQX).

## Neues Quiz anlegen
1. Datei `quizze/<id>.json` anlegen:
```json
{"titel":"Mein Quiz","fach":"Fach · Klasse","fragen":[
 {"t":"mc","q":"Frage?","a":["A","B","C","D"],"ok":0},
 {"t":"tf","q":"Aussage.","ok":true},
 {"t":"multi","q":"Frage? (mehrere richtig)","a":["A","B","C","D"],"ok":[0,2]},
 {"t":"order","q":"Ordne!","a":["erstens","zweitens","drittens","viertens"]},
 {"t":"num","q":"Schätze!","ok":7,"min":0,"max":20,"step":1,"unit":"Liter","tol":5}
]}
```
`ok` zählt ab 0. Bei `order` stehen die Antworten in der richtigen Reihenfolge (werden beim Spielen gemischt). Die Schüler ziehen die Karten am iPad mit dem Finger (oder ▲▼) in die Reihenfolge und schicken ab; jede richtige Stelle gibt anteilig Punkte. Optional bei `order`: `w` = Werte zur Auflösung in derselben Reihenfolge (z. B. `["4.806 m","3.798 m"]`), `oben`/`unten` = Beschriftung über und unter der Liste (z. B. `"am höchsten"`/`"am niedrigsten"`). Der Beamer zeigt bei der Auflösung die richtige Reihenfolge mit Werten und wie viel Prozent jede Stelle richtig hatten. Geo-Reihenfolgen (Berge, Flüsse, Seen, Inseln, Länder, Städte von Nord nach Süd …) stecken mit `"thema":"Reihenfolge"` in den Europa-, Afrika-, Amerika- und Welt-Quizzen und gesammelt in `geo-reihenfolge`.

`zu` (Zuordnen): `{"t":"zu","q":"Ordne die Länder dem richtigen Kontinent zu!","k":["Europa","Afrika"],"a":["Polen","Kenia"],"ok":[0,1]}` – `k` = Kästen (bis 6), `a` = Begriffe, `ok` = Kasten-Nummer je Begriff (ab 0). Am iPad Begriff antippen, dann Kasten; jeder richtig zugeordnete Begriff gibt anteilig Punkte. Der Beamer zeigt bei der Auflösung die Kästen mit den richtigen Begriffen und wie viel Prozent jeden Begriff richtig hatten. Geo-Zuordnungen (Länder/Berge/Flüsse/Städte → Kontinent, Meere/Inseln → Ozean, Flüsse → Meer) stecken mit `"thema":"Zuordnen"` in den Europa-, Afrika-, Amerika- und Welt-Quizzen und gesammelt in `geo-zuordnen`. `tol` = ab dieser Abweichung 0 Punkte.
2. Eintrag in `quizze/liste.json` ergänzen.

## Spielmodi und Extras (Lehrer stellt vor dem Start ein)
- **Jeder für sich** oder **Team** mit 2, 3 oder 4 Crews (Crews werden automatisch gleich groß verteilt, Crew-Wertung = Durchschnitt).
- **Joker** (je einmal pro Spiel): 50:50 (nur bei Auswahlfragen), Doppelt oder nichts, Freeze (alle anderen 3 s gesperrt), Enthalten (Frage aussetzen, 0 Punkte, keine Minuspunkte durch Wette oder Doppelt).
- **Zeit**: 10/20/30 s oder 1/2/3 Min. Jede Frage kann mit `"zeit":180` (Sekunden) eine eigene Zeit haben. Haben alle abgegeben, wird sofort aufgelöst. iPads, die seit 16 s nichts mehr gesendet haben (gesperrt, WLAN weg, Seite zu), zählen dabei nicht mit.
- **⚡ Bonus-Blitz** (Schalter, Standard an): Wer abgegeben hat, bekommt am iPad schnelle Zusatzfragen, solange die anderen noch überlegen (ab 5 s Restzeit): Rekorde (höchster Berg, größter See …), ⚔️ Rekord-Duelle (Was ist länger/höher/größer?), Hauptstädte; bei Natur und Technik auch Mobilitäts-Fragen, bei Mathe Kopfrechnen. Rekorde und Hauptstädte werden eingetippt (+30, Groß/klein, Umlaute und kleine Tippfehler egal, Aliasse wie „Everest“ zählen); „Auswahl zeigen“ als Notlösung (+10); Duelle anklicken (+20), Kopfrechnen +20. Nach jeder Antwort steht kurz die Lösung da.
- **Bonus-Blitz-Extras**: 📍 Karten-Bonus bei Geo und Natur und Technik (Ort antippen: bis 150 km +30, 400 km +20, 800 km +10; Orte in `BXMAP`/`BXMAPM`). 🔁 Fehler-Wiederholung: Auswahl- und Begriffsfragen, die jemand falsch hatte, kommen im Blitz nochmal (+20, Reihenfolge neu gemischt). ⚡ Blitz-König: wer die meisten Bonuspunkte hat, bekommt bei der Siegerehrung +100 und wird am Beamer genannt.
- **Kartenfragen**: Nach dem Abschicken kann man mit „📍 Nadel nochmal ändern“ neu setzen, solange die Frage läuft (gewertet wird die letzte Nadel). Fragen-Pools: `BXREK`, `BXMOB`, `BXDU`, `BXDUM` in index.html.
- **Rangliste**: alle Spieler (1–3 Spalten), ▲/▼ mit Sprüchen, 🔥 ab 3 richtigen in Folge, 👑 Champion ab 3 Runden auf Platz 1.
- **Wettrunden**: vor 1 Frage (ab 14 Fragen: 2) setzen alle 0, 25, 50 oder 100 % ihrer Punkte.
- **Avatare**: 48 Bilder in img/av/0.jpg bis 47.jpg (Google Flow). Mehr Avatare: Dateien ergänzen und `AVN` in index.html erhöhen.

## Kartenfragen: Flächen und Linien
- `"punkt":[lat,lon]` oder `"punkte":[[lat,lon],...]` mit `"r":km` = Gebiet (Meer, Insel, Gebirge). Wer innerhalb des Kreises tippt, bekommt volle Punkte; `tol` = Abstand außerhalb, ab dem es 0 Punkte gibt.
- `"linie":[[lat,lon],...]` = eigene Linie (Kanal, Fluss, der nicht in lib/karte.json ist, z. B. Saale, Main).
- Karten: europa, welt, deutschland, afrika, asien, amerika.

## Mathe-Fragearten
- `calc`: Ergebnis eintippen. `{"t":"calc","q":"…","ok":17,"unit":"cm","tol":0.1}`. Richtig = volle Punkte, je schneller desto mehr. Lösung + die 3 Schnellsten am Beamer.
- `kp`: Punkt im Koordinatensystem antippen. `{"t":"kp","q":"…","ziel":[2,-3],"f":"(x-2)^2-3","achsen":[-8,8,-8,8],"tol":3}` (`f` optional, auch Liste; `pk`:[[x,y,"A"]] zeigt gelbe Punkte).
- `graph`: Gerade oder Parabel mit Reglern einstellen. `{"t":"graph","typ":"lin","ok":{"m":2,"b":-1}}` bzw. `"typ":"quad","ok":{"a":1,"d":2,"e":-3}` (y = a(x−d)² + e).
- Zufallszahlen: `"vars":{"a":[2,9,1],"b":[-5,5,1,"nz"],"c":"a*b"}`, `"bed":"a!=b"`. Im Text `{a}`, Rechenwerte mit `"=a*b"`. Jedes Spiel neue Zahlen.


## Neu (11.12. abends)
- `winkel`: Winkel einstellen (Zeiger ziehen). `{"t":"winkel","q":"…","ok":35,"tol":15,"anzeige":false,"skala":false}`. `anzeige:true` zeigt den eingestellten Wert (für berechnete Winkel), sonst nur schätzen.
- `baum`: zweistufiges Baumdiagramm ausfüllen. `{"t":"baum","l":["rot","blau"],"okS":["3/5",…6],"ok":[0.6,…6],"gegeben":[0,1]}`. Reihenfolge der 6 Äste: 1. Stufe oben/unten, dann oben-oben, oben-unten, unten-oben, unten-unten. Eingabe als 3/5, 0,6 oder 60 %.
- `graph` mit `"typ":"sin"`: y = a·sin(b·x), x in Grad; Achsen z. B. `[-15,375,-3.5,3.5,30,1]` (5./6. Wert = Rasterabstand).
- `mc`/`tf` mit `"bild":"kegel"` zeigt ein Körpernetz (wuerfel, wuerfel2, wuerfel3, falsch1–3, quader, pyramide, tetraeder, prisma, zylinder, kegel).
- `mc` mit `"karte":"europa","zeig":{"punkt":[…]}` (oder punkte/r/fluss/linie): umgekehrte Kartenfrage, das Gebiet blinkt. Erzeugt mit umgekehrt.py (nach make.py/afrika.py/amerika.py laufen lassen).
- **Boss-Finale** (Schalter beim Start): die letzten 2–3 Fragen spielt die Klasse gemeinsam gegen einen Drachen (Lebenspunkte = Spieler × Fragen × 450). Jede richtige Antwort macht Schaden; besiegt = +300 für alle.
- Rangliste: Schalter „alle / Top 10“ (beim Start und auf der Rangliste). Karten-Auflösung animiert. Rangliste kommt nach 3 s.
- Startseite: Auswahl in Schritten Fach → Klasse → Quiz. Fach und Klasse kommen aus `fach` in liste.json („Geographie · Klasse 10“). Einstellungen erscheinen erst, wenn ein Quiz gewählt ist.

## Extras (Schalter auf der Startseite)
- **⏩ Automatisch weiter** (Standard: an): Auf der Rangliste (und in der Blitz-Wiederholung) zählt der Beamer groß 3, 2, 1 runter und startet dann die nächste Frage bzw. die Siegerehrung. „⏸ Anhalten“ oben stoppt den Countdown für diese Frage, dann wie gewohnt mit „Nächste Frage“.
- **Joker** (je 1× pro Spiel): 50:50 (Auswahl), Doppelt oder nichts, Enthalten, Zoom-Joker (Karte springt in die Region), Heiß/Kalt (nach dem Setzen des Punktes, man darf dann noch verschieben), Zweiter Versuch (Rechnen).
- **⚔️ Angriffe + Schild** (je 1× pro Spiel; Freeze und Karte drehen kommen auch über Glücksrad, Serien-Belohnung oder Wiederholungsrunde nicht zurück): Freeze (alle 3 s), Nebel (5 s unscharf), Karte drehen (5 s auf dem Kopf), Herausfordern (wer bei der Frage mehr Punkte holt, bekommt bis zu 200 vom anderen). Angriffe treffen den Spieler direkt vor einem in der Rangliste (der Erste trifft den Zweiten). 🛡️ Schild: für 3 richtige in Folge oder vom Glücksrad; wehrt den nächsten Angriff ab.
- **📻 Crew-Funk** (Team-Modus, 1× pro Spiel): kurzer Tipp an die eigene Crew (Norden!, A!, Größer! …).
- **🎯 Klassen-Ziel**: haben mindestens 80 % Punkte geholt, gibt es +100 für alle.
- **🃏 Lehrer-Joker** (Standard an, nur Klassen-Quiz): Oben in der Leiste (bei der Frage, der Auflösung und der Rangliste) gibt es den Knopf „🃏 Lehrer-Joker“. Ein Klick, und die nächste Frage zählt doppelt: große Ansage mit Sound am Beamer und auf allen iPads, vor der Frage nochmal ein 2×-Bildschirm. Trifft er eine 3×-Frage, zählt sie 6×. Beliebig oft, aber höchstens einmal pro Frage; nicht bei der letzten Frage und nicht im Boss-Finale.
- **🎡 Glücksrad**: vor jeder 4. Frage dreht ein zufälliger Schüler (Schild, +300, +150, Joker zurück, −100, +100 für alle).
- **💰 Kopfgeld**: wer 3 Fragen lang vorne ist, bekommt ein Kopfgeld; wer ihn überholt, bekommt +300.
- **🥊 Playoff der Letzten 3** (Schalter, Standard an, ab 6 Spielern, nur „Jeder für sich“): vor der Siegerehrung spielen die letzten 3 der Rangliste 3 Blitzfragen (12 s, richtig = 100 bis 150 Punkte je nach Tempo, Sieger +200). Fragen: noch nicht gespielte Auswahl-/Richtig-Falsch-Fragen des Quiz, sonst Bonus-Blitz-Fragen. Alle anderen feuern am iPad an (📣 zählt am Beamer mit).
- **📊 Auswertung** (nach der Siegerehrung): alle Fragen sortiert nach Fehlerquote, mit Knopf „Die 5 schwersten nochmal“ (Wiederholungsrunde).

## 💡 Brainstorming (eigener Bereich)

Auf der Startseite oben den Reiter **💡 Brainstorming** wählen, Frage oder Thema eintippen und die Sortierart wählen:

- **🧩 Frei sammeln**: Alle Ideen landen auf einer Wand.
- **⚖️ Pro / Contra**: Schüler wählen beim Senden Pro oder Contra. Mit ⇄ schiebst du eine Karte auf die andere Seite.
- **🏆 Nach Wichtigkeit**: Erst sammeln, dann vergibt jeder Schüler 3 Punkte. Die Wand sortiert sich nach Stimmen.

Schüler treten wie beim Quiz per QR-Code oder PIN mit Spitznamen bei (max. 10 Ideen, je 100 Zeichen). Jede Idee landet zuerst rechts in **Warten auf Freigabe**. Erst mit ✓ erscheint sie an der Wand, ✕ verwirft sie. „Alle freigeben“ geht auch. Freigegebene Karten lassen sich mit 🗑 wieder entfernen.

**🗳️ Abstimmen starten** geht in jedem Modus: Jeder Schüler hat 3 Punkte (antippen = Punkt setzen, nochmal antippen = zurücknehmen). **📋 Text kopieren** legt das Ergebnis als Liste in die Zwischenablage, z. B. für ein Tafelbild oder Arbeitsblatt. Gespeichert wird nichts.

## ✋ Melden & Fragen an den Lehrer

Schüler haben unten links auf dem iPad den Knopf **✋ Frage**. Damit können sie sich melden (die Hand bleibt oben, bis du sie runternimmst oder antwortest) oder dir eine kurze Frage schreiben (max. 200 Zeichen). Am Beamer erscheint nur „✋ Mia meldet sich“ bzw. „💬 Neue Frage von Mia“, der Text nicht. Unten rechts öffnet **💬 Fragen** dein Postfach: Dort liest du die Fragen und antwortest privat an den jeweiligen Schüler. Im Brainstorming ist das immer an, im Quiz per Knopf **✋ Melden & Fragen** (auch im Postfach ein-/ausschaltbar). Gespeichert wird nichts.

## 📱 Fernbedienung (bei AirPlay)

Wenn dein iPad per AirPlay am Beamer hängt, sieht die Klasse alles, was du siehst. Dann so: Das **Beamer-Gerät** (z. B. ein zweites Schul-iPad oder der Beamer-PC) öffnet die Lehrer-Seite und startet Quiz oder Brainstorming. Unten rechts auf **📱 Fernbedienung** tippen und den Code mit **deinem eigenen** iPad oder Handy scannen (AirPlay solange kurz pausieren). Ab dann:

- Freigeben/Ablehnen der Ideen, Abstimmung starten, Meldungen und Fragen samt Antworten laufen nur noch auf deinem Gerät.
- Der Beamer zeigt nur die Wand bzw. das Quiz, ohne Warteschlange und ohne Fragen-Postfach.
- Im Quiz steuerst du mit **▶ Weiter** von deinem Gerät aus.
- Der Code gilt nur für ein Gerät. „📱 Fernbedienung aktiv · trennen“ hebt die Kopplung auf.

## 🧱 Punkte-Wand (Teams gegeneinander)

Quiz wählen, unter **Spielform** auf **🧱 Punkte-Wand** tippen, Zeit pro Frage wählen, Spiel eröffnen. Je 2 Schüler teilen sich ein iPad und geben einen Teamnamen ein. Mit „Los geht's“ werden die iPads paarweise gegeneinander gelost (bei ungerader Zahl spielt ein Spiel zu dritt). Später dazugekommene Teams teilst du mit „➕ neue Teams einteilen“ ein.

- Jedes Spiel läuft direkt auf den iPads: oben bis zu 5 Kategorien, darunter 100–500 Punkte. Kategorien kommen automatisch aus dem Quiz: bei Topographie aus dem Thema (Flüsse, Inseln, Städte …), sonst aus dem Fragetyp (Rechnen, Graphen, Begriffe …).
- Das Team, das dran ist, wählt ein Feld. Beide Teams beantworten die Frage. Richtig = volle Punkte, das andere Team kann mit halben Punkten klauen. 2 versteckte ⭐ Joker-Felder zählen doppelt. Dann ist das andere Team dran.
- Am Beamer siehst du alle Spiele mit Punktestand und Fortschritt, rechts die Team-Rangliste. **🏁 Siegerehrung** beendet alle Spiele.

## ⚡ Einstieg & Abschluss (eigener Bereich)

Reiter **⚡ Einstieg & Abschluss** auf der Startseite, dann eine Methode wählen:

- **🔁 Blitz-Wiederholung:** Quiz wählen, 5 zufällige Fragen ohne Rangliste und ohne Extras. Nach jeder Frage zeigt der Beamer, wie viel Prozent der Klasse richtig lag, am Ende die Auswertung (mit „Die schwersten nochmal“). Schüler sehen am Ende, wie viele sie richtig hatten.
- **☁️ Wortwolke:** Frage eintippen, jeder schickt bis zu 3 Begriffe. Gleiche Begriffe (auch anders geschrieben) werden größer. Optional erst nach Freigabe.
- **🚪 Exit-Ticket:** 4 Vorlagen (📝 Rückblick mit 3 Satzanfängen, 💬 Offene Fragen, ✅ Verstanden?, 🧠 Wissensfrage zum Ankreuzen), Stundenziel oben, Schüler können ein eigenes Ziel ergänzen, alle Texte änderbar. Jeder Schüler schätzt sich in 4 Stufen ein (Noch am Anfang / Auf dem Weg / Fast geschafft / Geschafft) und schickt sein Ticket als Papierflieger ab. Der Beamer zeigt eine gemalte **Bildwelt** ohne Namen (Bilder aus Google Flow in img/exit/): 🚀 Raketen (je sicherer, desto höher), 🌱 Bäume (Keimling bis Baum mit Früchten), ⛰️ Bergsteiger (bis zum Gipfel), 🎯 Pfeile auf der Zielscheibe. Figur antippen = Antworten mit Namen (‹ › blättern, ✕ ausblenden). „📊 Auswertung“: 4 Spalten mit Balken oder 👁 Namen, Hinweise (wer nochmal Erklärung braucht) und bei der Wissensfrage die Verteilung. „📋 Text kopieren“ gibt alles als Liste. Mit 📱 Fernbedienung bleiben die Antworten nur auf deinem Gerät.
- **🎯 Feedback-Radar (Präsentationen bewerten):** zwei Formen. 🎯 **Zielscheibe:** Kriterien antippen (z. B. verständlich, gut gegliedert, frei vorgetragen, anschaulich, Blickkontakt …) oder eigene dazuschreiben (2 bis 8), jeder vergibt 1 bis 5 Punkte, jedes Kriterium ist ein Stück der Scheibe, gute Werte landen in der Mitte, ◆ = Durchschnitt, rechts Ø und Verteilung. 📈 **Gegensatz-Profil:** Paare wie „leise – laut“ (2 bis 10, eigene mit Strich eingeben), −3 bis +3, Durchschnitt als Linie. Auswahl und eigene Kriterien merkt sich das Gerät. Ergebnis startet verdeckt (abschaltbar) → „👁 Aufdecken“ mit Animation, „⏹ Abgabe beenden“, „▶ Nächste Präsentation“ (Name wird hochgezählt, z. B. Gruppe 2), „📋 Text kopieren“ gibt alle Runden mit Durchschnitten. Anonym, auch über die 📱 Fernbedienung steuerbar.
- **🗂 Kartenabfrage:** Frage stellen, jeder schickt 1 bis 5 Notizzettel (einstellbar, ohne Namen, „Zurückziehen“ möglich). Am Beamer landen die Zettel oben, du legst mit „＋ Überschrift“ farbige Spalten an (oder bereitest sie vorher vor) und ziehst die Zettel mit Finger oder Maus hinein, auch umsortieren. ✕ nimmt einen Zettel weg, „⏹ Einreichen beenden“, „↩ Alle zurück“, „📋 Text kopieren“ gibt die Spalten als Liste.
- **🎟 Entry-Ticket (Stundenstart):** Frage aus der Sammlung (7 Kategorien: Rückblick, Neues Thema, Wie geht's?, Kennenlernen, Was wäre, wenn …, Entweder-oder, Nachdenken) antippen, 🎲 zufällig ziehen oder ✍️ eigene Frage schreiben. Antwortarten: ✍️ Text (bunte Tickets), ☁️ Ein Wort (Wortwolke), ⚖️ A oder B (Balken mit %), 📏 Skala 0–10 (Punkte + Durchschnitt), 😊 Stimmung (Emoji-Balken). Antworten werden verdeckt gesammelt („N Tickets eingelöst“) und mit „👁 Aufdecken“ animiert gezeigt. ⏳ Denkzeit (20 s / 30 s / 1 Min, sperrt die iPads mit Countdown), ⏹ Stopp, 🎲 Zufall, ▶ Nächste Frage, 📋 Text kopieren mit allen Fragen. Anonym, Fernbedienung kann Aufdecken/Stopp/Zufall.
- **👥 Räume (Think – Pair – Share):** Frage eintippen, 2 bis 6 Gruppenräume wählen. Schritt 1 Allein: Alle schreiben gleichzeitig bis zu 3 Punkte, am Beamer hat jeder eine Kachel (⏳ → ✋, ohne Namen) und „x von y haben geantwortet“. „🚪 Räume öffnen“ verteilt alle zufällig auf die Räume (Nachzügler in den kleinsten). Am iPad: Raumnummer, wer drin ist (Ampelpunkt), die Ideen der Gruppe, gemeinsame „3 wichtigsten Punkte“ (jeder kann speichern und ändern) und „Ich bin fertig“. Am Beamer Raumkarten mit Ampelpunkten und „Ergebnis ist da“. Auf der 📱 Fernbedienung jeden Raum aufklappen und mitlesen (ohne Fernbedienung: „👁 Mit Namen zeigen“). „🗣 Alle zusammen“ zeigt die Ergebnisse aller Räume nebeneinander, „◀ Zurück“ geht einen Schritt zurück, „📋 Text kopieren“ gibt Räume, Ergebnisse und Ideen als Liste.

## 🎬 Video für die Klasse

Reiter „🎬 Video“ auf der Lehrerseite. YouTube-Video ohne Ablenkung (keine Vorschläge, keine Kommentare, kein Wegklicken), eigene Steuerung.

- **✂ Ausschnitt:** Start/Ende als m:ss oder beim Abspielen „Jetzt“ tippen. „Im Ausschnitt halten“ (Spulen bleibt drin), „🔁 Ausschnitt wiederholen“ (Schleife, braucht Ende).
- **📍 Marken:** Hinweis blendet sich an einer Stelle ein („Achte hier auf …“). 👥 = Klasse sieht ihn, sonst nur die Lehreransicht.
- **❓ Fragen im Video:** Multiple Choice (auch mehrere richtig), Wahr/Falsch, Zuordnen, Text (mehrere richtige Antworten mit | trennen, leer = offen). Pro Frage ⏸ Video wartet (Weiterspielen und Vorspulen gesperrt, bis geantwortet) oder ▶ läuft weiter. Die Frage erscheint neben dem Video, auch im Vollbild. Sofort richtig/falsch, am Ende „x von y richtig“.
- **📡 Live mit PIN** (Teilen-Reiter): Link `#video-<daten>~<PIN>`, Schüler geben Spitznamen ein, der Beamer zeigt pro Frage % richtig (antippen = alle Antworten) und pro Schüler Punkte. Namen ausblenden, Ergebnisse kopieren. Ohne PIN = Selbstkontrolle.
- **📝 Auftrag** über dem Video, bis 500 Zeichen. Bis 8 Videos pro Reihe, „Der Reihe nach“: nächstes erst nach dem vorigen.
- **⚙ Einstellungen:** Titel ausblenden, Tempo 0,25×–2× für die Klasse, Untertitel Deutsch/Englisch/aus.
- **🔗 Teilen:** Link + QR (`#video-<daten>`), alles steckt im Link, nichts wird gespeichert. „Am Beamer zeigen“ = Lehreransicht mit allen Marken (`!` am Ende). ⭐ Meine Videos speichert Reihen nur im Browser.
- Schüler: YouTube lädt erst nach Tipp auf ▶ (youtube-nocookie). Notizen bleiben nur auf dem Gerät, mit ⏱ Zeitstempel und 📋 Kopieren.
- **🚦 Verstanden-Ampel:** 🟢 / 🟡 / 🔴, jederzeit änderbar, am Beamer anonym als Balken.

## 🔥 Streak-Flammen

Schalter bei den Extras (Standard: an), nur im Klassen-Quiz. Wie bei Snapchat: Ab 3 richtigen Antworten in Folge brennt neben dem Namen eine Flamme mit Zähler (z. B. **4🔥**), in der Rangliste am Beamer und oben am iPad. Bonus pro Frage: +50 bei 3 in Folge, +100 bei 4, +150 ab 5 (zählt nicht dreifach). Eine falsche Antwort oder „Zu spät“ löscht die Flamme (💨 „Flamme aus!“), „Enthalten“ nicht. Bei 2 in Folge zeigt das iPad: „Noch 1 richtige, dann brennt deine Flamme!“

## 🎁 Serien-Belohnung

Schalter bei den Extras (Standard: an). Wer 5 Fragen in Folge richtig hat (auch 10, 15 …), bekommt zufällig: ⚡ Turbo (nächste Frage zählt doppelt), 💎 +250 Punkte oder 🔄 einen verbrauchten Joker zurück. Der Schüler sieht es auf dem iPad, der Beamer meldet es im Ticker.

## 🧩 Team-Puzzle

Spielform **🧩 Team-Puzzle**. Jeder spielt an seinem iPad, beim Start werden die Teams automatisch gelost: **Teamgröße 2, 3 oder 4** wählbar. Jedes Team bekommt eigene Fragen (nur Fragen mit Antwortauswahl). Die Antworten (plus Ablenker aus anderen Fragen) werden auf die iPads im Team verteilt, nur einer hat die richtige. Richtig = 1 Feld vor, falsch = 1 Feld zurück und kurze Sperre. Am Beamer fahren die Teams ein Autorennen **bis 10, 15 oder 20**. Mit **3 oder 5 Runden** wird es ein längeres Spiel: Sobald ein Team im Ziel ist, endet die Runde, alle bekommen Punkte nach Platz (Sieger = Anzahl Teams + 2, dann absteigend), du startest die nächste Runde mit ▶. Am Ende gewinnt die Gesamtwertung (⭐).

## 🏃 Solo-Modus (eigenes Tempo)

Spielform **🏃 Solo-Modus**. Jeder spielt die Fragen des Quiz am eigenen iPad im eigenen Tempo, die oben gewählte Zeit gilt pro Frage (Zeitbalken oben). Punkte: bis 1000 pro Frage, schneller = mehr, ab 3 richtigen in Folge +100. Falsche Antworten zeigen sofort die Lösung. Am Beamer läuft live die Rangliste mit Fortschritt (z. B. 8/15) und ▲▼ für Platzwechsel, oben die Uhr und wie viele fertig sind. **🏆 Siegerehrung** beendet das Spiel für alle. Klappt mit allen Fragearten, auch Mathe mit Rechnen, Graphen und Karten. Joker und Extras gibt es in diesem Modus nicht.


## 🏎️ Wettrennen

Spielform **🏎️ Wettrennen**. Läuft wie der Solo-Modus (jeder am eigenen iPad im eigenen Tempo, Zeit oben = pro Frage, alle Fragearten), aber am Beamer fährt jedes Kind ein eigenes Neon-Auto auf einer Rennstrecke (Sonnenuntergang, Palmen, Neon-Gitter). Jede richtige Antwort = ein Stück vor, ab 3 richtigen in Folge 🔥 **Turbo** (1,5-fach, mit Flammen), falsch = das Auto schlingert und bleibt stehen. Das Ziel liegt bei 90 % der Fragen: Wer zuerst ankommt, gewinnt (🥇🥈🥉 am Auto), danach zählt die gefahrene Strecke. Wer im Ziel ist, bekommt am iPad „Im Ziel! Platz X“. Das iPad zeigt oben das eigene Auto, den Platz und die Strecke in %. Siegerehrung zeigt Zielzeit bzw. % der Strecke. Die 8 Autos (img/race/*.webp, je 6 Bilder mit drehenden Rädern) sind in Blender gebaut und gerendert.

## 🏫 Schulweg (Brettspiel)

Spielform **🏫 Schulweg (Brettspiel)** im „Goethe Quest“-Look (Brett img/schulweg/brett.webp, mit Nano Banana 3 in Flow nach Flos Entwurf gemalt). Läuft wie der Solo-Modus (jeder am eigenen iPad im eigenen Tempo, Zeit oben = pro Frage, alle Fragearten). Alle starten gleichzeitig im Kasten **🏠 Zuhause**; die Figuren sind runde Avatar-Steine (Einzel: eigene Farbe, Teams: Teamfarbe).

- Richtige Antwort = das iPad würfelt 🎲 1–3 Felder, ab 3 richtigen in Folge +1. Falsch = Figur bleibt stehen (wackelt).
- 49 Felder: äußerer Ring, dann über den Pfeil in den inneren Ring, danach in die Schule.
- 🛴 **Roller-Felder**: +2 Felder. **H Haltestellen** und die ersten 3 Schild-Felder sind sicher.
- **Rauskegeln:** Wer auf einem Feld mit einer fremden Figur landet, kegelt sie raus (bei mehreren die, die am längsten dort steht). Einstellbar: zurück nach Hause oder zur letzten Haltestelle. Am iPad: „💥 Mia hat dich rausgekegelt!“.
- **Jeder für sich** oder **2/3/4 Teams** (mit Teamphase; Teamkollegen kegeln sich nicht raus; Sieger = zuerst komplett in der Schule).
- Gehen die Fragen aus, kommen sie gemischt nochmal.
- Die ersten 15 s sieht man rechts die gemalten Spielregeln, dann erscheinen darüber Rangliste bzw. Teamwertung und Ticker.
- **🧊 3D mit Figuren** (Standard) oder **🖼️ Gemaltes Brett**, wählbar unter „Brett“. In 3D ist jeder der 48 Avatare eine eigene Spielfigur, der Hoodie hat die Spieler- bzw. Teamfarbe. Figuren hüpfen Feld für Feld, der Würfel dreht sich über dem Kopf, auf Roller-Feldern fahren sie Roller, Rausgekegelte fliegen im Bogen zurück; bei großen Momenten zoomt die Kamera kurz hin. Kann ein Gerät kein WebGL, kommt automatisch das gemalte Brett; auf langsamen Geräten wird die Auflösung gesenkt.
- 3D-Dateien: `lib/brett3d.js` (Brett, Kamera, Animation), `lib/brett3d-figuren.js` (Figuren, Liste `TIERE` in Avatar-Reihenfolge; neuer Avatar = neuer Eintrag), `lib/three/` (three.js 0.170, MIT, liegt lokal). Die Regeln stecken weiter in `bwMove` (index.html). Das 3D-Raster `CELL` muss gleich viele Felder haben wie `BWT`.
- Feldpositionen stehen in `BWT` (index.html, Koordinaten im 2000×1125-Bild, Typ s/h/r). Neues Brett: Bild tauschen, Koordinaten neu messen.

## 🗺️ Territorium

Spielform **🗺️ Territorium** (Eroberungs-Brettspiel). Läuft wie der Solo-Modus (jeder am eigenen iPad im eigenen Tempo, Zeit oben = pro Frage, alle Fragearten), aber die Klasse spielt in **2–4 Teams** (Crews, beim Beitreten automatisch gleich groß verteilt) um eine Insel am Beamer. Am Anfang sind alle 20 Gebiete grau. Jede richtige Antwort besetzt ein freies Nachbargebiet für das eigene Team (Fahne in Teamfarbe mit dem Avatar des Kindes, Truppenzahl darunter). Sind keine freien Nachbargebiete mehr da, verstärkt jede richtige Antwort ein eigenes Grenzgebiet (+1) und greift ein schwaches Nachbargebiet an (−1, Angriffspfeil + Einschlag); fällt es auf 0, wechselt es den Besitzer (startet mit 2 Truppen). Ab 3 richtigen in Folge gibt es einen 🔥 Doppelschlag (2 Aktionen). Rechts die Gebietswertung, darunter ein Ticker („Mia erobert Canyon von Crew Pink!“). „🏁 Runde beenden“ zeigt den Rundensieger (meiste Gebiete, bei Gleichstand Truppen) und bietet „🌍 Nächste Runde“ auf der nächsten Welt oder die Siegerehrung (zuerst gewonnene Runden, dann Gebiete insgesamt, dazu „Beste Eroberung“).

Welten: 🌴 Palmeninsel, 🌋 Vulkaninseln, ❄️ Winterland (img/ter/<id>.webp, mit Google Flow gemalt). Die Gebiete stehen in img/ter/welten.json (je Gebiet Name, SVG-Umriss, Mittelpunkt; dazu Nachbarschaften). Erzeugt mit den Skripten im Projektordner live-quiz/territorium/ (seg.py = Land/Wasser trennen, gen.py = Land in 20 Gebiete teilen, pack.py = Namen + welten.json). Neue Welt: Bild ohne Grenzen/Fahnen/Text erzeugen, die drei Skripte laufen lassen, Namen in pack.py eintragen, Knopf im Setup ergänzen.
## 🏠 Üben allein

Bei gewähltem Quiz auf **🏠 Üben-Link** tippen: QR-Code und Link (`…/#ueben-<quiz-id>`). Die Schüler üben im eigenen Tempo ohne PIN und ohne Zeitdruck (10, 20 oder alle Fragen). Nach jeder Antwort kommt sofort die Lösung, falsche Fragen kommen am Ende nochmal (bis zu 2 Wiederholungsrunden). Nichts wird gespeichert.

## 👁 Lehrer-Vorschau

Bei gewähltem Quiz auf **👁 Fragen ansehen** tippen, oder direkt `…/#vorschau-<quiz-id>` öffnen (z. B. `#vorschau-mathe-10`). Zeigt alle Fragen mit markierten Lösungen, bei jeder Frage „▶ Ausprobieren“ (die Aufgabe wie ein Schüler lösen, danach Lösung, bei Graph/Punkt/Winkel grün eingezeichnet), Filter nach Thema bzw. Fragetyp, „🎲 Neue Beispielzahlen“ bei Zufallsaufgaben, „🏠 Selbst durchspielen“ und „🖨 Drucken“. Gut zum Weitergeben an Kolleginnen und Kollegen.

## 🧪 Testmodus für Lehrer (Fragen auswählen)
Nach der Quizauswahl steht im Quiz-Balken der orange Knopf **🧪 Testmodus**. Er öffnet in einem neuen Tab alle Fragen mit Lösung. Pro Frage: **▶ Ausprobieren** (selbst lösen) und **✕ Rausnehmen**. Abgewählte Fragen werden blass und kommen im Spiel nicht vor; „↩ Alle wieder rein“ setzt zurück. Die Auswahl wird nur auf diesem Gerät gespeichert (localStorage `gq-ex-<quiz>`), der Startbildschirm zeigt „(X Fragen, Y abgewählt)“ und lädt beim Zurückwechseln neu.

## ⛳ Winkel-Golf (Mathematik · Klasse 5/6)
Eigenes Quiz `winkel-golf` (`"modus":"golf"` in quizze/winkel-golf.json, keine Fragen nötig). Startseite: Mathematik → Klasse 5/6 → ⛳ Winkel-Golf, dann Schwierigkeit (Leicht ±15°, Startlinie nach rechts · Mittel ±10°, gedreht · Schwer ±5°, bis 350° mit überstumpf) und 6/9/12 Bahnen.
Jeder Schüler spielt dieselben Bahnen (gleicher Zufallsstart) im eigenen Tempo: Winkelart antippen, Gradzahl eintippen, abschlagen. Treffer = 300–500 Punkte je nach Genauigkeit, daneben bis 150, Winkelart richtig +100. Danach Vergleich Schätzung/tatsächlich und Erklärung der Winkelart. Beamer: Live-Rangliste mit Bahn-Punkten, 🏁 Siegerehrung.
Hilfe-Knopf: Winkelmesser am Abschlag (halbe Punkte). Bahnen mit Spielbahn, Abschlagmatte, Fahne mit Bahnnummer, Steinen, Büschen, Teichen (nur Deko).
Üben allein: `#golf` bzw. `#golf-0/1/2` (Üben-Link-Knopf im Setup).

## 🌍 Europa Klasse 6 (Geographie)
7 Quizze unter Geographie → Klasse 6: Flaggen (Bild `"bild":"flagge:fr"`, Dateien img/flaggen/*.svg aus flag-icons, MIT), Hauptstädte (eintippen, Tippfehler werden toleriert), Länder auf der Karte (`"karte":"europa-grenzen","land":"FR"`: Tippen im Land = volle Punkte; umgekehrt `"zeig":{"land":"PL"}` lässt das Land blinken und zoomt hin), Großräume (nur eindeutige Länder; Baltikum, Griechenland, Slowenien weggelassen), Gebirge/Flüsse/Meere, Natur & Leben, Mix. Grenzen: lib/laender-europa.json (Natural Earth 50m, vereinfacht). Erzeugt mit europa6.py (Projektordner).


## 🌍 Länder erobern (Klassen-Quiz mit Crews)
Einstellung „🌍 Länder erobern (Crews)“: Welt (73 größere Länder, Equal-Earth-Projektion, z. B. für Klasse 10), Afrika (41 Länder), Nord- & Mittelamerika (12) oder ganz Amerika (24). Kleinstaaten (z. B. Gambia, Ruanda, El Salvador, Jamaika, Inselstaaten) sind grau und nicht wählbar. Nach jeder Frage, vor der Rangliste, zeigt der Beamer die Karte. Jede Crew, bei der mindestens die Hälfte richtig lag, erobert ein Land; gewählt wird am iPad von der schnellsten richtigen Antwort der Crew (12 s, sonst automatisch). Die schnellste Crew wählt zuerst und darf auch ein Land vom Gegner klauen; sind keine Länder mehr frei, dürfen alle klauen. Beim Erobern erscheinen Name und Hauptstadt. Am Ende gewinnt die Crew mit den meisten Ländern. Karten: lib/laender-welt.json, lib/laender-afrika.json, lib/laender-nordamerika.json, lib/laender-amerika.json (Natural Earth 50m, gemeinfrei, Lambert-Projektion), erzeugt mit laender-karten.py (Projektordner).

## 🎭 Spielvarianten (Klassen-Quiz)
Einstellung „🎭 Spielvariante“ (nur ohne Crews/Länder):
- **🐉 Bosskampf:** Die ganze Klasse kämpft gegen 1–3 Bosse (Drache, T-Rex, Hai …). Richtige Antworten machen Schaden (schnell = mehr, ab 3 in Folge kritisch ×1,5). Falsche Antworten lassen den Boss zurückschlagen (Klassen-Leben). Sind die Klassen-Leben leer, heilt sich der Boss um 20 % und die Klasse startet wieder mit 60 Leben. Besiegt = +250 für alle. Ist der letzte Boss zu früh tot, kommt ein Bonus-Boss.
- **💣 Bombe weitergeben:** 1 Bombe (ab 12 Spielern 2, ab 24 Spielern 3) mit Zündschnur von 3–5 Fragen. Wer sie hat und richtig antwortet, gibt sie an jemanden weiter, der falsch lag. Explodiert sie, verliert der Halter bis zu 300 Punkte, dann kommt eine neue Bombe.
- **👑 Battle Royale:** Jeder hat 1–3 Leben, falsch oder zu spät kostet eins. Liegen alle falsch, verliert niemand. Wer raus ist, spielt als Geist weiter und darf Lebende sabotieren (Wackeln, Nebel, Drehen, Einfrieren; höchstens 2 pro Ziel und Frage). Gewonnen hat, wer zuletzt übrig ist.
- **💰 Goldrausch:** Nach jeder Frage dürfen die Richtigen eine Schatztruhe öffnen (10 s): Gold, Jackpot, Dieb (klaut bei jemandem), Falle oder Schild. Am Ende zählt das Gold. Bonus und Wetten sind dabei aus.

## 🪑 Heißer Stuhl
Schalter „🪑 Heißer Stuhl“ (Standard an) → Knopf oben in der Leiste. Die Lehrkraft wählt einen Schüler. Vor der nächsten Frage wettet die Klasse am iPad, ob er richtig liegt (50/100/200). Richtig = doppelte Punkte für den Schüler auf dem heißen Stuhl, die Wetten werden gewonnen oder verloren.

## 😂 Spruch-Battle (eigener Bereich)
Eigenes Schreibspiel: Ein Bild (Tier-Avatar oder Auswahl aus 4 Bildern) + eine Situation („Ich, wenn …“). Jeder schreibt am iPad seinen Spruch (max. 80 Zeichen), dann stimmt die Klasse ab (eigener Spruch nicht wählbar). Punkte: 50 fürs Mitmachen, +100 pro Stimme, +200 für den Sieger, +25 fürs Abstimmen. Situationen: Schule, Unterwegs, frei oder „Nur Bild“ (ohne Vorgabe, wie echte Memes); die Lehrkraft kann auch eine eigene eintippen. Namen der Autoren auf dem Beamer abschaltbar.
Sicherheit gegen Chaoten:
- **Lehrkraft prüft zuerst:** Nach dem Schreiben sieht der Beamer nur „Lehrkraft prüft …“. Die Sprüche sind verschwommen (👁 kurz ansehen), ✓ freigeben oder ✕ ausblenden. Mit Fernbedienung passiert das nur auf dem Handy.
- **Wortfilter:** Schimpfwörter und Links werden sofort blockiert (der Schüler muss neu schreiben), harmlose Grenzfälle bekommen eine ⚠️ Warnung.
- **Namen von Mitschülern:** Spitznamen der Mitspieler und eigene Tabu-Wörter (z. B. echte Vornamen der Klasse, nur in diesem Browser gespeichert) werden markiert, damit keiner bloßgestellt wird. Nur freigegebene Sprüche kommen in die Abstimmung.

Start und Tempo:
- **Drei Karten:** Namen (würfeln oder selbst tippen), „Schnelles Spiel“ (3 Runden, 45 s, gemischt, Freigabe immer an) und „Eigenes Spiel“ (alle Einstellungen).
- **Profil-Karte am iPad:** Im Warteraum Avatar wechseln und (bei Zufallsnamen) bis zu 3× neu würfeln.
- **Schneller freigeben:** Auf der Fernbedienung geht ✓/✕ schon während des Schreibens. Ist alles entschieden, folgt direkt die Abstimmung. Bei ✕ darf der Schüler neu schreiben, solange die Zeit läuft (mindestens 20 s).
- **⏩ Automatisch weiter:** Abstimmung 4 s nach der letzten Freigabe, nächste Runde 15 s nach dem Ergebnis, mit „⏸ Anhalten“. Abschaltbar im eigenen Spiel.
- Bunter Strahlen-Look, vom 1.12. bis 6.1. mit Schnee.

## 😂 Meme-Pause (im Klassen-Quiz)
Einstellung „😂 Meme-Pause“: Aus / alle 3 / alle 5 / alle 7 Fragen. Nach jeder X-ten Frage (nicht nach der letzten) kommt vor dem Zwischenstand eine kurze Spruch-Runde: ein Bild + Situation, 50 s schreiben, Lehrkraft prüft (wie im Spruch-Battle), Klasse stimmt ab. Die Punkte (50 + 100 pro Stimme + 200 für den Sieger + 25 fürs Abstimmen) zählen fürs Quiz und erscheinen im Zwischenstand. „Überspringen“ bzw. „▶ Weiter im Quiz“ führt zurück, auch über die Fernbedienung. Nicht bei Solo, Wettrennen, Territorium usw. und nicht bei Battle Royale.

## 🌍 Länderjagd (eigener Bereich)

Reiter **🌍 Länderjagd** auf der Startseite. Gebiet (ganze Welt, Europa, Afrika, Asien, Amerika, Ozeanien), einzeln oder Teams an einem iPad, Minuten pro Runde, Länder ab Runde 2 und Boni einstellen.

1. **✍️ Länder sammeln:** Jeder tippt so viele Länder ein wie möglich (Groß/klein, Umlaute und kleine Tippfehler egal). Am iPad: „noch X“ pro Anfangsbuchstabe und Boni (aus jedem Kontinent eins +5, von jedem Buchstaben eins +10, Buchstabe komplett je +3). Am Beamer: Live-Rennen, Klassenzähler, A–Z-Raster, Bonus-Meldungen; Ländernamen bleiben geheim.
2. **🧭 Kontinente, 🏛️ Hauptstädte, 🚩 Flaggen:** Jeder bekommt gleich viele Länder: eigene aus Runde 1, aufgefüllt mit bekannten Bonusländern. Jede richtige Antwort 2 Punkte. Kontinente nur bei Ganze Welt/Amerika.
3. Nach jeder Runde Zwischenstand (Plätze rutschen), am iPad „Das hättest du noch wissen können“ bzw. die Fehler mit Lösung. Am Ende Podest und „Diese Länder hat niemand gefunden“.

Daten: `lib/laender-jagd.json` (195 Staaten: 193 UN + Vatikanstadt + Kosovo; Name, Aliasse, Kontinent, Hauptstadt, Bekanntheit 1–3). Flaggen: `img/flaggen/*.svg` (flag-icons, MIT).

## 🎵 Wer hört das? (eigener Bereich)

Song-Raten: Reiter **🎵 Wer hört das?** wählen, Ausschnittlänge (20–60 s), Startpunkt (wenn der Schüler keinen angibt) und Anzahl Lieder einstellen, starten.

1. **Sammeln:** Schüler suchen ihr Lieblingslied in der YouTube-App, tippen *Teilen → Link kopieren* und fügen den Link am iPad ein (optional Startzeit, z. B. `1:05` für den Refrain; `?t=65` im Link wird übernommen). Der Verlassen-Alarm ist in dieser Phase aus, weil alle kurz in die YouTube-App wechseln.
2. **Prüfen:** Rechts am Beamer stehen alle Lieder **ohne Namen und verschwommen** (Vorschaubild, Titel, Kanal). 👁 zeigt eins, 🔗 öffnet es auf YouTube, ✓ gibt frei, ✕ lehnt ab, dann wählt der Schüler neu. Schimpfwörter im Titel werden markiert, Videos ohne Einbett-Erlaubnis und doppelte Lieder werden automatisch zurückgeschickt. Mit 📱 Fernbedienung prüft man am Handy (dort mit Namen).
3. **Raten:** Der Beamer spielt die freigegebenen Lieder in zufälliger Reihenfolge über einen eingebetteten YouTube-Player ab. Alle tippen am iPad, wer das Lied ausgesucht hat (eigener Name und schon aufgelöste Namen sind gesperrt). Richtig +100, schneller bis +150; wer sein Lied versteckt, bekommt +10 je falscher Tipp (max. +100). Auflösung mit Rangliste, am Ende Podest und Playlist.

Die Musik des Quiz pausiert, solange ein Lied läuft. **Werbung:** Bis das Lied selbst startet, ist der Player stumm, ein Hinweis oben im Video (durchklickbar) erinnert an YouTubes „Überspringen“, und die Schüler spielen am iPad die Wartespiele. Die Ratezeit startet erst mit dem Lied. Falls YouTube Werbung als laufend meldet: Knopf „📺 Werbung“ (stumm + Wartespiel), danach „🎵 Lied läuft“ startet die Ratezeit.
