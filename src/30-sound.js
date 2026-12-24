// ─── Klang ───────────────────────────────────────────────────────────────────
// Alles entsteht live per Web Audio. Vorbild ist der Soundchip von damals:
// Pulswelle mit wandernder Breite, Dreieck, Sägezahn, Rauschen, Filter und Arpeggios im 50-Hz-Takt.
const NOTEN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function hz(n) {   // 'A4', 'D#5', 'Bb3'
  let i = 1, s = NOTEN[n[0]];
  if (n[i] === '#') { s++; i++; } else if (n[i] === 'b') { s--; i++; }
  return 440 * 2 ** ((s + 12 * (parseInt(n.slice(i), 10) + 1) - 69) / 12);
}

const Ton = {
  ctx: null, an: Speicher.lies('ton', true), psst: Speicher.lies('psst', false), song: null, waves: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain(); this.pegel();
    const komp = c.createDynamicsCompressor(); komp.threshold.value = -14; komp.ratio.value = 5;
    this.master.connect(komp); komp.connect(c.destination);
    this.fx = c.createGain(); this.fx.gain.value = 0.55; this.fx.connect(this.master);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
    let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }   // gehaltene Zufallswerte rauschen körniger
    this.rausch = n;
    if (this.wunsch) { const w = this.wunsch; this.wunsch = null; this.musik(w); }
  },
  pegel() { if (this.master) this.master.gain.value = !this.an ? 0 : this.psst ? 0.12 : 0.6; },
  schalte(was) { this[was] = !this[was]; Speicher.schreib(was === 'an' ? 'ton' : was, this[was]); this.pegel(); },
  puls(d) {
    if (!this.waves[d]) {
      const N = 40, re = new Float32Array(N), im = new Float32Array(N);
      for (let n = 1; n < N; n++) { re[n] = (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * d); im[n] = (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * d)); }
      this.waves[d] = this.ctx.createPeriodicWave(re, im);
    }
    return this.waves[d];
  },
  // Ein Ton. f2: Zielfrequenz, w: 'p' (Puls, Breite d), 'sawtooth', 'triangle', 'square'
  t({ f, f2, w = 'p', d = 0.5, at = 0, dur = 0.1, v = 0.3, a = 0.003, aus = this.fx, arp, vib, cut }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), o = c.createOscillator(), g = c.createGain();
    if (w === 'p') o.setPeriodicWave(this.puls(d)); else o.type = w;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    if (arp) for (let i = 0, t = t0; t < t0 + dur; i++, t += 0.02) o.frequency.setValueAtTime(f * 2 ** (arp[i % arp.length] / 12), t);
    if (vib && dur > 0.22) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t0 + 0.15); lg.gain.linearRampToValueAtTime(f * vib, t0 + 0.35); l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + Math.max(a, dur * 0.55)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    if (cut) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 7; fl.frequency.setValueAtTime(cut[0], t0); fl.frequency.exponentialRampToValueAtTime(cut[1], t0 + dur); o.connect(fl); fl.connect(g); } else o.connect(g);
    g.connect(aus); o.start(t0); o.stop(t0 + dur + 0.03);
  },
  // Pulsweitenmodulation: Sägezahn minus verzögerter Sägezahn, die Verzögerung wandert
  pwm(f, at, dur, v, aus) {
    const c = this.ctx, o = c.createOscillator(), dl = c.createDelay(0.05), inv = c.createGain(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), vb = c.createOscillator(), vg = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; dl.delayTime.value = 0.38 / f; l.frequency.value = 0.9; lg.gain.value = 0.22 / f; inv.gain.value = -1;
    vb.frequency.value = 5.6; vg.gain.setValueAtTime(0, at + 0.18); vg.gain.linearRampToValueAtTime(f * 0.009, at + 0.4); vb.connect(vg); vg.connect(o.frequency);
    l.connect(lg); lg.connect(dl.delayTime); o.connect(g); o.connect(dl); dl.connect(inv); inv.connect(g);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.008); g.gain.linearRampToValueAtTime(v * 0.6, at + dur * 0.7); g.gain.linearRampToValueAtTime(0, at + dur);
    g.connect(aus); for (const q of [o, l, vb]) { q.start(at); q.stop(at + dur + 0.05); }
  },
  r({ f = 2000, f2, q = 1, typ = 'bandpass', at = 0, dur = 0.1, v = 0.3, aus = this.fx }) {
    if (!this.ctx) return;
    const c = this.ctx, t0 = Math.max(c.currentTime, at || c.currentTime), s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.rausch; s.loop = true; fl.type = typ; fl.Q.value = q; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(aus); s.start(t0, rnd(0.9)); s.stop(t0 + dur + 0.02);
  },
  // Kampfschrei: Sägezahn durch zwei Formanten. Mehr Sprachausgabe war 1983 auch nicht drin.
  schrei(tief = 1) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth';
    const f = 330 * tief * (0.92 + rnd(0.16)); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.35, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.28);
    for (const [ff, q, v] of [[850, 7, 0.9], [1350, 9, 0.6], [2700, 9, 0.25]]) { const b = c.createBiquadFilter(), bg = c.createGain(); b.type = 'bandpass'; b.frequency.value = ff * (tief < 0.8 ? 0.8 : 1); b.Q.value = q; bg.gain.value = v; o.connect(b); b.connect(bg); bg.connect(g); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.8, t + 0.02); g.gain.linearRampToValueAtTime(0, t + 0.3); g.connect(this.fx); o.start(t); o.stop(t + 0.32);
  },
  fxAb(n, x) { const f = FX[n]; if (f && this.ctx) f(this, this.ctx.currentTime, x); },

  // ── Musik ──
  musik(name) {
    if (!this.ctx) { this.wunsch = name; return; }
    if (this.song && this.song.name === name) return;
    this.stille();
    const q = MUSIK[name]; if (!q) return;
    const g = this.ctx.createGain(); g.gain.value = q.v || 0.5; g.connect(this.master);
    const s = { name, g, q, plan: new Map(), len: 0, i: 0, next: this.ctx.currentTime + 0.06, dt: 60 / q.bpm / 4 };
    const add = (i, e) => { if (!s.plan.has(i)) s.plan.set(i, []); s.plan.get(i).push(e); };
    for (const sp of ['lead', 'zwei', 'arp', 'bass']) if (q[sp]) {
      let i = 0;
      for (const tok of q[sp].split(/[\s|]+/).filter(Boolean)) { const [n, l] = tok.split(':'); const L = +l || 1; if (n !== '-') add(i, { sp, n, l: L }); i += L; }
      s.len = Math.max(s.len, i);
    }
    if (q.wurzel) q.wurzel.split(' ').forEach((w, takt) => { [0, 0, 12, 0, 0, 12, 7, 12].forEach((o, k) => add(takt * 16 + k * 2, { sp: 'bass', n: w, o, l: 2 })); });
    if (q.drum) for (let i = 0; i < s.len; i++) { const z = q.drum[i % q.drum.length]; if (z !== '-') add(i, { sp: 'drum', n: z, l: 1 }); }
    this.song = s;
  },
  stille() {
    if (!this.song) return; const g = this.song.g, t = this.ctx.currentTime; this.song = null; this.wunsch = null;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.06); setTimeout(() => g.disconnect(), 400);
  },
  takt() {   // wird jedes Bild aufgerufen und plant ein kleines Stück voraus
    const s = this.song; if (!s || !this.ctx || this.ctx.state !== 'running') return;
    const jetzt = this.ctx.currentTime; if (s.next < jetzt - 0.3) s.next = jetzt + 0.03;
    while (s.next < jetzt + 0.18) {
      if (s.i >= s.len) { if (s.q.einmal) { this.song = null; return; } s.i = 0; }
      for (const e of s.plan.get(s.i) || []) this.note(e, s, s.next, e.l * s.dt);
      s.i++; s.next += s.dt;
    }
  },
  note(e, s, at, dur) {
    const aus = s.g;
    if (e.sp === 'lead') this.pwm(hz(e.n), at, dur * 0.96, 0.2, aus);
    else if (e.sp === 'zwei') this.t({ f: hz(e.n), d: 0.25, at, dur: dur * 0.9, v: 0.13, aus, vib: 0.008 });
    else if (e.sp === 'bass') this.t({ f: hz(e.n) * 2 ** ((e.o || 0) / 12), w: 'sawtooth', at, dur: dur * 0.92, v: 0.34, aus, cut: [900, 220] });
    else if (e.sp === 'arp') { const m = e.n.slice(-1); this.t({ f: hz(e.n.slice(0, -1)), d: 0.125, at, dur: dur * 0.97, v: 0.1, aus, arp: m === 'm' ? [0, 3, 7, 12] : m === 'o' ? [0, 3, 6, 9] : [0, 4, 7, 12] }); }
    else if (e.n === 'k') { this.t({ f: 160, f2: 38, w: 'triangle', at, dur: 0.13, v: 0.7, aus }); this.r({ f: 900, at, dur: 0.02, v: 0.25, aus }); }
    else if (e.n === 's') { this.r({ f: 1900, q: 0.6, at, dur: 0.12, v: 0.42, aus }); this.t({ f: 220, f2: 110, w: 'triangle', at, dur: 0.07, v: 0.4, aus }); }
    else if (e.n === 'h') this.r({ f: 7000, typ: 'highpass', at, dur: 0.035, v: 0.13, aus });
  },
};

const FX = {
  luft: (s) => s.r({ f: 700, f2: 2600, q: 2, dur: 0.09, v: 0.35 }),
  treffer: (s, t, x = 1) => { s.r({ f: 1500 / x, f2: 300, q: 0.7, dur: 0.12 * x, v: 0.9 }); s.t({ f: 210 / x, f2: 55, w: 'square', dur: 0.12 * x, v: 0.4 }); },
  schwer: (s, t) => { s.r({ f: 900, f2: 120, q: 0.5, dur: 0.28, v: 1 }); s.t({ f: 160, f2: 35, w: 'square', dur: 0.26, v: 0.5 }); },
  block: (s, t) => { s.t({ f: 1250, d: 0.125, dur: 0.05, v: 0.28 }); s.t({ f: 1870, d: 0.125, at: t + 0.02, dur: 0.09, v: 0.2 }); },
  sprung: (s) => s.t({ f: 190, f2: 520, d: 0.25, dur: 0.14, v: 0.16 }),
  landen: (s) => s.r({ f: 260, q: 0.8, dur: 0.06, v: 0.4 }),
  wurf: (s) => { s.t({ f: 900, f2: 260, d: 0.125, dur: 0.16, v: 0.16 }); s.r({ f: 3000, f2: 900, dur: 0.12, v: 0.2 }); },
  peng: (s, t) => { s.t({ f: 760, f2: 1500, dur: 0.06, v: 0.22 }); s.r({ f: 3500, dur: 0.07, v: 0.4 }); },
  ko: (s, t) => { s.t({ f: 700, f2: 60, d: 0.25, dur: 0.8, v: 0.32, vib: 0 }); s.r({ f: 500, f2: 80, q: 0.4, dur: 0.6, v: 0.7 }); },
  gong: (s, t) => { for (const [f, v] of [[196, 0.4], [294, 0.22], [415, 0.18], [523, 0.1]]) s.t({ f, w: 'triangle', dur: 1.1, v }); s.r({ f: 1200, dur: 0.05, v: 0.4 }); },
  klick: (s) => s.r({ f: 2600, q: 3, dur: 0.018, v: 0.4 }),
  wahl: (s, t) => { s.t({ f: 520, dur: 0.05, v: 0.18 }); s.t({ f: 780, at: t + 0.05, dur: 0.07, v: 0.18 }); },
  zahl: (s) => s.t({ f: 1040, d: 0.125, dur: 0.03, v: 0.14 }),
  leben: (s, t) => ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => s.t({ f: hz(n), d: 0.25, at: t + i * 0.055, dur: 0.09, v: 0.2 })),
  laser: (s) => s.t({ f: 1900, f2: 180, d: 0.25, dur: 0.24, v: 0.2 }),
  beep: (s, t) => { s.t({ f: 1070 + irnd(3) * 200, w: 'triangle', dur: 0.09, v: 0.3 }); s.t({ f: 2025 + irnd(2) * 200, w: 'triangle', dur: 0.09, v: 0.18 }); },
  koppler: (s, t) => { s.t({ f: 2100, w: 'triangle', dur: 0.4, v: 0.16 }); for (let i = 0; i < 14; i++) s.t({ f: i % 2 ? 1270 : 1070, w: 'triangle', at: t + 0.42 + i * 0.03, dur: 0.03, v: 0.16 }); s.r({ f: 1800, q: 0.7, at: t + 0.85, dur: 0.5, v: 0.22 }); },
  laufwerk: (s, t) => { for (let i = 0; i < 4; i++) { s.r({ f: 420, q: 3, at: t + i * 0.055, dur: 0.035, v: 0.55 }); s.t({ f: 95, w: 'square', at: t + i * 0.055, dur: 0.025, v: 0.16 }); } },
  schritt: (s, t) => s.t({ f: 140, w: 'square', dur: 0.02, v: 0.12 }),
  lader: (s, t) => s.t({ f: irnd(2) ? 1200 : 2400, w: 'square', dur: 0.025, v: 0.05 }),
  einschalten: (s, t) => { s.r({ f: 300, dur: 0.05, v: 0.9 }); s.t({ f: 50, w: 'sawtooth', dur: 0.7, v: 0.12 }); s.t({ f: 15600, w: 'triangle', dur: 0.5, v: 0.015 }); },
  tatue: (s, t) => { for (let i = 0; i < 6; i++) s.t({ f: i % 2 ? 580 : 435, d: 0.25, at: t + i * 0.42, dur: 0.4, v: 0.17 }); },
  maeh: (s, t) => s.t({ f: 420, f2: 330, w: 'sawtooth', dur: 0.5, v: 0.14, vib: 0.07, cut: [1500, 900] }),
  stern: (s, t) => ['A5', 'C6', 'E6', 'A6', 'C7', 'E7'].forEach((n, i) => s.t({ f: hz(n), w: 'triangle', at: t + i * 0.09, dur: 0.3, v: 0.16 })),
  fehler: (s, t) => { s.t({ f: 180, w: 'square', dur: 0.12, v: 0.2 }); s.t({ f: 130, w: 'square', at: t + 0.13, dur: 0.2, v: 0.2 }); },
  roboter: (s, t) => { for (let i = 0; i < 5; i++) s.t({ f: 90 + irnd(8) * 22, d: 0.25, at: t + i * 0.07, dur: 0.06, v: 0.2 }); },
};
