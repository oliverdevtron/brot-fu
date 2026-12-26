// ─── Mini-BASIC ──────────────────────────────────────────────────────────────
// Ein kleiner, echter Interpreter mit 40×25 Zeichen. Kein eval, dafür PEEK und POKE.
const BS = { z: [], x: 0, y: 0, farbe: HELLBLAU, bg: BLAU,
  leer() { this.z = Array.from({ length: 25 }, () => Array.from({ length: 40 }, () => [' ', HELLBLAU])); this.x = this.y = 0; },
  neu() { this.y++; this.x = 0; if (this.y > 24) { this.z.shift(); this.z.push(Array.from({ length: 40 }, () => [' ', this.farbe])); this.y = 24; } },
  ch(c) { if (c === '\n') return this.neu(); this.z[this.y][this.x] = [c, this.farbe]; if (++this.x > 39) this.neu(); },
  p(s, nl = true) { for (const c of gross(s)) this.ch(c); if (nl) this.neu(); },
  male(t, cursor) {
    rect(0, 0, IW, IH, this.bg); for (let j = 0; j < 25; j++) for (let i = 0; i < 40; i++) { const [c, f] = this.z[j][i]; if (c !== ' ') text(c, i * 8, j * 8, f); }
    if (cursor && (t >> 4) & 1) { rect(this.x * 8, this.y * 8, 8, 8, this.farbe); const [c] = this.z[this.y][this.x]; if (c !== ' ') text(c, this.x * 8, this.y * 8, this.bg); }
  },
};

class BasicFehler extends Error {}
const Basic = {
  prog: new Map(), v: {}, lauf: null, mem: {}, schleifen: [],
  // ── Ausdrücke: Zerlegen und rekursiv auswerten ──
  tok(s) {
    const o = [], re = /\s*("[^"]*"?|\d*\.?\d+|<=|>=|<>|[A-Z]+\$?|[-+*/^()=<>,;:?])/gy; let m; re.lastIndex = 0;
    while (re.lastIndex < s.length) { const at = re.lastIndex; m = re.exec(s); if (!m) { if (!s.slice(at).trim()) break; throw new BasicFehler('SYNTAX'); } let t = m[1];
      const w = /^(PRINT|GOTO|THEN|TO|STEP|NEXT|AND|OR|FOR|POKE|SYS|IF|LET)(.+)$/.exec(t); if (w && !/^TOR/.test(t)) { o.push(w[1]); t = w[2]; } o.push(t); }
    return o;
  },
  ausdruck(q) {
    const self = this, eat = (x) => { if (q[0] !== x) throw new BasicFehler('SYNTAX'); q.shift(); };
    const num = (a) => { if (typeof a !== 'number') throw new BasicFehler('TYPE MISMATCH'); return a; };
    const atom = () => {
      const t = q.shift(); if (t === undefined) throw new BasicFehler('SYNTAX');
      if (t[0] === '"') return t.replace(/"/g, ''); if (/^[\d.]/.test(t)) return parseFloat(t);
      if (t === '(') { const v = oder(); eat(')'); return v; } if (t === '-') return -num(pot());
      if (/^(RND|INT|ABS|SIN|COS|SQR|PEEK|CHR\$|ASC|LEN)$/.test(t)) {
        eat('('); const a = oder(); eat(')');
        switch (t) { case 'RND': return Math.random(); case 'INT': return Math.floor(num(a)); case 'ABS': return Math.abs(num(a)); case 'SIN': return Math.sin(num(a)); case 'COS': return Math.cos(num(a)); case 'SQR': if (num(a) < 0) throw new BasicFehler('ILLEGAL QUANTITY'); return Math.sqrt(a);
          case 'PEEK': return self.peek(num(a)); case 'ASC': return a.charCodeAt(0) || 0; case 'LEN': return a.length;
          default: { const n = Math.floor(num(a)); return n === 205 ? '╲' : n === 206 ? '╱' : n === 147 ? '\f' : n === 115 || n === 211 ? '♥' : n === 13 ? '\n' : String.fromCharCode(n); } }
      }
      if (t === 'TI') return Math.floor((performance.now() * 60) / 1000); if (t === 'TI$') return new Date().toTimeString().slice(0, 8).replace(/:/g, '');
      if (/^[A-Z]+\$?$/.test(t)) { const k = t.replace('$', '').slice(0, 2) + (t.endsWith('$') ? '$' : ''); return self.v[k] ?? (t.endsWith('$') ? '' : 0); }   // wie früher: nur zwei Buchstaben zählen
      throw new BasicFehler('SYNTAX');
    };
    const pot = () => { let a = atom(); while (q[0] === '^') { q.shift(); a = num(a) ** num(atom()); } return a; };
    const mal = () => { let a = pot(); while (q[0] === '*' || q[0] === '/') { const o = q.shift(), b = num(pot()); if (o === '/' && b === 0) throw new BasicFehler('DIVISION BY ZERO'); a = o === '*' ? num(a) * b : num(a) / b; } return a; };
    const plus = () => { let a = mal(); while (q[0] === '+' || q[0] === '-') { const o = q.shift(), b = mal(); if (typeof a !== typeof b) throw new BasicFehler('TYPE MISMATCH'); a = o === '+' ? a + b : num(a) - b; } return a; };
    const vgl = () => { let a = plus(); while (/^(=|<|>|<=|>=|<>)$/.test(q[0] || '')) { const o = q.shift(), b = plus(); a = (o === '=' ? a === b : o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : o === '>=' ? a >= b : a !== b) ? -1 : 0; } return a; };
    const oder = () => { let a = vgl(); while (q[0] === 'AND' || q[0] === 'OR') { const o = q.shift(), b = vgl(); a = o === 'AND' ? a & b : a | b; } return a; };
    return oder();
  },
  peek(a) { return a === 53280 ? rahmen : a === 53281 ? BS.bg : a === 646 ? BS.farbe : a === 1983 ? 11 : a === 42 ? 42 : this.mem[a] ?? (a * 7) & 255; },
  poke(a, b) {
    if (a < 0 || a > 65535 || b < 0 || b > 255) throw new BasicFehler('ILLEGAL QUANTITY'); this.mem[a] = b;
    if (a === 53280) rahmen = b & 15; else if (a === 53281) BS.bg = b & 15; else if (a === 646) BS.farbe = b & 15;
    else if (a === 1983 && b === 11) { S.endlos = !S.endlos; S.geschummelt = true; BS.p(S.endlos ? 'UNENDLICH BROT. MUTTI WEISS VON NICHTS.' : 'WIEDER EHRLICH.'); Ton.fxAb('leben'); }
    else if (a === 1541 && b === 8) { Ton.fxAb('laufwerk'); BS.p('RATTATTATTAT.'); }
    else if (a === 54296) Ton.fxAb('schwer');
  },
  fehler(e, zeile) { BS.p('?' + (e.message || 'SYNTAX') + '  ERROR' + (zeile ? ' IN ' + zeile : '')); Ton.fxAb('fehler'); },
  // ── Eine Zeile von der Tastatur ──
  eingabe(s) {
    s = gross(s).trim(); if (!s) return; const m = /^(\d+)\s*(.*)$/.exec(s);
    if (m) { if (m[2]) this.prog.set(+m[1], m[2]); else this.prog.delete(+m[1]); return; }
    const g = this.geheim(s); if (g !== undefined) { if (g) for (const z of [].concat(g)) BS.p(z); BS.p('READY.'); return; }
    this.schleifen = []; this.lauf = { z: this.zerlege([[null, s]]), i: 0 };
  },
  // Programm in einzelne Anweisungen zerlegen: [{ n: Zeilennummer, s: Anweisung }]
  zerlege(zeilen) {
    const o = [];
    for (const [n, s] of zeilen) { let a = '', q = false; for (const c of s) { if (c === '"') q = !q; if (c === ':' && !q && !/^\s*REM/.test(a)) { o.push({ n, s: a.trim() }); a = ''; } else a += c; } o.push({ n, s: a.trim() }); }
    return o;
  },
  programm() { return this.zerlege([...this.prog].sort((a, b) => a[0] - b[0])); },
  geheim(s) {
    switch (s.replace(/[?.!]+$/, '')) {
      case 'HILFE': case 'HELP': return ['ES GIBT KEINE HILFE. ES IST 1983.', '', 'LOAD"*",8,1   SPIEL STARTEN', 'LOAD"$",8     DISKETTE ANSCHAUEN', 'LIST / RUN / NEW / PRINT / POKE', 'SYS 64738     NEUSTART', '', 'DER REST STEHT IM HANDBUCH. ES IST', 'DICKER ALS DEIN MATHEBUCH.'];
      case 'JOSHUA': Ton.fxAb('roboter'); return ['GREETINGS, PROFESSOR.', 'WIE WÄRE ES MIT EINER RUNDE KUNG FU?', '', 'MAN MUSS SIE NICHT GEWINNEN, INDEM', 'MAN ZUSCHLÄGT.'];
      case '42': return 'JA. ABER WIE LAUTETE DIE FRAGE?';
      case 'XYZZY': return 'NICHTS PASSIERT. (FAST NICHTS.)';
      case 'ASTRA': Ton.fxAb('stern'); return ['PER ASPERA AD ASTRA.', 'ODER HIER: PER KICK INS GENICK.'];
      case 'TARS': return 'HUMOR: 75%. SELBSTZERSTÖRUNG IN 10... SPASS.';
      case 'BIT': return pick(['JA.', 'NEIN.']);
      case 'HALLO': case 'HELLO': return 'HALLO OLIVER. DU HAST LANGE GEBRAUCHT.';
      case 'KUNG FU': case 'BROT-FU': case 'BROTFU': return 'ICH KENNE KUNG FU. - ZEIG ES MIR. (RUN)';
      case 'FRAU HOLLE': TAG.xmas = !TAG.xmas; return TAG.xmas ? 'ES SCHNEIT.' : 'ES TAUT.';
      case 'SUDO': return 'DIESER VORFALL WIRD GEMELDET. AN MUTTI.';
      case 'EXIT': case 'QUIT': case ':Q': case ':WQ': return 'DAS HIER IST KEIN VI. DU KANNST AUFATMEN.';
      case 'DIR': case 'LS': return 'FALSCHES JAHRZEHNT. LOAD"$",8';
      default: return undefined;
    }
  },
  springe(n) { const z = this.programm(), i = z.findIndex((a) => a.n === n); if (i < 0) throw new BasicFehler("UNDEF'D STATEMENT"); this.lauf = { z, i, sprung: true }; },
  befehl(s) {
    if (!s || /^REM/.test(s)) return;
    let m;
    if ((m = /^LOAD\s*(?:"([^"]*)"?)?/.exec(s))) { this.lauf = null; this.lade(m[1]); return; }
    if (/^SAVE/.test(s)) { BS.p('PRESS RECORD & PLAY ON TAPE'); BS.p('OK. (WIR TUN BEIDE SO, ALS OB.)'); return; }
    if (/^VERIFY/.test(s)) { BS.p('VERTRAUEN IST BESSER.'); return; }
    if (/^LIST/.test(s)) { for (const [n, z] of [...this.prog].sort((p, r) => p[0] - r[0])) BS.p(n + ' ' + z); return; }
    if (/^NEW$/.test(s)) { this.prog.clear(); this.v = {}; return; }
    if (/^CLR$/.test(s)) { this.v = {}; return; }
    if (/^RUN/.test(s)) { if (!this.prog.size) { this.lauf = null; this.lade('*'); return; } this.v = {}; this.schleifen = []; this.lauf = { z: this.programm(), i: 0, sprung: true }; return; }
    if (/^(END|STOP)$/.test(s)) { this.lauf.i = this.lauf.z.length; this.lauf.sprung = true; return; }
    const w = this.tok(s), c = w.shift(), A = () => this.ausdruck(w), N = () => { const v = A(); if (typeof v !== 'number') throw new BasicFehler('TYPE MISMATCH'); return v; };
    switch (c) {
      case 'PRINT': case '?': { let nl = true; while (w.length) { if (w[0] === ';') { w.shift(); nl = false; continue; } if (w[0] === ',') { w.shift(); do BS.ch(' '); while (BS.x % 10); nl = false; continue; } const v = A(); nl = true; for (const z of typeof v === 'number' ? (v < 0 ? '' : ' ') + +v.toPrecision(9) + ' ' : v) { if (z === '\f') BS.leer(); else BS.ch(z); } } if (nl) BS.neu(); return; }
      case 'POKE': { const a = N(); if (w.shift() !== ',') throw new BasicFehler('SYNTAX'); this.poke(a, N()); return; }
      case 'SYS': { const a = N(); if (a === 64738) { los('boot'); return; } if (a > 64000 && a <= 64000 + GEGNER.length) { S.geschummelt = true; neuesSpiel(a - 64001); return; } if (a === 1541) Ton.fxAb('laufwerk'); return; }
      case 'GOTO': case 'GO': if (c === 'GO' && w[0] === 'TO') w.shift(); this.springe(N()); return;
      case 'IF': {
        const v = A(); if (w[0] === 'THEN' || w[0] === 'GOTO') w.shift(); else throw new BasicFehler('SYNTAX');
        if (!v) { const l = this.lauf, n = l.z[l.i].n; while (l.i < l.z.length && l.z[l.i].n === n) l.i++; l.sprung = true; return; }
        if (/^\d/.test(w[0] || '')) return this.springe(+w[0]);
        return this.befehl(s.slice(s.indexOf('THEN') + 4).trim());
      }
      case 'FOR': { const n = w.shift(); if (w.shift() !== '=') throw new BasicFehler('SYNTAX'); const a = N(); if (w.shift() !== 'TO') throw new BasicFehler('SYNTAX'); const b = N(); let st = 1; if (w[0] === 'STEP') { w.shift(); st = N(); } this.v[n.slice(0, 2)] = a; this.schleifen.push({ n: n.slice(0, 2), b, st, i: this.lauf.i }); return; }
      case 'NEXT': { const f = this.schleifen[this.schleifen.length - 1]; if (!f) throw new BasicFehler('NEXT WITHOUT FOR'); this.v[f.n] += f.st; if (f.st > 0 ? this.v[f.n] <= f.b : this.v[f.n] >= f.b) { this.lauf.i = f.i + 1; this.lauf.sprung = true; return; } this.schleifen.pop(); return; }
      case 'LET': return this.befehl(s.slice(3).trim());
      default: if (/^[A-Z]+\$?$/.test(c || '') && w[0] === '=') { w.shift(); const v = A(), t = c.endsWith('$'); if (t !== (typeof v === 'string')) throw new BasicFehler('TYPE MISMATCH'); this.v[c.replace('$', '').slice(0, 2) + (t ? '$' : '')] = v; return; } throw new BasicFehler('SYNTAX');
    }
  },
  lade(n) {
    if (n === '$') { Ton.fxAb('laufwerk'); this.prog.clear(); ['0 "BROT-FU DISK    " 83 2A', '5    "OLIVER.MAUERT"    DEL', '64   "BROT-FU"          PRG', '11   "ELF MEISTER"      PRG', '35   "VOKABELTRAINER"   PRG', '42   "DIE ANTWORT"      USR', '3    "DIE FRAGE"        DEL', '12   "GEHEIM! NICHT LESEN" SEQ', '492 BLOCKS FREE.'].forEach((z) => BS.p(z)); BS.p('READY.'); return; }
    if (n === undefined) { BS.p('PRESS PLAY ON TAPE'); BS.p('?DEVICE NOT PRESENT  ERROR'); BS.p('(ER LIEGT AUF DEM DACHBODEN.)'); BS.p('READY.'); return; }
    if (n === '*' || /^BROT/.test(n)) { los('lade'); return; }
    if (/ELITE/.test(n)) { BS.p('SEARCHING FOR ELITE'); BS.p('ANDOCKEN BITTE NEBENAN IN DER SPIELHALLE.'); BS.p('READY.'); return; }
    BS.p('SEARCHING FOR ' + n); Ton.fxAb('laufwerk'); BS.p('?FILE NOT FOUND  ERROR'); BS.p('READY.');
  },
  // Ein paar Programmzeilen pro Bild, damit GOTO 10 auch wirklich ewig dauern darf
  takt() {
    for (let n = 0; n < 12 && this.lauf; n++) {
      const l = this.lauf; if (l.i >= l.z.length) { this.lauf = null; BS.p('READY.'); return; }
      const a = l.z[l.i]; l.sprung = false;
      try { this.befehl(a.s); } catch (e) { this.lauf = null; if (!(e instanceof BasicFehler)) throw e; this.fehler(e, a.n); BS.p('READY.'); return; }
      if (szene !== Szenen.basic) { this.lauf = null; return; }
      if (this.lauf && !this.lauf.sprung) this.lauf.i++; else if (this.lauf) this.lauf.sprung = false;
    }
  },
  abbruch() { if (this.lauf) { const a = this.lauf.z[this.lauf.i]; this.lauf = null; BS.p(''); BS.p('BREAK' + (a && a.n ? ' IN ' + a.n : '')); BS.p('READY.'); return true; } return false; },
};
