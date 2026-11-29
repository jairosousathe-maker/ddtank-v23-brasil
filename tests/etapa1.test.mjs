// Teste de fidelidade — Etapa 1. Uso (na raiz do repo): node tests/etapa1.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Tile } from '../js/core/tile.js';
import { WEAPON_BY_ID } from '../js/data/catalog.js';

const ref = JSON.parse(readFileSync('tests/reference.json', 'utf8'));
const tidx = JSON.parse(readFileSync('data/terrain_index.json', 'utf8'));
const bidx = JSON.parse(readFileSync('data/bombs_index.json', 'utf8'));
const maps = JSON.parse(readFileSync('data/maps_108.json', 'utf8'));
let fail = 0, ok = 0;
const check = (cond, msg) => { if (cond) ok++; else { fail++; console.log('FALHA:', msg); } };
const sha = (u8) => createHash('sha256').update(u8).digest('hex');
const load = (p) => { const b = readFileSync(p); return Tile.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

for (const [k, ls] of Object.entries(tidx)) for (const l of Object.keys(ls)) {
  const t = load(`assets/terrain/${k}/${l}.map`);
  check(sha(t.toMask()) === ref.maps[`${k}/${l}`], `máscara ${k}/${l}`);
  check(t.width === ls[l].w && t.height === ls[l].h, `dimensões ${k}/${l}`);
}
for (const k of Object.keys(bidx)) check(sha(load(`assets/bombs/${k}.bomb`).toMask()) === ref.bombs[k], `bomba ${k}`);
for (const d of ref.digs) {
  const t = load(`assets/terrain/${d.map}.map`), b = load(`assets/bombs/${d.bomb}.bomb`);
  t.dig(d.cx, d.cy, b);
  check(sha(t.toMask()) === d.sha, `escavação ${d.map} bomba ${d.bomb} @${d.cx},${d.cy}`);
}
for (const w of Object.values(WEAPON_BY_ID)) if (w.templateId) check(existsSync(`assets/bombs/${w.ballId}.bomb`) && existsSync(`assets/bombs/${w.ballPowId}.bomb`), `bombas da arma ${w.id}`);
const ids = new Set(maps.map(m => m.id));
for (const k of Object.keys(tidx)) check(ids.has(k), `mapa ${k} ausente em maps_108.json`);
for (const [k, ls] of Object.entries(tidx)) for (const [l, d] of Object.entries(ls)) if (d.img) check(existsSync(`assets/terrain/${k}/${l}.webp`), `imagem ${k}/${l}`);
console.log(`${ok} verificações ok, ${fail} falhas`);
process.exit(fail ? 1 : 0);
