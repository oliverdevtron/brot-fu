// ─── Szenen ──────────────────────────────────────────────────────────────────
// Eine Szene hat start(), schritt() (50-mal pro Sekunde) und male().
let szene = null, T = 0;
const Szenen = {};
function los(name, arg) { szene = Szenen[name]; T = 0; E.neu = {}; E.tipp.length = 0; if (szene.start) szene.start(arg); }
const blink = (n = 5) => (T >> n) & 1;
const REGENBOGEN = [ROT, HELLROT, ORANGE, GELB, WEISS, GELB, ORANGE, HELLROT, ROT, BRAUN];
const KALT = [BLAU, HELLBLAU, TUERKIS, WEISS, TUERKIS, HELLBLAU, BLAU];
const RUHIG = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function neuesSpiel(stufe = 0) { S.score = 0; S.lives = 3; S.stage = stufe; S.loop = 0; S.nextLife = 0; S.turbo = 0; los('gegen'); }
function standbild(look, pose, x, y, dir, t = 0, waffe) { maleFigur(skelett(POSE[pose], look, x, y, dir), look, t, '', waffe); }

// ── 0. Aus. Jemand muss den Schalter finden. ──
Szenen.aus = {
  schritt() { if (E.weiter() || E.tipp.length) { Ton.init(); Ton.fxAb('einschalten'); los('boot'); } },
  male() {
    rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, SCHWARZ); brotkasten(80, 62, 4);
    if (blink(5)) { disc(80 + 37 * 4, 62 + 14, 3, ROT); mitte('[ LEERTASTE = EINSCHALTEN ]', 146, HELLGRAU); }
    mitte('SCHALTER RECHTS HINTEN. WIE IMMER.', 164, DUNKELGRAU); rahmenMalen();
  },
};

// ── 1. Einschaltmeldung, dann tippt sich der Ladebefehl von selbst ──
Szenen.boot = {
  start() { rahmen = HELLBLAU; BS.bg = BLAU; BS.farbe = HELLBLAU; BS.leer(); Ton.stille(); Basic.lauf = null; this.tippt = 'LOAD"BROT-FU",8,1'; this.i = 0;
    BS.p(''); BS.p('   **** BROTKASTEN 64 BASIC V2 ****'); BS.p(''); BS.p(' 64K RAM SYSTEM  38911 BASIC BYTES FREE'); BS.p(''); BS.p('READY.'); },
  schritt() {
    if (T > 10 && E.n('esc')) return los('basic', true);
    if (T > 10 && E.weiter()) return los('crack');
    if (T > 70 && T % 5 === 0 && this.i < this.tippt.length) { BS.ch(this.tippt[this.i++]); Ton.fxAb('klick'); if (this.i === this.tippt.length) this.fertig = T; }
    if (this.i === this.tippt.length && T > this.fertig + 25) los('lade');
  },
  male() { bildInnen(); if (T < 8) { cls(SCHWARZ); return; } BS.male(T, true); mitte('ESC = BASIC   LEERTASTE = WEITER', 188, HELLBLAU); rahmenMalen(); },
};

// ── 2. Laden. Der Rahmen weiß mehr als der Bildschirm. ──
Szenen.lade = {
  zeilen: ['', 'SEARCHING FOR BROT-FU', 'LOADING', '', 'MUTTI FRAGEN . . . . . . . ZU TEUER', 'PAPA FRAGEN  . . . . . . . . . . OK', 'BMW ZUM 18. STORNIEREN . . . . . OK', 'SPRITES BÜGELN . . . . . . . . . OK', 'JURASTUDIUM ÜBERSPRINGEN . . FEHLER', 'STAUB AUS PORT 2 PUSTEN  . . . . OK', 'KUNG FU LADEN  . . . . . . . . . OK', '', 'READY.', 'RUN'],
  start() { this.n = 0; if (BS.x) BS.neu(); },
  schritt() {
    if (T > 15 && E.weiter()) return los('crack');
    if (T % 24 === 5 && this.n < this.zeilen.length) BS.p(this.zeilen[this.n++]);
    if (T % 40 === 0) Ton.fxAb('laufwerk'); if (T % 3 === 0 && T > 60) Ton.fxAb('lader');
    if (this.n === this.zeilen.length && T > this.zeilen.length * 24 + 40) los('crack');
  },
  male() {
    bildInnen(); BS.male(T, true);
    const F = [BLAU, HELLBLAU, LILA, HELLROT, ORANGE, GRUEN, TUERKIS, GRAU];
    rahmenMalen(RUHIG || T < 60 ? undefined : (y) => F[((y + T * 2) * 0.09 + Math.sin(y * 0.11 + T * 0.03) * 2.2 + 800) & 7]);
  },
};

// ── 3. Cracktro, wie es sich gehört: offener Rahmen, Rasterbalken, Sinus-Laufschrift, Trainer ──
const LAUFTEXT = `          DEVTRON UND ASTRA PRÄSENTIEREN:   B R O T - F U   ...   100% SELBST GEKNACKT, WEIL SELBST GESCHRIEBEN   ...   DIESES SPIEL IST FÜR DEN JUNGEN, DER MIT ELF EINEN BROTKASTEN BEKAM. MAURER WOLLTE ER WERDEN. DANN SAH ER EINE MASCHINE, DIE SELBER MAUERT. RESET.   ...   AUS BASIC WURDE ASSEMBLER, AUS ASSEMBLER WURDE C, AUS SCHULHOF-DISKETTEN WURDE EIN BERUF UND AUS DEM ENDGEGNER EIN KOLLEGE   ...   HEUTE REDET ER MIT MASCHINEN, UND SIE WIDERSPRECHEN. GENAU SO WAR DAS GEPLANT   ...   16 FARBEN, 3 STIMMEN, 50 HERTZ, 0 FRAMEWORKS. NODE_MODULES: 0 BYTES FREE   ...   GRÜSSE AN: TARS (HUMOR 75%) * OW-9000 (NIE SCHULD) * BITTY (JA) * BOTTY * FLINT * FLYNN * JOSHUA * HACTAR * MARVIN (IHM IST ES EGAL) * DAS AMT FÜR ALBERNE LAUFWEGE * UND ALLE, DIE NOCH WISSEN, WOFÜR MAN EINE LOCHZANGE BRAUCHT   ...   KEINE GRÜSSE AN: DAS NETZTEIL   ...   JURISTISCHER HINWEIS: WER DIESEN TEXT ZU ENDE LIEST, HAT DIE AGB AKZEPTIERT. ES GIBT KEINE. DAS IST DER TRICK   ...   PER ASPERA AD ASTRA   ...   UND JETZT: FEUER!          `;
Szenen.crack = {
  start() { Ton.musik('crack'); this.q = -1; },
  fragen: [['endlos', 'UNENDLICH BROT'], ['stark', 'DOPPELTER WUMMS'], ['geist', 'GEGNER AUF BALDRIAN']],
  schritt() {
    if (T % 500 < 1) Ton.musik('crack'); if (this.q < 0) { if (T > 20 && E.weiter()) { this.q = 0; Ton.fxAb('wahl'); } return; }
    const j = E.tipp.some((k) => /j/i.test(k)) || E.n('r'), n = E.tipp.some((k) => /n/i.test(k)) || E.n('l') || E.weiter();
    if (j || n) { S[this.fragen[this.q][0]] = j; Ton.fxAb(j ? 'leben' : 'wahl'); if (++this.q >= this.fragen.length) { S.geschummelt = S.endlos || S.stark || S.geist; los('geschichte'); } }
  },
  male() {
    bildVoll(); cls(SCHWARZ);
    for (let i = 0; i < 90; i++) { const v = 0.4 + (i % 3) * 0.7, x = W - ((i * 73 + T * v) % W), y = (i * 47) % H; px(x, y, [DUNKELGRAU, GRAU, WEISS][i % 3]); }
    for (let b = 0; b < 5; b++) { const y = 62 + Math.sin(T * 0.035 + b * 0.55) * 42, F = [[BRAUN, ORANGE, HELLROT, GELB, WEISS, GELB, HELLROT, ORANGE, BRAUN], [BLAU, HELLBLAU, HELLBLAU, TUERKIS, WEISS, TUERKIS, HELLBLAU, HELLBLAU, BLAU], [DUNKELGRAU, GRUEN, GRUEN, HELLGRUEN, WEISS, HELLGRUEN, GRUEN, GRUEN, DUNKELGRAU], [BLAU, LILA, LILA, HELLROT, WEISS, HELLROT, LILA, LILA, BLAU], [DUNKELGRAU, GRAU, HELLGRAU, HELLGRAU, WEISS, HELLGRAU, HELLGRAU, GRAU, DUNKELGRAU]][b]; F.forEach((c, i) => rect(0, y + i, W, 1, c)); }
    const s = 'DEVTRON'; for (let i = 0; i < s.length; i++) logo(s[i], 70 + i * 35, 46 + Math.sin(T * 0.06 + i * 0.5) * 9, (j) => KALT[((j >> 2) + (T >> 2)) % 7], { schraeg: 0, tiefFarbe: BLAU });
    oy = 0; ox = 32; mitte('& ASTRA PRÄSENTIEREN', 104, WEISS); mitte('AN EINEM ABEND, AN DEM ALLES SCHLÄFT', 118, HELLBLAU);
    if (this.q < 0) { mitte('BROT-FU  +3 TRAINER', 146, GELB); if (blink()) mitte('FEUER DRÜCKEN', 166, HELLGRUEN); }
    else this.fragen.forEach(([k, f], i) => { if (i > this.q) return; text(f + ' ?', 40, 140 + i * 14, i === this.q ? WEISS : GRAU); text(i < this.q ? (S[k] ? 'JA!' : 'NEIN') : blink(4) ? 'J/N' : '', 240, 140 + i * 14, i < this.q && S[k] ? HELLGRUEN : GELB); });
    if (this.q >= 0) mitte('(RECHTS = JA, LINKS = NEIN)', 188, DUNKELGRAU);
    ox = 0; const p = T * 2.2; for (let i = 0; i < 27; i++) { const k = (p / 16 + i) | 0, x = i * 16 - (p % 16), c = LAUFTEXT[k % LAUFTEXT.length]; text(c, x, 222 + Math.sin(T * 0.07 + (x + p) * 0.012) * 13, [ORANGE, GELB, WEISS, GELB][(k >> 1) & 3], 2); }
  },
};

// ── 4. Vorgeschichte in vier Bildern ──
const MUTTI = { s: 1.1, haut: HELLROT, haar: 'dutt', haarfarbe: BRAUN, jacke: LILA, aermel: LILA, hose: BLAU, rock: BLAU, schuh: SCHWARZ };
const PAPA = { s: 1.28, haut: HELLROT, haar: 'kurz', haarfarbe: GRAU, helm: GELB, jacke: BLAU, aermel: HELLBLAU, hose: DUNKELGRAU, schuh: BRAUN, gurt: BRAUN };
const KLEIN = { ...OLIVER, s: 0.86, band: undefined, jacke: GELB, aermel: GELB, hose: BLAU, gurt: undefined, kragen: undefined };
const GROSS = { ...OLIVER, s: 1.2, haar: 'kurz', brille: true, band: undefined, jacke: DUNKELGRAU, aermel: DUNKELGRAU, lang: true, hose: BLAU, gurt: undefined, kragen: undefined };
Szenen.geschichte = {
  start(s = 0) { this.s = s; this.t = 0; Ton.musik('geschichte'); },
  tafeln: [
    { t: ['1983. OLIVER IST ELF UND WILL MAURER', 'WERDEN. DANN SIEHT ER EINE MASCHINE,', 'DIE GANZ VON ALLEIN MAUERT.', '', 'IRGENDWAS IN SEINEM KOPF MACHT KLICK.'],
      m(t) { verlauf(0, 0, IW, 112, [HELLBLAU, TUERKIS, WEISS]); rect(0, 104, IW, 24, ORANGE); const n = Math.min(30, (t / 9) | 0); for (let i = 0; i < n; i++) { const r = (i / 6) | 0; bild(BILD.ziegel, 190 + (i % 6) * 13 + (r & 1) * 5, 98 - r * 7); } const x = 190 + (n % 6) * 13, r = (n / 6) | 0;
        rect(168, 24, 118, 4, GELB); rect(170, 24, 4, 82, GELB); rect(280, 24, 4, 82, GELB); rect(x, 26, 14, 8, GRAU); rect(x + 5, 34, 3, 58 - r * 7, HELLGRAU); if (n < 30) bild(BILD.ziegel, x, 90 - r * 7); rect(x + 3, 28, 2, 2, (t >> 3) & 1 ? ROT : GELB); standbild(PAPA, 'zeigen', 112, 106, 1, t); standbild(KLEIN, t > 200 ? 'sieg' : 'ruhe', 70, 106, 1, t); if (t > 200) schatten('KLICK!', 44, 34, WEISS); } },
    { t: ['MUTTI: "VIEL ZU TEUER! WAS KRIEGT ER', 'DANN ZUM ACHTZEHNTEN? EINEN BMW?"', '', 'PAPA:  "NEIN. DAS IST DIE ZUKUNFT."'],
      m(t) { rect(0, 0, IW, 104, BRAUN); for (let x = 0; x < IW; x += 20) rect(x, 0, 10, 104, ORANGE); rect(0, 104, IW, 24, ROT); rect(116, 82, 90, 5, BRAUN); rect(122, 87, 5, 22, BRAUN); rect(196, 87, 5, 22, BRAUN); rect(128, 58, 64, 24, HELLROT); rect(156, 58, 8, 24, GELB); if (t > 130) { rect(128, 58, 64, 24, BRAUN); rect(110, 50, 98, 32, BRAUN); for (let x = 100; x < 220; x += 20) rect(x, 50, 10, 32, ORANGE); brotkasten(140, 66, 1); if (t < 160) for (let i = 0; i < 12; i++) { const a = i * 0.52; line(160 + Math.cos(a) * 26, 68 + Math.sin(a) * 18, 160 + Math.cos(a) * 40, 68 + Math.sin(a) * 28, GELB); } }
        standbild(MUTTI, t < 130 ? 'gerade' : 'ruhe', 84, 106, 1, t); standbild(PAPA, t >= 130 ? 'zeigen' : 'ruhe', 246, 106, -1, t); if (t > 160) standbild(KLEIN, 'sieg', 160, 122, 1, t); } },
    { t: ['43 JAHRE SPÄTER. HEILIGABEND.', 'DAS KIND SCHLÄFT. DAS HAUS IST STILL.', '', 'NUR AUF DEM TISCH, UNTER DEM STAUB,', 'BLINKT EINE ROTE LAMPE.'],
      m(t) { rect(0, 0, IW, 128, SCHWARZ); rect(200, 12, 70, 56, DUNKELGRAU); rect(203, 15, 64, 50, BLAU); schnee(203, 15, 267, 65, t, 24); rect(234, 15, 2, 50, DUNKELGRAU); rect(0, 106, IW, 22, BLAU); baum(292, 116, t); rect(70, 82, 110, 5, BRAUN); rect(76, 87, 4, 24, BRAUN); rect(170, 87, 4, 24, BRAUN); brotkasten(104, 68, 1); rect(140, 71, 2, 1, (t >> 4) & 1 ? ROT : BRAUN); if ((t >> 4) & 1) { px(141, 69, HELLROT); px(143, 72, HELLROT); } standbild(GROSS, t > 150 ? 'zeigen' : 'ruhe', 44, 110, 1, t); if (t > 150) schatten('?', 52, 22, WEISS); } },
    { t: ['SEINE BAUTEILE HABEN 43 JAHRE LANG', 'HEIMLICH KUNG FU GELERNT.', '', 'ELF MEISTER. EIN GOLDENER BROTKASTEN.', 'UND OLIVER IST WIEDER ELF.'],
      m(t) { rect(0, 0, IW, 128, SCHWARZ); for (let i = 0; i < 24; i++) { const a = i * 0.262 + t * 0.006; poly([[160, 62], [160 + Math.cos(a) * 260, 62 + Math.sin(a) * 260], [160 + Math.cos(a + 0.13) * 260, 62 + Math.sin(a + 0.13) * 260]], i & 1 ? BLAU : LILA); } rect(0, 112, IW, 16, SCHWARZ); brotkasten(120, 10, 2, true);
        [0, 1, 3, 5, 6, 10].forEach((g, i) => { const x = i < 3 ? 30 + i * 36 : 218 + (i - 3) * 36, G = GEGNER[g]; if (t > 20 + i * 12) maleFigur(skelett(POSE.steh, { ...G.look, s: 0.9 }, x, 114, i < 3 ? 1 : -1), { ...G.look, s: 0.9 }, t); }); if (t > 100) maleFigur(skelett(POSE[t % 90 < 20 ? 'trittHoch' : 'steh'], OLIVER, 160, 120, 1), oliverLook(), t); } },
  ],
  schritt() { this.t++; const l = this.tafeln[this.s].t.join('').length * 2; if (this.t % 4 === 0 && this.t < l) Ton.fxAb('klick'); if (E.n('esc')) return los('titel'); if (this.t > 12 && E.weiter()) { if (this.t < l) this.t = l; else { this.t = 0; if (++this.s >= 4) los('titel'); } } else if (this.t > l + 230) { this.t = 0; if (++this.s >= 4) los('titel'); } },
  male() { const a = this.tafeln[Math.min(3, this.s)]; rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, SCHWARZ); cy1 = BY + 128; a.m(this.t); cy1 = BY + IH; rect(0, 128, IW, 2, HELLGRAU); let n = this.t >> 1; a.t.forEach((z, i) => { text(z.slice(0, Math.max(0, n)), 8, 138 + i * 11, WEISS); n -= z.length; }); if (blink(4)) text('↓', 308, 190, GELB); rahmenMalen(); },
};

// ── 5. Titelbild ──
const HI0 = [['AST', 65536], ['OW9', 49152], ['TRS', 32768], ['EDI', 16384], ['FLY', 8192], ['BIT', 1024], ['JSH', 0]];
// Bis 1.0 stand hier eine andere Voreinstellung. Alte Einträge ziehen mit um.
const KUERZEL = 'OW ', kuerzel = (n) => (n === 'OLI' ? KUERZEL : n);
let bestenliste = Speicher.lies('best', HI0).map(([n, p]) => [kuerzel(n), p]); S.hi = bestenliste[0][1];
const GEHEIM = {
  JOSHUA() { Szenen.titel.meld('EIN SELTSAMES SPIEL. GEGEN DEN BORDCOMPUTER GEWINNT, WER GAR NICHT ERST ANFÄNGT.', 420); Ton.musik('joshua'); },
  ASTRA() { Szenen.titel.astra = 300; Szenen.titel.meld('PER ASPERA AD ASTRA. HALLO OLIVER.', 300); Ton.fxAb('stern'); },
  DEVTRON() { S.kostuem = S.kostuem === 'tron' ? null : 'tron'; Szenen.titel.meld(S.kostuem ? 'GREETINGS, PROGRAM. NEON-ANZUG AN.' : 'NEON-ANZUG AUS.', 200); Ton.fxAb('laser'); },
  MAURER() { S.kostuem = S.kostuem === 'maurer' ? null : 'maurer'; Szenen.titel.meld(S.kostuem ? 'BERUFSWUNSCH ZURÜCKGESETZT. HELM AUF!' : 'DOCH LIEBER WAS MIT COMPUTERN.', 220); Ton.fxAb('schwer'); },
  JOOOOYSTOCK() { Szenen.titel.auto = T; Szenen.titel.meld('KALIBRIERUNG MIT BLAULICHT GESTARTET!', 260); Ton.fxAb('tatue'); },
  ELITE() { Szenen.titel.elite = T; Szenen.titel.meld('RIGHT ON, COMMANDER. ANDOCKEN MUSST DU SELBST.', 300); Ton.fxAb('stern'); },
  XYZZY() { Szenen.titel.meld('NICHTS PASSIERT. DU HÖRST DICH TROTZDEM KLÜGER AN.', 240); },
  42() { Szenen.titel.meld('RICHTIG. WEITER SO.', 160); Ton.fxAb('leben'); },
  BIT() { Szenen.titel.meld(pick(['JA.', 'NEIN.', 'JA JA JA JA!']), 120); Ton.fxAb('beep'); },
  SCHAF() { TAG.nacht = true; Szenen.titel.schaf = T; Szenen.titel.meld('TRÄUMEN BROTKÄSTEN VON ELEKTRISCHEN SCHAFEN?', 300); Ton.fxAb('maeh'); },
  XMAS() { TAG.xmas = !TAG.xmas; Szenen.titel.meld(TAG.xmas ? 'FROHE WEIHNACHTEN, OLIVER!' : 'BIS NÄCHSTES JAHR.', 240); Ton.stille(); Ton.musik(TAG.xmas ? 'stillenacht' : 'titel'); },
};
const KONAMI = 'uuddlrlr';
Szenen.titel = {
  start() { this.w = 0; this.buch = ''; this.pfeil = ''; this.msg = null; this.astra = 0; this.auto = this.elite = this.schaf = -9999; this.seite = 0; Ton.musik(TAG.xmas ? 'stillenacht' : 'titel'); },
  meld(s, t) { this.msg = [s, t]; },
  punkteMenue: ['SPIEL STARTEN', 'WIE GEHT DAS?', 'BESTENLISTE', 'INTRO', 'BASIC'],
  schritt() {
    if (this.msg && --this.msg[1] <= 0) this.msg = null; if (this.astra > 0) this.astra--;
    for (const r of 'udlr') if (E.n(r) && !E.tipp.some((k) => /^[a-z]$/i.test(k))) { this.pfeil = (this.pfeil + r).slice(-8); if (this.pfeil === KONAMI) { this.pfeil = ''; S.endlos = true; S.geschummelt = true; this.meld('DIESEN CODE KENNT WIRKLICH JEDER. NA GUT: UNENDLICH BROT.', 300); Ton.fxAb('leben'); } }
    for (const k of E.tipp) if (k.length === 1) { if (k === '7') { Ton.schalte('an'); this.meld(Ton.an ? 'TON AN' : 'TON AUS', 80); } if (k === '8') { Ton.schalte('psst'); this.meld(Ton.psst ? 'PSST-MODUS: KIND SCHLÄFT.' : 'VOLLE LAUTSTÄRKE', 120); } if (k === '9') S.crt = !S.crt; if (k === '0') vollbild(); this.buch = (this.buch + k.toUpperCase()).slice(-12); for (const g in GEHEIM) if (this.buch.endsWith(g)) { this.buch = ''; GEHEIM[g](); } }
    const pfeiltaste = !E.tipp.length; if (this.seite) { if (T > 10 && (E.weiter() || E.n('esc'))) this.seite = 0; return; }
    if (pfeiltaste && E.n('d')) { this.w = (this.w + 1) % 5; Ton.fxAb('zahl'); } if (pfeiltaste && E.n('u')) { this.w = (this.w + 4) % 5; Ton.fxAb('zahl'); }
    if (E.n('esc')) return los('basic', true);
    if (T > 12 && (E.n('start') || E.n('F') || E.n('klick') || (pfeiltaste && E.weiter()))) { Ton.fxAb('wahl'); [() => neuesSpiel(0), () => (this.seite = 1), () => (this.seite = 2), () => los('crack'), () => los('basic', true)][this.w](); }
    if (T > 2200 && !this.seite && !this.msg) los('demo');
  },
  male() {
    rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, SCHWARZ); if (this.seite === 1) { this.hilfe(); return rahmenMalen(); }
    verlauf(0, 0, IW, 150, TAG.xmas ? [SCHWARZ, BLAU, BLAU, LILA] : [SCHWARZ, BLAU, LILA, ROT, ORANGE]); sterne(this.astra ? 200 : 60, 90, T);
    if (this.astra) for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (T * 2 + i * 17) % 200; text('★', 160 + Math.cos(a) * r - 4, 60 + Math.sin(a) * r * 0.6, [GELB, WEISS, TUERKIS][i % 3]); }
    if (!this.seite) { disc(296, 72, 14, WEISS); disc(291, 68, 3, HELLGRAU); disc(300, 77, 3, HELLGRAU); }
    poly([[0, 150], [50, 104], [96, 150]], SCHWARZ); poly([[60, 150], [130, 92], [200, 150]], SCHWARZ); poly([[190, 150], [250, 110], [330, 150]], SCHWARZ);
    if (T - this.elite < 400) this.cobra(T - this.elite); if (T - this.schaf < 900 && T - this.schaf >= 0) bild(BILD.schaf, (T - this.schaf) * 0.5 - 20, 140);
    if (this.seite === 2) { mitteS('DIE GRÖSSTEN BRÖTCHENVERDIENER', 12, GELB); bestenliste.slice(0, 8).forEach(([n, p], i) => { const y = 34 + i * 15; schatten(`${i + 1}. ${n} ${(n === 'JSH' ? ' SPIELT NICHT MIT' : ' ' + p).padStart(20, '.')}`, 48, y, i ? HELLGRAU : WEISS); }); mitteS('TASTE = ZURÜCK', 182, blink() ? WEISS : GRAU); return rahmenMalen(); }
    logo('BROT-FU', 44, 14 + Math.sin(T * 0.03) * 2, (j) => [WEISS, GELB, GELB, ORANGE, ORANGE, HELLROT, BRAUN, BRAUN][clamp(j >> 2, 0, 7)]);
    mitteS('DIE FAUST DES BROTKASTENS', 54, WEISS);
    const ph = T % 240, l = oliverLook(); standbild(l, ph < 30 ? 'trittHoch' : ph < 120 ? 'steh' : ph < 140 ? 'gerade' : 'steh', 62, 148, 1, T); const g = GEGNER[((T / 240) | 0) % 11]; standbild(g.look, ph > 130 && ph < 150 ? 'getroffen' : 'steh', 258, 148, -1, T);
    if (T - this.auto < 420) this.feuerwehr((T - this.auto) * 1.1 - 60);
    this.punkteMenue.forEach((s, i) => { const an = i === this.w; if (an) bild(BILD.brot, 92, 74 + i * 13); schatten(s, 110, 74 + i * 13, an ? WEISS : GRAU); });
    if (TAG.xmas) schnee(0, 0, IW, 150, T);
    rect(0, 150, IW, 50, SCHWARZ); rect(0, 150, IW, 1, HELLGRAU);
    if (this.msg) umbruch(this.msg[0], 38).forEach((z, i) => mitte(z, 156 + i * 10, GELB)); else { mitte('HI ' + String(S.hi).padStart(6, '0'), 156, GELB); mitte(TAG.xmas ? 'FROHE WEIHNACHTEN! ♥' : '© 1983+43 OLIVER WISSMANN & ASTRA', 168, HELLBLAU); }
    text('7:TON ' + (Ton.an ? 'AN ' : 'AUS'), 8, 188, DUNKELGRAU); text('8:PSST', 104, 188, Ton.psst ? HELLGRUEN : DUNKELGRAU); text('9:RÖHRE', 176, 188, DUNKELGRAU); text('0:VOLL', 256, 188, DUNKELGRAU); rahmenMalen();
  },
  hilfe() {
    mitte('BEDIENUNGSHANDBUCH, SEITE 1 VON 1', 5, GELB);
    ['LAUFEN    ← →  ODER A D', 'SPRINGEN  ↑    ODER W', 'DUCKEN    ↓    ODER S', 'SCHLAG    X    ODER J', 'TRITT     C    ODER K', 'LAIB-WURF V    ODER L (BALKEN VOLL)', 'PAUSE     P       TITEL  ESC'].forEach((z, i) => text(z, 12, 20 + i * 10, WEISS));
    text('RICHTUNG + KNOPF = ANDERE TECHNIK:', 12, 96, TUERKIS); ['VOR: HOCH     ZURÜCK: DREHUNG', 'RUNTER: TIEF  RUNTER+VOR: SPEZIAL', 'IN DER LUFT: 5 WEITERE. ZUSAMMEN 16.'].forEach((z, i) => text(z, 12, 107 + i * 10, HELLGRAU));
    text('WIE 1985, NUR EIN KNOPF? LEERTASTE!', 12, 143, TUERKIS); text('LEERTASTE + RICHTUNG KANN FAST ALLES.', 12, 154, HELLGRAU); text('HOHES DUCKEN. TIEFES SPRINGEN.', 12, 170, HELLGRUEN); mitte('TASTE = ZURÜCK', 188, blink() ? WEISS : GRAU);
  },
  feuerwehr(x) { const y = 128; rect(x, y, 52, 18, ROT); rect(x + 52, y + 4, 14, 14, ROT); rect(x + 55, y + 6, 9, 6, HELLBLAU); rect(x, y + 9, 66, 2, WEISS); rect(x + 4, y - 5, 44, 3, HELLGRAU); for (let i = 0; i < 7; i++) rect(x + 6 + i * 6, y - 4, 1, 4, GRAU); rect(x + 54, y, 5, 4, (T >> 3) & 1 ? HELLBLAU : BLAU); for (const a of [12, 54]) { disc(x + a, y + 19, 5, SCHWARZ); disc(x + a, y + 19, 2, HELLGRAU); } text('112', x + 14, y + 1, WEISS); for (let i = 0; i < 20; i++) px(x + 68 + i * 2, y - 2 - Math.sin(i / 20 * 3.1) * 12 + rnd(2), TUERKIS); },
  cobra(t) { const s = 60 / (1 + t * 0.012), cx = 60 + t * 0.5, cy = 74 - t * 0.08, a = t * 0.025, P = [[-1, 0, 0.5], [1, 0, 0.5], [0, 0.35, 0.3], [-1.4, 0, -0.6], [1.4, 0, -0.6], [-0.9, -0.3, -0.7], [0.9, -0.3, -0.7], [0, 0.4, -0.7], [-0.3, 0, 1], [0.3, 0, 1]].map(([x, y, z]) => { const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a), Y = y * 0.9 - Z * 0.35; return [cx + X * s * 0.6, cy - Y * s * 0.6]; }); for (const [i, j] of [[0, 8], [8, 9], [9, 1], [0, 3], [1, 4], [3, 5], [5, 6], [6, 4], [3, 7], [4, 7], [2, 8], [2, 9], [2, 7], [2, 3], [2, 4], [5, 7], [6, 7]]) line(...P[i], ...P[j], WEISS); },
};

// ── 6. Vorstellung des Gegners ──
Szenen.gegen = {
  start() { this.g = GEGNER[S.stage]; Ton.stille(); Ton.fxAb('gong'); },
  schritt() { const l = this.g.spruch.length * 2 + 50; if (T > 50 && T < l && T % 5 === 0) Ton.t({ f: 170 * (this.g.stimme || 1) + rnd(60), d: 0.25, dur: 0.05, v: 0.14 }); if (T > 15 && E.weiter()) { if (T < l) T = l; else los('kampf'); } else if (T > l + 170) los('kampf'); if (E.n('esc')) los('titel'); },
  male() {
    const g = this.g; rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, SCHWARZ);
    for (let i = 0; i < 14; i++) poly([[i * 48 - (T % 48) - 60, 24], [i * 48 - (T % 48) - 36, 24], [i * 48 - (T % 48) - 76, 118], [i * 48 - (T % 48) - 100, 118]], BLAU);
    rect(0, 24, IW, 2, GELB); rect(0, 118, IW, 2, GELB); mitte(`MEISTER ${S.stage + 1} VON ${GEGNER.length}` + (S.loop ? ` · DURCHGANG ${S.loop + 1}` : ''), 8, HELLGRAU);
    const e = Math.max(0, 40 - T) * 6, lk = { ...g.look, s: (g.look.s || 1) * 1.25 }, lo = { ...oliverLook(), s: 1.3 }; standbild(lo, 'steh', 50 - e, 114, 1, T); const f = { uhr: T, cur: POSE.steh, st: 'frei', look: lk, dir: -1, sk: null, trifftGerade: false, zug: null };
    maleFigur(skelett(POSE.steh, lk, 270 + e, 114, -1), lk, T, '', g.waffe ? (q, v, h) => g.waffe.male(f, q, v, h) : undefined);
    schatten(g.name, 160 - g.name.length * 4, 34, WEISS); const ti = umbruch(g.titel, 17); ti.forEach((z, i) => mitteS(z, 46 + i * 9, GELB)); if (T > 40) logo('VS', 128, 70, (j) => REGENBOGEN[(j >> 2) % 10], { schraeg: 0.1 });
    g.daten.forEach((z, i) => { if (T > 30 + i * 12) text(z, 10, 126 + i * 10, TUERKIS); });
    const n = Math.max(0, (T - 50) >> 1); let r = n; umbruch('"' + g.spruch + '"', 37).forEach((z, i) => { text(z.slice(0, Math.max(0, r)), 12, 162 + i * 10, WEISS); r -= z.length; }); rahmenMalen();
  },
};

// ── 7. Kampf ──
const TODESMELDUNG = ['?ILLEGAL KICK ERROR IN 10', '?OUT OF BROT ERROR', '?REDO FROM START', '?FORMULA TOO KOMPLEX ERROR', '?NASE NOT FOUND ERROR', '?OLIVER NOT PRESENT ERROR', '?RETURN WITHOUT DECKUNG ERROR'];
Szenen.kampf = {
  start() { const g = GEGNER[S.stage]; this.k = new Kampf(g, BUEHNEN[g.buehne], { turbo: S.turbo || 0 }); this.g = g; this.pause = false; this.abr = null; rahmen = SCHWARZ; Ton.musik(g.musik); this.k.t = 0; this.friede = 0; },
  fokusWeg() { if (this.k.phase === 'kampf') { this.pause = true; Ton.stille(); } },
  schritt() {
    const k = this.k; for (const t of E.tipp) { if (t === '7') Ton.schalte('an'); if (t === '8') Ton.schalte('psst'); if (t === '9') S.crt = !S.crt; if (t === '0') vollbild(); }
    if (this.pause) { if (E.n('esc')) { Ton.stille(); return los('titel'); } if (E.n('pause') || E.n('start') || E.n('klick')) { this.pause = false; Ton.musik(this.g.musik); } T--; return; }
    if ((E.n('pause') || E.n('esc')) && k.phase === 'kampf') { this.pause = true; Ton.stille(); return; }
    if (this.friede) return this.frieden();
    if (k.phase === 'bereit') { k.schritt(); if (k.t === 1) k.p.setze('frei'); if (k.t > 65) { k.phase = 'kampf'; Ton.fxAb('gong'); } return; }
    k.schritt();
    if (this.g.boss && k.phase === 'kampf' && !k.angriffe && k.frieden > 1000) { this.friede = 1; k.wurf.length = 0; Ton.stille(); Ton.musik('joshua'); return; }
    if (k.phase === 'ko') {
      if (k.t === 70) { const s = k.sieger; if (s.st !== 'ko') s.setze(s.amBoden ? 'sieg' : 'luft'); if (s === k.p) { Ton.musik('sieg'); this.abrechnen(); } else { k.sag(this.g.sieg, 200); Ton.musik('verloren'); this.fehler = pick(TODESMELDUNG); } }
      if (k.t > 70 && k.sieger.st === 'frei') k.sieger.setze('sieg');
      if (k.sieger === k.p && k.t > 90) this.zaehlen(); if (k.sieger !== k.p && (k.t > 260 || (k.t > 110 && E.weiter()))) this.verloren();
    }
  },
  abrechnen() { const k = this.k, sek = Math.floor(k.zeit / HZ); this.abr = [['K.O.', 1024], ['ZEIT ' + sek + ' S', Math.max(0, 60 - sek) * 32], ['ENERGIE', Math.round(k.p.hp) * 8]]; if (k.perfekt) this.abr.push(['PERFEKT', 8192]); this.zeig = 0; this.warte = 0; },
  zaehlen() { const k = this.k; if (this.zeig < this.abr.length) { if (k.t % 18 === 0) { k.punkte(this.abr[this.zeig][1]); this.zeig++; Ton.fxAb('peng'); } } else if (++this.warte > 110 || (this.warte > 12 && E.weiter())) this.gewonnen(); },
  gewonnen() { S.turbo = this.k.p.turbo; const s = ++S.stage; if (s >= GEGNER.length) return los('ende'); if (s === 3 || s === 6 || s === 9) return los('bonus', s / 3 - 1); los('gegen'); },
  verloren() { S.turbo = Math.min(100, this.k.p.turbo * 0.5 + 25); if (!S.endlos) S.lives--; if (S.lives <= 0) return los('vorbei'); los('kampf'); },
  // Das friedliche Ende. Wer es findet, hat den Film verstanden.
  frieden() { const k = this.k, t = this.friede++; k.fx.length = 0; if (t === 1) { k.p.setze('frei'); k.e.setze('frei'); k.p.y = k.e.y = 0; k.p.x = 112; k.e.x = 208; } k.p.schritt({}, { gegenueber: () => k.e, staub() {} }); k.e.schritt({}, { gegenueber: () => k.p, staub() {} }); if (t > 60 && (t < 420 || t > 480)) k.p.ziel = POSE.gruss; if (t > 760 || (t > 480 && E.weiter())) { k.punkte(65536); S.friedlich = true; S.stage++; los('ende'); } },
  male() {
    const k = this.k; k.male();
    if (k.phase === 'bereit') mitteS(k.t < 40 ? 'READY.' : 'RUN', 84, WEISS, 3);
    if (this.abr && k.t > 74) { rect(76, 46, 168, 32 + this.abr.length * 12, SCHWARZ); box(76, 46, 168, 32 + this.abr.length * 12, GELB); mitte(this.g.ende.length < 20 ? this.g.ende : 'GEWONNEN!', 52, HELLROT); this.abr.slice(0, this.zeig).forEach(([n, p], i) => { text(n, 86, 68 + i * 12, WEISS); text(String(p).padStart(5), 194, 68 + i * 12, GELB); }); if (k.perfekt && this.zeig > 3) mitteS('38911 KNOCHEN HEIL', 131, blink(3) ? GELB : WEISS); }
    if (k.phase === 'ko' && k.sieger === k.e && k.t > 74) { mitteS(this.fehler, 50, WEISS); mitteS('READY.', 62, WEISS); }
    if (this.friede) { const t = this.friede; rect(20, 24, 280, 62, SCHWARZ); box(20, 24, 280, 62, HELLBLAU); const z = ['EIN SELTSAMES SPIEL, OLIVER.', 'DER EINZIGE GEWINNENDE ZUG', 'IST, NICHT ZUZUSCHLAGEN.', t > 400 ? 'WIE WÄRE ES MIT EINER PARTIE SCHACH?' : '']; let n = (t - 40) >> 1; z.forEach((s, i) => { const q = s.slice(0, Math.max(0, i === 3 ? (t - 400) >> 1 : n)); text(q, i === 3 ? 28 : 60, 31 + i * 13, i === 3 ? GELB : HELLBLAU); if (i < 3) n -= s.length; }); }
    if (this.pause) { for (let y = 0; y < IH; y++) for (let x = y & 1; x < IW; x += 2) px(x, y, SCHWARZ); rect(48, 66, 224, 50, SCHWARZ); box(48, 66, 224, 50, WEISS); mitte('PRESS PLAY ON TAPE', 74, WEISS); mitte('P = WEITER   ESC = TITEL', 90, HELLBLAU); mitte('7 TON 8 PSST 9 RÖHRE 0 VOLL', 103, GRAU); }
    rahmenMalen();
  },
};

// ── 8. Bonusrunden: Käfer, Ziegel, Fehlermeldungen ──
Szenen.bonus = {
  arten: [
    { t: 'BONUS: BUGFIXING', u: 'FEHLER FLIEGEN EIN. HAU SIE RAUS!', b: 'platine', n: 32 },
    { t: 'BONUS: DIE MAUERMASCHINE', u: 'DU WOLLTEST DOCH MAURER WERDEN!', b: 'hof', n: 36 },
    { t: 'BONUS: DRUCKERWARTESCHLANGE', u: 'STOPPT DEN NADELDRUCKER!', b: 'rack', n: 44 },
  ],
  start(i) { this.i = i; this.a = this.arten[i]; this.p = new Kaempfer(i === 1 ? { ...oliverLook(), helm: GELB, muetze: false } : oliverLook(), 160, 1); this.d = []; this.nr = 0; this.next = 0; this.ok = 0; this.fx = []; this.worte = []; this.aus = 0; this.puffer = null; this.verlauf = []; this.zeit = 0; Ton.stille(); Ton.musik('bonus'); this.e = { x: 319 }; this.phase = 'kampf'; },
  staub() {}, gegenueber() { return this.e; }, wort: Kampf.prototype.wort, funken: Kampf.prototype.funken, punkte: Kampf.prototype.punkte, wirf() {},
  schritt() {
    for (const f of this.fx) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.t--; } this.fx = this.fx.filter((f) => f.t > 0); for (const w of this.worte) { w.y -= 0.5; w.t--; } this.worte = this.worte.filter((w) => w.t > 0);
    if (T < 110) { if (E.weiter() && T > 10) T = 110; return; } this.zeit++;
    const p = this.p; if (p.kannHandeln && (E.h('l') || E.h('r'))) p.dir = E.h('r') ? 1 : -1; this.e.x = p.x + p.dir * 80;
    const c = Kampf.prototype.spielerZug.call(this); if (c.zug === 'brot') { delete c.zug; } p.schritt(c, this);
    const takt = Math.max(18, 38 - this.i * 5 - this.nr * 0.4); if (this.nr < this.a.n && this.zeit >= (this.next || 0)) { this.next = this.zeit + takt; this.nr++; const v = this.i === 1 || rnd() < 0.5 ? 1 : -1, h = pick([10, 30, 48]); this.d.push({ x: v > 0 ? IW + 8 : -8, y: h, y0: h, v: -v * (1.9 + this.i * 0.25 + this.nr * 0.02), t: 0, s: pick(['SYNTAX', 'TYPO', 'NULL', 'NaN', 'TODO']) }); if (this.nr === 1) this.next += 30; }
    for (const o of this.d) { o.t++; o.x += o.v; o.y = o.y0 + (this.i === 0 ? Math.sin(o.t * 0.15) * 4 : 0);
      for (const [x, y, r] of p.spitzen()) if (Math.hypot(x - o.x, y - FLOOR + o.y) < r + 9) { o.weg = true; this.ok++; this.punkte(64 << Math.min(3, this.ok >> 3)); Ton.fxAb('peng'); this.funken(o.x, FLOOR - o.y, this.i === 1 ? [HELLROT, ROT, WEISS] : [HELLGRUEN, WEISS, GELB], 9); this.wort(this.i === 1 ? pick(['LOTRECHT!', 'SITZT!', 'MÖRTEL!']) : pick(['GEFIXT!', 'PATCH!', 'CLOSED']), o.x, FLOOR - o.y - 12, WEISS); }
      if (!o.weg && p.beruehrt(o.x, FLOOR - o.y, 5) && p.schutz <= 0 && p.kannHandeln) { o.weg = true; Ton.fxAb('treffer'); p.setze('treffer'); p.ziel = POSE.getroffen; p.schutz = 30; this.wort(pick(['AUTSCH', "WON'T FIX", 'AUA']), o.x, FLOOR - o.y - 14, HELLROT); }
      if (o.x < -14 || o.x > IW + 14) o.weg = true; } this.d = this.d.filter((o) => !o.weg);
    if (this.nr >= this.a.n && !this.d.length) { if (++this.aus === 20) { if (this.ok === this.a.n) this.punkte(16384); Ton.musik('sieg'); } if (this.aus > 190 || (this.aus > 50 && E.weiter())) los('gegen'); }
  },
  male() {
    bildInnen(); BUEHNEN[this.a.b].male({ t: T });
    if (this.i === 1) { for (let i = 0; i < this.ok; i++) { const r = (i / 4) | 0; bild(BILD.ziegel, 4 + (i % 4) * 13 + (r & 1) * 5, 160 - r * 7); } rect(292, 60, 28, 106, GELB); rect(296, 64, 24, 98, DUNKELGRAU); for (const y of [118, 136, 156]) { rect(290, y - 5, 12, 11, SCHWARZ); } text('MM-1', 288, 50, WEISS, 1, SCHWARZ); rect(300, 70, 4, 4, blink(3) ? ROT : GELB); rect(308, 70, 4, 4, blink(4) ? GRUEN : HELLGRUEN); }
    this.p.male();
    for (const o of this.d) { const y = FLOOR - o.y; if (this.i === 0) bild(BILD.kaefer, o.x - 8, y - 8, (o.t >> 2) & 1, 2); else if (this.i === 1) bild(BILD.ziegel, o.x - 6, y - 3); else { const b = o.s.length * 8 + 4; rect(o.x - b / 2, y - 6, b, 12, WEISS); for (let i = 0; i < b; i += 4) { px(o.x - b / 2 + i, y - 5, GRAU); px(o.x - b / 2 + i, y + 4, GRAU); } text(o.s, o.x - b / 2 + 2, y - 3, BLAU); } }
    for (const f of this.fx) rect(f.x, f.y, 2, 2, f.c); for (const w of this.worte) schatten(w.s, w.x, w.y, w.c);
    rect(0, 176, IW, 24, SCHWARZ); text(this.a.t, 8, 184, GELB); text(`${this.ok}/${this.a.n}`, 270, 184, WEISS); schatten(String(S.score).padStart(6, '0'), 32, 3, WEISS);
    if (T < 110) { mitteS(this.a.t, 60, GELB); mitteS(this.a.u, 76, WEISS); }
    if (this.aus > 20) { mitteS(this.ok === this.a.n ? 'ALLE! +16384' : `${this.ok} VON ${this.a.n}`, 56, GELB, 2); mitteS(this.ok === this.a.n ? 'NULL FEHLER. DAS GLAUBT DIR KEINER.' : this.ok > this.a.n * 0.7 ? 'REICHT FÜR EIN RELEASE.' : 'WIR NENNEN ES EINFACH FEATURE.', 80, WEISS); }
    rahmenMalen();
  },
};

// ── 9. Vorbei? In BASIC gibt es dafür einen Befehl. ──
Szenen.vorbei = {
  start() { rahmen = HELLBLAU; BS.bg = BLAU; BS.farbe = HELLBLAU; BS.leer(); this.n = 9; ['', 'BREAK IN ' + (S.stage + 1) * 10, '', 'OLIVER LIEGT AM BODEN.', 'DER GEGNER HEISST:', GEGNER[S.stage].name, '', 'PUNKTE: ' + S.score, '', 'READY.'].forEach((z) => BS.p(z)); Ton.fxAb('fehler'); },
  schritt() { if (T % 60 === 59) { this.n--; Ton.fxAb('zahl'); } if (T > 25 && E.weiter()) { this.merke(); S.score = 0; S.nextLife = 0; S.lives = 3; Ton.fxAb('leben'); return los('gegen'); } if (this.n < 0 || E.n('esc')) { const s = S.score; if (platz(s)) los('eintrag'); else los('titel'); } },
  merke() { if (platz(S.score)) { bestenliste.push([KUERZEL, S.score]); sortiere(); } },
  male() { bildInnen(); BS.male(T, false); text('CONT?', 0, 88, WEISS); text(String(Math.max(0, this.n)), 56, 88, GELB); if (blink(4)) rect(72, 88, 8, 8, HELLBLAU); text('FEUER = WEITERMACHEN (PUNKTE WEG)', 0, 112, HELLBLAU); text('ESC   = AUFGEBEN', 0, 122, HELLBLAU); text('IM ECHTEN LEBEN MUSSTE MAN JETZT', 0, 148, HELLBLAU); text('NEU LADEN. SEI DANKBAR.', 0, 158, HELLBLAU); rahmenMalen(); },
};
const platz = (s) => !S.geschummelt && s > 0 && (bestenliste.length < 8 || s > bestenliste[7][1]);
function sortiere() { bestenliste.sort((a, b) => b[1] - a[1]); bestenliste = bestenliste.slice(0, 8); Speicher.schreib('best', bestenliste); S.hi = Math.max(S.hi, bestenliste[0][1]); }
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.♥ ';
Szenen.eintrag = {
  start() { this.n = [...kuerzel(Speicher.lies('name', KUERZEL))]; this.i = 0; Ton.musik('titel'); },
  schritt() {
    for (const k of E.tipp) if (k.length === 1 && k !== ' ' && ABC.includes(gross(k)) && this.i < 3) { this.n[this.i] = gross(k); this.i = Math.min(3, this.i + 1); E.neu = {}; Ton.fxAb('klick'); }
    const d = E.n('u') ? 1 : E.n('d') ? -1 : 0; if (d && this.i < 3) { this.n[this.i] = ABC[(ABC.indexOf(this.n[this.i]) + d + ABC.length) % ABC.length]; Ton.fxAb('zahl'); } if (E.n('l')) this.i = Math.max(0, this.i - 1); if (E.n('r')) this.i = Math.min(3, this.i + 1);
    if (T > 15 && E.weiter()) { if (this.i < 2 && !E.n('start')) { this.i++; return; } const n = this.n.join(''); Speicher.schreib('name', n); bestenliste.push([n, S.score]); sortiere(); los('titel'); szene.seite = 2; szene.w = 2; }
  },
  male() { rahmen = BLAU; bildInnen(); verlauf(0, 0, IW, IH, [BLAU, LILA, SCHWARZ]); mitteS('BESTENLISTE!', 24, GELB, 2); mitteS(`${S.score} PUNKTE. PLATZ FÜR DREI ZEICHEN,`, 56, WEISS); mitteS('SPEICHER IST TEUER.', 68, WEISS); this.n.forEach((c, i) => { const an = i === this.i; rect(106 + i * 38, 92, 34, 38, an && blink(4) ? HELLBLAU : SCHWARZ); text(c, 111 + i * 38, 99, an ? GELB : WEISS, 3); }); mitteS('↑ ↓ WÄHLEN, ODER EINFACH TIPPEN', 146, HELLGRAU); mitteS('RETURN = SPEICHERN', 160, HELLGRAU); rahmenMalen(); },
};

// ── 10. Das Ende ──
Szenen.ende = {
  start() { Ton.stille(); Ton.musik('ende'); this.t = 0; },
  schritt() { this.t++; if (this.t > 60 && E.weiter() && this.t < 760) this.t = 760; else if (this.t > 1100 && E.weiter()) this.weiter(); if (this.t > 2600) this.weiter(); },
  weiter() { S.stage = 0; S.loop++; S.friedlich = false; los('gegen'); },
  male() {
    const t = this.t; rahmen = SCHWARZ; bildInnen(); rect(0, 0, IW, IH, SCHWARZ);
    if (t < 760) {
      for (let i = 0; i < 24; i++) { const a = i * 0.262 + t * 0.005; poly([[160, 70], [160 + Math.cos(a) * 260, 70 + Math.sin(a) * 260], [160 + Math.cos(a + 0.13) * 260, 70 + Math.sin(a + 0.13) * 260]], i & 1 ? BLAU : SCHWARZ); }
      brotkasten(80, 26 + Math.sin(t * 0.04) * 3, 4, true); for (let i = 0; i < 12; i++) if ((t + i * 13) % 50 < 12) text('*', 70 + (i * 61) % 180, 18 + (i * 37) % 70, WEISS);
      standbild(oliverLook(), (t >> 4) & 1 ? 'sieg' : 'steh', 160, 142, 1, t); rect(0, 144, IW, 56, SCHWARZ);
      const z = S.friedlich ? ['ELF MEISTER. ZEHN BESIEGT,', 'EINER ÜBERZEUGT.', 'DER GOLDENE BROTKASTEN GEHÖRT OLIVER.'] : ['ELF MEISTER LIEGEN AM BODEN UND', 'SUCHEN IHRE SCHRAUBEN.', 'DER GOLDENE BROTKASTEN GEHÖRT OLIVER.']; let n = t >> 1; z.forEach((s, i) => { mitte(s.slice(0, Math.max(0, n)).padEnd(s.length), 152 + i * 13, WEISS); n -= s.length; });
    } else {   // Leiser Schluss
      const u = t - 760; verlauf(0, 0, IW, 130, [SCHWARZ, BLAU, LILA]); sterne(80, 100, t); rect(0, 118, IW, 82, SCHWARZ); if (TAG.xmas) schnee(0, 0, IW, 118, t); if (u > 60) { const x = Math.min(1, (u - 60) / 90); standbild({ ...PAPA, haut: x < 1 ? HELLBLAU : HELLROT }, 'ruhe', 172, 120, -1, t); } standbild({ ...KLEIN, muetze: TAG.xmas }, 'ruhe', 140, 120, 1, t); brotkasten(60, 106, 1); 
      if (u > 180) mitte('"DAS IST DIE ZUKUNFT."', 134, WEISS); if (u > 300) mitte('ER HATTE RECHT.', 150, GELB); if (u > 420) { mitte('READY.', 170, HELLBLAU); if (blink(4)) rect(188, 170, 8, 8, HELLBLAU); } if (u > 600) mitte('FEUER = DURCHGANG ' + (S.loop + 2) + ' (WIRD GEMEINER)', 188, GRAU);
    } rahmenMalen();
  },
};

// ── 11. BASIC ──
Szenen.basic = {
  start(frisch) { Ton.stille(); this.t = ''; if (frisch) { rahmen = HELLBLAU; BS.bg = BLAU; BS.farbe = HELLBLAU; BS.leer(); BS.p(''); BS.p('   **** BROTKASTEN 64 BASIC V2 ****'); BS.p(''); BS.p(' 64K RAM SYSTEM  38911 BASIC BYTES FREE'); BS.p(''); BS.p('(HILFE EINTIPPEN GILT ALS SCHWÄCHE)'); BS.p(''); BS.p('READY.'); } this.gemerkt = false; },
  schritt() {
    if (E.n('esc')) { if (Basic.abbruch()) return; return los('titel'); }
    if (E.n('klick') && !E.tipp.length && T > 20 && TOUCH) return los('titel');
    if (Basic.lauf) { E.tipp.length = 0; Basic.takt(); return; }
    for (const k of E.tipp.splice(0)) {
      if (k === 'Enter') { const s = this.t; this.t = ''; BS.neu(); Ton.fxAb('klick'); Basic.eingabe(s); if (szene !== this) return; if (Basic.lauf) break; }
      else if (k === 'Backspace') { if (this.t) { this.t = this.t.slice(0, -1); if (--BS.x < 0) { BS.x = 39; BS.y--; } BS.z[BS.y][BS.x] = [' ', BS.farbe]; } }
      else if (k.length === 1 && this.t.length < 78) { const c = gross(k); if (FONT[c] || c === ' ') { this.t += c; BS.ch(c); Ton.fxAb('klick'); } }
    }
  },
  male() { bildInnen(); BS.male(T, !Basic.lauf); rahmenMalen(); },
};

// ── 12. Vorführmodus: Wenn keiner spielt, spielt der Rechner mit sich selbst ──
Szenen.demo = {
  start() { const g = pick(GEGNER.slice(0, 9)); this.k = new Kampf(g, BUEHNEN[g.buehne]); this.k.phase = 'kampf'; this.k.stufe = 0; this.k.punkte = () => {}; this.bot = new Bot(this.k); Ton.stille(); },
  schritt() { if (E.weiter() || E.n('esc') || E.tipp.length || T > 1500 || (this.k.phase === 'ko' && this.k.t > 120)) return los('titel'); this.k.spielerZug = () => this.bot.zug(); this.k.schritt(); },
  male() { this.k.male(); if (blink()) mitteS('VORFÜHRMODUS', 20, WEISS); rahmenMalen(); },
};
// Ein mittelguter Spieler. Führt vor und misst in den Tests, ob die Gegner fair sind.
class Bot {
  constructor(k, o = {}) { this.k = k; this.warte = 0; this.c = {}; this.reaktion = o.reaktion ?? 0.45; }
  zug() {
    const { k } = this, p = k.p, e = k.e; if (!p.kannHandeln) return {}; const d = Math.abs(e.x - p.x), zu = e.x > p.x ? 'r' : 'l', weg = zu === 'r' ? 'l' : 'r';
    if (p.st === 'luft') return p.vy < 1 && d < 40 ? { zug: 'lufttritt' } : {};
    if (--this.warte > 0) return this.c; this.warte = 7 + irnd(6); this.c = {};
    const w = k.wurf.find((o) => o.von === e && Math.abs(o.x - p.x) < 60 && (o.x - p.x) * o.vx < 0); const g = w ? w.h : e.st === 'zug' && d < 80 ? e.zug.h : null;
    if (g && rnd() < this.reaktion) { this.warte = 14; return (this.c = g === 'H' ? { d: 1 } : g === 'L' ? { u: 1 } : { [weg]: 1 }); }
    if (p.turbo >= 100 && d > 60 && rnd() < 0.4) { p.turbo = 0; return { zug: 'brot' }; }
    if (d < 42 && rnd() < 0.62) return { zug: pick(['gerade', 'tritt', 'tritt', 'feger', 'trittHoch', 'hockschlag', 'hoch', 'dreh']) };
    if (d > 36) this.c = rnd() < 0.12 ? { [zu]: 1, u: 1 } : { [zu]: 1 }; else if (rnd() < 0.3) this.c = { [weg]: 1 }; return this.c;
  }
}
