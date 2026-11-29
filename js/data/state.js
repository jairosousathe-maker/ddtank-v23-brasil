// ============================================================================
// Estado Persistente, Inventário, Atributos Reais e Cálculo de FC (v2.3)
// ============================================================================
import { WEAPON_BY_ID, AVATARS, WINGS, RINGS, ARMLETS, OFFHANDS } from './catalog.js';

const SAVE_KEY = 'ddtank_v23_brasil_rebuild_v1';

function createDefaultState() {
  return {
    nick: 'AtiradorBR',
    level: 8,
    xp: 120,
    gold: 12500,
    cupons: 3800,
    medals: 85,
    avatarId: 'avatar_1',
    ownedAvatars: ['avatar_1'],
    weaponId: 'sbombpack',
    ownedWeapons: ['axe', 'ak48', 'sbombpack', 'boomerang'],
    weaponPlus: { axe: 0, ak48: 2, sbombpack: 5, boomerang: 3 },
    weaponCompose: {
      sbombpack: { atk: 20, def: 10, agi: 10, luk: 10 },
      boomerang: { atk: 10, def: 0, agi: 20, luk: 20 }
    },
    weaponPearls: {
      sbombpack: ['Dano +18'],
      boomerang: ['Crítico +6%']
    },
    offhandId: 'off_angel',
    ownedOffhands: ['off_angel'],
    wingId: 'eq_wing_wing002',
    ownedWings: ['eq_wing_default', 'eq_wing_wing002'],
    ringId: 'eq_ring_ring1',
    ownedRings: ['eq_ring_default', 'eq_ring_ring1'],
    armletId: 'eq_armlet_armlet1',
    ownedArmlets: ['eq_armlet_default', 'eq_armlet_armlet1'],
    materials: {
      stone3: 10,
      stone4: 8,
      stone5: 5,
      symbol: 5,     // Símbolo dos Deuses (não cai nível)
      amulet: 4,     // Amuleto da Sorte (+25%)
      compAtk: 6,    // Pedra Tigre (ATQ)
      compDef: 6,    // Pedra Tartaruga (DEF)
      compAgi: 6,    // Pedra Dragão (AGI)
      compLuk: 6,    // Pedra Fênix (SOR)
      pearlAtk: 3,   // Pérola de Ataque
    },
    stats: {
      winsPvp: 0,
      winsPve: 0,
      losses: 0,
      totalShots: 0,
      maxPlus: 5,
    },
    claimedQuests: [],
    guildName: 'Legião Brasil v2.3',
    marriedTo: null,
  };
}

export const GameState = loadState();

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      materials: { ...def.materials, ...(parsed.materials || {}) },
      stats: { ...def.stats, ...(parsed.stats || {}) },
      weaponPlus: { ...def.weaponPlus, ...(parsed.weaponPlus || {}) },
      weaponCompose: { ...def.weaponCompose, ...(parsed.weaponCompose || {}) },
      weaponPearls: { ...def.weaponPearls, ...(parsed.weaponPearls || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(GameState));
  } catch {}
}

export function xpNeededFor(level) {
  return Math.floor(300 + level * level * 35);
}

export function grantRewards({ gold = 0, cupons = 0, medals = 0, xp = 0 }) {
  GameState.gold += gold;
  GameState.cupons += cupons;
  GameState.medals += medals;
  GameState.xp += xp;
  let leveled = false;
  while (GameState.xp >= xpNeededFor(GameState.level)) {
    GameState.xp -= xpNeededFor(GameState.level);
    GameState.level += 1;
    leveled = true;
  }
  saveState();
  return leveled;
}

export function getEquippedWeapon() {
  return WEAPON_BY_ID[GameState.weaponId] || WEAPON_BY_ID.axe;
}

export function getWeaponPlus(id = GameState.weaponId) {
  return GameState.weaponPlus[id] || 0;
}

// Fórmula clássica fiel de Atributos e Força de Combate (FC) do DDTank v2.3
export function computePlayerStats() {
  const w = getEquippedWeapon();
  const plus = getWeaponPlus(w.id);
  const comp = GameState.weaponCompose[w.id] || { atk: 0, def: 0, agi: 0, luk: 0 };
  const pearls = GameState.weaponPearls[w.id] || [];

  const av = AVATARS.find(a => a.id === GameState.avatarId) || AVATARS[0];
  const wing = WINGS.find(x => x.id === GameState.wingId) || WINGS[0];
  const ring = RINGS.find(x => x.id === GameState.ringId) || RINGS[0];
  const armlet = ARMLETS.find(x => x.id === GameState.armletId) || ARMLETS[0];
  const offhand = OFFHANDS.find(x => x.id === GameState.offhandId) || OFFHANDS[0];

  // Escala oficial de fortalecimento +0 a +12 (crescimento exponencial no Dano da arma)
  const plusMult = Math.pow(1.10, plus);
  let damage = Math.round(w.damage * plusMult);
  let armor = 28 + GameState.level * 4 + (offhand.armor || 0) + plus * 5;
  let critBonus = w.rareType === 'boomerang' ? 0.16 : 0;

  for (const p of pearls) {
    if (p.includes('Dano')) damage += 18;
    if (p.includes('Crítico')) critBonus += 0.06;
    if (p.includes('Armadura')) armor += 16;
  }

  const atk = Math.round(25 + GameState.level * 6 + w.atk + comp.atk + wing.atk + ring.atk + armlet.atk + plus * 8);
  const def = Math.round(25 + GameState.level * 5 + w.def + av.def + comp.def + wing.def + ring.def + armlet.def + (offhand.def || 0));
  const agi = Math.round(25 + GameState.level * 5 + w.agi + av.agi + comp.agi + wing.agi + ring.agi + armlet.agi);
  const luk = Math.round(25 + GameState.level * 5 + w.luk + comp.luk + wing.luk + ring.luk + armlet.luk);

  const maxHp = Math.round(950 + GameState.level * 85 + av.hp + def * 1.45 + plus * 38);
  const critChance = Math.min(0.65, 0.08 + luk / 1400 + critBonus);

  // Fórmula clássica de FC (DDTank 2.3): pondera Dano, Armadura, HP e os 4 atributos
  const fc = Math.round(
    (damage + armor * 0.9) * 3.2 +
    (atk + def + agi + luk) * 1.35 +
    maxHp * 0.35 +
    plus * 180
  );

  return {
    weapon: w,
    plus,
    atk, def, agi, luk,
    damage, armor, maxHp, critChance, fc,
    offhand,
    auraKey: plus >= 12 ? 'aura_12' : (plus >= 10 ? 'aura_10' : null)
  };
}
