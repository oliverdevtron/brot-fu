// ─── Figuren ─────────────────────────────────────────────────────────────────
// Kämpfer sind Skelette aus zehn Winkeln. 0° zeigt nach unten, 90° nach vorn, 180° nach oben.
// Reihenfolge: Rumpfneigung, Kopf, vorderer Arm (oben, unten), hinterer Arm, vorderes Bein, hinteres Bein.
const POSE = {
  steh: [6, 0, 55, 125, 25, 115, 24, -6, -16, -34], geh1: [6, 0, 55, 125, 25, 115, 32, 8, -26, -44], geh2: [6, 0, 55, 125, 25, 115, -6, -28, 14, 2],
  hock: [30, -12, 66, 135, 40, 125, 100, -10, 50, -78], sprung: [10, 0, 70, 140, -30, 20, 70, -30, 35, -60], fall: [0, 0, 110, 130, -60, -20, 30, -10, -10, -50],
  hol: [-4, 0, -30, 100, 45, 120, 24, -6, -16, -34], gerade: [16, 0, 88, 90, -25, 80, 38, 0, -32, -38], hoch: [8, 0, 120, 117, -25, 80, 34, 0, -28, -36],
  ruecken: [-8, 0, 40, 120, 96, 94, 30, 0, -26, -32], hockhol: [30, -12, 0, 110, 40, 125, 100, -10, 50, -78], hockschlag: [34, -14, 84, 88, 20, 110, 100, -10, 50, -78],
  aufwaerts: [-6, 0, 152, 174, -20, 60, 15, 0, -15, -20], trittHol: [-4, 0, 40, 120, 20, 110, 84, -20, -6, -14], tritt: [-22, 10, 20, 90, -30, 40, 92, 92, -6, -10],
  trittHoch: [-38, 15, 10, 70, -40, 20, 128, 126, -8, -12], dreh1: [-6, 0, 80, 110, -70, -60, 40, -40, -6, -10], dreh: [-30, 10, -20, 40, 60, 100, 110, 106, -10, -14],
  feger: [-10, 0, 30, 100, -50, -20, 86, 88, 70, -76], rutsch: [-56, 40, -60, -50, 40, 90, 80, 87, 70, 20],
  lufttritt: [14, 0, 50, 110, -40, 0, 82, 86, 62, -58], sturz: [-12, 0, 60, 110, -50, -20, 48, 46, 70, -50], luftrueck: [48, -30, 60, 110, 20, 60, 40, -30, -92, -90],
  luftschlag: [26, 0, 92, 90, -30, 60, 60, -30, 30, -60], hammer: [36, 0, 42, 38, -30, 30, 60, -40, 30, -70],
  wurfHol: [-14, 0, 170, 200, 160, 190, 24, -6, -16, -34], wurf: [18, 0, 95, 85, 100, 90, 40, 0, -34, -38],
  getroffen: [-24, -25, 20, 60, -20, 30, 20, -10, -20, -30], getroffenTief: [34, 15, 40, 80, 20, 70, 24, -20, -16, -40],
  ko: [-88, -5, -130, -110, 95, 95, 84, 87, 80, 72], sieg: [0, 0, 165, 178, 160, 172, 14, 0, -14, -4], essen: [0, 0, 60, 162, 10, 20, 10, 0, -10, -6],
  flug: [80, -60, 98, 95, 94, 90, -80, -85, -88, -92], benommen: [12, 30, 15, 10, -5, 0, 18, -8, -12, -22], gruss: [48, 20, 10, 20, 0, 10, 4, 0, -4, 0],
  ruhe: [0, 0, 8, 14, -8, -2, 6, 0, -6, -2], zeigen: [2, 0, 100, 98, -8, 0, 8, 0, -8, -4], tippen: [18, 10, 50, 85, 45, 82, 88, 0, 84, 0], ruder: [6, 0, 20, 160, 10, 60, 24, -6, -16, -34],
  schwebe: [0, 0, 60, 100, 40, 80, 20, -30, -5, -50],
};
const vek = (a, l) => [Math.sin(a * RAD) * l, Math.cos(a * RAD) * l];

// Rechnet aus Winkeln echte Bildpunkte. Dieselben Punkte benutzt später die Trefferabfrage.
function skelett(p, look, x, y, dir, luft) {
  const s = look.s || 1, bein = 13 * s, rumpf = 17 * s, arm = 10 * s, kopf = (look.kopf || 6) * s;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], q = {};
  const hals = [Math.sin(p[0] * RAD) * rumpf, -Math.cos(p[0] * RAD) * rumpf], sch = [hals[0] * 0.88, hals[1] * 0.88];
  q.hals = hals; q.kopf = add(hals, [Math.sin((p[0] + p[1]) * RAD) * (kopf + s), -Math.cos((p[0] + p[1]) * RAD) * (kopf + s)]);
  q.sch = sch; q.eV = add(sch, vek(p[2], arm)); q.hV = add(q.eV, vek(p[3], arm)); q.eH = add(sch, vek(p[4], arm)); q.hH = add(q.eH, vek(p[5], arm));
  q.kV = vek(p[6], bein); q.fV = add(q.kV, vek(p[7], bein)); q.kH = vek(p[8], bein); q.fH = add(q.kH, vek(p[9], bein)); q.huefte = [0, 0];
  let tief = 26.5 * s;
  if (!luft) tief = Math.max(q.fV[1] + 2.5 * s, q.fH[1] + 2.5 * s, q.kV[1] + 3 * s, q.kH[1] + 3 * s, 5 * s, hals[1] + 6 * s, q.kopf[1] + kopf, q.hV[1] + 2, q.hH[1] + 2);
  for (const k in q) q[k] = [x + q[k][0] * dir, y - tief + q[k][1]];
  q.r = kopf; q.s = s; q.dir = dir; q.p = p;
  return q;
}

// Kontur + Fläche in einem Zug
function glied(a, b, r0, r1, c, k = SCHWARZ) { if (k >= 0) limb(a[0], a[1], b[0], b[1], r0 + 1, r1 + 1, k); limb(a[0], a[1], b[0], b[1], r0, r1, c); }

function maleBein(q, k, f, winkel, L, dunkel) {
  const s = q.s, h = dunkel ? DUNKLER[L.hose] : L.hose, d = L.dick ? 1.25 : 1, kt = L.kontur ?? SCHWARZ;
  glied(q.huefte, q[k], 4 * s * d, 3.4 * s, h, kt); glied(q[k], q[f], 3.3 * s, 2.6 * s, h, kt); limb(q.huefte[0], q.huefte[1], q[k][0], q[k][1], 4 * s * d, 3.4 * s, h);
  const z = vek(winkel + 82, 4 * s), sp = [q[f][0] + z[0] * q.dir, q[f][1] + z[1]];
  glied(q[f], sp, 2.2 * s, 1.6 * s, dunkel ? DUNKLER[L.schuh] : L.schuh, kt);
}
function maleArm(q, e, h, L, dunkel) {
  const s = q.s, a = dunkel ? DUNKLER[L.aermel] : L.aermel, hd = dunkel ? DUNKLER[L.haut] : L.haut, kt = L.kontur ?? SCHWARZ;
  glied(q.sch, q[e], 2.9 * s, 2.5 * s, a, kt); glied(q[e], q[h], 2.3 * s, 1.8 * s, L.lang ? a : hd, kt); limb(q.sch[0], q.sch[1], q[e][0], q[e][1], 2.9 * s, 2.5 * s, a);
  disc(q[h][0], q[h][1], 2.9 * s, kt >= 0 ? kt : hd); disc(q[h][0], q[h][1], 2.1 * s, L.handschuh !== undefined ? L.handschuh : hd);
}
function maleKopf(q, L, t, zustand) {
  const [x, y] = q.kopf, r = q.r, d = q.dir, s = q.s, kt = L.kontur ?? SCHWARZ, wut = zustand === 'getroffen';
  const auge = (dx = 0) => { if (zustand === 'ko') { px(x + d * 2 - 1, y - 1, SCHWARZ); px(x + d * 2 + 1, y + 1, SCHWARZ); px(x + d * 2 + 1, y - 1, SCHWARZ); px(x + d * 2 - 1, y + 1, SCHWARZ); px(x + d * 2, y, SCHWARZ); } else { const ex = Math.round(x + d * (2.4 * s + dx)); rect(ex - 1, y - 1, 3, wut ? 1 : 3, wut ? SCHWARZ : WEISS); if (!wut) rect(ex + (d > 0 ? 0 : -1), y - 1, 2, 2, SCHWARZ); } };
  const w = Math.sin(t * 0.14) * 2;
  switch (L.kopfart) {
    case 'netzteil':
      rect(x - 9, y - 8, 18, 15, SCHWARZ); rect(x - 8, y - 7, 16, 13, DUNKELGRAU); rect(x - 8, y - 7, 16, 2, GRAU);
      for (let i = 0; i < 4; i++) rect(x - 6 + i * 3, y - 4, 1, 3, SCHWARZ);
      rect(x + d * 4 - 3, y - 1, 2, 2, L.heiss ? GELB : ROT); rect(x + d * 4 + 1, y - 1, 2, 2, L.heiss ? GELB : ROT); rect(x + d * 3 - 2, y + 3, 5, 1, HELLGRAU); return;
    case 'auge':
      rect(x - 9, y - 10, 18, 19, SCHWARZ); rect(x - 8, y - 9, 16, 17, DUNKELGRAU); box(x - 8, y - 9, 16, 17, GRAU);
      disc(x, y - 1, 6, SCHWARZ); disc(x, y - 1, 5, BRAUN); disc(x + d * 0.6, y - 1, 3.4 + Math.sin(t * 0.07) * 0.5, ROT); disc(x + d, y - 1, 1.6, zustand === 'ko' ? SCHWARZ : HELLROT); if (zustand !== 'ko') px(x + d, y - 1, GELB); return;
    case 'knueppel':   // roter Joystick-Knauf auf dünnem Hals
      disc(x, y - 1, r + 1.4, SCHWARZ); disc(x, y - 1, r + 0.4, ROT); disc(x - 2, y - 3, 1.6, HELLROT); rect(x + d * 2 - 2, y - 2, 2, 3, WEISS); rect(x + d * 2 + 1, y - 2, 2, 3, WEISS); px(x + d * 3 - 1, y - 1, SCHWARZ); px(x + d * 3 + 2, y - 1, SCHWARZ); return;
    case 'monitor':
      rect(x - 9, y - 9, 18, 16, SCHWARZ); rect(x - 8, y - 8, 16, 14, HELLGRAU); rect(x - 6, y - 6, 12, 9, BLAU); text(zustand === 'ko' ? '?' : ':', x - 4, y - 5, HELLBLAU); rect(x + 1, y + 1, 3, 1, HELLBLAU); return;
  }
  // Haare hinten
  if (L.haar === 'zopf') { limb(x - d * 4, y - 3, x - d * (11 + w * 0.6), y + 6 + w, 2.6 * s, 1.2, SCHWARZ); limb(x - d * 4, y - 3, x - d * (10 + w * 0.6), y + 5 + w, 1.6 * s, 0.8, L.haarfarbe); }
  if (L.haar === 'lang') { limb(x - d * 2, y - 1, x - d * 5, y + 12 + w * 0.4, 5 * s, 3 * s, SCHWARZ); limb(x - d * 2, y - 1, x - d * 5, y + 11 + w * 0.4, 4 * s, 2.2 * s, L.haarfarbe); }
  disc(x, y, r + 1, kt >= 0 ? kt : L.haut); disc(x, y, r, L.haut);
  if (L.haarfarbe !== undefined && L.haar !== 'glatze') {
    for (let j = -r - 1; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const vorn = i * d, ok = i * i + j * j <= (r + 0.6) ** 2;
      if (ok && (j < -r * 0.38 || vorn < -r * 0.45) && !(j > r * 0.45)) px(x + i, y + j, L.haarfarbe);
    }
    if (L.haar === 'wuschel') for (const [a, b] of [[-3, -7], [0, -8], [3, -7], [-6, -4]]) rect(x + a * d * s, y + b * s, 2, 2, L.haarfarbe);
    if (L.haar === 'dutt') { disc(x - d * 2, y - r - 2, 3.4, SCHWARZ); disc(x - d * 2, y - r - 2, 2.4, L.haarfarbe); }
  } else if (L.haar === 'glatze') { px(x + d * 2, y - r + 1, WEISS); px(x + d, y - r + 1, WEISS); }
  if (L.bart) { rect(x + (d > 0 ? 0 : -5), y + 3, 5, 3, L.bart); }
  if (L.maske !== undefined) { rect(x - r, y + 1, r * 2, 4, L.maske); }
  auge(); px(x + d * (r + 0.4), y + 1, DUNKLER[L.haut]);
  if (zustand !== 'ko' && !L.bart && L.maske === undefined) rect(x + d * 3 - (d < 0 ? 1 : 0), y + 3.4, wut ? 2 : 3 - (d < 0 ? 1 : 0), 1, wut ? SCHWARZ : DUNKLER[L.haut]);
  if (L.brille) { box(x + d * 1.6 - (d < 0 ? 2 : 1), y - 2, 5, 4, SCHWARZ); line(x, y - 1, x - d * 5, y - 1, SCHWARZ); }
  if (L.band !== undefined) {
    rect(x - r, y - 3.4 * s, r * 2 + 1, 2, L.band);
    for (let i = 0; i < 8; i++) { const wy = Math.sin(t * 0.16 + i * 0.7) * (i * 0.28); rect(x - d * (r + i), y - 3 + wy + i * 0.3, 1, 2, L.band); rect(x - d * (r + i * 0.8), y - 2 + wy + i * 0.7, 1, 1, L.band); }
  }
  if (L.helm !== undefined) { limb(x - 4, y - 4, x + 4, y - 4, 4, 4, SCHWARZ); limb(x - 4, y - 4, x + 4, y - 4, 3, 3, L.helm); rect(x - 7, y - 3, 15, 2, L.helm); rect(x - 7, y - 1, 15, 1, SCHWARZ); }
  if (L.muetze) {   // Weihnachtsmütze
    poly([[x - r - 1, y - 3], [x + r + 1, y - 3], [x - d * 3, y - r - 9]], ROT); limb(x - d * 2, y - r - 7, x - d * (9 + w * 0.4), y - r - 2 + w, 2, 1, ROT);
    rect(x - r - 1, y - 5, r * 2 + 3, 3, WEISS); disc(x - d * (10 + w * 0.4), y - r - 1 + w, 2, WEISS);
  }
}

// Malt eine komplette Figur. waffe(q, vorn) darf Gegenstände in die Hand legen.
function maleFigur(q, L, t = 0, zustand = '', waffe) {
  const s = q.s, kt = L.kontur ?? SCHWARZ, d = q.dir;
  maleArm(q, 'eH', 'hH', L, true); if (waffe) waffe(q, false);
  maleBein(q, 'kH', 'fH', q.p[9], L, true);
  const b = L.dick ? 1.75 : 1;
  if (L.umhang !== undefined) { const w = Math.sin(t * 0.12) * 3; poly([[q.sch[0], q.sch[1] - 2], [q.sch[0] - d * 5, q.sch[1]], [q.huefte[0] - d * (13 + w), q.huefte[1] + 12], [q.huefte[0] - d * 2, q.huefte[1] + 6]], SCHWARZ); poly([[q.sch[0], q.sch[1] - 1], [q.sch[0] - d * 4, q.sch[1]], [q.huefte[0] - d * (12 + w), q.huefte[1] + 11], [q.huefte[0] - d * 2, q.huefte[1] + 5]], L.umhang); }
  maleBein(q, 'kV', 'fV', q.p[7], L, false);
  glied(q.huefte, q.sch, 4.6 * s * b, 5.2 * s * (L.dick ? 1.45 : 1), L.jacke, kt);
  if (L.rock !== undefined) { const kx = (q.kV[0] + q.kH[0]) / 2, ky = Math.max(q.kV[1], q.kH[1]) - 2; poly([[q.huefte[0] - 5 * s, q.huefte[1] - 3], [q.huefte[0] + 5 * s, q.huefte[1] - 3], [Math.max(q.kV[0], q.kH[0]) + 4, ky], [Math.min(q.kV[0], q.kH[0]) - 4, ky]], L.rock); void kx; }
  const m = [(q.huefte[0] + q.sch[0]) / 2, (q.huefte[1] + q.sch[1]) / 2];
  if (L.brust) L.brust(q, m, d, t);
  if (L.kragen !== undefined) { line(q.hals[0] + d * 2, q.hals[1] + 2, m[0] + d * 2, m[1] + 2, L.kragen); line(q.hals[0] + d * 1, q.hals[1] + 2, m[0] + d * 1, m[1] + 2, L.kragen); }
  if (L.gurt !== undefined) {
    const n = q.huefte, u = (q.p[0]) * RAD, gx = Math.cos(u) * 5 * s * b, gy = Math.sin(u) * 5 * s * b;
    limb(n[0] - gx, n[1] - 2 - gy * d, n[0] + gx, n[1] - 2 + gy * d, 1, 1, L.gurt);
    if (!L.dick) { line(n[0] + d * 2, n[1] - 1, n[0] + d * (3 + Math.sin(t * 0.13)), n[1] + 6, L.gurt); line(n[0] + d, n[1] - 1, n[0] + d * (Math.sin(t * 0.11)), n[1] + 5, L.gurt); }
  }
  if (L.handtuch) { limb(q.hals[0] - d * 2, q.hals[1] + 2, q.hals[0] - d * 6, q.hals[1] + 14, 2, 2.4, WEISS); rect(q.hals[0] - d * 6 - 2, q.hals[1] + 13, 5, 1, HELLBLAU); }
  if (!L.kopfart) glied(q.hals, q.kopf, 2.2 * s, 2.2 * s, L.haut, -1);
  maleKopf(q, L, t, zustand);
  if (waffe) waffe(q, true, true);
  maleArm(q, 'eV', 'hV', L, false); if (waffe) waffe(q, true, false);
}

// ── Aussehen des Helden ──
const OLIVER = { s: 1.06, haut: HELLROT, haar: 'wuschel', haarfarbe: BRAUN, jacke: WEISS, aermel: WEISS, hose: WEISS, schuh: BLAU, gurt: ORANGE, kragen: HELLGRAU, band: ROT };
function oliverLook() {
  const L = { ...OLIVER };
  if (S.kostuem === 'tron') Object.assign(L, { jacke: SCHWARZ, aermel: BLAU, hose: SCHWARZ, schuh: TUERKIS, gurt: TUERKIS, band: TUERKIS, kontur: TUERKIS, kragen: TUERKIS, haut: HELLGRAU, handschuh: TUERKIS, lang: true });
  if (S.kostuem === 'maurer') Object.assign(L, { jacke: BLAU, hose: BLAU, aermel: HELLGRAU, schuh: BRAUN, gurt: BRAUN, helm: GELB, band: undefined, kragen: HELLBLAU });
  if (TAG.xmas && S.kostuem !== 'maurer') { L.muetze = true; L.band = undefined; }
  if (TAG.handtuch) L.handtuch = true;
  return L;
}
