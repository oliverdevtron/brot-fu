// ─── Bühnen ──────────────────────────────────────────────────────────────────
// fest() wird einmal gemalt und zwischengespeichert, lebt() jedes Bild darübergelegt.
class Buehne {
  constructor(fest, lebt) { this.fest = fest; this.lebt = lebt; }
  male(k) {
    if (!this.bild) {
      const alt = fb.slice(), s = [ox, oy]; bildInnen(); rect(0, 0, IW, IH, SCHWARZ); this.fest();
      this.bild = new Uint8Array(IW * IH); for (let y = 0; y < IH; y++) this.bild.set(fb.subarray((y + BY) * W + BX, (y + BY) * W + BX + IW), y * IW);
      fb.set(alt); [ox, oy] = s;
    }
    for (let y = 0; y < IH; y++) { const zy = y + oy; if (zy < cy0 || zy >= cy1) continue; const dx = ox - BX; for (let x = 0; x < 1; x++) { const a = Math.max(0, dx), n = IW - Math.abs(dx); fb.set(this.bild.subarray(y * IW + Math.max(0, -dx), y * IW + Math.max(0, -dx) + n), zy * W + BX + a); } }
    if (this.lebt) this.lebt(k, k.t);
  }
}
const schneeP = Array.from({ length: 60 }, () => ({ x: rnd(IW), y: rnd(IH), v: 0.3 + rnd(0.7), p: rnd(6) }));
function schnee(x0, y0, x1, y1, t, n = 60) { for (let i = 0; i < n; i++) { const s = schneeP[i], x = x0 + ((s.x + Math.sin(t * 0.02 + s.p) * 8 + 400) % (x1 - x0)), y = y0 + ((s.y + t * s.v) % (y1 - y0)); px(x, y, WEISS); if (s.v > 0.75) px(x + 1, y, WEISS); } }
function sterne(n, h, t = 0) { for (let i = 0; i < n; i++) { const x = (i * 97 + 13) % IW, y = (i * 53 + 7) % h; if ((i + (t >> 4)) % 11) px(x, y, i % 3 ? HELLGRAU : WEISS); } }
function baum(x, y, t) {   // Weihnachtsbaum
  rect(x - 3, y - 8, 6, 8, BRAUN); for (let i = 0; i < 3; i++) poly([[x, y - 62 + i * 14], [x - 14 - i * 5, y - 32 + i * 13], [x + 14 + i * 5, y - 32 + i * 13]], i & 1 ? GRUEN : GRUEN);
  for (let i = 0; i < 3; i++) line(x - 12 - i * 5, y - 32 + i * 13, x + 14 + i * 5, y - 32 + i * 13, DUNKELGRAU);
  const F = [ROT, GELB, HELLBLAU, WEISS, LILA]; for (let i = 0; i < 16; i++) { const h = 12 + (i * 23) % 46, b = h * 0.34, xx = x - b + ((i * 37) % 100) / 100 * b * 2; rect(xx, y - 62 + h, 2, 2, (t >> 4) % 3 === i % 3 ? DUNKELGRAU : F[i % 5]); }
  text('★', x - 4, y - 69, GELB);
}

// Conways Spiel des Lebens. Läuft im Hintergrund der letzten Bühne, und jeder Treffer sät neue Zellen.
const Leben = {
  b: 40, h: 17, z: null, t: 0,
  init() { this.z = new Uint8Array(this.b * this.h); this.gleiter(4, 3); this.gleiter(20, 2); this.saat(30, 9); },
  setze(x, y, m) { m.forEach(([i, j]) => { this.z[((y + j + this.h) % this.h) * this.b + ((x + i + this.b) % this.b)] = 1; }); },
  gleiter(x, y) { this.setze(x, y, [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]); },
  saat(x, y) { this.setze(x, y, [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]]); },   // R-Pentomino: fünf Zellen, 1103 Generationen Ärger
  schritt() {
    const { b, h, z } = this, n = new Uint8Array(b * h); let s = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) c += z[((y + j + h) % h) * b + ((x + i + b) % b)]; n[y * b + x] = c === 3 || (c === 2 && z[y * b + x]) ? 1 : 0; s += n[y * b + x]; }
    this.z = n; if (s < 5) this.gleiter(irnd(b), irnd(h));
  },
  male() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.b; x++) if (this.z[y * this.b + x]) { rect(x * 8 + 1, y * 8, 6, 6, BLAU); rect(x * 8 + 2, y * 8 + 1, 4, 1, HELLBLAU); } },
};

function chip(x, y, w, h, s) { rect(x, y, w, h, SCHWARZ); box(x, y, w, h, DUNKELGRAU); for (let i = 4; i < w - 2; i += 6) { rect(x + i, y - 3, 3, 3, HELLGRAU); rect(x + i, y + h, 3, 3, GRAU); } disc(x + 4, y + h / 2, 1, DUNKELGRAU); text(s, x + (w - s.length * 8) / 2, y + h / 2 - 3, GRAU); }

const BUEHNEN = {
  // 1983: das Kinderzimmer, in dem alles anfing
  zimmer: new Buehne(() => {
    rect(0, 0, IW, 140, BLAU); for (let x = 0; x < IW; x += 16) for (let y = 0; y < 136; y += 16) { px(x + 8 + (y & 16 ? 8 : 0), y + 8, HELLBLAU); px(x + 9 + (y & 16 ? 8 : 0), y + 8, HELLBLAU); }
    rect(0, 136, IW, 4, HELLGRAU); rect(0, 140, IW, 60, BRAUN); for (let y = 144; y < 200; y += 8) { rect(0, y, IW, 1, ORANGE); for (let x = (y * 7) % 60; x < IW; x += 60) rect(x, y - 7, 1, 7, SCHWARZ); }
    rect(118, 22, 76, 62, HELLGRAU); rect(122, 26, 68, 54, SCHWARZ); disc(174, 40, 7, HELLGRAU); disc(171, 38, 6, SCHWARZ); for (let i = 0; i < 18; i++) px(124 + (i * 29) % 64, 28 + (i * 17) % 34, WEISS);
    for (let i = 0; i < 6; i++) rect(122 + i * 12, 68 - (i * 5) % 9, 11, 12 + (i * 5) % 9, DUNKELGRAU); rect(114, 84, 84, 4, WEISS);
    rect(8, 84, 92, 5, ORANGE); rect(10, 89, 5, 50, BRAUN); rect(92, 89, 5, 50, BRAUN); brotkasten(48, 70, 1); rect(12, 48, 34, 36, HELLGRAU); rect(12, 48, 34, 36, GRAU); rect(15, 51, 28, 24, SCHWARZ); rect(38, 78, 4, 2, ROT);
    rect(214, 24, 34, 46, SCHWARZ); box(214, 24, 34, 46, WEISS); poly([[231, 32], [222, 56], [231, 51], [240, 56]], HELLGRAU); line(231, 32, 231, 51, GRAU); rect(218, 62, 26, 2, GELB);
    rect(206, 80, 50, 3, ORANGE); for (let i = 0; i < 9; i++) rect(208 + i * 5, 80 - 10 - (i * 7) % 4, 4, 10 + (i * 7) % 4, [ROT, GRUEN, HELLGRAU, LILA, GELB][i % 5]);
    rect(258, 108, 62, 30, WEISS); rect(258, 114, 62, 24, ROT); rect(300, 102, 20, 14, HELLGRAU); for (let i = 0; i < 6; i++) disc(266 + i * 10, 126, 3, GELB);
  }, (k, t) => {
    rect(16, 52, 26, 22, BLAU); text('RUN', 17, 54, HELLBLAU); if ((t >> 4) & 1) rect(18, 64, 6, 6, HELLBLAU);
    if (TAG.xmas) { schnee(123, 27, 189, 79, t, 26); baum(224, 140, t); rect(196, 130, 13, 10, ROT); rect(202, 130, 2, 10, GELB); rect(240, 132, 11, 8, HELLBLAU); rect(245, 132, 2, 8, WEISS); }
  }),
  tempel: new Buehne(() => {
    verlauf(0, 0, IW, 118, [BLAU, LILA, ROT, ORANGE, GELB]); disc(222, 74, 21, GELB); disc(222, 74, 18, WEISS);
    poly([[60, 118], [128, 44], [148, 58], [160, 50], [226, 118]], LILA); poly([[104, 70], [128, 44], [148, 58], [138, 66], [128, 60], [118, 72]], WEISS); poly([[0, 118], [30, 86], [70, 118]], BLAU); poly([[210, 118], [270, 88], [320, 108], [320, 118]], BLAU);
    rect(0, 118, IW, 22, BLAU); for (let i = 0; i < 40; i++) rect((i * 47) % IW, 120 + (i * 7) % 18, 6 + (i % 4) * 4, 1, i % 3 ? HELLBLAU : GELB);
    const dach = (x, y, b, c) => { poly([[x - b, y], [x + b, y], [x + b * 0.62, y - 9], [x - b * 0.62, y - 9]], c); rect(x - b - 3, y - 2, 5, 2, c); rect(x + b - 2, y - 2, 5, 2, c); rect(x - b, y, b * 2, 1, SCHWARZ); };
    for (let i = 0; i < 4; i++) { rect(40 - 15 + i * 2, 118 - i * 23, 30 - i * 4, 23, i & 1 ? HELLROT : ROT); for (let j = 0; j < 3; j++) rect(30 + i + j * 8 - (j ? i * 0.6 : 0), 124 - i * 23, 4, 9, GELB); dach(40, 119 - i * 23, 27 - i * 3, SCHWARZ); } line(40, 26, 40, 40, SCHWARZ);
    rect(0, 140, IW, 60, ORANGE); for (let y = 140, i = 0; y < 200; y += 5 + i, i++) rect(0, y, IW, 1, BRAUN); for (let x = -160; x < 480; x += 32) line(160 + (x - 160) * 0.7, 140, 160 + (x - 160) * 1.5, 200, BRAUN);
    for (const x of [286, 306]) rect(x, 60, 6, 82, ROT); rect(276, 56, 46, 6, SCHWARZ); rect(280, 68, 40, 4, ROT); text('64', 289, 75, SCHWARZ);
  }, (k, t) => {
    for (let i = 0; i < 10; i++) rect((i * 61 + (t >> 2)) % IW, 121 + (i * 5) % 16, 5, 1, WEISS);
    if (TAG.xmas) schnee(0, 0, IW, 140, t, 50);
    for (const x of [90, 256]) { const w = Math.sin(t * 0.04 + x) * 2; line(x, 0, x + w, 18, SCHWARZ); ellipse(x + w, 25, 8, 7, SCHWARZ); ellipse(x + w, 25, 7, 6, ROT); rect(x + w - 1, 20, 2, 11, GELB); }
    if (TAG.nacht) bild(BILD.schaf, (t * 0.5) % 420 - 50, 126);
  }),
  // 1987: Schulhof. Hier wechselten selbst geschriebene Spiele den Besitzer.
  hof: new Buehne(() => {
    verlauf(0, 0, IW, 100, [HELLBLAU, HELLBLAU, TUERKIS, WEISS]); for (const [x, y] of [[40, 20], [190, 14], [280, 34]]) { ellipse(x, y, 18, 5, WEISS); ellipse(x + 8, y - 4, 10, 5, WEISS); }
    rect(0, 98, IW, 40, GRUEN); for (let i = 0; i < 60; i++) { disc((i * 37) % IW, 99 + (i % 3), 4, GRUEN); px((i * 53) % IW, 100 + (i * 7) % 34, HELLGRUEN); }
    rect(60, 44, 200, 92, HELLROT); for (let y = 48; y < 136; y += 6) for (let x = 60 + ((y / 6) & 1) * 6; x < 256; x += 12) rect(x, y, 1, 5, ROT); for (let y = 47; y < 136; y += 6) rect(60, y, 200, 1, ROT);
    poly([[54, 45], [266, 45], [246, 28], [74, 28]], DUNKELGRAU);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) if (i < 2 || i > 3 || j === 0) { rect(70 + i * 32, 56 + j * 38, 20, 24, WEISS); rect(72 + i * 32, 58 + j * 38, 7, 20, BLAU); rect(81 + i * 32, 58 + j * 38, 7, 20, BLAU); }
    rect(142, 96, 36, 40, BRAUN); rect(159, 96, 2, 40, SCHWARZ); disc(160, 38, 11, SCHWARZ); disc(160, 38, 10, WEISS); line(160, 38, 164, 34, SCHWARZ); line(160, 38, 154, 43, SCHWARZ);
    rect(18, 72, 8, 66, BRAUN); for (const [a, b, r] of [[22, 58, 18], [10, 70, 12], [36, 70, 13]]) disc(a, b, r, GRUEN); for (let i = 0; i < 24; i++) px(4 + (i * 13) % 42, 46 + (i * 17) % 34, HELLGRUEN);
    rect(0, 136, IW, 64, GRAU); for (let i = 0; i < 90; i++) px((i * 71) % IW, 138 + (i * 29) % 60, i & 1 ? DUNKELGRAU : HELLGRAU); line(0, 160, 90, 200, WEISS); line(320, 150, 200, 200, WEISS);
    rect(268, 100, 50, 26, WEISS); box(268, 100, 50, 26, SCHWARZ); text('SPIELE', 269, 104, BLAU); text('5 DM', 277, 114, ROT); rect(272, 126, 3, 14, BRAUN); rect(311, 126, 3, 14, BRAUN); rect(264, 138, 56, 4, ORANGE); for (let i = 0; i < 4; i++) bild(BILD.diskette, 267 + i * 13, 128);
  }, (k, t) => { if (TAG.xmas) schnee(0, 0, IW, 170, t); const x = (t * 0.7) % 700 - 60; if (x < IW) { const f = (t >> 3) & 1; line(x, 20 + f * 2, x + 4, 22, SCHWARZ); line(x + 4, 22, x + 8, 20 + f * 2, SCHWARZ); } }),
  platine: new Buehne(() => {
    rect(0, 0, IW, IH, GRUEN); for (let i = 0; i < 26; i++) { const x = (i * 41) % IW, y = (i * 23) % 130, l = 20 + (i * 17) % 60; line(x, y, x + l, y, HELLGRUEN); line(x + l, y, x + l + 12, y + 12, HELLGRUEN); line(x + l + 12, y + 12, x + l + 12, y + 40, HELLGRUEN); disc(x, y, 2, HELLGRAU); px(x, y, SCHWARZ); }
    chip(18, 20, 84, 22, '6510'); chip(120, 12, 92, 24, 'VIC-II'); chip(232, 24, 74, 22, 'SID'); chip(30, 72, 66, 20, 'CIA 1'); chip(226, 74, 66, 20, 'CIA 2'); chip(118, 58, 86, 20, 'KERNAL');
    for (const [x, h] of [[8, 40], [108, 30], [212, 34], [304, 44]]) { rect(x - 7, 138 - h, 15, h, SCHWARZ); rect(x - 6, 138 - h, 13, h, BLAU); rect(x - 5, 138 - h, 3, h, HELLBLAU); ellipse(x, 138 - h, 7, 3, HELLGRAU); line(x - 3, 138 - h, x + 3, 138 - h, GRAU); }
    for (let i = 0; i < 5; i++) { const x = 130 + i * 15; rect(x, 118, 10, 6, HELLROT); rect(x + 2, 118, 1, 6, BRAUN); rect(x + 5, 118, 1, 6, SCHWARZ); rect(x + 7, 118, 1, 6, GELB); rect(x - 2, 121, 2, 1, HELLGRAU); rect(x + 10, 121, 2, 1, HELLGRAU); }
    rect(0, 138, IW, 62, DUNKELGRAU); rect(0, 138, IW, 2, HELLGRAU); for (let i = 0; i < 27; i++) { rect(i * 12 + 2, 142, 8, 34, i & 1 ? GELB : ORANGE); rect(i * 12 + 2, 142, 2, 34, WEISS); }
  }, (k, t) => { for (let i = 0; i < 9; i++) { const x = (i * 41 * 3) % IW, y = (i * 69) % 130, l = 20 + (i * 51) % 60, p = (t * 1.2 + i * 30) % (l + 40); if (p < l) rect(x + p, y - 1, 3, 3, WEISS); } }),
  rack: new Buehne(() => {
    rect(0, 0, IW, 140, SCHWARZ); for (let i = 0; i < 6; i++) { const x = 6 + i * 53; rect(x, 14, 46, 124, DUNKELGRAU); rect(x + 2, 16, 42, 120, SCHWARZ); for (let j = 0; j < 10; j++) { rect(x + 4, 18 + j * 12, 38, 10, j % 4 === 3 ? BLAU : DUNKELGRAU); for (let m = 0; m < 6; m++) rect(x + 18 + m * 4, 20 + j * 12, 2, 6, SCHWARZ); } }
    for (let i = 0; i < 7; i++) { const c = [ROT, GELB, HELLBLAU, GRUEN, HELLGRAU, ORANGE, LILA][i]; for (let x = 0; x < IW; x++) px(x, 3 + i + Math.sin(x * 0.03 + i) * 4 + 4, c); }
    rect(0, 138, IW, 62, GRAU); for (let x = 0; x < IW; x += 40) for (let y = 138; y < 200; y += 20) box(x, y, 41, 21, DUNKELGRAU); rect(0, 138, IW, 2, WEISS);
    rect(122, 58, 76, 44, SCHWARZ); box(122, 58, 76, 44, HELLGRAU); 
  }, (k, t) => {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) if (!(i > 1 && i < 4 && j > 2 && j < 8)) { const h = (i * 31 + j * 17); rect(12 + i * 53, 20 + j * 12, 2, 2, ((t >> 3) + h) % 7 < 3 ? HELLGRUEN : DUNKELGRAU); rect(16 + i * 53, 20 + j * 12, 2, 2, ((t >> 2) + h) % 13 < 2 ? ROT : DUNKELGRAU); rect(12 + i * 53, 24 + j * 12, 4, 1, (t + h) % 97 < 30 ? GELB : DUNKELGRAU); }
    text('MAILBOX', 132, 63, HELLGRUEN); text(['300 BAUD', 'CONNECT', 'LOGIN:', 'JOSHUA'][(t >> 6) & 3], 128, 76, GRUEN); if ((t >> 4) & 1) rect(128, 88, 7, 7, GRUEN);
  }),
  gitter: new Buehne(() => {
    rect(0, 0, IW, IH, SCHWARZ); for (let i = 0; i < 30; i++) px((i * 97) % IW, (i * 31) % 130, DUNKELGRAU);
    rect(0, 138, IW, 62, SCHWARZ); for (let i = 0, y = 138; y < 200; i++, y += 3 + i * 1.6) rect(0, y, IW, 1, i ? HELLBLAU : TUERKIS); for (let x = -640; x <= 960; x += 40) line(160 + (x - 160) * 0.42, 138, 160 + (x - 160) * 1.25, 200, BLAU);
  }, (k, t) => {
    if (!Leben.z) Leben.init(); if (t % 8 === 0) Leben.schritt(); Leben.male();
    if (k.fx && k.stop === 3 && k.p) Leben.saat((k.e.x / 8) | 0, 10);
    if (k.def && k.def.boss) { disc(160, 58, 34, SCHWARZ); disc(160, 58, 31, DUNKELGRAU); disc(160, 58, 28, SCHWARZ); disc(160, 58, 22, BRAUN); const g = k.p ? clamp((k.p.x - 160) * 0.06, -8, 8) : 0; disc(160 + g, 58, 13 + Math.sin(t * 0.05) * 1.5, ROT); disc(160 + g, 58, 6, HELLROT); disc(160 + g, 58, 2, GELB); line(142, 40, 150, 34, HELLGRAU); }
  }),
};
