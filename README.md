<p align="center"><img src="assets/titel.png" alt="Titelbild von BROT-FU: ein Junge mit Weihnachtsmütze tritt, ein Sumo-Ringer mit Soundchip auf dem Bauch wartet" width="768"></p>

<h1 align="center">BROT-FU</h1>
<p align="center"><strong>Die Faust des Brotkastens</strong></p>
<p align="center"><code>11 MEISTER</code> · <code>16 TECHNIKEN</code> · <code>16 FARBEN</code> · <code>50 HERTZ</code> · <code>1 HTML-DATEI</code> · <code>0 FRAMEWORKS</code></p>

```
    **** BROTKASTEN 64 BASIC V2 ****
 64K RAM SYSTEM  38911 BASIC BYTES FREE
READY.
LOAD"BROT-FU",8,1
```

1983 bekommt ein Elfjähriger, der eigentlich Maurer werden wollte, einen Heimcomputer in Brotkastenform. 43 Jahre später, an Heiligabend, stellt sich heraus: Die Bauteile haben die Zeit genutzt und heimlich Kung Fu gelernt.

BROT-FU ist eine Verbeugung vor den Kampfspielen, die man damals auf dem C64 so lange gespielt hat, bis der Joystick klapperte. Eigene Figuren, eigene Grafik, eigene Musik, viel Unsinn.

## Spielen

**[index.html](index.html) herunterladen, doppelklicken, Leertaste.** Keine Installation, kein Server, keine Internetverbindung. Die ganze Datei passt auf eine 5¼-Zoll-Diskette (170 KB). Das ist kein Marketing, das prüft ein Test.

| | Tastatur | Alternative |
|:--|:--|:--|
| Laufen, Springen, Ducken | Pfeiltasten | `W` `A` `S` `D` |
| Schlag | `X` | `J` |
| Tritt | `C` | `K` |
| Laib-Wurf (Balken voll) | `V` | `L` |
| **Ein Knopf, wie 1985** | `Leertaste` + Richtung | USB-Joystick |
| Pause / Titel | `P` / `Esc` | |
| Ton · Psst · Röhre · Vollbild | `7` · `8` · `9` · `0` | |

Gamepads funktionieren, auf dem Handy erscheint eine Touch-Steuerung. Der **Psst-Modus** ist für alle, bei denen nebenan jemand schläft: Die Lautstärke sinkt, dafür erscheint bei jedem Treffer ein Comic-Wort.

**Die wichtigste Regel:** Unter hohen Angriffen duckt man sich weg, über tiefe springt man. Einen Block gibt es nicht. Den gab es damals auch nicht.

<details>
<summary><strong>Alle 16 Techniken</strong></summary>

| | Schlag | Tritt |
|:--|:--|:--|
| neutral | Gerade | Kickstart |
| nach vorn | Kinnhaken | High-Byte-Kick |
| zurück | Rückhand | ROL-Kick (langsam, sehr stark) |
| unten | Kniescheiben-Ping | Low-Byte-Feger |
| unten + vorn | Stack Overflow | Scroll-Grätsche |
| in der Luft | Luftpost | Flugmodus |
| in der Luft + unten | Reset-Hammer | Head-Crash |
| in der Luft + zurück | | Return without Gosub |

Dazu der **Laib-Wurf**. Er ist genau das, wonach er klingt.
</details>

## Die elf Meister

| | Meister | Waffe | Eigenheit |
|--:|:--|:--|:--|
| 1 | **Sumo-SID** | Bauch | Drei Stimmen, ein Bauchflug |
| 2 | **Disketta** | 5¼-Zoll-Scheiben | Wegschlagen bringt Punkte |
| 3 | **Datasetto** | Kassetten-Chaku | Leidet unter Bandsalat |
| 4 | **Joystick-Joe** | Langer Knüppel | Stabhochsprung |
| 5 | **Kabel-Kalle** | Serielles Kabel | Sehr weit, aber langsam |
| 6 | **Netzteil-Norbert** | Keule und Kühlkörper | Wird heiß. Sehr heiß. |
| 7 | **Lady Lüfter** | 80-mm-Rotoren | Der Brotkasten hatte keinen Lüfter. Sie ist gekränkt. |
| 8 | **Raster-Ronin** | Rasterstrahl | Wechselt die Bildschirmseite |
| 9 | **Koppler-Klaus** | Zwei Telefonhörer | 300, 1200, 2400 Baud |
| 10 | **Strg+C** | Deine eigene | Macht dir alles nach |
| 11 | **OW-9000** | Erfahrung | Lernt, wo du hinschlägst. Ist nie schuld. |

Dazwischen liegen drei Bonusrunden. In einer davon darf Oliver endlich mauern.

<p align="center">
<img src="assets/kampf-sid.png" alt="Kampf im Kinderzimmer von 1983" width="49%"> <img src="assets/kampf-ronin.png" alt="Kampf gegen den Raster-Ronin vor Pagode und Sonnenuntergang" width="49%">
<img src="assets/bonus.png" alt="Bonusrunde: die Mauermaschine auf dem Schulhof" width="49%"> <img src="assets/kampf-ow9000.png" alt="Endgegner OW-9000 mit rotem Auge, im Hintergrund Conways Spiel des Lebens" width="49%">
<img src="assets/intro.png" alt="Cracktro mit Rasterbalken und Laufschrift" width="49%"> <img src="assets/boot.png" alt="Ladebildschirm mit bunten Rahmenstreifen" width="49%">
</p>

## Was drinsteckt

- **Ein Bildspeicher mit 384 × 272 Farbnummern.** Es gibt 16 Farben, mehr kann er nicht darstellen. Verläufe entstehen durch Dithering.
- **Skelette statt Sprites.** Jede Figur besteht aus zehn Winkeln. Die Trefferabfrage benutzt dieselben Gelenkpunkte, die man sieht.
- **Ein Klangchip in Web Audio.** Pulsweitenmodulation, Arpeggios im 50-Hz-Takt, Filterbass. Keine einzige Audiodatei.
- **Ein echtes Mini-BASIC** mit `FOR`, `IF`, `GOTO`, `PEEK` und `POKE`. Einmal `Esc` auf dem Titelbild. Ja, das Labyrinth geht:
  ```basic
  10 PRINT CHR$(205.5+RND(1));:GOTO 10
  ```
- **Conways Spiel des Lebens** im Hintergrund der letzten Bühne. Treffer säen neue Zellen.
- **Easter Eggs.** Viele. Manche hängen am Kalender. Die Liste steht in [docs/EASTER-EGGS.md](docs/EASTER-EGGS.md), aber wer sie liest, bevor er gesucht hat, muss das mit sich selbst ausmachen.

## Mitbauen

Node.js braucht man nur zum Bauen und Testen, es gibt keine Abhängigkeiten.

```bash
node tools/build.mjs        # packt src/ zu index.html
node tests/regression.mjs   # Regressionstests, inklusive komplettem Durchgang
node tests/balance.mjs      # ein Bot misst, wie schwer die Meister sind
```

| Dokument | Inhalt |
|:--|:--|
| [docs/HANDBUCH.md](docs/HANDBUCH.md) | Spielanleitung, Punkte, Taktik gegen jeden Meister |
| [docs/TECHNIK.md](docs/TECHNIK.md) | Aufbau, Bildspeicher, Skelette, Klang, KI, BASIC, eigene Gegner bauen |
| [docs/EINBETTEN.md](docs/EINBETTEN.md) | Das Spiel auf der eigenen Website |
| [docs/EASTER-EGGS.md](docs/EASTER-EGGS.md) | Spoiler |

**Was getestet ist und was nicht:** Die Regressionstests spielen das ganze Spiel in Node durch. In einem Chromium-Browser sind Darstellung, Tastatur, Tonausgabe und die Touch-Ansicht geprüft. Firefox, Safari, echte Handys und echte Gamepads stehen noch aus. Fehlerberichte sind willkommen.

## In short (English)

BROT-FU (“Bread Fu”) is a retro one-on-one fighting game in a single HTML file, a tribute to the 8-bit home computer brawlers of 1985. Eleven opponents, sixteen moves, sixteen colours, all sound synthesised live. Download `index.html`, open it, press space. Arrow keys to move, `X` to punch, `C` to kick. The game speaks German; the kicks are international.

## Rechtliches, kurz und ernst gemeint

Quelltext, Grafik und Musik stehen unter der [MIT-Lizenz](LICENSE). „Stille Nacht“ (Franz Xaver Gruber, 1818) ist gemeinfrei.

BROT-FU ist ein eigenständiges Fanprojekt, inspiriert vom Genre und besonders von *Yie Ar Kung-Fu*. Es enthält keinen Code, keine Grafik und keine Musik daraus und ist nicht mit Konami, Imagine Software oder Commodore verbunden. Genannte Marken gehören ihren Inhabern.

---

<p align="center"><sub>Gebaut an Heiligabend 2026 von Oliver Wißmann und Astra.<br>PER ASPERA AD ASTRA · <code>READY.</code></sub></p>
