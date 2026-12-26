// ─── Hauptprogramm ───────────────────────────────────────────────────────────
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function vollbild() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* dann eben nicht */ } }

function touchEinrichten() {
  const pad = document.getElementById('pad'); if (!pad) return; if (TOUCH) document.body.classList.add('touch');
  const kreuz = document.getElementById('kreuz'), setz = (k, an) => { if (an && !E.touch[k]) E.neu[k] = 1; E.touch[k] = an; };
  // Steuerkreuz: acht Richtungen aus der Fingerposition
  const richte = (e) => { const r = kreuz.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, w = Math.atan2(y, x) / Math.PI * 180, weit = Math.hypot(x, y) > 0.22; setz('r', weit && Math.abs(w) < 67); setz('l', weit && Math.abs(w) > 113); setz('u', weit && w < -23 && w > -157); setz('d', weit && w > 23 && w < 157); };
  const frei = () => ['l', 'r', 'u', 'd'].forEach((k) => setz(k, false));
  kreuz.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); kreuz.setPointerCapture(e.pointerId); richte(e); }); kreuz.addEventListener('pointermove', (e) => { if (kreuz.hasPointerCapture(e.pointerId)) richte(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) kreuz.addEventListener(t, frei);
  for (const b of pad.querySelectorAll('button')) { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); Ton.init(); setz(k, true); }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => setz(k, false)); }
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}

function tick() { E.lies(); T++; szene.schritt(); E.ende(); }

function start() {
  const cv = document.getElementById('schirm'), platzEl = document.getElementById('platz');
  Schirm.init(cv); E.init(); touchEinrichten();
  cv.addEventListener('pointerdown', () => { window.focus(); Ton.init(); E.neu.klick = 1; });
  const passen = () => Schirm.passen(platzEl.clientWidth, platzEl.clientHeight); addEventListener('resize', passen); document.addEventListener('fullscreenchange', passen); if (window.ResizeObserver) new ResizeObserver(passen).observe(platzEl); passen();
  // Entwickler-Hintertür: index.html#kampf=7 springt direkt zu Gegner 7, #szene=bonus&arg=1 zu einer Szene
  const h = new URLSearchParams(location.hash.slice(1)); los('aus');
  if (h.has('kampf')) { S.geschummelt = true; S.stage = clamp(+h.get('kampf') - 1 || 0, 0, GEGNER.length - 1); los('kampf'); } else if (h.has('szene') && Szenen[h.get('szene')]) { S.geschummelt = true; BS.leer(); los(h.get('szene'), h.has('arg') ? +h.get('arg') : undefined); }
  let letzte = performance.now(), rest = 0;
  const bild = (jetzt) => {
    rest += Math.min(200, jetzt - letzte); letzte = jetzt; const dt = 1000 / HZ; let neu = false;
    while (rest >= dt) { tick(); rest -= dt; neu = true; }
    if (neu) { szene.male(); Schirm.zeigen(); } Ton.takt(); requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
}
// Für die Tests in Node: alles herausreichen statt starten
if (globalThis.__BROTFU_TEST) Object.assign(globalThis.__BROTFU_TEST, { S, E, T: () => T, GEGNER, ZUEGE, POSE, Kampf, Bot, Szenen, los, tick, szene: () => szene, fb, Basic, BS, MUSIK, hz, FONT, gross, BUEHNEN, Leben, TAG, LAUFTEXT, TODESMELDUNG, bestenliste: () => bestenliste, PAL, neuesSpiel, OLIVER });
else start();
