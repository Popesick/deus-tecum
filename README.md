# Deus Tecum, Terra Mortuorum

Ein Spiel in Egoperspektive auf der Burg Trausnitz in Landshut, im November 1475. Man kommt als Hochzeitsgast, im Festgewand und ohne Waffe, und das Tor ist von außen vernagelt. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt.

![Am vernagelten Tor](bilder/tor.jpg)

**Stand:** Stimmung, Kampf, die Flucht in die innere Burg, deren Räume und der Kampf um den Söller stehen. Wie stark Schläge und Gegner sind, ist eine Schätzung und muss sich beim Spielen zeigen.

- **Stimmung:** Abenddämmerung mit Nebel, Fackeln und Feuerkörbe, das vernagelte Tor mit Leiter und Krater, Tannengirlanden und Rautenbanner für die Hochzeit, ein erleuchtetes Fenster in der inneren Burg
- **Kampf:** Beim Treffer stockt die Welt für einen Augenblick, die Klinge sitzt in der Wunde und wird herausgerissen. Schlag, aufgeladener starker Schlag, Decken und Parade, Stoßen, zweite Axt, Bogen mit einsammelbaren Pfeilen, Brot gegen tiefe Wunden
- **Gegner:** der Wächter in der Gasse und fünf Hochzeitsgäste in Festkleidung, die nach und nach auf den Wehrgang kommen und sich übers Geländer stoßen lassen
- **Die Hatz:** Hinter dem Hungerturm steht eine Menge am Feuerkorb. Kommt man zu nah, drehen sich alle Köpfe, und bis zu 15 Tote jagen einen durch den großen Hof und über die Brücke. Das Fallgitter hängt an einem Seil, und das muss man selbst kappen
- **Bewohner:** Auf der Wiese, im Burggraben und im Innenhof sind Tote mit sich beschäftigt: Sie stehen herum, schlurfen, knien, scharren an Türen. Sie bemerken einen erst aus der Nähe oder wenn es laut wird
- **Räume:** Flur, Georgskapelle, Dürnitz mit der gedeckten Hochzeitstafel, Anrichte, Speisekammer und Hofküche; über die innere Treppe Rittersaal, Weißer Saal mit Brautkleid und Geschenken, Flez, Söllerstube, Vorraum und der Söller mit Blick auf die Stadt. Die Tür vom Rittersaal zur Laube ist von innen verriegelt und wird, einmal geöffnet, zur Abkürzung in den Hof
- **Fürstenbau und Narrentreppe:** Westlich der inneren Treppe liegen Hofstube, Kanzlei und ein Schlafzimmer übereinander, dahinter ein Gewölbe und zwei bemalte Kabinette. Vom Gewölbe führt die Narrentreppe durch alle Stockwerke, ringsum bemalt mit lebensgroßen Figuren der Commedia dell’arte
- **Der Herzog auf dem Söller:** Ludwig sitzt dort im Tragsessel, bei ihm die Herzogin Amalia, Pater Emmeram, eine Hofdame und der Kämmerer. Im Vorraum halten Sixt und zwei Männer der Leibwache die Tür, ein vierter steht dahinter. Solange niemand kommt, gewinnt keine Seite. Sobald man den Raum betritt, zählt es: Hilft man nicht, fallen die Wachen nach etwa einer Dreiviertelminute, und danach ist der Hof verloren
- **Als Nächstes:** Kastls Zeilen, zuerst als Untertitel

Die Burg selbst stammt aus dem Projekt „Burg Trausnitz“ und wird dort als reine Umgebung weitergeführt. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein. Leiter, Krater und Schmuck sind erfunden, die Holztreppen am Wehrgang und die Einrichtung des Brunnenhauses angenommen. Der Grundriss der Räume folgt den Plänen der Burg; die innere Treppe, die Speisekammer, die Raumhöhen und die ganze Einrichtung sind angenommen, ebenso Aufteilung und Nutzung der Räume im Fürstenbau.

Die Narrentreppe gibt es wirklich, aber erst seit dem Italienischen Anbau von 1575 bis 1579, also hundert Jahre nach der Spielzeit. Das ist Absicht. Lauf, Säulen und Malerei sind frei nachempfunden: Welche Figur wo steht und wie sie aussieht, stimmt nicht mit dem Original überein.

## Starten

`./start.sh` öffnet das Spiel im Browser. Jeder andere Webserver auf diesem Ordner geht auch, nur ein Doppelklick auf `index.html` nicht.

| Taste | |
|---|---|
| W A S D | gehen |
| Maus | umsehen |
| Umschalt | rennen |
| E | Leiter hinaufsteigen, Axt oder Bogen nehmen, Brot essen, das Seil des Fallgitters kappen, den Balken von der Laubentür nehmen, Brunnenhaus auf- und abschließen |
| Linksklick | schlagen, sobald man eine Axt hat; gehalten: ausholen und stark zuschlagen; mit dem Bogen: spannen und schießen |
| Rechtsklick halten | decken; im letzten Moment gehoben ist es eine Parade, die den Gegner taumeln lässt |
| dabei Linksklick | wegstoßen, auch vom Wehrgang hinunter; mit zwei Äxten hält die linke die Deckung und stößt von selbst, die rechte schlägt |
| 1, 2, Q oder Mausrad | Axt oder Bogen |
| M | Ton aus und wieder an |
| F | Bildrate, Auflösung und Grafikkarte zeigen |

Auf dem Handy: links ziehen zum Gehen, rechts zum Umsehen, tippen zum Schlagen, gedrückt halten zum Ausholen; Decken und Waffenwechsel haben eigene Knöpfe. Oben rechts lassen sich Lautstärke und Qualität einstellen.

Man beginnt im Hof vor dem äußeren Tor. Die Leiter rechts davon führt durch eine Luke auf den Wehrgang, dort steckt die erste Axt in einem Pfosten, die zweite und der Bogen kommen weiter hinten. Pfeile hebt man im Vorbeigehen wieder auf. Jeder Treffer hinterlässt eine Wunde, die nicht von selbst heilt; dagegen hilft das Brot auf den Wandbrettern. Am anderen Ende geht es hinunter in die Gasse und durch das Tor am Hungerturm in den großen Hof. Dort hilft nur noch Rennen: den Weg entlang, über die Brücke und durchs Haupttor. Gleich dahinter ist rechts das Seil festgemacht: Ein Hieb darauf oder `E`, und das Gitter stürzt herab. In die Räume kommt man vom Innenhof aus durch die Hoftür unter der Laube. Wer unterwegs ohnmächtig wird, kommt unten an der Treppe wieder zu sich. `?axt` gibt einem die Axt gleich zu Beginn, `?axt=2` beide, `?bogen` den Bogen. `?hatz` beginnt an der Treppe vor dem großen Hof. `?einer` lässt nur den Wächter auftreten, `?ohnezombie` niemanden.

![Rückblick in der Hatz](bilder/hatz.jpg)

![Das Fallgitter ist unten](bilder/gitter.jpg)

![Auf dem Wehrgang](bilder/wehrgang.jpg)

![Zwei Äxte gegen zwei Hochzeitsgäste](bilder/kampf.jpg)

![Der Krater vor der Mauer](bilder/krater.jpg)

![Der Innenhof](bilder/hof.jpg)

![Die Hochzeitstafel in der Dürnitz](bilder/tafel.jpg)

![Weißer Saal mit Brautgewand](bilder/saal.jpg)

![Die Narrentreppe](bilder/narrentreppe.jpg)

![Die Leibwache hält die Tür zum Söller](bilder/leibwache.jpg)

![Blick vom Söller auf St. Martin](bilder/soeller.jpg)

## Wie es gebaut ist

Die Umrisse sind amtliche Daten, alles Sichtbare daran entsteht beim Laden im Rechner. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

| Datei | Inhalt |
|---|---|
| `js/stimmung.js` | Himmel, Dämmerlicht, Nebel und Farben des Feuers |
| `js/plan.js` | der Bauplan: Häuser, Tore, Mauern, Wege, dazu Feuer, Leiter, Äxte, Bogen, Brot, Krater, Banner, das erleuchtete Fenster, die Auftritte der Gäste, die Menge im Hof und das Fallgitter |
| `js/schauplatz.js` | vernageltes Tor, Leiter und Luke, Trümmer am Krater, Girlanden und Banner |
| `js/feuer.js` | Fackeln und Feuerkörbe, Flammen und Funkenflug |
| `js/leiter.js` | was `E` gerade tut, und der Aufstieg über die Leiter |
| `js/hand.js`, `form.js` | Hand, Ärmel und Axt; weiche Körper aus Abstandsfunktionen |
| `js/kampf.js`, `schlag.js` | die Regeln: Schaden, Kraft, Decken, Parade; und wie sich die Hände mit den Äxten bewegen |
| `js/bogen.js`, `pfeile.js` | Bogen, Köcher und Brot; Flug der Pfeile, Steckenbleiben und Aufheben |
| `js/meute.js`, `zombie.js`, `weg.js` | wer wann auftritt und wer angreifen darf; der einzelne Tote; Wegsuche |
| `js/hatz.js`, `gitter.js` | die Menge im großen Hof: lauschen, jagen, nachrücken, drängen; das Fallgitter im Haupttor mit Haspel und Seil |
| `js/bewohner.js` | die Toten auf der Wiese, im Graben, im Innenhof und in den Räumen: wer wo steht, was er tut, wann er einen bemerkt |
| `js/soeller.js` | der Kampf um den Söller: Aufstellung, wann er zählt, wer wen angreift, Durchbruch, Sieg und Niederlage |
| `js/mensch.js` | die Lebenden: Körper, Tracht, Haltung, Blick und die Hiebe der Leibwache; `modelle/*.bin` baut `werkzeuge/menschen.mjs` |
| `js/raeume.js` | Grundriss der inneren Burg: Räume, Türen, Möbel, Lichter und Plätze der Toten in einer Liste |
| `js/innen.js`, `moebel.js` | Wände, Gewölbe, Decken und Böden; Tafeln, Altar, Herd, Truhen, Geschenke, Leuchter |
| `js/narren.js` | die Narrentreppe: Läufe, Säulen, Gewölbe und welches Bild an welcher Wand ist; `texturen/narren.webp` malt `werkzeuge/malerei.mjs` |
| `js/hausnetz.js` | Wegsuche im Haus, um Möbel herum und über die innere Treppe |
| `js/tracht.js` | Festkleidung, Kranz und Barett der Hochzeitsgäste |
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

`PW` zeigt auf den Ordner, in dem `playwright-core` installiert ist. `weg.mjs`, `haus.mjs` und `lauben.mjs` brauchen keinen Browser.

- `test/ankunft.mjs [Ordner]`: der Anfang im Browser: Leiter, Axt, Wehrgang, Gasse und zurück; Tor und Krater halten
- `test/weg.mjs`: läuft die Wege ab und prüft Höhe, Stufen, Engstellen und dass man nicht hinauskommt
- `test/lauf.mjs`: öffnet die Seite wie ein Besucher und spielt kurz mit echten Tasten und Maus
- `test/loecher.mjs [Ordner] [Abstand] [unten|oben|innen]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht, vom Gelände, von allen oberen Böden und aus jedem Raum. Unter 50 Punkten sind es meist Rundungen an steilen Böschungen
- `test/zombie.mjs`: Wegsuche durch die Tore und über die Treppen, Kampf, Sturz, Wiederkehr
- `test/kampf.mjs`: Regeln des Kampfs in festen Schritten: Aufladen, Decken, Parade, Stoßen, Sturz vom Wehrgang, Pfeile, Brot, Auftritte
- `test/hatz.mjs [Läufe]`: ein Bot flieht mehrmals durch den großen Hof, mal ausweichend, mal stur, mal zu Fuß; dazu Fallgitter, Ohnmacht und Rechenzeit
- `test/bewohner.mjs`: die Toten auf Wiese, Graben und Hof: Plätze, Aufwachen, Verfolgung, Rechenzeit
- `test/soeller.mjs`: der Kampf um den Söller ohne Hilfe, mit früher und mit später Hilfe; dazu Plätze, Füße, Ruckler und Rechenzeit
- `test/haus.mjs`: die Räume: Wege zwischen allen Räumen, Türen breit genug, Möbel nicht im Weg, Plätze der Toten frei
- `test/raeume.mjs`: die Toten in den Räumen: Verteilung beim Durchgehen, Aufstehen von der Bank, Erschlagene an der Tafel, die verriegelte Tür
- `test/tueren.mjs`: Sieht man durch jede Tür, durch die man gehen kann, und steht keine fremde Mauer in einem Raum?
- `test/lauben.mjs`: schickt Strahlen aus jeder Laube des Innenhofs und meldet Spalte an Boden, Brüstung und Rückwand
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall; `TEIL=1`, `2` oder `3` nimmt nur einen Teil
- `test/schau.mjs`: Bilder von festen Blickpunkten
