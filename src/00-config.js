// ─── BROT-FU · Grundwerte ────────────────────────────────────────────────────
// Alle Dateien in src/ werden von tools/build.mjs in EINE Funktion gepackt.
// Sie teilen sich also einen Namensraum, ganz wie damals: ein Speicher, 64 KB, keine Ausreden.

const VERSION = '1.0';
const W = 384, H = 272;            // sichtbares PAL-Bild inklusive Rahmen
const BX = 32, BY = 36;            // Rahmenbreite links / oben
const IW = 320, IH = 200;          // das eigentliche Bild
const HZ = 50;                     // PAL. Alles im Spiel rechnet in 1/50 Sekunde.
const FLOOR = 166;                 // Bodenhöhe im Kampf

// Die 16 Farben. Mehr gibt es nicht, der Bildspeicher kennt nur Farbnummern.
const PAL = ['#000000', '#ffffff', '#813338', '#75cec8', '#8e3c97', '#56ac4d', '#2e2c9b', '#edf171',
  '#8e5029', '#553800', '#c46c71', '#4a4a4a', '#7b7b7b', '#a9ff9f', '#706deb', '#b2b2b2'];
const SCHWARZ = 0, WEISS = 1, ROT = 2, TUERKIS = 3, LILA = 4, GRUEN = 5, BLAU = 6, GELB = 7,
  ORANGE = 8, BRAUN = 9, HELLROT = 10, DUNKELGRAU = 11, GRAU = 12, HELLGRUEN = 13, HELLBLAU = 14, HELLGRAU = 15;
// Die nächstdunklere Farbe, für Körperteile im Schatten
const DUNKLER = [0, 15, 9, 14, 6, 11, 0, 8, 9, 0, 2, 0, 11, 5, 6, 12];

const rnd = (n = 1) => Math.random() * n;
const irnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[irnd(a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const RAD = Math.PI / 180;

// Spielstand, der Szenen überlebt
const S = {
  score: 0, hi: 0, lives: 3, stage: 0, loop: 0, nextLife: 0,
  endlos: false,        // Trainer: unendlich Leben
  stark: false,         // Trainer: doppelter Schaden
  geist: false,         // Trainer: Gegner auf Valium
  geschummelt: false,   // wer schummelt, kommt nicht in die Bestenliste
  kostuem: null,        // 'tron' | 'maurer'
  crt: true,
};
const LEBEN_BEI = [16384, 64738, 131072, 262144, 524288];

// Datumsabhängige Überraschungen
const HEUTE = new Date();
const TAG = { xmas: HEUTE.getMonth() === 11 && HEUTE.getDate() >= 24 && HEUTE.getDate() <= 26,
  handtuch: HEUTE.getMonth() === 4 && HEUTE.getDate() === 25,
  nacht: HEUTE.getHours() < 5 };

// localStorage darf fehlen (Privatmodus, file://), das Spiel läuft trotzdem
const Speicher = {
  lies(k, d) { try { const v = localStorage.getItem('brotfu.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  schreib(k, v) { try { localStorage.setItem('brotfu.' + k, JSON.stringify(v)); } catch { /* ?DEVICE NOT PRESENT ERROR */ } },
};
