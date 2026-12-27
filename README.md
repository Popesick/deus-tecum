# Deus Tecum, Terra Mortuorum

Ein Spiel in Egoperspektive auf der Burg Trausnitz in Landshut, im November 1475. Man kommt als Hochzeitsgast, im Festgewand und ohne Waffe, und das Tor ist von außen vernagelt. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt.

![Am vernagelten Tor](bilder/tor.jpg)

**Stand:** Die Stimmung steht, der Kampf ist noch der einfache aus der „Bergstadt“.

- **Fertig:** Abenddämmerung mit Nebel, Fackeln, Feuerkörbe, das vernagelte Tor mit Leiter und Krater, Tannengirlanden und Rautenbanner für die Hochzeit, ein erleuchtetes Fenster in der inneren Burg, Ärmel des Festgewands, Axt zum Herausziehen
- **Als Nächstes:** starker Schlag zum Aufladen, Verteidigen, Bogen mit einsammelbaren Pfeilen, mehrere Bürger in Festkleidung statt eines einzelnen Wächters
- **Danach:** Kastls Zeilen, zuerst als Untertitel

Die Burg selbst stammt aus dem Projekt „Burg Trausnitz“ und wird dort als reine Umgebung weitergeführt. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein. Leiter, Krater und Schmuck sind erfunden, die Holztreppen am Wehrgang und die Einrichtung des Brunnenhauses angenommen.

## Starten

`./start.sh` öffnet das Spiel im Browser. Jeder andere Webserver auf diesem Ordner geht auch, nur ein Doppelklick auf `index.html` nicht.

| Taste | |
|---|---|
| W A S D | gehen |
| Maus | umsehen |
| Umschalt | rennen |
| E | Leiter hinaufsteigen, Axt herausziehen, Brunnenhaus auf- und abschließen |
| Linksklick | schlagen, sobald man die Axt hat |
| M | Ton aus und wieder an |
| F | Bildrate, Auflösung und Grafikkarte zeigen |

Auf dem Handy: links ziehen zum Gehen, rechts zum Umsehen, tippen zum Schlagen. Oben rechts lassen sich Lautstärke und Qualität einstellen.

Man beginnt im Hof vor dem äußeren Tor. Die Leiter rechts davon führt durch eine Luke auf den Wehrgang, dort steckt die Axt in einem Pfosten. Am anderen Ende geht es hinunter in die Gasse und weiter in die Burg. `?axt` gibt einem die Axt gleich zu Beginn, `?ohnezombie` lässt den Zombie weg.

![Auf dem Wehrgang](bilder/wehrgang.jpg)

![Der Krater vor der Mauer](bilder/krater.jpg)

![Der Innenhof](bilder/hof.jpg)

## Wie es gebaut ist

Die Umrisse sind amtliche Daten, alles Sichtbare daran entsteht beim Laden im Rechner. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

| Datei | Inhalt |
|---|---|
| `js/stimmung.js` | Himmel, Dämmerlicht, Nebel und Farben des Feuers |
| `js/plan.js` | der Bauplan: Häuser, Tore, Mauern, Wege, dazu Feuer, Leiter, Axt, Krater, Banner und das erleuchtete Fenster |
| `js/schauplatz.js` | vernageltes Tor, Leiter und Luke, Trümmer am Krater, Girlanden und Banner |
| `js/feuer.js` | Fackeln und Feuerkörbe, Flammen und Funkenflug |
| `js/leiter.js` | was `E` gerade tut, und der Aufstieg über die Leiter |
| `js/hand.js`, `form.js` | Hand, Ärmel und Axt; weiche Körper aus Abstandsfunktionen |
| `js/schlag.js`, `zombie.js`, `weg.js` | Hieb, der Tote und seine Wegsuche |
| `daten/burg.bin` | Gelände, Gebäude, Stadt und Bäume, gebaut von `werkzeuge/gelaende.mjs` |
| `js/welt.js`, `boeden.js` | Bodenhöhe, Hindernisse, Bodenbelag; Treppen, Wehrgang und Lauben über dem Gelände |
| `js/bau.js`, `bauteile.js`, `netz.js`, `treppen.js`, `tuer.js` | Häuser, Mauern, Dächer, Treppen, Brunnenhaus |
| `js/umgebung.js`, `wald.js`, `blatt.js` | Boden, Umland, Stadt, kahle Bäume und Gras |
| `js/stoffe.js`, `glsl.js` | der große Oberflächen-Shader und seine Bausteine |
| `js/licht.js`, `bild.js` | Himmel, Schatten, Laternen, Spiegelungen; Nebel, Glättung, Bloom |
| `js/klang.js`, `leben.js` | alles Hörbare; Funken und fallende Blätter |
| `texturen/licht.bin` | vorberechnetes indirektes Licht aus `werkzeuge/backen.mjs` |

Koordinaten in `plan.js`: x nach Osten, y nach Norden, in Metern, gezählt ab UTM 32 E 732696 / N 5380213. Höhe 0 liegt auf 460 m über dem Meer. In der Szene ist z = −y.

Nach Änderungen am Plan: `node werkzeuge/gelaende.mjs` (10 Sekunden), wenn Wege, Mauern oder Tore betroffen sind, und am Ende `node werkzeuge/backen.mjs 96` (eine Minute) für das Licht, auch wenn Feuer versetzt wurden.

## Prüfen

`PW` zeigt auf den Ordner, in dem `playwright-core` installiert ist. `weg.mjs` braucht keinen Browser.

- `test/ankunft.mjs [Ordner]`: der Anfang im Browser: Leiter, Axt, Wehrgang, Gasse und zurück; Tor und Krater halten
- `test/weg.mjs`: läuft die Wege ab und prüft Höhe, Stufen, Engstellen und dass man nicht hinauskommt
- `test/lauf.mjs`: öffnet die Seite wie ein Besucher und spielt kurz mit echten Tasten und Maus
- `test/loecher.mjs [Ordner] [Abstand] [unten|oben]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht, vom Gelände und von allen oberen Böden aus. Unter 50 Punkten sind es meist Rundungen an steilen Böschungen
- `test/zombie.mjs`: Wegsuche durch die Tore und über die Treppen, Kampf, Sturz, Wiederkehr
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall
- `test/schau.mjs`: Bilder von festen Blickpunkten
