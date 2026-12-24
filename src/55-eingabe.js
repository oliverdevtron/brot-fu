// ─── Eingabe ─────────────────────────────────────────────────────────────────
// Tastatur, Gamepad (auch der Ein-Knopf-Joystick am USB-Adapter) und Touch landen in denselben acht Bits.
const E = {
  halten: {}, neu: {}, touch: {}, pad: {}, tipp: [], text: '',
  BELEGUNG: { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', KeyX: 'P', KeyJ: 'P', KeyC: 'K', KeyK: 'K', KeyV: 'B', KeyL: 'B', Space: 'F', Enter: 'start', NumpadEnter: 'start', Escape: 'esc', KeyP: 'pause' },
  init() {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const a = this.BELEGUNG[e.code] || this.BELEGUNG[e.key];
      if (a || e.key === 'Backspace' || e.key === "'" || e.key === '/') e.preventDefault();
      if (!e.repeat && a) { this.halten[a] = 1; this.neu[a] = 1; }
      if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') this.tipp.push(e.key);
      Ton.init();
    });
    addEventListener('keyup', (e) => { const a = this.BELEGUNG[e.code] || this.BELEGUNG[e.key]; if (a) this.halten[a] = 0; });
    addEventListener('blur', () => { this.halten = {}; this.touch = {}; if (szene && szene.fokusWeg) szene.fokusWeg(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && szene && szene.fokusWeg) szene.fokusWeg(); });
  },
  // einmal pro 1/50 s
  lies() {
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if (gp) {
      const b = (i) => gp.buttons[i] && gp.buttons[i].pressed, [x = 0, y = 0] = gp.axes, einKnopf = gp.buttons.length <= 2;
      const n = { l: x < -0.45 || b(14), r: x > 0.45 || b(15), u: y < -0.5 || b(12), d: y > 0.5 || b(13), K: !einKnopf && b(0), P: !einKnopf && (b(2) || b(1)), B: b(3) || b(5), F: einKnopf ? b(0) || b(1) : b(4), start: b(9), esc: b(8) };
      for (const k in n) if (n[k] && !this.pad[k]) this.neu[k] = 1;
      this.pad = n;
    }
  },
  h(k) { return !!(this.halten[k] || this.touch[k] || this.pad[k]); },     // gehalten
  n(k) { return !!this.neu[k]; },                                           // gerade gedrückt
  weiter() { return this.n('start') || this.n('F') || this.n('K') || this.n('P') || this.n('klick'); },
  ende() { this.neu = {}; this.tipp.length = 0; },
};
