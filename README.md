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
`ok` zählt ab 0. Bei `order` stehen die Antworten in der richtigen Reihenfolge (werden beim Spielen gemischt). `tol` = ab dieser Abweichung 0 Punkte.
2. Eintrag in `quizze/liste.json` ergänzen.

## Spielmodi und Extras (Lehrer stellt vor dem Start ein)
- **Jeder für sich** oder **Team** mit 2, 3 oder 4 Crews (Crews werden automatisch gleich groß verteilt, Crew-Wertung = Durchschnitt).
- **Joker** (je einmal pro Spiel): 50:50 (nur bei Auswahlfragen), Doppelt oder nichts, Freeze (alle anderen 3 s gesperrt), Enthalten (Frage aussetzen, 0 Punkte, keine Minuspunkte durch Wette oder Doppelt).
- **Zeit**: 10/20/30 s oder 1/2/3 Min. Jede Frage kann mit `"zeit":180` (Sekunden) eine eigene Zeit haben. Haben alle abgegeben, wird sofort aufgelöst.
- **Bonus-Blitz**: Bei Fragen ab 1 Min bekommt, wer abgegeben hat, Kopfrechenaufgaben (Mathe-Quizze) bzw. Hauptstädte (andere Quizze): +20 Punkte je richtige, höchstens 25.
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
- Rangliste: Schalter „alle / Top 10“ (beim Start und auf der Rangliste). Karten-Auflösung animiert. Rangliste kommt nach 4 s.
- Startseite: Auswahl in Schritten Fach → Klasse → Quiz. Fach und Klasse kommen aus `fach` in liste.json („Geographie · Klasse 10“). Einstellungen erscheinen erst, wenn ein Quiz gewählt ist.
