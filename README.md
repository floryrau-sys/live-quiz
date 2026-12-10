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
- **Joker** (je einmal pro Spiel): 50:50 (nur bei Auswahlfragen), Doppelt oder nichts, Freeze (alle anderen 3 s gesperrt).
- **Wettrunden**: vor 1 Frage (ab 14 Fragen: 2) setzen alle 0, 25, 50 oder 100 % ihrer Punkte.
- **Avatare**: 36 Bilder in img/av/0.jpg bis 35.jpg (Google Flow). Mehr Avatare: Dateien ergänzen und `AVN` in index.html erhöhen.

## Kartenfragen: Flächen und Linien
- `"punkt":[lat,lon]` oder `"punkte":[[lat,lon],...]` mit `"r":km` = Gebiet (Meer, Insel, Gebirge). Wer innerhalb des Kreises tippt, bekommt volle Punkte; `tol` = Abstand außerhalb, ab dem es 0 Punkte gibt.
- `"linie":[[lat,lon],...]` = eigene Linie (Kanal, Fluss, der nicht in lib/karte.json ist, z. B. Saale, Main).
- Karten: europa, welt, deutschland, afrika, asien, amerika.
