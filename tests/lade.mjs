// Lädt das Spiel ohne Browser: DOM, Ton und Speicher sind Attrappen, die Spiellogik ist echt.
import vm from 'node:vm';
import { baue } from '../tools/build.mjs';
export function lade() {
  const speicher = new Map(), t = {};
  const ctx = { console, Math, Date, performance, __BROTFU_TEST: t, navigator: {}, location: { hash: '' }, setTimeout, addEventListener() {},
    localStorage: { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, v) }, matchMedia: () => ({ matches: false }), document: { addEventListener() {}, body: { style: {} } } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(baue().js, ctx, { filename: 'brot-fu.js' });
  t.speicher = speicher; return t;
}
