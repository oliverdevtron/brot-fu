# Auf der eigenen Website

Es ist eine einzige Datei. Kopieren reicht:

```html
<iframe src="/games/brot-fu/index.html" title="BROT-FU" style="width:100%;aspect-ratio:384/272;border:0" allow="fullscreen; autoplay; gamepad"></iframe>
```

- **Seitenverhältnis** 384 : 272. Ist der Rahmen breiter oder höher, füllt das Spiel ihn mit seiner Rahmenfarbe.
- **Handy:** Hochkant braucht die Touch-Steuerung rund 200 Pixel zusätzliche Höhe. Dort dem Rahmen besser eine feste Höhe geben, etwa `height: 78vh`.
- **Tastatur:** Erst ins Spiel klicken, dann gehört sie ihm.
- **Content Security Policy:** Skript und Stil stehen in der Datei, nötig sind also `script-src 'unsafe-inline'` und `style-src 'unsafe-inline'`. Nachgeladen wird nichts.
- **Daten:** Bestenliste, Kürzel und Ton-Einstellungen liegen im `localStorage` des Browsers. Keine Cookies, keine Statistik, keine Verbindung nach außen.
