// Rendert Szenen ohne Browser direkt aus dem Bildspeicher als PNG.
// node tools/bilder.mjs           → Bilder für die README nach assets/
// node tools/bilder.mjs bogen DIR → Kontaktbögen zum Durchsehen
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { lade } from '../tests/lade.mjs';
const W = 384, H = 272;
export function png(w, h, idx, pal) {
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const st = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 3;
  const roh = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) roh.set(idx.subarray(y * w, y * w + w), y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), st('IHDR', ih), st('PLTE', Buffer.from(pal.flatMap((c) => [1, 3, 5].map((i) => parseInt(c.substr(i, 2), 16))))), st('IDAT', deflateSync(roh, { level: 9 })), st('IEND', Buffer.alloc(0))]);
}
const gross = (a, w, h, k) => { const o = new Uint8Array(w * h * k * k); for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) o[y * w * k + x] = a[((y / k) | 0) * w + ((x / k) | 0)]; return o; };
const bogen = (bilder, sp) => { const z = Math.ceil(bilder.length / sp), o = new Uint8Array(W * sp * H * z); bilder.forEach((b, i) => { const X = (i % sp) * W, Y = ((i / sp) | 0) * H; for (let y = 0; y < H; y++) o.set(b.subarray(y * W, y * W + W), (Y + y) * W * sp + X); }); return [o, W * sp, H * z]; };

const g = lade();
const knips = (name, arg, ticks, vor) => { g.los(name, arg); if (vor) vor(g.szene()); for (let i = 0; i < ticks; i++) g.tick(); g.szene().male(); return g.fb.slice(); };
// Kampfszene: Bot spielt, bis die Bedingung erfüllt ist
const kampf = (...a) => { for (let i = 0; i < 40; i++) { const b = versuch(...a); if (b) return b; } throw new Error('Szene nicht gefunden'); };
const versuch = (stufe, wann, xmas = true, kostuem = null) => { let da = false; g.TAG.xmas = xmas; g.S.kostuem = kostuem; g.S.stage = stufe; g.S.lives = 3; g.los('kampf'); const k = g.szene().k, b = new g.Bot(k); k.spielerZug = () => { k.angriffe = 1; return b.zug(); }; for (let i = 0; i < 4000; i++) { g.tick(); if (g.szene().k !== k) break; if (k.phase !== 'bereit' && wann(k)) { da = true; break; } } if (!da) return null; g.szene().male(); return g.fb.slice(); };
const treffer = (k) => k.zeit > 150 && k.e.st === 'treffer' && k.stop === 2;

if (process.argv[2] === 'bogen') {
  const dir = process.argv[3]; mkdirSync(dir, { recursive: true });
  const speicher = (n, b, sp = 3) => { const [o, w, h] = bogen(b, sp); writeFileSync(join(dir, n + '.png'), png(w, h, o, g.PAL)); };
  g.TAG.xmas = true;
  speicher('1-intro', [knips('aus', 0, 10), knips('boot', 0, 160), (g.los('boot'), knips('lade', 0, 300)), knips('crack', 0, 60), knips('crack', 0, 400, (s) => { s.q = 1; }), knips('geschichte', 0, 260), knips('geschichte', 1, 200), knips('geschichte', 2, 200), knips('geschichte', 3, 250)]);
  speicher('2-titel', [knips('titel', 0, 20), knips('titel', 0, 137, () => { g.TAG.xmas = false; }), knips('titel', 0, 20, (s) => { s.seite = 1; }), knips('titel', 0, 20, (s) => { s.seite = 2; }), knips('titel', 0, 150, (s) => { s.auto = 0; s.meld('KALIBRIERUNG MIT BLAULICHT GESTARTET!', 999); }), knips('titel', 0, 90, (s) => { s.elite = 0; s.astra = 200; }), knips('vorbei', 0, 50), knips('eintrag', 0, 20), knips('ende', 0, 300)]);
  speicher('3-gegen', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { g.S.stage = i; return knips('gegen', 0, 230); }));
  speicher('4-kampf', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => kampf(i, treffer, i !== 1)));
  speicher('5-angriff', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => kampf(i, (k) => k.zeit > 260 && k.e.st === 'zug' && k.e.t === k.e.zug.w + 3, false)));
  g.TAG.xmas = true; speicher('6-rest', [knips('bonus', 0, 330), knips('bonus', 1, 330, (s) => { s.ok = 17; }), knips('bonus', 2, 330), kampf(0, (k) => k.wurf.some((w) => w.art === 'brot' && w.t > 8)), kampf(3, treffer, false, 'maurer'), kampf(10, treffer, false, 'tron'), knips('ende', 0, 1300), (() => { const b = kampf(4, (k) => { k.e.hp = Math.min(k.e.hp, 5); return k.phase === 'ko'; }); void b; for (let i = 0; i < 215; i++) g.tick(); g.szene().male(); return g.fb.slice(); })(), (() => { g.S.stage = 10; g.los('kampf'); const s = g.szene(); s.k.phase = 'kampf'; s.k.t = 5; for (let i = 0; i < 1500 && !(s.friede > 300); i++) { s.k.p.hp = 100; g.tick(); } g.szene().male(); return g.fb.slice(); })()]);
} else {
  const aus = (n, b, k = 2) => writeFileSync(new URL('../assets/' + n + '.png', import.meta.url), png(W * k, H * k, gross(b, W, H, k), g.PAL));
  g.TAG.xmas = true; aus('titel', knips('titel', 0, 20)); aus('intro', knips('crack', 0, 60)); aus('geschichte', knips('geschichte', 1, 330)); aus('boot', (g.los('boot'), knips('lade', 0, 330)));
  aus('kampf-sid', kampf(0, (k) => treffer(k) && k.p.amBoden && k.p.x > 60 && k.p.x < 260)); aus('kampf-ronin', kampf(7, (k) => k.zeit > 200 && k.e.st === 'zug' && k.e.zug.klinge && k.e.trifftGerade && k.p.x > 60 && k.p.x < 260, false)); aus('kampf-ow9000', kampf(10, (k) => treffer(k) && k.p.x > 60 && k.p.x < 260, false)); g.TAG.xmas = true; aus('bonus', knips('bonus', 1, 330, (s) => { s.ok = 17; }));
}
