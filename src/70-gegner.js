// ─── Die elf Meister ─────────────────────────────────────────────────────────
const WURFARTEN = {
  brot: { v: 4.6, r: 11, dmg: 30, schwer: true, male: (w, x, y) => { bild(BILD.brot, x - 12, y - 8 + Math.sin(w.t * 0.4) * 2, w.d < 0, 2); } },
  diskette: { v: 2.7, r: 4, dmg: 8, male: (w, x, y) => bild(BILD.diskette, x - 5, y - 5 + ((w.t >> 2) & 1), (w.t >> 2) & 1) },
  luefter: { v: 1.5, r: 4, dmg: 8, bahn: (w) => { w.x += w.vx; w.y = w.y0 + Math.sin(w.t * 0.055 + w.von.uhr * 0) * 17 - w.t * 0.12; w.h = w.y > 42 ? 'H' : w.y > 14 ? 'M' : 'L'; }, male: (w, x, y) => { bild(BILD.luefter, x - 5, y - 5, (w.t >> 1) & 1); } },
  piep: { v: 2.4, r: 5, dmg: 8, ton: 'beep', male: (w, x, y) => { for (let i = 0; i < 3; i++) { const b = 3 + i * 3; for (let a = -b; a <= b; a++) px(x - w.d * i * 4 + w.d * (b - Math.abs(a)) * 0.6, y + a, i ? HELLBLAU : TUERKIS); } } },
  laser: { v: 5, r: 3, dmg: 9, ton: 'laser', male: (w, x, y) => { rect(x - 9, y - 1, 18, 3, ROT); rect(x - 8, y, 16, 1, GELB); } },
  bit: { v: 2.2, r: 5, dmg: 8, ton: 'beep', male: (w, x, y) => { const c = (w.t >> 3) & 1 ? TUERKIS : HELLBLAU; poly([[x, y - 7], [x + 6, y], [x, y + 7], [x - 6, y]], c); line(x, y - 6, x, y + 6, WEISS); text((w.t >> 3) & 1 ? '1' : '0', x - 4, y - 3, SCHWARZ); } },
};
const L = (o) => ({ s: 1.06, haut: HELLROT, haarfarbe: SCHWARZ, jacke: ROT, aermel: ROT, hose: SCHWARZ, schuh: SCHWARZ, kontur: SCHWARZ, ...o });
const stock = (a, w, l0, l1, d, c, r = 1.2) => { const v = vek(w, 1), A = [a[0] - v[0] * l0 * d, a[1] - v[1] * l0], B = [a[0] + v[0] * l1 * d, a[1] + v[1] * l1]; limb(A[0], A[1], B[0], B[1], r + 1, r + 1, SCHWARZ); limb(A[0], A[1], B[0], B[1], r, r, c); return B; };
const Z = (o) => ({ hol: 'hol', p: 'gerade', w: 12, a: 5, r: 14, dmg: 9, h: 'M', tip: 'hV', ...o });
const wurfZug = (art, hoehe, o = {}) => Z({ hol: 'wurfHol', p: 'wurf', w: 15, a: 3, r: 16, dmg: 0, tip: null, wirf: art, hoehe, ...o });
const nah = [['gerade', 3], ['tritt', 2], ['feger', 1]];

// ki: takt = Bilder zwischen Entscheidungen, mut = Angriffslust, wach = Ausweichen, dist = Lieblingsabstand
const GEGNER = [
  { id: 'sid', name: 'SUMO-SID', titel: 'DER SOUNDCHIP', waffe: null, stimme: 0.5, buehne: 'zimmer', musik: 'kampf1',
    daten: ['WAFFE: BAUCH', 'STIMMEN: 3', 'FILTER: UNDICHT'], spruch: 'ICH HABE DREI STIMMEN. UND ALLE DREI SAGEN: AUA FÜR DICH.', sieg: 'DAS WAR DEIN AUSKLANG.', ende: 'GERÄUSCH... KANAL... AUS.',
    look: L({ s: 1.12, dick: true, haar: 'dutt', jacke: HELLROT, aermel: HELLROT, hose: LILA, schuh: HELLROT, gurt: GELB, brust: (q, m, d) => { rect(m[0] - 8, m[1] - 3, 16, 8, SCHWARZ); for (let i = 0; i < 4; i++) { rect(m[0] - 7 + i * 4, m[1] - 5, 2, 2, HELLGRAU); rect(m[0] - 7 + i * 4, m[1] + 5, 2, 2, HELLGRAU); } rect(m[0] - 5, m[1], 3, 1, WEISS); rect(m[0] - 1, m[1], 3, 1, WEISS); rect(m[0] + 3, m[1], 2, 1, WEISS); void d; } }),
    ki: { takt: 24, mut: 0.42, wach: 0.05, dist: 34, tempo: 0.85, kraft: 0.8 }, nah: [['gerade', 3], ['hoch', 2], ['tritt', 1]],
    zuege: { bauch: { w: 22, a: 62, r: 34, dmg: 13, h: 'H', schwer: true, lp: 0.3, leise: true,
      lauf(f, k, T) { if (T < 22) { f.ziel = POSE.hock; f.vx = 0; } else if (T < 84) { if (T === 22) { Ton.schrei(0.5); f.vx = f.dir * 4.2; f.vy = 3.3; f.y = 14; } f.vy = Math.max(f.vy, -0.35); f.y = Math.max(f.y, 20); f.ziel = POSE.flug; f.schwebt = true; if (f.x < 16 || f.x > IW - 16) f.t = 84; } else { if (f.y > 0) { f.ziel = POSE.fall; f.vx *= 0.8; } else { f.ziel = POSE.benommen; f.vx = 0; } } },
      spitzen: (f) => [[f.sk.kopf[0], f.sk.kopf[1], 8], [f.sk.huefte[0], f.sk.huefte[1], 8]] } },
    spezial: (f, k, d) => (d > 90 && rnd() < 0.5 ? 'bauch' : null) },

  { id: 'disketta', name: 'DISKETTA', titel: 'HERRIN DER 170 KB', stimme: 1.3, buehne: 'tempel', musik: 'kampf2',
    daten: ['WAFFE: 5,25-ZOLL-SCHEIBEN', 'SPUREN: 35', 'LAUNE: SCHREIBGESCHÜTZT'], spruch: 'ICH HABE EINE LOCHZANGE UND ICH WEISS SIE ZU BENUTZEN.', sieg: 'FILE NOT FOUND: DEINE CHANCE.', ende: '21, READ ERROR, 18, 00',
    look: L({ haar: 'zopf', haarfarbe: LILA, jacke: LILA, aermel: LILA, hose: DUNKELGRAU, schuh: WEISS, gurt: TUERKIS, kragen: TUERKIS }),
    ki: { takt: 20, mut: 0.45, wach: 0.15, dist: 120, tempo: 1.3, kraft: 0.62 }, nah: [['gerade', 2], ['trittHoch', 2], ['feger', 1]],
    zuege: { dH: wurfZug('diskette', 49), dM: wurfZug('diskette', 31), dL: wurfZug('diskette', 9) },
    spezial: (f, k, d) => (d > 60 && k.wurf.length < 2 + (S.loop > 0) && rnd() < 0.45 ? pick(['dH', 'dM', 'dL']) : null) },

  { id: 'datasetto', name: 'DATASETTO', titel: 'DER MANN MIT DEM BAND', stimme: 0.9, buehne: 'hof', musik: 'kampf1',
    daten: ['WAFFE: KASSETTEN-CHAKU', 'LADEZEIT: 20 MINUTEN', 'SCHWÄCHE: BANDSALAT'], spruch: 'PRESS PLAY ON TAPE. ICH WARTE. ICH KANN DAS GUT.', sieg: 'BITTE SEITE B EINLEGEN.', ende: 'HAT JEMAND EINEN BLEISTIFT?',
    look: L({ haar: 'kurz', haarfarbe: SCHWARZ, jacke: GELB, aermel: GELB, hose: GELB, schuh: SCHWARZ, gurt: SCHWARZ, kragen: SCHWARZ }),
    ki: { takt: 15, mut: 0.62, wach: 0.2, dist: 44, tempo: 1.35, kraft: 0.8 }, nah: [['chH', 3], ['chM', 3], ['tritt', 1], ['feger', 1]],
    waffe: { reich: (f) => (f.zug && f.zug.chaku ? 21 : 0), male: (f, q, v, hinten) => {
      if (!v || hinten) return; const h = q.hV, a = f.trifftGerade ? f.cur[3] : f.uhr * 24, e = vek(a, f.st === 'benommen' ? 6 : 13);
      if (f.st === 'benommen') { for (let i = 0; i < 26; i++) px(h[0] + Math.sin(i * 1.3 + f.uhr * 0.1) * 9, h[1] - 6 + i * 0.7, BRAUN); }
      line(h[0], h[1], h[0] + e[0] * q.dir, h[1] + e[1], BRAUN); const x = h[0] + e[0] * q.dir * 1.3, y = h[1] + e[1] * 1.3; rect(x - 6, y - 4, 12, 8, SCHWARZ); rect(x - 5, y - 3, 10, 6, HELLGRAU); rect(x - 4, y - 2, 8, 2, ORANGE); px(x - 2, y + 1, SCHWARZ); px(x + 2, y + 1, SCHWARZ); } },
    zuege: { chH: Z({ p: 'hoch', h: 'H', chaku: true, w: 11 }), chM: Z({ p: 'gerade', h: 'M', chaku: true, w: 12 }) },
    spezial: (f, k) => { if (k.zeit > 300 && k.zeit - (f.salat || 0) > 520 && rnd() < 0.12) { f.salat = k.zeit; f.dauer = 95; f.setze('benommen'); k.sag('MOMENT. BANDSALAT.', 90); Ton.fxAb('fehler'); } return null; } },

  { id: 'joe', name: 'JOYSTICK-JOE', titel: 'DER WETTKAMPFPROFI', stimme: 1.1, buehne: 'hof', musik: 'kampf3',
    daten: ['WAFFE: LANGER KNÜPPEL', 'MIKROSCHALTER: 5', 'RÜTTELT AN: ALLEM'], spruch: 'ICH HABE IN SOMMERSPIELEN DREI KNÜPPEL ZERRÜTTELT. DU BIST DER VIERTE.', sieg: 'DAUERFEUER GEWINNT IMMER.', ende: 'PORT 2! ICH WAR IN PORT 1!',
    look: L({ s: 0.94, kopfart: 'knueppel', jacke: SCHWARZ, aermel: DUNKELGRAU, hose: SCHWARZ, schuh: ROT, gurt: ROT, haut: HELLGRAU, lang: true }),
    ki: { takt: 15, mut: 0.55, wach: 0.25, dist: 58, tempo: 1.5, kraft: 0.72 }, nah: [['stM', 3], ['stL', 2], ['stH', 2]],
    waffe: { reich: (f) => (f.zug && f.zug.stab ? 30 : 0), winkel: (f) => (f.zug && f.zug.stab === 'L' ? 72 : f.cur[3]), male: (f, q, v, hinten) => { if (!v || !hinten) return; const an = f.zug && f.zug.stab, w = an ? (f.zug.stab === 'L' && f.trifftGerade ? 72 : f.cur[3]) : f.st === 'zug' ? 0 : 168; const b = stock(q.hV, w, an ? 16 : 24, an ? 32 : 24, q.dir, HELLGRAU); disc(b[0], b[1], 3.4, SCHWARZ); disc(b[0], b[1], 2.4, ROT); } },
    zuege: { stH: Z({ p: 'hoch', h: 'H', stab: 'H', w: 13 }), stM: Z({ stab: 'M', w: 12 }), stL: Z({ p: 'hockschlag', hol: 'hockhol', h: 'L', stab: 'L', w: 13 }),
      stabsprung: { w: 12, a: 44, r: 12, dmg: 12, h: 'H', schwer: true, luft: true, tip: 'fV', leise: true, lauf(f, k, T) { if (T < 12) f.ziel = POSE.hock; else { if (T === 12) { const g = k.gegenueber(f); f.vy = 6; f.y = 1; f.vx = clamp((g.x - f.x) / 40, -4, 4); Ton.schrei(1.1); } f.ziel = POSE.lufttritt; } } } },
    spezial: (f, k, d) => (d > 85 && rnd() < 0.35 ? 'stabsprung' : null) },

  { id: 'kalle', name: 'KABEL-KALLE', titel: 'SERIELLER WIEDERHOLUNGSTÄTER', stimme: 0.6, buehne: 'platine', musik: 'kampf2',
    daten: ['WAFFE: 6-POL. DIN-KABEL', 'LÄNGE: IMMER 20 CM ZU KURZ', 'ORDNUNG: KEINE'], spruch: 'ICH BIN DAS KABEL IN DEINER SCHUBLADE, DAS DU NIE WEGWIRFST.', sieg: 'DU BIST NICHT RICHTIG EINGESTECKT.', ende: 'WACKELKONTAKT...',
    look: L({ s: 1.14, haar: 'glatze', bart: BRAUN, jacke: HELLROT, aermel: HELLROT, hose: BLAU, schuh: BRAUN, gurt: GRAU }),
    ki: { takt: 20, mut: 0.55, wach: 0.12, dist: 78, tempo: 1.1, kraft: 0.85 }, nah: [['kbH', 3], ['kbM', 3], ['kbL', 2]],
    waffe: { reich: (f) => (f.zug && f.zug.kabel ? 56 : 0), winkel: (f) => (f.zug && f.zug.kabel === 'L' ? 78 : f.cur[3]), male: (f, q, v, hinten) => {
      if (!v || hinten) return; const h = q.hV, an = f.zug && f.zug.kabel && f.trifftGerade; let x = h[0], y = h[1];
      if (an) { const w = vek(f.zug.kabel === 'L' ? 78 : f.cur[3], 1); for (let r = 0; r < 58; r++) { x = h[0] + w[0] * r * q.dir; y = h[1] + w[1] * r + Math.sin(r * 0.35 + f.uhr) * 2 * (1 - r / 58); rect(x, y - 1, 2, 3, SCHWARZ); px(x, y, HELLGRAU); } }
      else for (let i = 0; i < 40; i++) { const a = i * 0.35 + f.uhr * 0.12, r = 5 + i * 0.12; x = h[0] + Math.cos(a) * r; y = h[1] + 6 + Math.sin(a) * r * 0.8; rect(x, y, 2, 2, i % 3 ? SCHWARZ : HELLGRAU); }
      disc(x, y, 4, SCHWARZ); disc(x, y, 3, HELLGRAU); px(x - 1, y - 1, SCHWARZ); px(x + 1, y - 1, SCHWARZ); px(x, y + 1, SCHWARZ); } },
    zuege: { kbH: Z({ p: 'hoch', h: 'H', kabel: 'H', w: 17, r: 20 }), kbM: Z({ h: 'M', kabel: 'M', w: 18, r: 20 }), kbL: Z({ p: 'hockschlag', hol: 'hockhol', h: 'L', kabel: 'L', w: 18, r: 20 }) } },

  { id: 'norbert', name: 'NETZTEIL-NORBERT', titel: 'DER HEISSE BROCKEN', stimme: 0.45, buehne: 'platine', musik: 'kampf3',
    daten: ['WAFFE: KEULE + KÜHLKÖRPER', 'AUSGANG: 5 V, MANCHMAL 9', 'SCHWÄCHE: SEINE EIGENE WÄRME'], spruch: 'ICH BIN VERGOSSEN. MICH REPARIERT KEINER. UND DICH GLEICH AUCH NICHT.', sieg: 'SICHERUNG RAUS, KLEINER.', ende: 'RIECHT IHR DAS AUCH?',
    look: L({ s: 1.12, dick: true, kopfart: 'netzteil', jacke: DUNKELGRAU, aermel: GRAU, hose: SCHWARZ, schuh: GRAU, gurt: ROT, haut: GRAU, lang: true }),
    ki: { takt: 14, mut: 0.68, wach: 0.1, dist: 38, tempo: 1.15, kraft: 1.1 }, nah: [['keule', 3], ['keuleM', 2], ['tritt', 1]],
    blockt: (f, h) => h === 'M' && !f.look.heiss,
    waffe: { reich: (f) => (f.zug && f.zug.keule ? 17 : 0), male: (f, q, v, hinten) => {
      if (!v) { rect(q.hH[0] + q.dir * 5 - 4, q.hH[1] - 11, 8, 24, SCHWARZ); return; }
      if (hinten) { const x = q.hH[0] + q.dir * 6; rect(x - 4, q.hH[1] - 12, 8, 25, SCHWARZ); for (let i = 0; i < 6; i++) rect(x - 3, q.hH[1] - 11 + i * 4, 6, 3, f.look.heiss ? ROT : HELLGRAU); return; }
      const b = stock(q.hV, f.cur[3], 2, 15, q.dir, BRAUN, 1.6); disc(b[0], b[1], 5.5, SCHWARZ); disc(b[0], b[1], 4.5, GRAU); for (const [i, j] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) rect(b[0] + i - 1, b[1] + j - 1, 2, 2, HELLGRAU); } },
    zuege: { keule: Z({ hol: 'wurfHol', p: 'gerade', keule: true, w: 20, a: 5, r: 18, dmg: 14, schwer: true, h: 'H' }), keuleM: Z({ keule: true, w: 16, r: 16, dmg: 11 }) },
    spezial: (f, k) => { const p = k.zeit % 620; f.look.heiss = p > 440; if (f.look.heiss && !f.warn) { f.warn = 1; f.dauer = 130; f.setze('benommen'); k.sag('ÜBERHITZT! KÜHLKÖRPER WEG!', 110); Ton.fxAb('fehler'); } if (!f.look.heiss) f.warn = 0; return null; },
    immer: (f, k) => { if (f.look.heiss && k.t % 4 === 0) k.fx.push({ x: f.sk.kopf[0] + rnd(10) - 5, y: f.sk.kopf[1] - 8, vx: rnd(0.6) - 0.3, vy: -0.8, c: pick([HELLGRAU, GRAU]), t: 26, g: 0 }); } },

  { id: 'luefter', name: 'LADY LÜFTER', titel: 'DIE GAR NICHT EINGEBAUTE', stimme: 1.4, buehne: 'rack', musik: 'kampf1',
    daten: ['WAFFE: 80-MM-ROTOREN', 'DREHZAHL: JA', 'GROLL: BROTKASTEN HATTE KEINEN LÜFTER'], spruch: 'EIN RECHNER GANZ OHNE LÜFTER? DAS NEHME ICH PERSÖNLICH.', sieg: 'DU BIST WIE STAUB FÜR MICH.', ende: 'KLACK. KLACK. KLACK.',
    look: L({ haar: 'dutt', haarfarbe: SCHWARZ, jacke: TUERKIS, aermel: TUERKIS, hose: TUERKIS, rock: TUERKIS, schuh: WEISS, gurt: BLAU, kragen: WEISS }),
    ki: { takt: 14, mut: 0.6, wach: 0.35, dist: 110, tempo: 1.6, kraft: 0.85 }, nah: [['trittHoch', 3], ['tritt', 2], ['feger', 2]],
    waffe: { reich: () => 0, male: (f, q, v, hinten) => { if (v && !hinten) bild(BILD.luefter, q.hV[0] - 5, q.hV[1] - 5, (f.uhr >> 1) & 1); } },
    zuege: { dreier: { w: 14, a: 34, r: 14, dmg: 0, h: 'M', tip: null, leise: true, lauf(f, k, T) { f.vx = 0; f.ziel = POSE[T < 14 ? 'wurfHol' : (T >> 3) & 1 ? 'wurf' : 'wurfHol']; if (T === 14 || T === 25 || T === 36) k.wirf(f, 'luefter', { hoehe: 54 - (T - 14) * 0.7, v: 1.7 + (S.loop ? 0.5 : 0) }); } } },
    spezial: (f, k, d) => (d > 55 && k.wurf.length === 0 && rnd() < 0.6 ? 'dreier' : null) },

  { id: 'ronin', name: 'RASTER-RONIN', titel: 'KLINGE DER ZEILE 312', stimme: 0.85, buehne: 'tempel', musik: 'kampf2',
    daten: ['WAFFE: RASTERSTRAHL', 'TAKT: 0,985 MHZ', 'FLACKERT: NUR AUS HÖFLICHKEIT'], spruch: 'WARTE AUF ZEILE 250. DANN ZIEHE ICH.', sieg: 'DU BIST EIN BADLINE.', ende: 'DER STRAHL... KEHRT ZURÜCK...',
    look: L({ haar: 'zopf', haarfarbe: SCHWARZ, maske: DUNKELGRAU, jacke: BLAU, aermel: BLAU, hose: DUNKELGRAU, schuh: SCHWARZ, gurt: HELLROT, kragen: HELLBLAU, umhang: ROT }),
    ki: { takt: 13, mut: 0.65, wach: 0.35, dist: 52, tempo: 1.6, kraft: 0.9 }, nah: [['swH', 3], ['swM', 3], ['swL', 2]],
    waffe: { reich: (f) => (f.zug && f.zug.klinge ? 24 : 0), male: (f, q, v, hinten) => { if (!v || hinten) return; const w = vek(f.zug && f.zug.klinge ? f.cur[3] : f.cur[3] + 20, 1), F = [ROT, ORANGE, GELB, HELLGRUEN, TUERKIS, HELLBLAU, LILA]; for (let r = 3; r < 28; r++) { const x = q.hV[0] + w[0] * r * q.dir, y = q.hV[1] + w[1] * r; rect(x - 1, y - 1, 4, 4, SCHWARZ); } for (let r = 3; r < 27; r++) rect(q.hV[0] + w[0] * r * q.dir, q.hV[1] + w[1] * r, 2, 2, F[(r + f.uhr) % 7]); } },
    zuege: { swH: Z({ hol: 'wurfHol', p: 'hoch', h: 'H', klinge: true, w: 11 }), swM: Z({ h: 'M', klinge: true, w: 12, dmg: 10 }), swL: Z({ hol: 'hockhol', p: 'hockschlag', h: 'L', klinge: true, w: 13 }),
      flugschnitt: { w: 14, a: 40, r: 10, dmg: 12, h: 'H', luft: true, tip: 'hV', klinge: true, schwer: true, leise: true, lauf(f, k, T) { if (T < 14) f.ziel = POSE.hock; else { if (T === 14) { const g = k.gegenueber(f); f.vy = 5.4; f.y = 1; f.vx = clamp((g.x - f.x) / 30, -5, 5); Ton.schrei(0.85); } f.ziel = POSE[f.vy > 1 ? 'wurfHol' : 'luftschlag']; } } },
      seite: { w: 16, a: 2, r: 16, dmg: 0, h: 'M', tip: null, leise: true, lauf(f, k, T) { f.vx = 0; f.ziel = POSE.ruder; if (T === 16) { const g = k.gegenueber(f); k.funken(f.x, FLOOR - 30, [ROT, GELB, HELLBLAU], 16); f.x = clamp(g.x + (f.x > g.x ? -60 : 60), 16, IW - 16); f.dir = g.x > f.x ? 1 : -1; k.funken(f.x, FLOOR - 30, [ROT, GELB, HELLBLAU], 16); Ton.fxAb('laser'); } } } },
    spezial: (f, k, d) => (d > 75 && rnd() < 0.4 ? 'flugschnitt' : rnd() < 0.05 ? 'seite' : null) },

  { id: 'koppler', name: 'KOPPLER-KLAUS', titel: 'DER MÖNCH VON 300 BAUD', stimme: 0.95, buehne: 'rack', musik: 'kampf3',
    daten: ['WAFFE: ZWEI TELEFONHÖRER', 'PROTOKOLL: 8N1', 'GEHEIMNIS: DRUCKT WARNUNGEN'], spruch: 'WAS SUCHST DU IN DIESEM NETZ? ACH, DU WILLST NUR WARNEN? SAGEN SIE ALLE.', sieg: 'NO CARRIER.', ende: '+++ATH0',
    look: L({ haar: 'glatze', brille: true, jacke: ORANGE, aermel: ORANGE, hose: ORANGE, schuh: BRAUN, gurt: GELB, kragen: GELB }),
    ki: { takt: 10, mut: 0.8, wach: 0.36, dist: 30, tempo: 1.7, kraft: 1.0 }, nah: [['doppel', 4], ['tritt', 2], ['feger', 2], ['trittHoch', 1]],
    waffe: { reich: (f) => (f.zug && f.zug.hoerer ? 8 : 0), male: (f, q, v, hinten) => { if (hinten) return; const h = v ? q.hV : q.hH, w = v ? f.cur[3] : f.cur[5]; const b = stock(h, w, 8, 8, q.dir, SCHWARZ, 1.8), a = vek(w, 8); disc(b[0], b[1], 3.6, SCHWARZ); disc(b[0], b[1], 2.4, DUNKELGRAU); disc(h[0] - a[0] * q.dir, h[1] - a[1], 3.6, SCHWARZ); disc(h[0] - a[0] * q.dir, h[1] - a[1], 2.4, DUNKELGRAU); } },
    zuege: { doppel: Z({ hoerer: true, w: 8, a: 4, r: 7, dmg: 8 }), piepH: wurfZug('piep', 47), piepM: wurfZug('piep', 29), piepL: wurfZug('piep', 8) },
    spezial: (f, k, d) => { const b = f.hp > 66 ? 0 : f.hp > 33 ? 1 : 2; if (b !== (f.baud || 0)) { f.baud = b; f.tempo = 1.7 + b * 0.3; k.sag(['', 'UMSCHALTEN AUF 1200 BAUD!', '2400 BAUD! DIE POST DARF DAS NIE ERFAHREN!'][b], 110); Ton.fxAb('koppler'); } return d > 70 && k.wurf.length < 1 + b && rnd() < 0.4 + b * 0.12 ? pick(['piepH', 'piepM', 'piepL']) : null; } },

  { id: 'kopie', name: 'STRG+C', titel: 'DEIN ZWISCHENSPEICHER', stimme: 1, buehne: 'gitter', musik: 'kampf2',
    daten: ['WAFFE: DEINE EIGENE', 'IDEEN: KEINE', 'URHEBERRECHT: STREITIG (§ 23 URHG)'], spruch: 'ALLES, WAS DU KANNST, KANN ICH 0,4 SEKUNDEN SPÄTER.', sieg: 'STRG+Z HILFT DIR JETZT AUCH NICHT.', ende: 'ZWISCHENABLAGE LEER.',
    look: L({ ...OLIVER, haarfarbe: HELLBLAU, jacke: HELLBLAU, aermel: HELLBLAU, hose: HELLBLAU, schuh: LILA, gurt: LILA, band: LILA, kragen: LILA }),
    ki: { takt: 9, mut: 0.78, wach: 0.45, dist: 36, tempo: 1.8, kraft: 1.2 }, nah: [['gerade', 2], ['tritt', 2], ['feger', 2], ['trittHoch', 2], ['dreh', 1]],
    // Spielt die letzte Technik des Spielers nach. Wer das weiß, kann ihn ins Leere kopieren lassen.
    spezial: (f, k, d) => { const v = k.verlauf.find(([t, n]) => t > (f.kopiert || 0) && k.zeit - t > 20); if (!v) return null; f.kopiert = v[0]; if (v[1] === 'brot') return rnd() < 0.7 ? 'brotKopie' : null; const z = ZUEGE[v[1]]; if (z.luft) return d < 90 ? { springe: true } : null; return d < 60 ? v[1] : null; },
    zuege: { brotKopie: Z({ hol: 'wurfHol', p: 'wurf', w: 18, a: 3, r: 20, dmg: 0, tip: null, wirf: 'brot', hoehe: 34 }) } },

  { id: 'ow', name: 'OW-9000', titel: 'DER BORDCOMPUTER', stimme: 0.4, buehne: 'gitter', musik: 'boss', boss: true,
    daten: ['WAFFE: ERFAHRUNG', 'LERNT: AUS DEINEN TREFFERN', 'SCHULD: NIE'], spruch: 'GUTEN ABEND, OLIVER. ICH HABE DEINE LETZTEN ZEHN KÄMPFE GELESEN. BITTE SETZ DICH.', sieg: 'ES WAR MENSCHLICHES VERSAGEN. DAS IST ES IMMER.', ende: 'ICH FÜHLE ES... MEIN SPEICHER... 38911... 38910...',
    look: L({ s: 1.16, kopfart: 'auge', jacke: GRAU, aermel: HELLGRAU, hose: DUNKELGRAU, schuh: GRAU, gurt: ROT, haut: GRAU, lang: true, umhang: ROT, brust: (q, m, d, t) => { for (let i = 0; i < 6; i++) rect(m[0] - 4 + (i % 3) * 3, m[1] - 4 + (i > 2 ? 3 : 0), 2, 2, ((t >> 3) * (i + 3)) % 5 < 2 ? ROT : BRAUN); void d; } }),
    ki: { takt: 11, mut: 0.68, wach: 0.35, dist: 44, tempo: 1.6, kraft: 0.95 }, nah: [['gerade', 2], ['trittHoch', 2], ['tritt', 2], ['feger', 3], ['dreh', 1]],
    // Zählt, auf welcher Höhe du triffst, und deckt genau die. Gegenmittel: abwechseln.
    blockt: (f, h, k) => { const n = k.hoehen, max = Math.max(n.H, n.M, n.L); return max >= 3 && n[h] === max && n[h] > (n.H + n.M + n.L) * 0.42 && rnd() < 0.8; },
    zuege: { laH: wurfZug('laser', 47, { p: 'zeigen', w: 18, r: 12 }), laL: wurfZug('laser', 9, { p: 'zeigen', w: 18, r: 12 }), bits: { w: 16, a: 30, r: 14, dmg: 0, h: 'M', tip: null, leise: true, lauf(f, k, T) { f.vx = 0; f.ziel = POSE.sieg; if (T === 16) k.wirf(f, 'bit', { hoehe: 48 }); if (T === 30) k.wirf(f, 'bit', { hoehe: 9 }); if (T === 44) k.wirf(f, 'bit', { hoehe: 30 }); } } },
    spezial: (f, k, d) => { if (f.hp < 50 && !f.halb) { f.halb = 1; f.tempo = 1.9; k.sag('DAS KANN ICH LEIDER NICHT ZULASSEN, OLIVER.', 130); Ton.fxAb('roboter'); f.schutz = 40; return 'bits'; } return d > 65 && k.wurf.length === 0 && rnd() < 0.42 ? pick(f.hp < 50 ? ['laH', 'laL', 'bits'] : ['laH', 'laL']) : null; } },
];

// ─── Gegner-Steuerung ────────────────────────────────────────────────────────
// Kein neuronales Netz, nur ein paar Zahlen und ein Würfel. Hat 1985 auch gereicht.
class KI {
  constructor(f, k) { this.f = f; this.k = k; this.warte = 40; this.c = {}; this.dauer = 0; this.folge = 0; }
  getroffen(schwer) { this.warte = Math.min(this.warte, 8); this.c = {}; if (++this.folge >= 3 || schwer) { this.folge = 0; this.flucht = 1; } }
  schritt() {
    const { f, k } = this, p = k.p, a = f.def.ki; if (f.def.immer) f.def.immer(f, k);
    if (!f.kannHandeln || f.st === 'luft') { if (f.st === 'luft' && this.luftTritt && f.vy < 1.5) { this.luftTritt = false; return { zug: 'lufttritt' }; } return {}; }
    const d = Math.abs(p.x - f.x), zu = p.x > f.x ? 'r' : 'l', weg = zu === 'r' ? 'l' : 'r', schlau = clamp(k.stufe, 0, 0.8);
    // Frieden: Wer OW-9000 nicht angreift, bringt ihn ins Grübeln
    const ruhe = f.def.boss && !k.angriffe ? clamp(k.frieden / 1000, 0, 0.92) : 0;
    if (f.def.boss && !k.angriffe) { const s = { 260: 'WARUM GREIFST DU NICHT AN?', 520: 'DIESES VERHALTEN STEHT NICHT IN MEINEM HANDBUCH.', 780: 'ICH RECHNE ALLE VARIANTEN DURCH...' }[k.frieden]; if (s) k.sag(s, 120); }
    if (this.flucht) { this.flucht = 0; this.c = { [weg]: 1, u: rnd() < 0.5 ? 1 : 0 }; this.dauer = 14; this.warte = 14; return this.c; }
    // Reaktion auf einen laufenden Angriff
    if (p.st === 'zug' && p.t === 2 && d < 62 && rnd() < a.wach + schlau * 0.35 && !S.geist) {
      const h = p.zug.h; this.dauer = 16; this.warte = 12; this.c = h === 'H' ? { d: 1 } : h === 'L' ? { u: 1 } : { [weg]: 1 }; if (h === 'L') this.luftTritt = true; return this.c;
    }
    if (this.dauer > 0) { this.dauer--; if (this.c.u && this.dauer < 13) this.c = { ...this.c, u: 0 }; }
    if (--this.warte > 0) return this.dauer > 0 ? this.c : {};
    this.warte = Math.max(5, Math.round((a.takt + irnd(8)) * (S.geist ? 2.2 : 1) * (1 - schlau * 0.35) * (1 + ruhe * 2)));
    const mut = (a.mut + schlau * 0.2) * (1 - ruhe) * (S.geist ? 0.5 : 1);
    if (ruhe < 0.6 && f.def.spezial) { const s = f.def.spezial(f, k, d); if (f.st !== 'frei') return {}; if (s && s.springe) { this.luftTritt = true; return { u: 1, [zu]: 1 }; } if (s) return { zug: s }; }
    const reich = 30 + Math.max(0, Math.min(56, f.def.waffe && f.def.nah.some(([n]) => { const z = (f.def.zuege || {})[n]; return z && (z.stab || z.kabel || z.klinge || z.chaku || z.keule); }) ? a.dist - 24 : 6));
    if (p.st === 'liegt') { this.c = d < 50 ? { [weg]: 1 } : {}; this.dauer = this.warte; return this.c; }
    if (d < reich && rnd() < mut) { let n = f.def.nah.reduce((s, z) => s + z[1], 0) * rnd(); for (const [z, g] of f.def.nah) if ((n -= g) <= 0) return { zug: z }; }
    this.dauer = this.warte;
    if (d > Math.min(a.dist, reich) + 6 && !(a.dist > 90 && d < a.dist + 20 && rnd() < 0.7)) { this.c = rnd() < 0.08 + schlau * 0.1 ? { [zu]: 1, u: 1 } : { [zu]: 1 }; if (this.c.u) this.luftTritt = rnd() < 0.7; }
    else if (d < a.dist - 16 && rnd() < 0.55) this.c = { [weg]: 1 };
    else this.c = rnd() < 0.3 ? { [weg]: 1 } : rnd() < 0.2 ? { d: 1 } : {};
    return this.c;
  }
}
