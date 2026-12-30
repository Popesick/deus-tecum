# Quellen

Bauteile, Shader, Licht, Flammen, Bäume, Schmuck, Hand, Gewand, Waffen, Rüstung, Karte, Bewegungen sowie Wind, Tropfen, Feuergeräusch, Hufschlag, Knall, Lunte, Schellen, Orgel und Hall sind für dieses Spiel und seine Vorgänger „Bergstadt“ und „Burg Trausnitz“ entstanden. Fremd sind:

## Die Burg

| Was | Quelle | Lizenz |
|---|---|---|
| Gebäude der Burg und der Stadt (LoD2), Gelände (DGM1), Luftbild als Vorlage für die Bäume (DOP40) | [Bayerische Vermessungsverwaltung, OpenData](https://geodaten.bayern.de/opengeodata/), www.geodaten.bayern.de | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de), bearbeitet |
| Wege, Stützmauern und Durchfahrten in `js/plan.js`, Rohfassung in `werkzeuge/daten/wege_osm.json` | © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| Lageplan mit Mauern und Türmen als Vorlage, `werkzeuge/daten/plan013.png` | A. Mitterwieser, [Die Residenzen von Landshut, 1927](https://commons.wikimedia.org/wiki/File:Die_Residenzen_von_Landshut_(1927)_-_013.jpg) | gemeinfrei |

Farben, Fensterreihen, Laubengänge, die überdachte Hoftreppe und der Ziehbrunnen sind nach Fotos auf Wikimedia Commons eingetragen. Die Fotos selbst sind nicht enthalten. Die Bilder der Narrentreppe sind nach Beschreibungen der echten Treppe neu erfunden, kein Foto und kein altes Bild steckt darin.

## Oberflächen, Figuren und Ton

| Was | Quelle | Lizenz |
|---|---|---|
| Stein `rock_08`, Putz `white_rough_plaster`, Holz `rough_wood`, Leder `brown_leather`, Erde `brown_mud`, Rinde `bark_brown_02` | [Poly Haven](https://polyhaven.com/textures) | CC0 |
| Metall `Metal002`, Moos `Moss002`, Blätter `LeafSet027` und `LeafSet017` | [ambientCG](https://ambientcg.com) | CC0 |
| Zombie: Grundkörper, Skelett, Gewichte, Formregler und Hautfoto `old_lightskinned_male` | [MakeHuman](https://github.com/makehumancommunity) | CC0 |
| Herzog, Hof und Leibwache: Grundkörper, Skelett, Gewichte, Formregler und Hautfotos `middleage_lightskinned_male`, `middleage_lightskinned_female`, `young_lightskinned_male`, `young_lightskinned_female`; Kleidung, Rüstung und Haare sind eigene Arbeit (`werkzeuge/menschen.mjs`) | [MakeHuman](https://github.com/makehumancommunity) | CC0 |
| Geharnischte, Küchenmeister und Meister Jörg: Grundkörper, Skelett, Gewichte, Formregler und Hautfotos wie oben; Harnische, Schürze und Haltung sind eigene Arbeit (`werkzeuge/menschen.mjs`) | [MakeHuman](https://github.com/makehumancommunity) | CC0 |
| Gemalte Figuren der Narrentreppe: Grundkörper und Skelett; Haltung, Kostüme und Malweise sind eigene Arbeit (`werkzeuge/malerei.mjs`) | [MakeHuman](https://github.com/makehumancommunity) | CC0 |
| Stimmen von Kastl und den Toten (`stimmen/`) | für dieses Spiel vom Autor eingesprochen, bearbeitet mit `werkzeuge/stimmen.mjs` | eigene Aufnahme |
| Stimmen von Ludwig, Amalia, Emmeram, Sixt und Jobst (`stimmen/`) | künstlich, vom Autor mit dem Sprachmodell [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) in [VoiceStudio](https://github.com/debpalash/voicestudio) erzeugt | eigenes Werk, Modell unter Apache 2.0 |
| Titellied, vier ruhige Stücke und zwei Kampfstücke (`musik/`) | vom Autor dieses Spiels mit [Suno](https://suno.com) erzeugt | eigenes Material, Rechte auch zur kommerziellen Nutzung vorhanden |
| Titelbild, das Bildnis daraus im Menü und fünfzehn Bilder des Vorspanns (`vorspann/`) | vom Autor dieses Spiels mit KI erzeugt | eigenes Material |
| Bilder der Gegenstände und Zeichnungen auf den Auftragsblättern (`symbole/`) | aufgenommen im Spiel mit `werkzeuge/symbole.mjs`; `blatt_burg.webp` nach einem Bild des Vorspanns, `blatt_brunnen.webp` nach einem Bild aus dem Spiel | eigene Arbeit |
| Wieherndes Pferd (`vorspann/wiehern.mp3`) | [Wiehern.ogg](https://commons.wikimedia.org/wiki/File:Wiehern.ogg) von Hü, entrauscht | gemeinfrei |
| Schrift der Menüs: Grenze Gotisch (`schrift/`) | [Omnibus-Type](https://github.com/Omnibus-Type/Grenze-Gotisch) | SIL Open Font License 1.1, siehe `schrift/OFL.txt` |
| Stimme des Zombies; Luftzug der Axt | [Zombies Sound Pack](https://opengameart.org/content/zombies-sound-pack) und [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) von artisticdude | CC0 |
| Schritte auf Stein, schleifender Fuß | [Fantozzi's Footsteps](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) von Fantozzi | CC0 |
| Stiefel, Aufprall, Gürtelschnalle | [Fantasy Weapons and Apparel SFX Library](https://opengameart.org/content/fantasy-weapons-and-apparel-sfx-library) von Vehicle | CC0 |
| Stahl auf Stein | [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) von StarNinjas | CC0 |
| Kette, Steine, Nasses | [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx) von rubberduck | CC0 |
| Bloße Füße, Hieb, Stoff | [50 RPG sound effects](https://opengameart.org/content/50-rpg-sound-effects) von Kenney | CC0 |
| three.js (r188) | [threejs.org](https://threejs.org) | MIT, siehe `lib/LICENSE` |

Die Scans sind verkleinert und umgepackt: Farbe und Höhe in `*_f.webp`, Normale und Rauheit in `*_n.jpg`. Zombie und Aufnahmen stammen fertig aus dem Projekt „Bergstadt“; dort liegen auch die Skripte, die sie zusammenbauen. Die Burg kommt aus dem Projekt „Burg Trausnitz“.
