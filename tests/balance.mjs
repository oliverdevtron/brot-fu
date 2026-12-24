// Misst, wie oft ein mittelguter Bot gegen jeden Meister gewinnt. Aufruf: node tests/balance.mjs [Kämpfe] [Reaktion]
// Jeder Gegner bekommt einen eigenen Prozess, höchstens vier gleichzeitig.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lade } from './lade.mjs';
const N = +(process.argv[2] || 60), R = +(process.argv[3] || 0.45), NUR = process.argv[4];
if (NUR === undefined) {
  console.log(`${N} Kämpfe pro Gegner, Bot-Reaktion ${R}\n`);
  const aus = []; let i = 0;
  const arbeite = async () => { while (i < 11) { const n = i++; aus[n] = await new Promise((ok) => { let s = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), N, R, n], { stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', (d) => (s += d)); p.on('close', () => ok(s)); }); } };
  await Promise.all([1, 2, 3, 4].map(arbeite)); process.stdout.write(aus.join(''));
} else {
  const g = lade(), i = +NUR, def = g.GEGNER[i]; let sieg = 0, zeit = 0, rest = 0, patt = 0;
  for (let n = 0; n < N; n++) {
    g.S.stage = i; g.S.loop = 0; const k = new g.Kampf(def, g.BUEHNEN[def.buehne]); k.phase = 'kampf'; const bot = new g.Bot(k, { reaktion: R }); k.spielerZug = () => { k.angriffe = 1; return bot.zug(); };
    let t = 0; while (k.phase === 'kampf' && t++ < 9000) k.schritt();
    if (t >= 9000) patt++; else if (k.sieger === k.p) { sieg++; rest += k.p.hp; } zeit += k.zeit / 50;
  }
  console.log(`${String(i + 1).padStart(2)} ${def.name.padEnd(17)} Siege ${String(Math.round((sieg / N) * 100)).padStart(3)} %   Dauer ${(zeit / N).toFixed(0).padStart(3)} s   Restenergie ${sieg ? (rest / sieg).toFixed(0) : '-'}${patt ? `   Patt ${patt}` : ''}`);
}
