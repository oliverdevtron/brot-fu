# Technik

Vanilla-JavaScript, Canvas 2D, Web Audio. Keine Bibliotheken, keine Bild- oder Tondateien, keine Netzwerkzugriffe.

## Aufbau

```
src/00-config.js     Konstanten, 16-Farben-Palette, Spielstand, Kalendertage, Speicher
src/10-font.js       eigener 8×8-Zeichensatz als Hex-Zeilen
src/20-gfx.js        Bildspeicher, Zeichenbefehle, Dithering, Logo-Schrift, Ausgabe
src/30-sound.js      Klangerzeuger, Musikplayer, Effekte
src/40-musik.js      Stücke im Mini-Trackerformat
src/50-figur.js      Posen, Skelett, Malen der Figuren
src/55-eingabe.js    Tastatur, Gamepad, Touch
src/60-kampf.js      Techniken, Kämpfer, Kampf, Anzeige
src/70-gegner.js     Wurfgeschosse, elf Meister, Gegner-KI
src/80-buehnen.js    Hintergründe, Conways Spiel des Lebens
src/85-basic.js      Textbildschirm und BASIC-Interpreter
src/90-szenen.js     Intro, Titel, Kampfablauf, Bonus, Ende, Vorführmodus
src/99-haupt.js      Start, Zeitschleife, Touch-Aufbau
```

`tools/build.mjs` hängt alle Dateien in Namensreihenfolge aneinander, packt sie in eine Funktion und setzt sie in `src/index.template.html` ein. Heraus kommt `index.html`. **Diese Datei nie von Hand ändern**, ein Test vergleicht sie mit den Quellen.

Alle Quelldateien teilen sich einen Namensraum. Das ist eine bewusste Entscheidung für ein Projekt dieser Größe: keine Importe, kein Bundler, und der Build ist kürzer als manche Build-Konfiguration.

## Zeit

Die Spiellogik läuft fest mit 50 Schritten pro Sekunde (PAL), unabhängig von der Bildwiederholrate. Alle Dauern im Code sind also Fünfzigstelsekunden. Fällt der Rechner zurück, werden höchstens 200 ms nachgeholt.

## Bild

`fb` ist ein `Uint8Array` mit 384 × 272 Farbnummern: 320 × 200 Bild plus Rahmen. Erst beim Ausgeben werden daraus echte Farben. Mehr als 16 Farben sind dadurch technisch ausgeschlossen. Der Rahmen hat eine eigene Farbe (`rahmen`, in BASIC Speicherstelle 53280) und reicht bis zum Fensterrand.

Das Bild wird intern ganzzahlig vergrößert, mit Röhrenzeilen versehen und dann vom Browser eingepasst.

## Figuren

Eine Pose ist eine Liste von zehn Winkeln: Rumpf, Kopf, zwei Arme und zwei Beine mit je zwei Gliedern. 0° zeigt nach unten, 90° nach vorn. `skelett()` macht daraus Bildpunkte und stellt die Figur so auf den Boden, dass der tiefste Punkt ihn berührt.

Zwischen Posen wird jedes Bild ein fester Anteil der Differenz überbrückt. Schnelle Techniken haben einen hohen Anteil, deshalb schnappen sie.

**Treffer:** Während der aktiven Bilder einer Technik prüft `spitzen()` Kreise an Faust, Fuß und entlang der Waffe gegen Kapseln um Kopf, Rumpf und Beine. Dazu kommen zwei klare Regeln, damit das Spiel fair bleibt: Hohe Angriffe (`H`) verfehlen Geduckte immer, tiefe (`L`) verfehlen Springende immer.

## Klang

| Element | Umsetzung |
|:--|:--|
| Pulswelle mit fester Breite | `PeriodicWave` aus der Fourier-Reihe |
| Pulsweitenmodulation | Sägezahn minus verzögerter Sägezahn, die Verzögerung wandert |
| Akkorde | ein Oszillator, der alle 20 ms die Tonhöhe wechselt |
| Bass | Sägezahn durch resonanten Tiefpass |
| Kampfschrei | Sägezahn durch drei Formantfilter |

Ein Stück besteht aus Zeilen wie `A4:6 C5:2 | -:8` (Note, Länge in Sechzehnteln, `-` ist Pause). Alle Stimmen eines Stücks müssen gleich lang sein, ein Test prüft das.

## Gegner-KI

Kein neuronales Netz, sondern ein Würfel mit Charakter. Jeder Meister hat ein paar Zahlen:

| Wert | Bedeutung |
|:--|:--|
| `takt` | Bilder zwischen zwei Entscheidungen |
| `mut` | Wahrscheinlichkeit, in Reichweite anzugreifen |
| `wach` | Wahrscheinlichkeit, auf deinen Angriff zu reagieren |
| `dist` | Lieblingsabstand |
| `tempo`, `kraft` | Laufgeschwindigkeit, Schadensfaktor |

Dazu kommen gewichtete Techniken (`nah`), eine Spezialfunktion (`spezial`) und wahlweise eine Deckung (`blockt`). OW-9000 zählt, auf welcher Höhe er getroffen wurde, und deckt die häufigste.

### Einen eigenen Meister bauen

Einen Eintrag in `GEGNER` ergänzen (`src/70-gegner.js`): Name, Aussehen (`look`), Zahlen (`ki`), Techniken. Der kleinste sinnvolle Gegner braucht keine eigenen `zuege`. Danach:

```bash
node tools/build.mjs && node tests/regression.mjs && node tests/balance.mjs
```

Ein paar Stellen kennen die Anzahl elf fest: die Tests, `tests/balance.mjs` und Texte im Spiel.

## Balance messen

`tests/balance.mjs` lässt einen mittelguten Bot gegen jeden Meister antreten. Der Bot ist derselbe, der im Vorführmodus spielt. Die Siegquoten sind ein Vergleichsmaß zwischen den Meistern, keine Vorhersage für Menschen.

## BASIC

Rekursiver Abstieg für Ausdrücke, eine flache Liste von Anweisungen für Programme, zwölf Anweisungen pro Bild. Eine Endlosschleife friert deshalb nichts ein, `Esc` bricht ab.

Vorhanden: `PRINT` `?` `LET` `IF…THEN` `FOR…NEXT` `GOTO` `POKE` `PEEK` `SYS` `LIST` `RUN` `NEW` `CLR` `LOAD` `SAVE` `END` `STOP` `REM`, dazu `RND INT ABS SIN COS SQR ASC LEN CHR$ TI TI$`. Wie früher zählen bei Variablen nur die ersten zwei Buchstaben. Nicht vorhanden: `INPUT`, `GOSUB`, `DIM`, `DATA`.

## Entwickler-Hintertür

`index.html#kampf=7` startet direkt bei Meister 7, `index.html#szene=bonus&arg=1` eine beliebige Szene. Beides sperrt die Bestenliste.

## Bilder erzeugen

`node tools/bilder.mjs` rendert die README-Bilder ohne Browser. `node tools/bilder.mjs bogen ORDNER` erzeugt Kontaktbögen aller Szenen, praktisch nach Änderungen an der Grafik.

## Barrierefreiheit

Bei der Systemeinstellung „Bewegung reduzieren“ entfallen die bunten Ladestreifen im Rahmen. Das Spiel lässt sich vollständig ohne Ton spielen.
