// ─── Kampfsystem ─────────────────────────────────────────────────────────────
// 16 Techniken, eine pro Farbe. w = Ausholen, a = trifft, r = Rückzug (alles in 1/50 s),
// h = Höhe (H hoch, M mitte, L tief), tip = womit getroffen wird. Punkte sind Zweierpotenzen, natürlich.
const ZUEGE = {
  gerade:     { n: 'GERADE', hol: 'hol', p: 'gerade', w: 3, a: 4, r: 6, dmg: 7, h: 'M', tip: 'hV', pts: 64 },
  hoch:       { n: 'KINNHAKEN', hol: 'hol', p: 'hoch', w: 4, a: 4, r: 7, dmg: 8, h: 'H', tip: 'hV', pts: 64 },
  ruecken:    { n: 'RÜCKHAND', hol: 'gerade', p: 'ruecken', w: 6, a: 4, r: 8, dmg: 10, h: 'H', tip: 'hH', pts: 128 },
  hockschlag: { n: 'KNIESCHEIBEN-PING', hol: 'hockhol', p: 'hockschlag', w: 3, a: 4, r: 6, dmg: 6, h: 'M', tip: 'hV', pts: 64 },
  aufwaerts:  { n: 'STACK OVERFLOW', hol: 'hockhol', p: 'aufwaerts', w: 6, a: 6, r: 12, dmg: 14, h: 'H', tip: 'hV', pts: 256, vx: 1.6, schwer: true },
  luftschlag: { n: 'LUFTPOST', hol: 'sprung', p: 'luftschlag', w: 3, a: 9, r: 4, dmg: 9, h: 'H', tip: 'hV', pts: 128, luft: true },
  hammer:     { n: 'RESET-HAMMER', hol: 'wurfHol', p: 'hammer', w: 5, a: 10, r: 4, dmg: 11, h: 'H', tip: 'hV', pts: 128, luft: true },
  tritt:      { n: 'KICKSTART', hol: 'trittHol', p: 'tritt', w: 5, a: 5, r: 9, dmg: 10, h: 'M', tip: 'fV', pts: 128 },
  trittHoch:  { n: 'HIGH-BYTE-KICK', hol: 'trittHol', p: 'trittHoch', w: 6, a: 5, r: 10, dmg: 11, h: 'H', tip: 'fV', pts: 128 },
  dreh:       { n: 'ROL-KICK', hol: 'dreh1', p: 'dreh', w: 11, a: 6, r: 12, dmg: 17, h: 'H', tip: 'fV', pts: 256, schwer: true, dreh: true, vx: 0.9 },
  feger:      { n: 'LOW-BYTE-FEGER', hol: 'hock', p: 'feger', w: 6, a: 5, r: 10, dmg: 9, h: 'L', tip: 'fV', pts: 128 },
  rutsch:     { n: 'SCROLL-GRÄTSCHE', hol: 'hock', p: 'rutsch', w: 5, a: 14, r: 12, dmg: 12, h: 'L', tip: 'fV', pts: 256, vx: 3.4, schwer: true },
  lufttritt:  { n: 'FLUGMODUS', hol: 'sprung', p: 'lufttritt', w: 3, a: 14, r: 3, dmg: 12, h: 'H', tip: 'fV', pts: 128, luft: true },
  luftrueck:  { n: 'RETURN WITHOUT GOSUB', hol: 'sprung', p: 'luftrueck', w: 3, a: 12, r: 3, dmg: 13, h: 'H', tip: 'fH', pts: 256, luft: true },
  sturz:      { n: 'HEAD-CRASH', hol: 'sprung', p: 'sturz', w: 3, a: 22, r: 3, dmg: 13, h: 'H', tip: 'fV', pts: 256, luft: true, sturz: true },
  brot:       { n: 'LAIB-WURF', hol: 'wurfHol', p: 'wurf', w: 12, a: 3, r: 14, dmg: 0, h: 'M', tip: null, pts: 512, wirf: 'brot' },
};
const LAUTMALEREI = { treffer: ['ZACK!', 'BONK!', 'KLATSCH!', 'PLING!', 'PEEK!', 'POKE!'], schwer: ['WUMMS!', 'KRACH!', 'GOTO BODEN!', 'BUMM!', 'SYS!'], block: ['KLONK', 'NÖ.', 'DENIED', 'ACCESS DENIED'] };

class Kaempfer {
  constructor(look, x, dir, def = null) {
    Object.assign(this, { look, x, y: 0, dir, def, vx: 0, vy: 0, hp: 100, st: 'frei', t: 0, uhr: irnd(100), schutz: 0, turbo: 0, zug: null, traf: false, cur: [...POSE.steh], ziel: POSE.steh, serie: 0, nap: 0, dmgF: 1, hocke: false, tempo: def ? def.ki.tempo : 1.7 });
    this.neuesSkelett();
  }
  neuesSkelett() { this.sk = skelett(this.cur, this.look, this.x, FLOOR - this.y, this.dir * (this.dreht ? -1 : 1), this.y > 0.5 || this.schwebt); }
  get amBoden() { return this.y <= 0; }
  get kannHandeln() { return this.st === 'frei' || this.st === 'luft'; }
  get trifftGerade() { return this.st === 'zug' && this.t >= this.zug.w && this.t < this.zug.w + this.zug.a; }
  setze(st) { this.st = st; this.t = 0; }
  mach(name, k) {
    const z = typeof name === 'string' ? (this.def && this.def.zuege && this.def.zuege[name]) || ZUEGE[name] : name;
    this.zug = z; this.zugName = name; this.traf = false; this.setze('zug'); this.nap = 0;
    if (z.start) z.start(this, k); else if (!z.leise) { Ton.fxAb('luft'); if (z.dmg >= 12) Ton.schrei(this.def ? this.def.stimme || 0.75 : 1); }
  }
  // c: Steuerung dieses Bildes, k: der Kampf
  schritt(c, k) {
    this.t++; this.uhr++; if (this.schutz > 0) this.schutz--;
    const g = this.kannHandeln ? k.gegenueber(this) : null; let lp = 0.45;
    this.dreht = false; this.schwebt = false;
    if (this.st === 'frei') {
      if (g && Math.abs(g.x - this.x) > 4) this.dir = g.x > this.x ? 1 : -1;
      const v = this.dir > 0 ? c.r : c.l, z = this.dir > 0 ? c.l : c.r;
      this.hocke = !!c.d; this.vx = 0; this.ziel = POSE.steh;
      if (c.zug) { this.mach(c.zug, k); }
      else if (c.u) { this.vy = 5.1; this.vx = (v ? 1 : z ? -1 : 0) * this.dir * 2.1; this.y = 0.6; this.setze('luft'); this.hocke = false; Ton.fxAb('sprung'); }
      else if (c.d) this.ziel = POSE.hock;
      else if (v || z) { this.vx = this.dir * (v ? this.tempo : -this.tempo * 0.85); this.ziel = (this.uhr >> 3) & 1 ? POSE.geh1 : POSE.geh2; lp = 0.3; if (this.uhr % 16 === 0) Ton.fxAb('schritt'); }
      else { this.ziel = [...POSE.steh]; const w = Math.sin(this.uhr * 0.12) * 5; this.ziel[2] += w; this.ziel[4] -= w; }
      if (c.d || v || z || c.u || c.zug) this.nap = 0; else if (++this.nap > 450 && !this.def) this.ziel = (this.uhr >> 4) & 1 ? POSE.essen : POSE.ruhe;
    } else if (this.st === 'luft') { this.ziel = this.vy > 0 ? POSE.sprung : POSE.fall; if (c.zug) this.mach(c.zug, k); }
    if (this.st === 'zug') {
      const z = this.zug, T = this.t;
      if (z.lauf) z.lauf(this, k, T);
      else {
        this.ziel = POSE[T < z.w ? z.hol : T < z.w + z.a ? z.p : this.amBoden ? (z.h === 'L' || z.p === 'hockschlag' ? 'hock' : 'steh') : 'fall'];
        lp = T < z.w + z.a ? 0.72 : 0.35;
        if (z.dreh && T > 2 && T < z.w) this.dreht = true;
        if (z.vx && T >= z.w - 2 && T < z.w + z.a) this.vx = this.dir * z.vx; else if (this.amBoden && !z.luft) this.vx = 0;
        if (z.sturz && T === z.w) { this.vy = -3.4; this.vx = this.dir * 2.6; }
        if (z.wirf && T === z.w) k.wirf(this, z.wirf, z);
      }
      if (z.lp) lp = z.lp;
      if (T >= z.w + z.a + z.r) { this.zug = null; this.setze(this.amBoden ? 'frei' : 'luft'); }
    } else if (this.st === 'treffer') { this.vx *= 0.86; if (this.t > 15) this.setze(this.amBoden ? 'frei' : 'luft'); }
    else if (this.st === 'liegt') { this.ziel = this.t > 34 ? POSE.hock : POSE.ko; this.vx *= 0.93; if (this.t > 44) { this.setze('frei'); this.schutz = 26; } }
    else if (this.st === 'ko') { this.ziel = POSE.ko; this.vx *= 0.94; lp = 0.25; }
    else if (this.st === 'sieg') { this.ziel = (this.t >> 3) & 1 ? POSE.sieg : POSE.steh; this.vx = 0; lp = 0.3; }
    else if (this.st === 'benommen') { this.ziel = [...POSE.benommen]; this.ziel[0] += Math.sin(this.uhr * 0.2) * 8; this.vx = 0; if (this.t > (this.dauer || 80)) this.setze('frei'); }

    // Physik: ein bisschen Newton, ein bisschen Bruchrechnung
    this.x = clamp(this.x + this.vx, 14, IW - 14);
    if (this.y > 0 || this.vy > 0) {
      this.y += this.vy; this.vy -= 0.29;
      if (this.y <= 0) {
        this.y = 0; this.vy = 0; Ton.fxAb('landen'); k.staub(this.x);
        if (this.st === 'luft' || (this.st === 'zug' && this.zug.luft)) { this.zug = null; this.setze('frei'); this.vx = 0; }
      }
    }
    for (let i = 0; i < 10; i++) this.cur[i] += (this.ziel[i] - this.cur[i]) * lp;
    this.neuesSkelett();
  }
  // Punkte, an denen dieser Kämpfer gerade weh tut
  spitzen() {
    if (!this.trifftGerade || this.traf) return [];
    const z = this.zug, q = this.sk; if (z.spitzen) return z.spitzen(this);
    if (!z.tip) return [];
    const out = [[q[z.tip][0], q[z.tip][1], 4.5]];
    const wl = this.def && this.def.waffe && z.tip === 'hV' ? this.def.waffe.reich(this) : 0;
    if (wl) { const v = vek(this.def.waffe.winkel ? this.def.waffe.winkel(this) : this.cur[3], 1); for (let r = 7; r <= wl; r += 7) out.push([q.hV[0] + v[0] * r * q.dir, q.hV[1] + v[1] * r, 4]); }
    return out;
  }
  // Trifft ein Kreis diesen Körper?
  beruehrt(x, y, r) {
    const q = this.sk, L = this.look, kap = (a, b, R) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < R + r; };
    return kap(q.kopf, q.kopf, q.r + 1) || kap(q.huefte, q.sch, L.dick ? 10 : 6) || kap(q.huefte, q.kV, 4) || (this.zug && this.zug.tip === 'fV' ? false : kap(q.kV, q.fV, 3.5)) || kap(q.kH, q.fH, 3.5);
  }
  male() {
    if (this.schutz > 0 && this.st !== 'treffer' && (this.schutz >> 1) & 1) return;
    const z = this.st === 'ko' || this.st === 'liegt' ? 'ko' : this.st === 'treffer' || this.st === 'benommen' ? 'getroffen' : '';
    maleFigur(this.sk, this.look, this.uhr, z, this.def && this.def.waffe ? (q, v, hinten) => this.def.waffe.male(this, q, v, hinten) : this.waffe);
    if (this.st === 'benommen') for (let i = 0; i < 3; i++) { const a = this.uhr * 0.12 + i * 2.1; text('*', this.sk.kopf[0] + Math.cos(a) * 11 - 4, this.sk.kopf[1] - 13 + Math.sin(a) * 3, GELB); }
    if (!this.def && this.nap > 450) bild(BILD.brot, this.sk.hV[0] - 3, this.sk.hV[1] - 5, this.dir < 0);
  }
}

class Kampf {
  constructor(gegner, buehne, opt = {}) {
    this.def = gegner; this.buehne = buehne; this.t = 0; this.zeit = 0; this.stop = 0; this.wackeln = 0; this.wurf = []; this.fx = []; this.worte = []; this.blase = null;
    this.p = new Kaempfer(oliverLook(), 84, 1); this.p.turbo = opt.turbo || 0;
    this.e = new Kaempfer({ ...gegner.look }, 236, -1, gegner); this.ki = new KI(this.e, this);
    this.hoehen = { H: 0, M: 0, L: 0 }; this.frieden = 0; this.phase = 'bereit'; this.perfekt = true; this.verlauf = []; this.sieger = null;
    this.stufe = S.loop * 0.35 + S.stage * 0.03;
    this.e.dmgF = gegner.ki.kraft * (1 + S.loop * 0.25); this.p.dmgF = (S.stark ? 2 : 1) / (1 + S.loop * 0.12);
  }
  gegenueber(f) { return f === this.p ? this.e : this.p; }
  sag(s, d = 110) { this.blase = { s, t: d, wer: this.e }; }
  staub(x) { for (let i = 0; i < 4; i++) this.fx.push({ x: x + rnd(12) - 6, y: FLOOR - 1, vx: rnd(1.6) - 0.8, vy: -rnd(0.8), c: HELLGRAU, t: 10 + irnd(6), g: 0.03 }); }
  funken(x, y, c, n, v = 2.4) { for (let i = 0; i < n; i++) { const a = rnd(6.28), g = rnd(v) + 0.5; this.fx.push({ x, y, vx: Math.cos(a) * g, vy: Math.sin(a) * g - 0.6, c: pick(c), t: 10 + irnd(14), g: 0.12 }); } }
  wort(s, x, y, c) { this.worte.push({ s, x: clamp(x - s.length * 4, 2, IW - s.length * 8 - 2), y, c, t: 34 }); }
  punkte(n) {
    S.score += n; if (S.score > S.hi) S.hi = S.score;
    while (S.nextLife < LEBEN_BEI.length && S.score >= LEBEN_BEI[S.nextLife]) { S.nextLife++; S.lives++; Ton.fxAb('leben'); this.wort(LEBEN_BEI[S.nextLife - 1] === 64738 ? 'SYS 64738: +1 LEBEN' : '+1 LEBEN', 160, 60, HELLGRUEN); }
  }
  wirf(f, art, z = {}) {
    const q = f.sk, d = f.dir, A = WURFARTEN[art], h = z.hoehe !== undefined ? z.hoehe : -q.hV[1] + FLOOR;
    this.wurf.push({ art, A, x: f.x + d * 14, y: h, x0: f.x, y0: h, vx: d * (z.v || A.v), vy: z.vy || 0, d, von: f, t: 0, dmg: A.dmg * f.dmgF, h: z.hs || (h > 42 ? 'H' : h > 18 ? 'M' : 'L') });
    Ton.fxAb(A.ton || 'wurf');
  }
  triff(von, auf, dmg, h, x, y, z = {}) {
    if (auf.schutz > 0 || auf.st === 'ko' || auf.st === 'liegt' || this.phase !== 'kampf') return false;
    if (h === 'H' && auf.hocke && auf.st === 'frei') return false;       // geduckt: geht drüber
    if (h === 'L' && auf.y > 6) return false;                            // gesprungen: geht drunter
    if (auf.def && auf.kannHandeln && auf.def.blockt && auf.def.blockt(auf, h, this)) {
      Ton.fxAb('block'); this.funken(x, y, [WEISS, HELLGRAU], 5); this.wort(pick(LAUTMALEREI.block), x, y - 20, HELLGRAU); von.vx = -von.dir * 1.5; this.stop = 3; return true;
    }
    const schwer = z.schwer || auf.y > 4 || auf.hp - dmg <= 0;
    auf.hp = Math.max(0, auf.hp - dmg); auf.serie++; auf.zug = null; auf.hocke = false; auf.nap = 0;
    if (auf === this.p) { this.perfekt = false; auf.turbo = Math.min(100, auf.turbo + dmg * 0.8); } else { this.p.turbo = Math.min(100, this.p.turbo + dmg * 0.75); this.hoehen[h]++; this.punkte(z.pts || 64); }
    const d = von.x <= auf.x ? 1 : -1;
    auf.vx = d * (schwer ? 3 : 2.2); this.stop = schwer ? 7 : 4;
    Ton.fxAb(schwer ? 'schwer' : 'treffer', dmg > 9 ? 1.2 : 1);
    this.funken(x, y, auf === this.p ? [GELB, WEISS, HELLROT] : [GELB, WEISS, TUERKIS], schwer ? 14 : 7);
    if (schwer) this.wackeln = 8;
    if (schwer || Ton.psst || !Ton.an || rnd() < 0.3) this.wort(pick(LAUTMALEREI[schwer ? 'schwer' : 'treffer']), x, y - 22, schwer ? GELB : WEISS);
    if (auf.hp <= 0) {
      if (auf === this.p && S.endlos && S.lives < 1) S.lives = 1;
      auf.setze('ko'); auf.vy = 3.4; auf.y = 1; auf.vx = d * 2.6; this.phase = 'ko'; this.t = 0; this.stop = 16; this.wurf.length = 0; Ton.fxAb('ko'); Ton.stille(); this.sieger = von.def ? this.e : this.p;
    } else if (schwer) { auf.setze('liegt'); if (auf.y <= 0) { auf.vy = 2.2; auf.y = 0.5; } auf.schutz = 40; }
    else { auf.setze('treffer'); auf.ziel = POSE[h === 'L' ? 'getroffenTief' : 'getroffen']; auf.schutz = auf === this.p ? 22 : 9; }
    if (auf.def) this.ki.getroffen(schwer);
    return true;
  }
  // Steuerung in Technik übersetzen
  spielerZug() {
    const p = this.p, c = { l: E.h('l'), r: E.h('r'), u: E.h('u'), d: E.h('d') }, v = p.dir > 0 ? c.r : c.l, z = p.dir > 0 ? c.l : c.r, F = E.h('F');
    let P = E.n('P'), K = E.n('K'), n = null; const Fn = E.n('F') || (F && E.n('u') && p.st === 'frei');
    if (!p.kannHandeln) { if (P) this.puffer = ['P', 7]; else if (K) this.puffer = ['K', 7]; }
    else if (this.puffer && this.puffer[1] > 0 && !P && !K) { if (this.puffer[0] === 'P') P = true; else K = true; this.puffer = null; }
    if (this.puffer && --this.puffer[1] <= 0) this.puffer = null;
    if (F) c.u = false;
    if (p.st === 'luft') { if (P) n = c.d ? 'hammer' : 'luftschlag'; else if (K || Fn) n = c.d ? 'sturz' : z ? 'luftrueck' : 'lufttritt'; }
    else if (E.n('B') || (P && E.n('K'))) { if (p.turbo >= 100) { n = 'brot'; p.turbo = 0; } else if (E.n('B')) { this.wort('?OUT OF BROT ERROR', p.x, 70, GRAU); Ton.fxAb('fehler'); } }
    else if (Fn) n = E.h('u') ? 'trittHoch' : c.d ? 'feger' : v ? 'tritt' : z ? 'dreh' : 'gerade';
    else if (P) n = c.d && v ? 'aufwaerts' : c.d ? 'hockschlag' : v ? 'hoch' : z ? 'ruecken' : 'gerade';
    else if (K) n = c.d && v ? 'rutsch' : c.d ? 'feger' : v ? 'trittHoch' : z ? 'dreh' : 'tritt';
    if (n && p.kannHandeln) { c.zug = n; this.frieden = 0; this.angriffe = (this.angriffe || 0) + 1; this.verlauf.push([this.zeit, n]); if (this.verlauf.length > 20) this.verlauf.shift(); }
    return c;
  }
  schritt() {
    for (const f of this.fx) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.t--; } this.fx = this.fx.filter((f) => f.t > 0);
    for (const w of this.worte) { w.y -= 0.5; w.t--; } this.worte = this.worte.filter((w) => w.t > 0);
    if (this.blase && --this.blase.t <= 0) this.blase = null;
    if (this.wackeln > 0) this.wackeln--;
    if (this.stop > 0) { this.stop--; if (E.n('P')) this.puffer = ['P', 7]; if (E.n('K')) this.puffer = ['K', 7]; return; }
    this.t++; if (this.phase === 'ko' && this.t < 50 && this.t & 1) return;    // Zeitlupe
    const { p, e } = this, aktiv = this.phase === 'kampf'; if (aktiv) { this.zeit++; this.frieden++; }
    p.schritt(aktiv ? this.spielerZug() : {}, this);
    e.schritt(aktiv ? this.ki.schritt() : {}, this);
    if (p.amBoden && e.amBoden && p.st !== 'ko' && e.st !== 'ko' && p.st !== 'liegt' && e.st !== 'liegt') {
      const mind = e.look.dick ? 24 : 19, d = e.x - p.x, u = mind - Math.abs(d);
      if (u > 0) { const s = d >= 0 ? 1 : -1; p.x = clamp(p.x - s * u / 2, 14, IW - 14); e.x = clamp(e.x + s * u / 2, 14, IW - 14); if (Math.abs(e.x - p.x) < mind) { if (p.x <= 14.5 || p.x >= IW - 14.5) e.x = p.x + s * mind; else p.x = e.x - s * mind; } p.neuesSkelett(); e.neuesSkelett(); }
    }
    for (const [a, b] of [[p, e], [e, p]]) for (const [x, y, r] of a.spitzen()) if (b.beruehrt(x, y, r)) { if (this.triff(a, b, a.zug.dmg * a.dmgF, a.zug.h, x, y, a.zug)) { a.traf = true; break; } }
    // Wurfgeschosse: fliegen, werden weggehauen oder treffen
    for (const w of this.wurf) {
      w.t++; if (w.A.bahn) w.A.bahn(w, this); else { w.x += w.vx; w.y += w.vy; }
      const ziel = w.von === p ? e : p, sy = FLOOR - w.y;
      if (w.von === e) for (const [x, y, r] of p.spitzen()) if (Math.hypot(x - w.x, y - sy) < r + w.A.r + 3) { w.weg = true; Ton.fxAb('peng'); this.punkte(32); this.funken(w.x, sy, [WEISS, GELB, TUERKIS], 8); this.wort('+32', w.x, sy - 8, WEISS); break; }
      if (!w.weg && ziel.beruehrt(w.x, sy, w.A.r)) { if (this.triff({ x: w.x - w.vx * 3, dir: w.d, def: w.von.def, vx: 0 }, ziel, w.dmg, w.h, w.x, sy, { pts: 512, schwer: w.A.schwer })) w.weg = true; }
      if (w.x < -20 || w.x > IW + 20 || w.y < -4 || w.t > 260) w.weg = true;
    }
    this.wurf = this.wurf.filter((w) => !w.weg);
  }
  male() {
    const s = this.wackeln > 0 ? this.wackeln / 2 : 0;
    bildInnen(irnd(2 * s + 1) - s, irnd(s + 1) - s / 2);
    this.buehne.male(this);
    for (const f of [this.e, this.p]) { const b = 13 - Math.min(8, f.y / 7); for (let i = -b; i <= b; i++) for (let j = -1; j <= 1; j++) if ((i + j) & 1 && Math.abs(i) < b - Math.abs(j) * 3) px(f.x + i, FLOOR + j, SCHWARZ); }
    if (this.p.trifftGerade || this.p.st === 'liegt') { this.e.male(); this.p.male(); } else { this.p.male(); this.e.male(); }
    for (const w of this.wurf) w.A.male(w, w.x, FLOOR - w.y);
    for (const f of this.fx) rect(f.x, f.y, f.t > 8 ? 2 : 1, f.t > 8 ? 2 : 1, f.c);
    if (this.buehne.davor) this.buehne.davor(this);
    for (const w of this.worte) schatten(w.s, w.x, w.y, w.t > 6 ? w.c : GRAU);
    if (this.blase) this.maleBlase();
    bildInnen(); this.maleAnzeige();
  }
  maleBlase() {
    const z = umbruch(gross(this.blase.s), 24), b = Math.max(...z.map((s) => s.length)) * 8 + 10, h = z.length * 9 + 7, x = clamp(this.e.x - b / 2, 4, IW - b - 4), y = Math.max(16, this.e.sk.kopf[1] - 22 - h);
    rect(x + 1, y - 1, b - 2, h + 2, SCHWARZ); rect(x - 1, y + 1, b + 2, h - 2, SCHWARZ); rect(x, y, b, h, WEISS);
    const tx = clamp(this.e.x, x + 8, x + b - 8); poly([[tx - 4, y + h - 1], [tx + 4, y + h - 1], [tx, y + h + 6]], WEISS);
    z.forEach((s, i) => text(s, x + 5, y + 4 + i * 9, SCHWARZ));
  }
  maleAnzeige() {
    rect(0, 176, IW, 24, SCHWARZ);
    schatten('1UP', 4, 3, HELLROT); schatten(String(S.score).padStart(6, '0'), 32, 3, WEISS);
    schatten('HI ' + String(S.hi).padStart(6, '0'), 124, 3, GELB);
    if (S.endlos) schatten('BROT ♥', 250, 3, WEISS); else for (let i = 0; i < Math.min(5, S.lives); i++) bild(BILD.brot, 302 - i * 15, 3);
    const bal = (f, x, rechts) => {
      f.hpA = f.hpA === undefined ? f.hp : f.hpA + clamp(f.hp - f.hpA, -0.7, 0.7);
      const w = 124, v = Math.round((f.hp / 100) * w), a = Math.round((f.hpA / 100) * w), c = f.hp > 50 ? GRUEN : f.hp > 25 ? GELB : ROT;
      rect(x - 1, 188, w + 2, 9, DUNKELGRAU); rect(x, 189, w, 7, BRAUN); rect(rechts ? x : x + w - a, 189, a, 7, WEISS); rect(rechts ? x : x + w - v, 189, v, 7, c); rect(rechts ? x : x + w - v, 189, v, 2, c === GRUEN ? HELLGRUEN : c === GELB ? WEISS : HELLROT);
    };
    text('OLIVER', 6, 178, WEISS); text(this.def.name, IW - 6 - this.def.name.length * 8, 178, WEISS);
    bal(this.p, 6, false); bal(this.e, IW - 130, true);
    text('KO', 152, 188, (this.p.hp < 25 || this.e.hp < 25) && (this.zeit >> 4) & 1 ? GELB : ROT);
    const voll = this.p.turbo >= 100; box(60, 179, 62, 6, voll ? (this.zeit >> 3) & 1 ? WEISS : GELB : DUNKELGRAU); rect(61, 180, 60 * this.p.turbo / 100, 4, voll ? GELB : ORANGE);
    if (voll) text('BROT!', 126, 178, (this.zeit >> 3) & 1 ? GELB : ORANGE); 
  }
}
