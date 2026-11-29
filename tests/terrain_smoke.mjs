// Teste de integração do terreno com canvas simulado. Uso: node tests/terrain_smoke.mjs
import { readFileSync } from 'node:fs';
import { Tile } from '../js/core/tile.js';
const mk = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (_, k) => k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {} }) });
globalThis.document = { createElement: mk };
const { DestructibleTerrain } = await import('../js/battle/terrain.js');
const load = (p) => { const b = readFileSync(p); return Tile.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
let fail = 0; const check = (c, m) => { if (!c) { fail++; console.log('FALHA:', m); } };

const t = new DestructibleTerrain();
t.initFromTiles(load('assets/terrain/1001/fore.map'), null, null, null);
check(t.width === 2000 && t.height === 1425, 'dimensões 1001');
const gy = t.findGroundY(1000, 0);
check(gy !== null && t.isSolid(1000, gy), 'chão encontrado');
const bomb = load('assets/bombs/16.bomb');
t.carveBomb(1000, gy + 10, bomb, 38);
check(!t.isSolid(1000, gy + 10), 'centro da cratera vazio');
const antes = t.foreMask.reduce((a, b) => a + b, 0);
t.carveBomb(1000, gy + 10, bomb, 38);
check(t.foreMask.reduce((a, b) => a + b, 0) === antes, 'escavar duas vezes no mesmo ponto é idempotente');

// dead indestrutível: 1115 tem fore e dead
const t2 = new DestructibleTerrain();
t2.initFromTiles(load('assets/terrain/1115/fore.map'), load('assets/terrain/1115/dead.map'), null, null);
let dx = -1, dy = -1;
for (let i = 0; i < t2.deadMask.length; i++) if (t2.deadMask[i]) { dx = i % t2.width; dy = (i / t2.width) | 0; break; }
t2.carveBomb(dx, dy, load('assets/bombs/22.bomb'), 38);
check(t2.isSolid(dx, dy), 'camada dead continua sólida após explosão');
// fallback sem bomba
const t3 = new DestructibleTerrain();
t3.initFromTiles(load('assets/terrain/1001/fore.map'), null, null, null);
t3.carveBomb(1000, gy + 10, null, 38);
check(!t3.isSolid(1000, gy + 10), 'fallback elíptico funciona');
console.log(fail ? fail + ' falhas' : 'terreno: integração ok');
process.exit(fail ? 1 : 0);
