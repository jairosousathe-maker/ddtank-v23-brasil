// ============================================================================
// Catálogo Oficial DDTank v2.3 Brasil (Baseado em TemplateAlllist.xml + Assets)
// Atributos de combate das armas com templateId vêm de official_weapons.js (TemplateAlllist/BallList originais);
// aqui ficam só apresentação (sprites, cores, preço, textos). Armas com customNoTemplate não existem no template original.
// ============================================================================
import { OFFICIAL_WEAPONS } from './official_weapons.js';

export const WEAPONS = [
  // === ARMAS RARAS LENDÁRIAS ===
  {
    id: 'boomerang', templateId: '7024', name: 'Verdadeiro Bumerangue do Amor', tier: 'rara',
    sprite: 'w_boomerang', gameSprite: 'w_battle_boomerang', showSprite: 'arm_show_boomerang',
    damage: 242, atk: 145, def: 25, agi: 145, luk: 145,
    minAngle: 15, maxAngle: 50, crater: 38, price: 3200, currency: 'cupons',
    projColor: '#fde047', trailColor: '#f472b6', fxKey: 'fx_exp_rare', rareType: 'boomerang',
    powName: 'Tempestade do Amor',
    desc: 'Oficial v2.3 (15°–50°, Dano 242). +20% taxa crítica e POW Tempestade do Amor.'
  },
  {
    id: 'pike', customNoTemplate: true, name: 'Verdadeira Lança da Antiguidade', tier: 'rara',
    sprite: 'w_pike', gameSprite: 'w_battle_pike', showSprite: 'arm_show_pike',
    damage: 242, atk: 165, def: 135, agi: 145, luk: 145,
    minAngle: 15, maxAngle: 50, crater: 40, price: 3200, currency: 'cupons',
    projColor: '#38bdf8', trailColor: '#06b6d4', fxKey: 'fx_exp_pike', rareType: 'pike',
    powName: 'Chuva de Lanças Trovejantes',
    desc: 'Oficial v2.3 (15°–50°, Dano 242). Ignora 25% da armadura e POW Trovejante.'
  },
  {
    id: 'bullhead', customNoTemplate: true, name: 'Verdadeira Cabeça de Boi', tier: 'rara',
    sprite: 'w_bullhead', gameSprite: 'w_bullhead', showSprite: 'w_bullhead',
    damage: 245, atk: 205, def: 185, agi: 95, luk: 145,
    minAngle: 20, maxAngle: 65, crater: 56, price: 3500, currency: 'cupons',
    projColor: '#ef4444', trailColor: '#f97316', fxKey: 'fx_exp_rare', rareType: 'bullhead',
    powName: 'Fúria do Minotauro',
    desc: 'Oficial v2.3 (20°–65°, Dano 245). Cratera colossal para derrubar inimigos.'
  },

  // === ARMAS SUPER / WOW ===
  {
    id: 'sbombpack', templateId: '7015', name: 'SUPER Canhão (WOW)', tier: 'super',
    sprite: 'w_sbombpack', gameSprite: 'arm_game_Sbombpack', showSprite: 'arm_show_Sbombpack',
    damage: 225, atk: 275, def: 66, agi: 44, luk: 33,
    minAngle: 20, maxAngle: 50, crater: 48, price: 1500, currency: 'cupons',
    projColor: '#f97316', trailColor: '#fb923c', fxKey: 'fx_exp_normal',
    powName: 'Salva de Canhão',
    desc: 'Oficial (20°–50°, ATQ 275). Alto poder de ataque e escavação.'
  },
  {
    id: 'sbomb', templateId: '7016', name: 'SUPER Granada (WOW)', tier: 'super',
    sprite: 'w_sbomb', gameSprite: 'arm_game_Sbomb', showSprite: 'arm_show_Sbomb',
    damage: 220, atk: 44, def: 275, agi: 33, luk: 66,
    minAngle: 55, maxAngle: 70, crater: 46, price: 1450, currency: 'cupons',
    projColor: '#ef4444', trailColor: '#fca5a5', fxKey: 'fx_exp_normal',
    powName: 'Chuva de Granadas',
    desc: 'Oficial (55°–70°, DEF 275). Especialista em ângulo alto e defesa.'
  },
  {
    id: 'sdart', templateId: '7017', name: 'SUPER Estrela Ninja (WOW)', tier: 'super',
    sprite: 'w_sdart', gameSprite: 'arm_game_Sdart', showSprite: 'arm_show_Sdart',
    damage: 210, atk: 66, def: 33, agi: 275, luk: 44,
    minAngle: 15, maxAngle: 50, crater: 30, price: 1400, currency: 'cupons',
    projColor: '#94a3b8', trailColor: '#e2e8f0', fxKey: 'fx_exp_normal',
    powName: 'Lâminas Sombrias',
    desc: 'Oficial (15°–50°, AGI 275). Delay ultra baixo para turnos rápidos.'
  },
  {
    id: 'selectricbar', templateId: '7018', name: 'SUPER Trovão (WOW)', tier: 'super',
    sprite: 'w_selectricbar', gameSprite: 'arm_game_Selectricbar', showSprite: 'arm_show_Selectricbar',
    damage: 220, atk: 33, def: 44, agi: 66, luk: 275,
    minAngle: 25, maxAngle: 60, crater: 36, price: 1500, currency: 'cupons',
    projColor: '#38bdf8', trailColor: '#bae6fd', fxKey: 'fx_exp_pike',
    powName: 'Descarga Elétrica',
    desc: 'Oficial (25°–60°, SOR 275). Altíssima taxa de acertos críticos.'
  },
  {
    id: 'sbrick', templateId: '7019', name: 'SUPER Tijolo (WOW)', tier: 'super',
    sprite: 'w_sbrick', gameSprite: 'arm_game_Sbrick', showSprite: 'arm_show_Sbrick',
    damage: 220, atk: 198, def: 143, agi: 33, luk: 44,
    minAngle: 20, maxAngle: 65, crater: 45, price: 1400, currency: 'cupons',
    projColor: '#b45309', trailColor: '#fdba74', fxKey: 'fx_exp_normal',
    powName: 'Muralha Demolidora',
    desc: 'Oficial (20°–65°). Combinação brutal de ATQ 198 e DEF 143.'
  },
  {
    id: 'sfruit', templateId: '7020', name: 'SUPER Cesta de Frutas (WOW)', tier: 'super',
    sprite: 'w_sfruit', gameSprite: 'arm_game_Sfruit', showSprite: 'arm_show_Sfruit',
    damage: 210, atk: 44, def: 33, agi: 143, luk: 198,
    minAngle: 20, maxAngle: 50, crater: 36, price: 1350, currency: 'cupons',
    projColor: '#4ade80', trailColor: '#bbf7d0', fxKey: 'fx_exp_normal',
    powName: 'Explosão Tropical',
    desc: 'Oficial (20°–50°). Agilidade e sorte equilibradas.'
  },
  {
    id: 'sopsbox', templateId: '7021', name: 'SUPER Kit Médico (WOW)', tier: 'super',
    sprite: 'w_sopsbox', gameSprite: 'arm_game_SOPSbox', showSprite: 'arm_show_SOPSbox',
    damage: 210, atk: 143, def: 33, agi: 198, luk: 44,
    minAngle: 15, maxAngle: 45, crater: 34, price: 1350, currency: 'cupons',
    projColor: '#f8fafc', trailColor: '#f43f5e', fxKey: 'fx_exp_normal',
    powName: 'Intervenção Cirúrgica',
    desc: 'Oficial (15°–45°). Tiros rasantes e turnos velozes.'
  },
  {
    id: 'sclosestool', templateId: '7022', name: 'SUPER Desentupidor (WOW)', tier: 'super',
    sprite: 'w_sclosestool', gameSprite: 'arm_game_Sclosestool', showSprite: 'arm_show_Sclosestool',
    damage: 220, atk: 44, def: 198, agi: 33, luk: 143,
    minAngle: 20, maxAngle: 45, crater: 44, price: 1400, currency: 'cupons',
    projColor: '#a78bfa', trailColor: '#ddd6fe', fxKey: 'fx_exp_normal',
    powName: 'Sucção Máxima',
    desc: 'Oficial (20°–45°). Defesa pesada e excelente escavação.'
  },
  {
    id: 'stelevision', templateId: '7023', name: 'SUPER Televisão (WOW)', tier: 'super',
    sprite: 'w_stelevision', gameSprite: 'arm_game_Stelevision', showSprite: 'arm_show_Stelevision',
    damage: 220, atk: 104, def: 105, agi: 104, luk: 105,
    minAngle: 50, maxAngle: 70, crater: 40, price: 1450, currency: 'cupons',
    projColor: '#60a5fa', trailColor: '#93c5fd', fxKey: 'fx_exp_normal',
    powName: 'Alta Voltagem',
    desc: 'Oficial (50°–70°). Equilíbrio absoluto em todos os atributos.'
  },
  {
    id: 'goldgun', templateId: '7005', name: 'VIP AK-48 Dourada', tier: 'super',
    sprite: 'w_goldgun', gameSprite: 'arm_game_goldgun', showSprite: 'arm_show_goldgun',
    damage: 215, atk: 300, def: 55, agi: 20, luk: 15,
    minAngle: 20, maxAngle: 40, crater: 34, price: 1900, currency: 'cupons',
    projColor: '#fbbf24', trailColor: '#fef08a', fxKey: 'fx_exp_normal',
    powName: 'Rajada de Ouro',
    desc: 'Oficial (20°–40°, ATQ 300). O maior ataque base das armas clássicas.'
  },
  {
    id: 'queenbow', customNoTemplate: true, name: 'Arco da Rainha Formiga', tier: 'super',
    sprite: 'w_queenbow', gameSprite: 'arm_game_bow3', showSprite: 'arm_show_bow3',
    damage: 218, atk: 170, def: 130, agi: 185, luk: 170,
    minAngle: 25, maxAngle: 65, crater: 32, price: 1750, currency: 'cupons',
    projColor: '#c084fc', trailColor: '#e879f9', fxKey: 'fx_exp_rare',
    powName: 'Flecha Real',
    desc: 'Drop lendário da Rainha Formiga Daenerys.'
  },

  // === ARMAS VIP & CLÁSSICAS ===
  {
    id: 'vip_cannon', templateId: '7006', name: 'VIP Canhão', tier: 'vip',
    sprite: 'wp_bombpack', gameSprite: 'arm_game_bombpack', showSprite: 'arm_show_bombpack',
    damage: 205, atk: 250, def: 60, agi: 40, luk: 30,
    minAngle: 20, maxAngle: 50, crater: 44, price: 6500, currency: 'gold',
    projColor: '#fb923c', trailColor: '#fed7aa', fxKey: 'fx_exp_normal', powName: 'Disparo Pesado',
    desc: 'Oficial (20°–50°, ATQ 250).'
  },
  {
    id: 'vip_bomb', templateId: '7007', name: 'VIP Granada', tier: 'vip',
    sprite: 'w_bsh', gameSprite: 'arm_game_bomb', showSprite: 'arm_show_bomb',
    damage: 200, atk: 40, def: 250, agi: 30, luk: 60,
    minAngle: 55, maxAngle: 70, crater: 40, price: 6000, currency: 'gold',
    projColor: '#ef4444', trailColor: '#fecaca', fxKey: 'fx_exp_normal', powName: 'Detonação Alta',
    desc: 'Oficial (55°–70°, DEF 250).'
  },
  {
    id: 'vip_dart', templateId: '7008', name: 'VIP Estrela Ninja', tier: 'vip',
    sprite: 'wp_dart', gameSprite: 'arm_game_dart', showSprite: 'arm_show_dart',
    damage: 190, atk: 60, def: 30, agi: 250, luk: 40,
    minAngle: 15, maxAngle: 50, crater: 28, price: 5800, currency: 'gold',
    projColor: '#cbd5e1', trailColor: '#f1f5f9', fxKey: 'fx_exp_normal', powName: 'Estrela Relâmpago',
    desc: 'Oficial (15°–50°, AGI 250).'
  },
  {
    id: 'vip_thunder', templateId: '7009', name: 'VIP Trovão', tier: 'vip',
    sprite: 'wp_electric', gameSprite: 'arm_game_electricbar', showSprite: 'arm_show_electricbar',
    damage: 200, atk: 30, def: 40, agi: 60, luk: 250,
    minAngle: 25, maxAngle: 60, crater: 34, price: 6200, currency: 'gold',
    projColor: '#38bdf8', trailColor: '#7dd3fc', fxKey: 'fx_exp_pike', powName: 'Raio Crítico',
    desc: 'Oficial (25°–60°, SOR 250).'
  },
  {
    id: 'vip_brick', templateId: '7010', name: 'VIP Tijolo', tier: 'vip',
    sprite: 'wp_brick', gameSprite: 'arm_game_brick', showSprite: 'arm_show_brick',
    damage: 200, atk: 180, def: 130, agi: 30, luk: 40,
    minAngle: 20, maxAngle: 65, crater: 40, price: 5800, currency: 'gold',
    projColor: '#d97706', trailColor: '#fde68a', fxKey: 'fx_exp_normal', powName: 'Impacto Maciço',
    desc: 'Oficial (20°–65°).'
  },
  {
    id: 'vip_fruit', templateId: '7011', name: 'VIP Cesta de Frutas', tier: 'vip',
    sprite: 'wp_fruit', gameSprite: 'arm_game_fruit', showSprite: 'arm_show_fruit',
    damage: 195, atk: 40, def: 30, agi: 130, luk: 180,
    minAngle: 20, maxAngle: 50, crater: 34, price: 5500, currency: 'gold',
    projColor: '#22c55e', trailColor: '#86efac', fxKey: 'fx_exp_normal', powName: 'Salada Explosiva',
    desc: 'Oficial (20°–50°).'
  },
  {
    id: 'vip_medkit', templateId: '7012', name: 'VIP Kit Médico', tier: 'vip',
    sprite: 'wp_opsbox', gameSprite: 'arm_game_OPSbox', showSprite: 'arm_show_OPSbox',
    damage: 195, atk: 130, def: 30, agi: 180, luk: 40,
    minAngle: 15, maxAngle: 45, crater: 32, price: 5500, currency: 'gold',
    projColor: '#f43f5e', trailColor: '#fda4af', fxKey: 'fx_exp_normal', powName: 'Dose Letal',
    desc: 'Oficial (15°–45°).'
  },
  {
    id: 'ak48', templateId: '7003', name: 'VIP AK-48', tier: 'comum',
    sprite: 'w_gun', gameSprite: 'arm_game_gun', showSprite: 'arm_show_gun',
    damage: 185, atk: 100, def: 48, agi: 18, luk: 15,
    minAngle: 35, maxAngle: 60, crater: 32, price: 2500, currency: 'gold',
    projColor: '#facc15', trailColor: '#fef08a', fxKey: 'fx_exp_normal', powName: 'Fogo Pesado',
    desc: 'Oficial (35°–60°). Clássica AK-48.'
  },
  {
    id: 'bow', templateId: '7002', name: 'VIP Arco Clássico', tier: 'comum',
    sprite: 'w_bow', gameSprite: 'arm_game_bow', showSprite: 'arm_show_bow',
    damage: 175, atk: 100, def: 24, agi: 16, luk: 10,
    minAngle: 35, maxAngle: 65, crater: 28, price: 1500, currency: 'gold',
    projColor: '#a3e635', trailColor: '#d9f99d', fxKey: 'fx_exp_normal', powName: 'Flecha Precisa',
    desc: 'Oficial (35°–65°).'
  },
  {
    id: 'axe', templateId: '7001', name: 'VIP Machado de Pedra', tier: 'comum',
    sprite: 'w_axe', gameSprite: 'arm_game_axe', showSprite: 'arm_show_axe',
    damage: 175, atk: 16, def: 100, agi: 10, luk: 24,
    minAngle: 25, maxAngle: 60, crater: 34, price: 800, currency: 'gold',
    projColor: '#9ca3af', trailColor: '#e5e7eb', fxKey: 'fx_exp_normal', powName: 'Golpe Brutal',
    desc: 'Oficial (25°–60°). Arma inicial clássica.'
  }
];

// Sobrescreve os números de combate com os valores oficiais do template
for (const w of WEAPONS) {
  const t = w.templateId && OFFICIAL_WEAPONS[w.templateId];
  if (!t) continue;
  w.atk = Number(t.Attack);
  w.def = Number(t.Defence);
  w.agi = Number(t.Agility);
  w.luk = Number(t.Luck);
  w.minAngle = Number(t.Property5);
  w.maxAngle = Number(t.Property6);
  w.damage = Number(t.Property7);
  w.ballId = Number(t.Property1);     // bola do tiro normal
  w.ballPowId = Number(t.Property2);  // bola do tiro POW
}

export const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map(w => [w.id, w]));

// ============================================================================
// ITENS DE COMBATE — Custos REAIS de Energia (base 240) e Delay do DDTank v2.3
// ============================================================================
export const COMBAT_SLOTS = [
  { id: 'plus2',  key: '1', label: '+2',   icon: 'ic_plus2',  cost: 110, delay: 300, dmgMult: 0.90, shots: 2,  desc: '+2 Disparos (3 em sequência) • Energia 110 • Delay +300' },
  { id: 'plus1',  key: '2', label: '+1',   icon: 'ic_plus1',  cost: 85,  delay: 200, dmgMult: 0.95, shots: 1,  desc: '+1 Disparo (2 em sequência) • Energia 85 • Delay +200' },
  { id: 'triple', key: '3', label: '3x',   icon: 'ic_triple', cost: 110, delay: 250, dmgMult: 0.55, spread: 3, desc: 'Tridente (3 projéteis em leque) • Energia 110 • Delay +250' },
  { id: 'dmg50',  key: '4', label: '50%',  icon: 'ic_dmg50',  cost: 85,  delay: 180, dmgBonus: 0.50, desc: '+50% Dano neste turno • Energia 85 • Delay +180' },
  { id: 'dmg40',  key: '5', label: '40%',  icon: 'ic_dmg40',  cost: 80,  delay: 160, dmgBonus: 0.40, desc: '+40% Dano neste turno • Energia 80 • Delay +160' },
  { id: 'dmg30',  key: '6', label: '30%',  icon: 'ic_dmg30',  cost: 70,  delay: 140, dmgBonus: 0.30, desc: '+30% Dano neste turno • Energia 70 • Delay +140' },
  { id: 'dmg20',  key: '7', label: '20%',  icon: 'ic_dmg20',  cost: 55,  delay: 110, dmgBonus: 0.20, desc: '+20% Dano neste turno • Energia 55 • Delay +110' },
  { id: 'dmg10',  key: '8', label: '10%',  icon: 'ic_dmg10',  cost: 50,  delay: 80,  dmgBonus: 0.10, desc: '+10% Dano neste turno • Energia 50 • Delay +80' },
];

export const TOOL_SLOTS = [
  { id: 'fly',    key: 'F', label: 'Voar',   icon: 'ic_fly',    cost: 150, delay: 150, desc: 'Avião de Papel (Voar para o local do impacto) • Energia 150' },
  { id: 'ice',    key: 'Z', label: 'Gelo',   icon: 'ic_ice',    cost: 150, delay: 150, desc: 'Bola de Gelo (Congela alvo por 2 turnos) • Energia 150' },
  { id: 'heal',   key: 'X', label: 'Anjo',   icon: 'ic_heal',   cost: 150, delay: 200, desc: 'Anjo da Guarda (+HP imediato) • Energia 150' },
  { id: 'invis',  key: 'C', label: 'Invis',  icon: 'ic_invis',  cost: 100, delay: 120, desc: 'Invisibilidade (2 turnos oculto) • Energia 100' },
  { id: 'homing', key: 'V', label: 'Guia',   icon: 'ic_homing', cost: 120, delay: 140, desc: 'Tiro Teleguiado (busca o inimigo na queda) • Energia 120' },
  { id: 'atomic', key: 'E', label: 'Atom',   icon: 'ic_atomic', cost: 120, delay: 220, desc: 'Cratera Atômica (+85% raio de escavação) • Energia 120' },
  { id: 'wind',   key: 'R', label: 'Vento',  icon: 'ic_wind',   cost: 50,  delay: 60,  desc: 'Inverte direção do vento atual • Energia 50' },
];

// ============================================================================
// EQUIPAMENTOS CLÁSSICOS (Trajes, Asas, Anéis, Pulseiras, Secundárias)
// ============================================================================
export const AVATARS = [
  { id: 'avatar_1', name: 'Guerreiro Clássico', def: 18, agi: 15, hp: 160, price: 0, currency: 'gold' },
  { id: 'avatar_2', name: 'Atiradora Real',     def: 22, agi: 24, hp: 190, price: 1200, currency: 'gold' },
  { id: 'avatar_3', name: 'Ninja da Folha',     def: 20, agi: 36, hp: 200, price: 2400, currency: 'gold' },
  { id: 'avatar_4', name: 'Cavaleiro Dourado',  def: 38, agi: 18, hp: 260, price: 3200, currency: 'gold' },
  { id: 'avatar_5', name: 'Mago Arcano',        def: 26, agi: 30, hp: 230, price: 450, currency: 'cupons' },
  { id: 'avatar_6', name: 'Capitão Pirata',     def: 34, agi: 32, hp: 280, price: 650, currency: 'cupons' },
  { id: 'avatar_7', name: 'Príncipe das Chamas',def: 42, agi: 38, hp: 320, price: 900, currency: 'cupons' },
  { id: 'avatar_8', name: 'Lenda v2.3 Brasil',  def: 52, agi: 48, hp: 380, price: 1200, currency: 'cupons' },
];

export const WINGS = [
  { id: 'eq_wing_default', name: 'Sem Asa',            atk: 0,  def: 0,  agi: 0,  luk: 0,  price: 0,    currency: 'gold' },
  { id: 'eq_wing_wing002', name: 'Asas de Anjo',       atk: 12, def: 12, agi: 18, luk: 12, price: 2200, currency: 'gold' },
  { id: 'eq_wing_wing003', name: 'Asas do Demônio',    atk: 24, def: 16, agi: 22, luk: 18, price: 450,  currency: 'cupons' },
  { id: 'eq_wing_wing004', name: 'Asas de Borboleta',  atk: 18, def: 24, agi: 28, luk: 24, price: 580,  currency: 'cupons' },
  { id: 'eq_wing_wing005', name: 'Asas Douradas',      atk: 34, def: 30, agi: 34, luk: 30, price: 950,  currency: 'cupons' },
  { id: 'eq_wing_wing007', name: 'Asas do Dragão',     atk: 48, def: 42, agi: 45, luk: 40, price: 1450, currency: 'cupons' },
];

export const RINGS = [
  { id: 'eq_ring_default',  name: 'Anel Simples',        atk: 5,  def: 5,  agi: 5,  luk: 5,  price: 0,    currency: 'gold' },
  { id: 'eq_ring_ring1',    name: 'Anel de Bronze +1',   atk: 12, def: 10, agi: 10, luk: 12, price: 1500, currency: 'gold' },
  { id: 'eq_ring_ring3',    name: 'Anel de Prata +3',    atk: 22, def: 20, agi: 20, luk: 22, price: 4200, currency: 'gold' },
  { id: 'eq_ring_romantic', name: 'Anel Romântico +4',   atk: 38, def: 35, agi: 38, luk: 40, price: 780,  currency: 'cupons' },
  { id: 'eq_ring_eternal',  name: 'Anel Eternidade +5',  atk: 55, def: 50, agi: 55, luk: 60, price: 1400, currency: 'cupons' },
];

export const ARMLETS = [
  { id: 'eq_armlet_default', name: 'Pulseira Simples',    atk: 5,  def: 5,  agi: 5,  luk: 5,  price: 0,    currency: 'gold' },
  { id: 'eq_armlet_armlet1', name: 'Pulseira de Cobre',   atk: 12, def: 14, agi: 10, luk: 10, price: 1600, currency: 'gold' },
  { id: 'eq_armlet_armlet3', name: 'Pulseira de Titânio', atk: 24, def: 26, agi: 22, luk: 20, price: 4600, currency: 'gold' },
  { id: 'eq_armlet_armlet5', name: 'Pulseira Venus +5',   atk: 46, def: 46, agi: 44, luk: 44, price: 1100, currency: 'cupons' },
];

export const OFFHANDS = [
  { id: 'off_angel',  name: 'Verdadeiro Anjo da Guarda', heal: 340, def: 30, price: 0,    currency: 'gold',   desc: 'Restaura HP ao usar a tecla X em batalha.' },
  { id: 'off_shield', name: 'Escudo do Barão',           armor: 45, def: 65, price: 3200, currency: 'gold',   desc: 'Reduz dano recebido e concede +45 de Armadura.' },
];

// ============================================================================
// MAPAS OFICIAIS (Lê os 15 destaques + TODOS os 116 mapas de DDT_ORIGINAL_INDEX)
// ============================================================================
const FEATURED_MAPS = [
  { id: 'arena',   name: 'Arena de Combate Clássica', bgKey: 'map_arena',   foreKey: 'fore_arena',   tag: 'Clássico' },
  { id: 'classic', name: 'Planície DDTank v2.3',      bgKey: 'map_classic', foreKey: 'fore_classic', tag: 'Clássico' },
  { id: '1076',    name: 'Ponte Suspensa (1076)',     bgKey: 'map_1076',    foreKey: 'fore_1076',    tag: 'PvP' },
  { id: '1082',    name: 'Ilha Flutuante (1082)',     bgKey: 'map_1082',    foreKey: 'fore_1082',    tag: 'PvP' },
  { id: '1087',    name: 'Navio Pirata (1087)',       bgKey: 'map_1087',    foreKey: 'fore_1087',    tag: 'PvP' },
  { id: '1088',    name: 'Jardim do Dragão (1088)',   bgKey: 'map_1088',    foreKey: 'fore_1088',    tag: 'PvP' },
  { id: '1089',    name: 'Ruínas Antigas (1089)',     bgKey: 'map_1089',    foreKey: 'fore_1089',    tag: 'PvP' },
  { id: '1092',    name: 'Cânion de Pedra (1092)',    bgKey: 'map_1092',    foreKey: 'fore_1092',    tag: 'PvP' },
  { id: '1093',    name: 'Floresta Encantada (1093)', bgKey: 'map_1093',    foreKey: 'fore_1093',    tag: 'PvP' },
  { id: '1109',    name: 'Torre Relógio (1109)',      bgKey: 'map_1109',    foreKey: 'fore_1109',    tag: 'PvP' },
  { id: '1114',    name: 'Vale Gelado (1114)',        bgKey: 'map_1114',    foreKey: 'fore_1114',    tag: 'PvP' },
  { id: '1118',    name: 'Palco de Batalha (1118)',   bgKey: 'map_1118',    foreKey: 'fore_1118',    tag: 'PvP' },
  { id: '1120',    name: 'Templo do Fogo (1120)',     bgKey: 'map_1120',    foreKey: 'fore_1120',    tag: 'PvP' },
  { id: 'ant',     name: 'Formigueiro Real',          bgKey: 'map_ant',     foreKey: 'fore_ant',     tag: 'Expedição' },
  { id: 'castle',  name: 'Castelo Bugou',             bgKey: 'map_castle',  foreKey: 'fore_castle',  tag: 'Expedição' },
];

export function getAllMaps() {
  const list = [...FEATURED_MAPS];
  const seen = new Set(list.map(m => m.id));
  const extraIds = (window.DDT_ORIGINAL_INDEX && window.DDT_ORIGINAL_INDEX.maps) || [];
  const assets = window.DDT_ASSETS || {};
  for (const id of extraIds) {
    if (seen.has(id)) continue;
    const bgKey = `map_${id}`;
    const foreKey = `fore_${id}`;
    if (assets[bgKey] && assets[foreKey]) {
      list.push({
        id,
        name: `Mapa Oficial #${id}`,
        bgKey,
        foreKey,
        tag: 'Pack v2.3'
      });
      seen.add(id);
    }
  }
  return list;
}

// ============================================================================
// EXPEDIÇÕES / DOCAS (7 BOSSES ANIMADOS OFICIAIS)
// ============================================================================
export const EXPEDITIONS = [
  {
    id: 'ant_nest',
    name: 'Formigueiro (Normal)',
    difficulty: 'Fácil',
    mapId: 'ant',
    rewardGold: 1800, rewardCupons: 180, rewardMedals: 15, rewardXp: 320,
    dropHint: 'Pedra Fort. Nv.3 • Arco da Rainha',
    bosses: [
      { id: 'ant_worker', name: 'Formiga Operária', sprite: 'boss_ant_anim', frames: 4, hp: 1400, atk: 120, def: 60, agi: 75, crater: 30, skill: 'Mordida Ácida' },
      { id: 'ant_queen',  name: 'Rainha Daenerys',  sprite: 'boss_queen_anim', frames: 4, hp: 2300, atk: 155, def: 90, agi: 90, crater: 38, skill: 'Flecha Real (2x)' }
    ]
  },
  {
    id: 'bugou_castle',
    name: 'Castelo Bugou (Difícil)',
    difficulty: 'Médio',
    mapId: 'castle',
    rewardGold: 3200, rewardCupons: 320, rewardMedals: 30, rewardXp: 560,
    dropHint: 'Pedra Fort. Nv.4 • Símbolo dos Deuses',
    bosses: [
      { id: 'bugou_king', name: 'Rei Bugou',  sprite: 'boss_king',        frames: 1, hp: 2800, atk: 185, def: 115, agi: 95,  crater: 42, skill: 'Martelo Real' },
      { id: 'baroff',     name: 'Baroff',     sprite: 'boss_baroff_anim', frames: 4, hp: 3400, atk: 210, def: 130, agi: 110, crater: 46, skill: 'Tempestade Sombria' }
    ]
  },
  {
    id: 'cursed_tribe',
    name: 'Tribo Maldita (Heroico)',
    difficulty: 'Difícil',
    mapId: '1093',
    rewardGold: 4800, rewardCupons: 500, rewardMedals: 50, rewardXp: 820,
    dropHint: 'Pedra Fort. Nv.5 • Pérola de Ataque Nv.4',
    bosses: [
      { id: 'mathias', name: 'Xamã Mathias', sprite: 'boss_mathias_anim', frames: 4, hp: 4600, atk: 245, def: 155, agi: 125, crater: 44, skill: 'Lança Ritual (3x)' }
    ]
  },
  {
    id: 'demon_lair',
    name: 'Covil do Minotauro e Demônio',
    difficulty: 'Lendário',
    mapId: '1120',
    rewardGold: 7500, rewardCupons: 850, rewardMedals: 90, rewardXp: 1350,
    dropHint: 'Verdadeira Cabeça de Boi • Amuleto +25%',
    bosses: [
      { id: 'minotaur', name: 'Minotauro Furioso',   sprite: 'boss_minotaur_anim', frames: 4, hp: 4200, atk: 265, def: 170, agi: 115, crater: 54, skill: 'Investida Sísmica' },
      { id: 'demon',    name: 'Demônio das Chamas',  sprite: 'boss_demon_anim',    frames: 4, hp: 5400, atk: 295, def: 185, agi: 135, crater: 52, skill: 'Chuva Infernal (3x)' }
    ]
  }
];

export const QUESTS = [
  { id: 'q_first_win',  title: 'Primeira Vitória no Salão X1',      goal: 1,  stat: 'winsPvp',    gold: 1500, cupons: 200, xp: 200 },
  { id: 'q_forge_3',    title: 'Fortalecer Arma para +3 ou mais',   goal: 3,  stat: 'maxPlus',    gold: 2000, cupons: 250, xp: 260 },
  { id: 'q_pve_1',      title: 'Concluir 1 Expedição nas Docas',    goal: 1,  stat: 'winsPve',    gold: 2500, cupons: 350, xp: 350 },
  { id: 'q_shots_20',   title: 'Disparar 20 tiros em combate',      goal: 20, stat: 'totalShots', gold: 1800, cupons: 150, xp: 220 },
  { id: 'q_forge_10',   title: 'Atingir Aura Dourada (+10 na arma)',goal: 10, stat: 'maxPlus',    gold: 8000, cupons: 1200, xp: 900 },
];
