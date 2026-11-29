// ============================================================================
// Carregadores de terreno (fore.map / dead.map + imagens) e bombas (.bomb)
// Arquivos originais em assets/terrain/<id>/ e assets/bombs/<id>.bomb
// Índices gerados por scripts/convert_terrain_bombs.py e convert_terrain_images.py
// ============================================================================
import { Tile } from '../core/tile.js';
import { WEAPON_BY_ID } from './catalog.js';

const TERRAIN_BASE = 'assets/terrain/';
const BOMB_BASE = 'assets/bombs/';

let terrainIndexP = null;
let bombIndexP = null;
const tileCache = new Map();
let bombSetP = null;

function fetchJson(url) {
  return fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);
}

async function fetchTile(url) {
  if (tileCache.has(url)) return tileCache.get(url);
  const p = fetch(url)
    .then(r => (r.ok ? r.arrayBuffer() : null))
    .then(buf => (buf ? Tile.parse(buf) : null))
    .catch(() => null);
  tileCache.set(url, p);
  return p;
}

// Retorna { fore: Tile|null, dead: Tile|null, foreUrl, deadUrl } ou null se o mapa não tem terreno original
export async function loadTerrain(mapId) {
  if (!terrainIndexP) terrainIndexP = fetchJson('data/terrain_index.json');
  const index = await terrainIndexP;
  const entry = index && index[String(mapId)];
  if (!entry) return null;
  const dir = TERRAIN_BASE + mapId + '/';
  const [fore, dead] = await Promise.all([
    entry.fore ? fetchTile(dir + 'fore.map') : null,
    entry.dead ? fetchTile(dir + 'dead.map') : null
  ]);
  return {
    fore, dead,
    foreUrl: entry.fore && entry.fore.img ? dir + 'fore.webp' : null,
    deadUrl: entry.dead && entry.dead.img ? dir + 'dead.webp' : null
  };
}

// Mapa id -> Tile com todas as bombas originais (45 arquivos, ~212 KB no total)
export function loadBombSet() {
  if (bombSetP) return bombSetP;
  bombSetP = (async () => {
    if (!bombIndexP) bombIndexP = fetchJson('data/bombs_index.json');
    const index = (await bombIndexP) || {};
    const set = new Map();
    await Promise.all(Object.keys(index).map(async id => {
      const t = await fetchTile(BOMB_BASE + id + '.bomb');
      if (t) set.set(Number(id), t);
    }));
    return set;
  })();
  return bombSetP;
}

// Bola (e portanto bomba) da arma: Property1/Property2 do template oficial, aplicados em catalog.js
export function ballIdFor(weaponId, isPow) {
  const w = WEAPON_BY_ID[weaponId];
  if (!w) return null;
  const id = isPow ? w.ballPowId : w.ballId;
  return id == null ? null : id;
}
