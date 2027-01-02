# Deus Tecum, Terra Mortuorum

Ein Spiel in Egoperspektive auf der Burg Trausnitz in Landshut, im November 1475. Man kommt als Hochzeitsgast, im Festgewand und ohne Waffe, und das Tor ist vernagelt. Three.js mit eigenen Shadern (WebGL 2), ohne Bauschritt.

**Hier spielen: https://popesick.github.io/deus-tecum/**

![Titelbild mit Menü](bilder/titel.jpg)

![Am vernagelten Tor](bilder/tor.jpg)

## Für Probespieler

- Am besten am Rechner mit Maus, Tastatur und Kopfhörern, in einem aktuellen Chrome, Edge, Firefox oder Safari. Am Handy geht es mit zwei Daumen, das ist aber kaum erprobt
- Ruckelt es: In den Optionen (`O`, auch im Titelmenü) gibt es einen Leistungstest, der eine Grafikqualität empfiehlt. In den ersten Sekunden stockt es auf schwächeren Rechnern, das legt sich
- Das Spiel speichert von selbst an wichtigen Stellen, dazu gibt es in den Optionen (`O`) einen eigenen Stand. Beide liegen nur in diesem Browser: Wer den Browser wechselt oder seine Daten löscht, fängt von vorn an
- Es ist ein Zwischenstand. Man kommt vom äußeren Tor bis zum Herzog auf den Söller und kann danach in seinem Auftrag die Burg säubern. Ist sie sauber, schickt er einen in den Keller; an dessen Ende wartet Meister Jörg in seiner Büchsenwerkstatt. Mit dem Schlüssel zum Brunnenhaus geht es in den Brunnen hinunter, und im Kerker ganz unten ist vorerst Schluss. Wer nur einen Teil ausprobieren will: **https://popesick.github.io/deus-tecum/?keller** beginnt mit Ausrüstung vor dem Keller, **https://popesick.github.io/deus-tecum/?werkstatt** vor der vernagelten Tür, **https://popesick.github.io/deus-tecum/?brunnen** im Hof vor dem Brunnenhaus und **https://popesick.github.io/deus-tecum/?hoehle** gleich unten; alle haben eigene Spielstände. Stimmen gibt es erst für einzelne Sätze, alles Gesprochene steht als Untertitel da
- Wer einen Fehler findet: Ein Bildschirmfoto mit eingeschalteter Anzeige (`F`: Bildrate, Auflösung, Grafikkarte) hilft beim Suchen
- Es wird gekämpft, und es fließt Blut

**Stand:** Stimmung, Kampf, die Flucht in die innere Burg, Räume in drei Stockwerken, der Kampf um den Söller, Dialoge als Untertitel, Ausdauer, Menü, Waffen und Rüstung, Karte, Aufstieg mit Fähigkeiten und Speichern stehen. Wie stark Schläge und Gegner sind, ist eine Schätzung und muss sich beim Spielen zeigen.

- **Titelbild und Vorspann:** Ein Menü mit neuem Spiel, Fortsetzen, Optionen und Steuerung. Ein neues Spiel beginnt mit Kapitel 1 in fünfzehn Bildern: Kastl reitet durch die leere Stadt zur Burg, bis vor dem Tor das Pulver hochgeht. Klicken holt das nächste Bild, gedrückt halten überspringt den Vorspann
- **Musik:** Am Anfang gibt es nur den Wind. Erst wenn die Musikanten im großen Hof verstummt sind, setzt die Hintergrundmusik ein; vier ruhige Stücke wechseln sich ab, und kommt ein Toter nah heran, übernimmt die Kampfmusik. Musik und Geräusche haben eigene Regler
- **Stimmung:** Abenddämmerung mit Nebel, Fackeln und Feuerkörbe, das vernagelte Tor mit Leiter und Krater, Tannengirlanden und Rautenbanner für die Hochzeit, ein erleuchtetes Fenster in der inneren Burg
- **Kampf:** Beim Treffer stockt die Welt für einen Augenblick, die Klinge sitzt in der Wunde und wird herausgerissen. Schlag, aufgeladener starker Schlag, Decken und Parade, Stoßen, zweite Axt, Brot gegen tiefe Wunden. Der Bogen arbeitet wie die Axt: Je weiter die Sehne gezogen ist, desto schneller, weiter und stärker fliegt der Pfeil; wer zu lange hält, dem zittert der Arm. Pfeile lassen sich wieder einsammeln
- **Leben, Ausdauer, Aufstieg:** Vier starke oder acht leichte Schläge brauchen am Anfang die ganze Ausdauer auf. Rennen kostet je Meter, abhängig von der Last: im Festgewand reicht es für 250 Meter, mit Waffen und Gepäck für weniger. Wer Tote erlöst und Neues entdeckt, sammelt Seelenheil und steigt auf; jede Stufe gibt mehr Leben, Ausdauer und Tragkraft und kostet die Hälfte mehr als die vorige (100, 150, 225 und so weiter). Alle Werte stehen oben in `js/held.js`
- **Fähigkeiten:** Jede Stufe bringt einen Punkt für einen von drei Zweigen. Fortitudo: Schulterstoß, Rundschlag, Berserker. Prudentia: Ruhige Hand, Pulvermeister, Doppelte Ladung. Fides: Tischgebet, Geweihte Klinge und Deus tecum, das Kastl einmal in jedem Kapitel vor dem Tod bewahrt. Daneben übt jeder Treffer die Waffe in seiner Hand: In drei Rängen richtet sie mehr Schaden an und kostet weniger Ausdauer
- **Menü:** ein Fenster mit fünf Seiten, zwischen denen man mit `A` und `D` blättert: Karte, Aufträge, Inventar, Kastl, Optionen. Im Inventar hat jeder Gegenstand sein Bild, eine Aufnahme des Modells aus dem Spiel, und lässt sich nach Art filtern und sortieren; daneben steht, was er kann. Bei den Aufträgen liegen auch alle Schriftstücke, die Kastl gelesen hat
- **Rüstraum:** Im Erdgeschoss des Fürstenbaus liegen Schwert, Schild, Hellebarde, dreißig Pfeile und eine leichte Rüstung. Das Schwert ist schnell und trifft zwei auf einmal. Der Schild in der Linken fängt Hiebe ab und schiebt weg, was zu nah kommt, während die Rechte weiterschlägt. Die Hellebarde braucht beide Hände: Sie reicht weiter und trifft mehrere, in der Abwehr drängt sie zurück, schlagen geht dabei nicht, und in engen Gängen sticht sie nur nach vorn
- **Rüstung:** wie um 1350, also die Zeit zwischen Kettenhemd und Plattenharnisch: Steppwams, Kettenhemd, Plattenrock und Beckenhaube, 12 kg. Sie nimmt Hieben zwei Fünftel der Wucht, dafür rennt man nicht mehr so weit
- **Essen und Wein:** Auf den Tafeln und in den Küchenräumen stehen Brot, Braten, Bier und Wein zum Mitnehmen. Wein gibt fünf Minuten lang ein Fünftel mehr Ausdauer, danach fünf Minuten lang ein Fünftel weniger: der Kater
- **Karte:** Sie zeigt nur, was man schon gesehen hat, draußen und in jedem Stockwerk. Verschlossene Türen stehen darauf, sobald man davorstand, und wenn man den Schlüssel hat, auch das. Soll die Burg sauber werden, zeigt sie auch die letzten fünf Toten jedes Gebiets, in den beiden großen schon das letzte Viertel; beim Auftrag stehen dann die Räume dazu, vorher die Zahl je Stockwerk. Sind in der ganzen inneren Burg nur noch zwei übrig, stehen sie in jedem Fall darauf, und zwar in jedem Stockwerk: Wer woanders steckt, ist blass eingezeichnet, mit Raum und Stockwerk daneben. Von den Höhlen unter dem Brunnen gibt es keine Karte
- **Vorräte und Speichern:** Vorräte kommen ins Inventar und werden bei Bedarf gegessen oder getrunken, alles außer Gewand, Schlüsseln, Laterne und Seil lässt sich ablegen, bleibt dort liegen und kann mit `E` wieder aufgehoben werden. Das Spiel speichert an wichtigen Stellen von selbst, dazu gibt es einen eigenen Stand. Beide liegen nur im Browser auf diesem Rechner
- **Dialoge:** Kastl, die Leibwache und der Hof sprechen mit den Zeilen aus dem Dialogbuch, mit Untertiteln und meist schon mit eigener Stimme. Mit `E` redet man mit den Leuten auf dem Söller und liest Zettel. Das Brunnenhaus ist verschlossen, bis man den Schlüssel hat
- **Gegner:** der Wächter in der Gasse und fünf Hochzeitsgäste in Festkleidung, die nach und nach auf den Wehrgang kommen und sich übers Geländer stoßen lassen
- **Die Hatz:** Hinter dem Hungerturm steht eine Menge am Feuerkorb. Kommt man zu nah, drehen sich alle Köpfe, und bis zu 15 Tote jagen einen durch den großen Hof und über die Brücke. Das Fallgitter hängt an einem Seil, und das muss man selbst kappen
- **Bewohner:** Auf der Wiese, im Burggraben und im Innenhof sind Tote mit sich beschäftigt: Sie stehen herum, schlurfen, knien, scharren an Türen. Sie bemerken einen erst aus der Nähe oder wenn es laut wird
- **Räume:** Flur, Georgskapelle, Dürnitz mit der gedeckten Hochzeitstafel, Anrichte, Speisekammer und Hofküche; über die innere Treppe Rittersaal, Weißer Saal mit Brautkleid und Geschenken, Flez, Söllerstube, Vorraum und der Söller mit Blick auf die Stadt. Die Tür vom Rittersaal zur Laube ist von innen verriegelt und wird, einmal geöffnet, zur Abkürzung in den Hof
- **Die Dürnitz:** Kommt man herein, spielen auf der Empore drei tote Musikanten mit Schalmei, Pfeife und Trommel auf. Solange sie spielen, steht alle paar Sekunden ein Gast von der Tafel auf. Pfeile holen sie herunter, und wer von ihnen wach wird, kommt über die Brüstung. Über der Tafel hängt ein Leuchter an einem Seil, das am Pfeiler festgemacht ist: Ein Hieb oder ein Pfeil genügt, und wer darunter steht, steht nicht mehr auf. Drei Geharnischte halten Wache. Pfeile und leichte Hiebe prallen an ihnen ab; ein aufgeladener Schlag, die Hellebarde oder ein Stoß im richtigen Augenblick reißt sie um, und im Liegen sind sie verwundbar. Auf Kastls Platz neben der Tür kann man sich kurz hinsetzen
- **Der Küchenmeister:** Er steht nebenan am Hackstock, wirft mit Töpfen und kommt dann mit dem Beil. Vorn ist er gut gedeckt, hinten trägt er nur eine Schürze. Den Topf halten Deckung und Schild ab, und wer seinen Hieb pariert, hat einen Augenblick lang freie Bahn
- **Langes Messer und langes Schwert:** Das Messer steckt im Hackstock der Küche. Es ist schnell, leicht und sehr gefährlich für jeden, der einen noch nicht bemerkt hat, gegen Harnisch taugt es nichts. Das lange Schwert liegt auf der Hochtafel, braucht beide Hände und trifft mit einem Zug mehrere, hin und zurück; aus der Abwehr sticht es zu
- **Mittelgeschoss:** Von der inneren Treppe führt ein Gang zur Empore der Kapelle mit der Orgel, die sich noch spielen lässt (wer unten betet, hört das allerdings), und in den Tanzsaal, in dem noch drei Paare tanzen. Dahinter Diele, Silberkammer, Gewandkammer, Nähstube und das Frauenzimmer über der Küche
- **Osten des Fürstenbaus:** in jedem Stockwerk zwei große Räume mehr: Rüstraum und Gesindestube, Trinkstube und Gästesaal, Audienzsaal mit Thron und die Kemenate der Herzogin
- **Fürstenbau und Narrentreppe:** Westlich der inneren Treppe liegen Hofstube, Kanzlei und ein Schlafzimmer übereinander, dahinter ein Gewölbe und zwei bemalte Kabinette. Vom Gewölbe führt die Narrentreppe durch alle Stockwerke, ringsum bemalt mit lebensgroßen Figuren der Commedia dell’arte
- **Der Herzog auf dem Söller:** Ludwig sitzt dort im Tragsessel, bei ihm die Herzogin Amalia, Pater Emmeram, eine Hofdame und der Kämmerer. Im Vorraum halten Sixt und zwei Männer der Leibwache die Tür, ein vierter steht dahinter. Solange niemand kommt, gewinnt keine Seite. Sobald man den Raum betritt, zählt es: Hilft man nicht, fallen die Wachen nach etwa einer Dreiviertelminute, und danach ist der Hof verloren
- **Der Keller:** Ist die letzte Ecke der Burg gesäubert, steht das groß im Bild. Den Bericht erstattet Kastl von selbst, sobald er wieder auf den Söller kommt; ist er zu früh dran, nennt eine Meldung die Gebiete, die noch fehlen, und wer den Herzog anspricht, bekommt es von ihm selbst zu hören. Erst beim Bericht erfährt er, dass es einen Keller gibt. Die Herzogin nimmt Kastl an der Söllertür beiseite und gibt ihm Schlüssel und Laterne, aufsperren muss er im Gewölbe hinter der Hofstube selbst. Eine Wendeltreppe führt hinunter in den Weinkeller mit seinen Lagerfässern, daneben liegt das Archiv, in dem der Schreiber noch an seinem Tisch sitzt und sich fünf Schriftstücke lesen lassen. Manche Tote tragen ein Pulverfass auf dem Rücken: Kommt man ihnen zu nah, brennt die Lunte, und nach zweieinhalb Sekunden kracht es. Ein Pfeil lässt das Fass sofort hochgehen, ein Stoß schafft Abstand, und wer es geschickt anstellt, räumt mit einem Knall die halbe Gesellschaft ab. Hinter dem größten Fass beginnt ein vergessener Gang, und jemand hat dort Warnschilder aufgehängt, die man ernst nehmen sollte. Von ihm zweigen die Gruft der Burgkapläne und ein Eiskeller ab, weiter hinten vier blinde Gänge, in denen man im Kreis laufen kann: Am Ende des einen steht eine Tür, die man sich erst aufziehen muss, um zu sehen, was dahinter ist, der andere ist eingestürzt, und am südlichen Ende liegt ein Verlies. Hinter dem Archiv stapeln sich in einem eigenen Gang die ungeöffneten Bittschriften. In den Sackgassen liegt etwas, das den Umweg lohnt
- **Die Büchsenwerkstatt:** Am Ende des vergessenen Ganges ist eine Tür vernagelt, und dahinter hämmert jemand. Wer klopft und die Bretter abreißt, steht vor der Büchse von Meister Jörg, und der hat Kastl einiges vorzuwerfen. Danach zeigt er ihm auf dem Probierstand nebenan, woran er gearbeitet hat. Kommt ein Toter in die Werkstatt, schießt der Meister selbst. Ist der Keller leer, schickt er Kastl mit einem Seil zum Herzog, und der rückt den Schlüssel zum Brunnenhaus heraus
- **Rosenkranz, Donnerkrüge und Streithammer:** Der Rosenkranz hat sechs Läufe, die sich nach jedem Schuss um ein Sechstel weiterdrehen. Er schlägt durch jeden Harnisch, ist aber weit zu hören, und nachgeladen wird Lauf für Lauf. Pulver und Kugeln gibt es nur bei Jörg. Ein Donnerkrug brennt nach dem Werfen noch zwei Sekunden, prallt von Wänden ab und nimmt keine Rücksicht. Der Streithammer ist langsam und für Leute im Harnisch gemacht
- **Der Brunnen:** Mit Seil und Schlüssel geht Kastl zum Brunnenhaus. Dort wartet die Herzogin und erzählt ihm, was der Herzog verschwiegen hat. Ein Stein sagt, wie tief es ist, das Seil ist zu kurz, und gehalten hat es auch nicht
- **Die Höhlen:** Unten gibt es nur das Licht der Laterne. `L` löscht sie und zündet sie wieder an, und beides hat seinen Sinn: Die Verschollenen, die hier seit Jahrzehnten herumgehen, laufen auf Licht zu und hören gut. Drei Lagerplätze, Inschriften, ein in die Wand gehauener Engel und einige Sackgassen liegen am Weg, dazu Wasser, das jede Bewegung verrät. Ganz hinten atmet etwas
- **Kerker und Buch:** Sieben Ketten führen in eine Grube, und davor liegt ein Buch auf einem Pult. Wer es liest, kennt das Ende dieser Fassung; danach geht es an den Brunnen zurück
- **Als Nächstes:** der Kampf im Kerker und das Schlusskapitel, der Pulverturm, die restlichen Stimmen (Keller, Meister Jörg, Brunnen und Höhlen, Gespräche mit dem Hof) und die Gebiete vor dem Fallgitter

Die Burg selbst stammt aus dem Projekt „Burg Trausnitz“ und wird dort als reine Umgebung weitergeführt. Die Höhlen unter dem Brunnen sind frei erfunden. Lage, Höhen und Dächer stimmen mit den amtlichen Daten überein. Leiter, Krater und Schmuck sind erfunden, die Holztreppen am Wehrgang und die Einrichtung des Brunnenhauses angenommen. Der Grundriss der Räume folgt den Plänen der Burg; die innere Treppe, die Speisekammer, der ganze Keller, die Raumhöhen und die ganze Einrichtung sind angenommen, ebenso Aufteilung und Nutzung der Räume im Fürstenbau und im Mittelgeschoss. Auf den Plänen reicht der Weiße Saal durch beide Obergeschosse, hier liegt der Tanzsaal darunter.

Die Narrentreppe gibt es wirklich, aber erst seit dem Italienischen Anbau von 1575 bis 1579, also hundert Jahre nach der Spielzeit. Das ist Absicht. Lauf, Säulen und Malerei sind frei nachempfunden: Welche Figur wo steht und wie sie aussieht, stimmt nicht mit dem Original überein.

## Starten

`./start.sh` öffnet das Spiel im Browser. Jeder andere Webserver auf diesem Ordner geht auch, nur ein Doppelklick auf `index.html` nicht.

| Taste | |
|---|---|
| W A S D | gehen |
| Maus | umsehen |
| Umschalt | rennen, solange die Ausdauer reicht |
| E | Leiter hinaufsteigen, Waffen und Rüstung nehmen, Vorräte einstecken, reden, lesen, Orgel spielen, das Seil des Fallgitters kappen, den Balken von der Laubentür nehmen, Brunnenhaus auf- und abschließen; im Keller Fass wegrollen, Tür aufziehen, Bretter abreißen, Wein kosten, Faden durchschneiden |
| Linksklick | schlagen, sobald man eine Waffe hat; gehalten: ausholen und stark zuschlagen; mit dem Bogen: spannen und loslassen |
| Rechtsklick halten | decken; im letzten Moment gehoben ist es eine Parade, die den Gegner taumeln lässt |
| dabei Linksklick | wegstoßen, auch vom Wehrgang hinunter; mit zweiter Axt oder Schild hält die Linke die Deckung und stößt von selbst, die Rechte schlägt; die Hellebarde stößt nur, das lange Schwert sticht |
| 1, 2, 4, 5 | Axt, Bogen, Schwert, Hellebarde; Q oder Mausrad: die nächste |
| 7, 8, 9 | langes Messer, langes Schwert, Streithammer |
| 0, R | Rosenkranz: jeder Klick ein Schuss, Rechtsklick zielt; R lädt nach |
| G | einen Donnerkrug werfen |
| L | in den Höhlen: Laterne löschen und wieder anzünden |
| X | links Schild oder zweite Axt |
| 3, 6 | essen, Wein trinken |
| V | Vollbild an und aus, auch in den Optionen |
| K | Karte; Mausrad oder zwei Finger vergrößern, ziehen verschiebt |
| I oder Tab | Inventar; im Menü blättern A und D, die Pfeiltasten wählen aus, E benutzt, X legt ab; das Spiel steht so lange |
| J, C | Aufträge und Schriftstücke; Kastls Ausrüstung, Werte und Fähigkeiten |
| O oder Esc | Optionen, Speichern und Laden, zum Titelbild |
| U | Untertitel aus und wieder an |
| M | Musik und Geräusche aus und wieder an |
| F | Bildrate, Auflösung und Grafikkarte zeigen |

Auf dem Handy: links ziehen zum Gehen, rechts zum Umsehen, tippen zum Schlagen, gedrückt halten zum Ausholen; Decken und Waffenwechsel haben eigene Knöpfe. Lautstärken, Untertitel, Vollbild und Grafikqualität stehen in den Optionen, im Titelmenü und im Menü des Spiels.

Man beginnt im Hof vor dem äußeren Tor. Die Leiter rechts davon führt durch eine Luke auf den Wehrgang, dort steckt die erste Axt in einem Pfosten, die zweite und der Bogen kommen weiter hinten. Pfeile hebt man im Vorbeigehen wieder auf. Jeder Treffer hinterlässt eine Wunde, die nicht von selbst heilt; dagegen hilft Essen, das man einsteckt und mit `3` isst: Brot auf den Wandbrettern des Wehrgangs, in der Burg auch Braten und Bier von den Tischen. Am anderen Ende geht es hinunter in die Gasse und durch das Tor am Hungerturm in den großen Hof. Dort hilft nur noch Rennen: den Weg entlang, über die Brücke und durchs Haupttor. Gleich dahinter ist rechts das Seil festgemacht: Ein Hieb darauf oder `E`, und das Gitter stürzt herab. In die Räume kommt man vom Innenhof aus durch die Hoftür unter der Laube. Wer unterwegs ohnmächtig wird, kommt unten an der Treppe wieder zu sich. `?axt` gibt einem die Axt gleich zu Beginn, `?axt=2` beide, `?bogen` den Bogen. `?hatz` beginnt an der Treppe vor dem großen Hof, `?keller` vor der Kellertür, `?duernitz` vor der Dürnitz, mit Äxten, Schwert, Schild und Bogen. `?einer` lässt nur den Wächter auftreten, `?ohnezombie` niemanden.

![Kastls Seite im Menü](bilder/kastl.jpg)

![Das Inventar](bilder/inventar.jpg)

![Rückblick in der Hatz](bilder/hatz.jpg)

![Das Fallgitter ist unten](bilder/gitter.jpg)

![Auf dem Wehrgang](bilder/wehrgang.jpg)

![Zwei Äxte gegen zwei Hochzeitsgäste](bilder/kampf.jpg)

![Der Krater vor der Mauer](bilder/krater.jpg)

![Der Innenhof](bilder/hof.jpg)

![Die Hochzeitstafel in der Dürnitz](bilder/tafel.jpg)

![Weißer Saal mit Brautgewand](bilder/saal.jpg)

![Im Tanzsaal tanzen sie weiter, die Musik ist längst aus](bilder/tanzsaal.jpg)

![Bittsteller vor dem leeren Thron](bilder/audienz.jpg)

![Die Trinkstube](bilder/trinkstube.jpg)

![Kemenate der Herzogin](bilder/kemenate.jpg)

![Die Narrentreppe](bilder/narrentreppe.jpg)

![Die Leibwache hält die Tür zum Söller](bilder/leibwache.jpg)

![Blick vom Söller auf St. Martin](bilder/soeller.jpg)

![Im Rüstraum steht eine leichte Rüstung zwischen schweren Harnischen](bilder/ruestraum.jpg)

![Mit der Hellebarde im Tanzsaal](bilder/hellebarde.jpg)

![Die Karte zeigt nur, was man schon gesehen hat](bilder/karte.jpg)

![Der Weinkeller](bilder/keller.jpg)

![Der Schreiber im Archiv](bilder/archiv.jpg)

![Ein Pulverfass geht hoch](bilder/knall.jpg)

![Am Ende des vergessenen Ganges](bilder/gang.jpg)

![Die Herzogin am Brunnenhaus](bilder/brunnen.jpg)

![Der Engel in den Höhlen](bilder/hoehle.jpg)

![Der Kerker](bilder/kerker.jpg)

## Wie es gebaut ist

Die Umrisse sind amtliche Daten, alles Sichtbare daran entsteht beim Laden im Rechner. Quellen und Lizenzen stehen in [CREDITS.md](CREDITS.md).

| Datei | Inhalt |
|---|---|
| `js/stimmung.js` | Himmel, Dämmerlicht, Nebel und Farben des Feuers |
| `js/plan.js` | der Bauplan: Häuser, Tore, Mauern, Wege, dazu Feuer, Leiter, Äxte, Bogen, Brot, Krater, Banner, das erleuchtete Fenster, die Auftritte der Gäste, die Menge im Hof und das Fallgitter |
| `js/schauplatz.js` | vernageltes Tor, Leiter und Luke, Trümmer am Krater, Girlanden und Banner |
| `js/feuer.js` | Fackeln und Feuerkörbe, Flammen und Funkenflug |
| `js/karte.js` | die Karte: was schon aufgedeckt ist, Kartengrund, Stockwerke, Schlösser und Schlüssel |
| `js/leiter.js` | was `E` gerade tut, und der Aufstieg über die Leiter |
| `js/titel.js` | Titelbild mit Menü, Optionen, Steuerung, Rückfragen und Leistungstest |
| `js/vorspann.js`, `vorspann/` | Kapitel 1 als Bilderfolge: Reihenfolge, Text, Bewegung, Hufschlag und Knall |
| `js/musik.js`, `musik/` | welches Stück wann läuft, Übergänge, Einsatzstellen der Kampfmusik, Lautstärken |
| `js/vollbild.js` | Vollbild mit Schalter und Taste, was Escape darin tut, und wie es zurückkommt, wenn der Browser es damit beendet |
| `js/hand.js`, `form.js` | Hand, Ärmel und Axt; weiche Körper aus Abstandsfunktionen |
| `js/kampf.js`, `schlag.js` | die Regeln: Schaden, Kraft, Decken, Parade; und wie sich die Hände mit den Äxten bewegen |
| `js/held.js` | Leben, Ausdauer, Last, Gepäck, Seelenheil, Stufen, Fähigkeiten und Waffenübung: alle Stellschrauben und Regeln |
| `js/abgelegt.js`, `liegt.js` | was Kastl abgelegt hat: Liste und Regeln, und wie es am Boden aussieht |
| `js/anzeige.js` | Anzeigen unten links |
| `js/menue.js` | das Menü: Aufträge, Inventar, Kastl und Optionen; die Karte zeichnet `js/karte.js` |
| `symbole/` | Bilder der Gegenstände, aufgenommen mit `werkzeuge/symbole.mjs`, und die Zeichnungen auf den Auftragsblättern |
| `js/speicher.js` | Spielstände im Browser |
| `js/worte.js`, `sprecher.js`, `geschichte.js` | alles Gesprochene; wer wann dran ist; welche Zeile an welchem Ort und bei welchem Ereignis kommt, was sich lesen lässt und welche Gebiete sauber sind |
| `js/waffen.js` | was im Rüstraum liegt: Schwert, Schild, Hellebarde, Pfeilbündel und die Rüstung auf ihrem Ständer, dazu Braten und Krüge |
| `js/saal.js`, `saalbau.js` | die Dürnitz im Spiel: Spielleute und ihre Musik, Leuchter und Seil, geworfene Töpfe, Hinsetzen; Empore, Instrumente, Leuchter und Harnischteile als Körper |
| `js/recken.js` | die Geharnischten und der Küchenmeister: was abprallt, was umreißt, wann sie ausholen |
| `js/bogen.js`, `pfeile.js` | Bogen, Köcher und Brot; Flug der Pfeile, Steckenbleiben und Aufheben |
| `js/meute.js`, `zombie.js`, `weg.js` | wer wann auftritt und wer angreifen darf; der einzelne Tote; Wegsuche |
| `js/hatz.js`, `gitter.js` | die Menge im großen Hof: lauschen, jagen, nachrücken, drängen; das Fallgitter im Haupttor mit Haspel und Seil |
| `js/bewohner.js` | die Toten auf der Wiese, im Graben, im Innenhof und in den Räumen: wer wo steht, was er tut, wann er einen bemerkt |
| `js/soeller.js` | der Kampf um den Söller: Aufstellung, wann er zählt, wer wen angreift, Durchbruch, Sieg und Niederlage |
| `js/mensch.js` | die Lebenden: Körper, Tracht, Haltung, Blick und die Hiebe der Leibwache; `modelle/*.bin` baut `werkzeuge/menschen.mjs` |
| `js/raeume.js` | Grundriss der inneren Burg: Räume, Türen, Möbel, Lichter und Plätze der Toten in einer Liste |
| `js/innen.js`, `moebel.js`, `hausrat.js` | Wände, Gewölbe, Decken und Böden; Tafeln, Altar, Herd, Truhen, Geschenke, Leuchter; Orgel, Webstuhl, Turniergerät, Ausschank, Thron und der übrige Hausrat der neueren Räume |
| `js/narren.js` | die Narrentreppe: Läufe, Säulen, Gewölbe und welches Bild an welcher Wand ist; `texturen/narren.webp` malt `werkzeuge/malerei.mjs` |
| `js/hausnetz.js` | Wegsuche im Haus, um Möbel herum und über die innere Treppe |
| `js/kellerbau.js`, `keller.js`, `pulver.js` | Fässer, Regale, Pulte, Särge, Eis, Stützen, Gitter und Fallen im Keller; was sich dort tun lässt: Tür, Fass, Faden, Springteufel, Laterne; die Pulverknechte mit Lunte und Knall |
| `js/werkbau.js`, `werkstatt.js` | Einrichtung der Büchsenwerkstatt und des Probierstands; Meister Jörg: Bretter, Streit, Wege, was er hergibt und wann er schießt |
| `js/rosenkranz.js`, `krug.js`, `donner.js` | Rosenkranz und Donnerkrug: Netz, Haltung, Laden, Wurf; was Kugeln und Krüge anrichten |
| `js/tiefe.js`, `verschollene.js` | Kapitel 6 im Spiel: Stein, Seil und Sturz, die Laterne, Funde, das Buch und der Schluss; die Verschollenen, die nach Licht und Geräusch gehen |
| `js/hoehle.js`, `hoehlenbau.js` | Grundriss, Boden, Wände und Wasser der Höhlen, was wo liegt; Schacht, Lager, Ketten, Pult und Buch als Körper. `daten/hoehle.bin` baut `werkzeuge/hoehle.mjs`, `daten/engel.bin` baut `werkzeuge/engel.mjs` |
| `js/tracht.js` | Festkleidung, Kranz und Barett der Hochzeitsgäste |
| `daten/burg.bin` | Gelände, Gebäude, Stadt und Bäume, gebaut von `werkzeuge/gelaende.mjs` |
| `js/welt.js`, `boeden.js` | Bodenhöhe, Hindernisse, Bodenbelag; Treppen, Wehrgang und Lauben über dem Gelände |
| `js/bau.js`, `bauteile.js`, `netz.js`, `treppen.js`, `tuer.js` | Häuser, Mauern, Dächer, Treppen, Brunnenhaus |
| `js/umgebung.js`, `wald.js`, `blatt.js` | Boden, Umland, Stadt, kahle Bäume und Gras |
| `js/stoffe.js`, `glsl.js` | der große Oberflächen-Shader und seine Bausteine |
| `js/licht.js`, `bild.js` | Himmel, Schatten, Laternen, Spiegelungen; Nebel, Glättung, Bloom |
| `js/klang.js`, `leben.js` | alles Hörbare; Funken und fallende Blätter |
| `js/stimme.js`, `stimmen.js`, `stimmen/` | die eingesprochenen Sätze: abspielen am Ort des Sprechers, welche es gibt und wie lange sie dauern |
| `werkzeuge/stimmen.mjs`, `schnitt.mjs` | macht aus Aufnahmen Stimmen: Mausklicks und Stille wegschneiden, entrauschen, Lautstärke angleichen, jede Rolle mit eigenem Körper; vom Sprachmodell erzeugte Sätze behalten ihre Stimme |
| `texturen/licht.bin` | vorberechnetes indirektes Licht aus `werkzeuge/backen.mjs` |

Koordinaten in `plan.js`: x nach Osten, y nach Norden, in Metern, gezählt ab UTM 32 E 732696 / N 5380213. Höhe 0 liegt auf 460 m über dem Meer. In der Szene ist z = −y.

Nach Änderungen am Plan: `node werkzeuge/gelaende.mjs` (10 Sekunden), wenn Wege, Mauern oder Tore betroffen sind, und am Ende `node werkzeuge/backen.mjs 96` (eine Minute) für das Licht, auch wenn Feuer versetzt wurden.

## Prüfen

`PW` zeigt auf den Ordner, in dem `playwright-core` installiert ist. `weg.mjs`, `haus.mjs`, `held.mjs` und `lauben.mjs` brauchen keinen Browser.

- `test/ankunft.mjs [Ordner]`: der Anfang im Browser: Leiter, Axt, Wehrgang, Gasse und zurück; Tor und Krater halten
- `test/weg.mjs`: läuft die Wege ab und prüft Höhe, Stufen, Engstellen und dass man nicht hinauskommt
- `test/lauf.mjs`: öffnet die Seite wie ein Besucher und spielt kurz mit echten Tasten und Maus
- `test/loecher.mjs [Ordner] [Abstand] [unten|oben|innen]`: sucht Lücken, durch die man hinter die Wände oder unter den Boden sieht, vom Gelände, von allen oberen Böden und aus jedem Raum. Unter 50 Punkten sind es meist Rundungen an steilen Böschungen
- `test/treppen.mjs [Muster]`: lässt einen Toten alle Treppen hinauf- und hinabgehen und misst, wie tief Füße und Beine in den Stufen stecken; dazu, ob Fußböden den Ton dämpfen
- `test/zombie.mjs`: Wegsuche durch die Tore und über die Treppen, Kampf, Sturz, Wiederkehr
- `test/kampf.mjs`: Regeln des Kampfs in festen Schritten: Aufladen, Decken, Parade, Stoßen, Sturz vom Wehrgang, Pfeile, Brot, Auftritte
- `test/hatz.mjs [Läufe]`: ein Bot flieht mehrmals durch den großen Hof, mal ausweichend, mal stur, mal zu Fuß; dazu Fallgitter, Ohnmacht und Rechenzeit
- `test/bewohner.mjs`: die Toten auf Wiese, Graben und Hof: Plätze, Aufwachen, Verfolgung, Rechenzeit
- `test/soeller.mjs`: der Kampf um den Söller ohne Hilfe, mit früher und mit später Hilfe; dazu Plätze, Füße, Ruckler und Rechenzeit
- `test/held.mjs`: Ausdauer, Last, Sprint, Aufstieg, Fähigkeiten, Waffenübung, Wein und Rüstung, ohne Browser
- `test/menue.mjs [Ordner]`: die fünf Seiten des Menüs mit Tasten und Maus, Filtern und Sortieren, passt alles ins Fenster (`TEIL=1`); jede Fähigkeit einmal mit und einmal ohne (`TEIL=2`)
- `test/waffen.mjs`: Rüstraum und Tafel: aufnehmen, führen und ablegen, Schild und Hellebarde, enge Gänge, Rüstung, Wein und Kater, Karte, alte Spielstände
- `test/ablegen.mjs`: jede Waffe, Pfeile, Krüge und Essen ablegen und aufheben, im Inventar, im Spielstand und unter der Burg
- `test/stand.mjs`: Speichern und Laden an verschiedenen Stellen des Spiels, dazu Anzeigen und Bogen
- `test/worte.mjs`: ob die Zeilen am richtigen Ort kommen, sich nicht drängeln und sich lesen und bereden lässt, was da ist
- `test/haus.mjs`: die Räume: Wege zwischen allen Räumen, Türen breit genug, Möbel nicht im Weg, Plätze der Toten frei
- `test/raeume.mjs`: die Toten in den Räumen: Verteilung beim Durchgehen, Aufstehen von der Bank, Erschlagene an der Tafel, die verriegelte Tür
- `test/duernitz.mjs`: Dürnitz und Küche: Spielleute, Leuchter, Geharnischte, Küchenmeister, die beiden neuen Waffen, Hinsetzen und Spielstände; `TEIL=1` bis `3` nimmt nur einen Teil
- `test/hand.mjs`: Handgelenk und Griff bei jeder Waffe und in jedem Hieb, ohne Browser
- `test/titel.mjs [Ordner]`: Menü, Rückfragen, Optionen, Leistungstest und Vorspann mit Maus und Tasten; `TEIL=1` oder `2` nimmt nur eine Hälfte
- `test/musik.mjs`: welche Musik in welcher Lage läuft, mit schnell vorgestellter Uhr
- `test/letzte.mjs [Ordner]`: die letzten Toten der Burg: Kreuze auf der Karte, an jedem ist auch jemand, und der Herzog antwortet, wenn man zu früh kommt
- `test/schluessel.mjs [Ordner]`: vom Bericht beim Herzog bis zur offenen Kellertür, und auf dem Söller bewegt nur den Mund, wer spricht
- `test/orgel.mjs`: die Orgel weckt die Betenden, und sie finden herauf
- `test/grafik.mjs`: Shader ohne gemischte Zahlen (daran scheitert Direct3D unter Windows), und die Meldung, wenn die Grafikkarte aufgibt oder fehlt
- `test/vollbild.mjs`: Vollbild mit Schalter und Taste, Maus und Pause dabei, und wenn Escape es beendet
- `test/keller.mjs`: der Keller von der verschlossenen Tür bis ans Ende des Ganges: Wendeltreppe zu Fuß, Lunte und Knall, Fass, Faden, Springteufel, Schriftstücke, alte und neue Spielstände
- `test/gaenge.mjs [Ordner]`: was vom vergessenen Gang abzweigt: alles zu Fuß, Funde und Bittschrift, jeder Satz an seinem Ort, Verfolger durch alle Türen, ältere Spielstände, die Karte des Kellers
- `test/werkstatt.mjs`: das Kapitel um Meister Jörg am Stück: Bretter, Streit, Bank, Probierstand, Rosenkranz, Krüge, Hammer, Seil und Schlüssel, alte und neue Spielstände
- `test/hoehle.mjs [1|2|3]`: Kapitel 6: die Herzogin am Brunnen, Stein, Seil und Sturz (1); alle Höhlen zu Fuß, Funde, Laterne und Verschollene (2); Spielstände, Kerker, Buch und Schluss (3)
- `test/tueren.mjs`: Sieht man durch jede Tür, durch die man gehen kann, steht keine fremde Mauer in einem Raum, und wird überall das Geschoss gezeichnet, in dem man gerade ist?
- `test/lauben.mjs`: schickt Strahlen aus jeder Laube des Innenhofs und meldet Spalte an Boden, Brüstung und Rückwand
- `test/klang.mjs [Ordner]`: rechnet Spielszenen in Ton um und misst Lautstärke, Richtung und Hall; `TEIL=1` bis `7` nimmt nur einen Teil, alles auf einmal braucht viel Speicher
- `test/schau.mjs`: Bilder von festen Blickpunkten
