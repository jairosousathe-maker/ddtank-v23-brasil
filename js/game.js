(function() {
  'use strict';

  const ASSETS = window.DDT_ASSETS || {};
  const SAVE_KEY = 'ddtank_v23_br_authentic_v2';

  /* =========================================================
     1. WEB AUDIO SYNTHESIZER
     ========================================================= */
  const SFX = {
    ctx: null, muted: false, bgmAudio: null, bgmKey: null,
    playBgm(key) {
      if (!ASSETS || !ASSETS[key] || this.bgmKey === key) return;
      this.bgmKey = key;
      try {
        if (this.bgmAudio) { this.bgmAudio.pause(); this.bgmAudio = null; }
        const a = new Audio(ASSETS[key]);
        a.loop = true; a.volume = 0.28;
        this.bgmAudio = a;
        if (!this.muted) a.play().catch(() => {});
      } catch (e) {}
    },
    syncMute() {
      if (this.bgmAudio) {
        if (this.muted) this.bgmAudio.pause();
        else this.bgmAudio.play().catch(() => {});
      }
    },
    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },
    playMp3(key, vol = 0.45) {
      if (this.muted || !ASSETS || !ASSETS[key]) return false;
      try {
        const a = new Audio(ASSETS[key]);
        a.volume = vol;
        const p = a.play();
        if (p && p.catch) p.catch(() => {});
        return true;
      } catch (e) { return false; }
    },
    tone(freq, dur, type = 'sine', vol = 0.13, slideTo = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + dur);
    },
    noise(dur, vol = 0.18, filterFreq = 750) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
      const gain = this.ctx.createGain(); gain.gain.value = vol;
      src.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination);
      src.start();
    },
    click() { if (!this.playMp3('sfx_click', 0.4)) this.tone(640, 0.055, 'triangle', 0.08, 900); },
    shoot(rare) {
      if (this.playMp3('sfx_shoot', 0.45)) return;
      if (rare) { this.tone(480, 0.22, 'sawtooth', 0.13, 130); this.tone(920, 0.18, 'triangle', 0.1, 280); }
      else { this.tone(360, 0.17, 'square', 0.1, 110); }
    },
    explode(big) {
      if (this.playMp3('sfx_explode', big ? 0.65 : 0.45)) return;
      this.noise(big ? 0.55 : 0.32, big ? 0.28 : 0.18, big ? 450 : 750);
      this.tone(big ? 105 : 145, big ? 0.4 : 0.24, 'sawtooth', big ? 0.18 : 0.12, 30);
    },
    pow() {
      if (this.playMp3('sfx_pow', 0.62)) return;
      this.tone(240, 0.16, 'sawtooth', 0.14, 480);
      setTimeout(() => this.tone(480, 0.22, 'sawtooth', 0.15, 960), 110);
      setTimeout(() => this.tone(720, 0.36, 'triangle', 0.16, 1440), 230);
    },
    heal() { this.tone(523, 0.12, 'sine', 0.12, 659); setTimeout(() => this.tone(659, 0.18, 'sine', 0.12, 784), 90); },
    ice() { this.tone(1100, 0.24, 'triangle', 0.12, 1760); },
    forgeOk() {
      if (this.playMp3('sfx_forge_ok', 0.55)) return; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.13), i * 80)); },
    forgeFail() {
      if (this.playMp3('sfx_forge_fail', 0.5)) return; this.tone(240, 0.2, 'sawtooth', 0.13, 140); setTimeout(() => this.tone(140, 0.3, 'sawtooth', 0.13, 80), 160); },
    victory() { [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.14), i * 95)); },
    defeat() { [330, 294, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.26, 'sawtooth', 0.11), i * 130)); }
  };

  /* =========================================================
     2. 24 OFFICIAL DDTANK v2.3 WEAPONS (EXACT TemplateAlllist.xml STATS!)
     ========================================================= */
  const WEAPONS = [
    // === 3 ARMAS RARAS LENDÁRIAS ===
    {
      id: 'boomerang', name: 'Verdadeiro Bumerangue do Amor', tier: 'rara',
      sprite: 'w_boomerang', damage: 242, atk: 145, def: 25, agi: 145, luk: 145,
      minAngle: 15, maxAngle: 50, crater: 38, price: 3200, currency: 'cupons',
      projColor: '#fde047', trailColor: '#f472b6', rareType: 'boomerang',
      desc: 'Oficial v2.3 (15°–50°, Dano 242). Voo aerodinâmico giratório, +25% crítico e POW Tempestade do Amor (3 bumerangues gigantes).'
    },
    {
      id: 'pike', name: 'Verdadeira Lança da Antiguidade', tier: 'rara',
      sprite: 'w_pike', damage: 242, atk: 165, def: 135, agi: 145, luk: 145,
      minAngle: 15, maxAngle: 50, crater: 40, price: 3200, currency: 'cupons',
      projColor: '#38bdf8', trailColor: '#06b6d4', rareType: 'pike',
      desc: 'Oficial v2.3 (15°–50°, Dano 242). Ignora 25% da armadura em todo disparo e POW Chuva de Lanças Trovejantes.'
    },
    {
      id: 'bullhead', name: 'Verdadeira Cabeça de Boi', tier: 'rara',
      sprite: 'w_bullhead', damage: 245, atk: 205, def: 185, agi: 95, luk: 145,
      minAngle: 20, maxAngle: 65, crater: 58, price: 3500, currency: 'cupons',
      projColor: '#ef4444', trailColor: '#f97316', rareType: 'bullhead',
      desc: 'Oficial v2.3 (20°–65°, Dano 245). Cratera colossal para derrubar inimigos no abismo e POW Fúria do Minotauro (+40% dano).'
    },

    // === 11 ARMAS SUPER / WOW (EXACT TemplateAlllist.xml IDs 7015-7023 + Especiais) ===
    {
      id: 'sbombpack', name: 'SUPER Canhão (WOW)', tier: 'super',
      sprite: 'w_sbombpack', damage: 225, atk: 275, def: 66, agi: 44, luk: 33,
      minAngle: 20, maxAngle: 50, crater: 48, price: 1500, currency: 'cupons',
      projColor: '#f97316', trailColor: '#fb923c', desc: 'Oficial (20°–50°, ATQ 275). Alto poder de ataque e escavação.'
    },
    {
      id: 'sbomb', name: 'SUPER Granada (WOW)', tier: 'super',
      sprite: 'w_sbomb', damage: 220, atk: 44, def: 275, agi: 33, luk: 66,
      minAngle: 55, maxAngle: 70, crater: 46, price: 1450, currency: 'cupons',
      projColor: '#ef4444', trailColor: '#fca5a5', desc: 'Oficial (55°–70°, DEF 275). Especialista em ângulo alto e defesa.'
    },
    {
      id: 'sdart', name: 'SUPER Estrela Ninja (WOW)', tier: 'super',
      sprite: 'w_sdart', damage: 210, atk: 66, def: 33, agi: 275, luk: 44,
      minAngle: 15, maxAngle: 50, crater: 30, price: 1400, currency: 'cupons',
      projColor: '#94a3b8', trailColor: '#e2e8f0', desc: 'Oficial (15°–50°, AGI 275). Turnos super rápidos.'
    },
    {
      id: 'selectricbar', name: 'SUPER Trovão (WOW)', tier: 'super',
      sprite: 'w_selectricbar', damage: 220, atk: 33, def: 44, agi: 66, luk: 275,
      minAngle: 25, maxAngle: 60, crater: 36, price: 1500, currency: 'cupons',
      projColor: '#38bdf8', trailColor: '#bae6fd', desc: 'Oficial (25°–60°, SOR 275). Máquina de golpes críticos.'
    },
    {
      id: 'sbrick', name: 'SUPER Tijolo (WOW)', tier: 'super',
      sprite: 'w_sbrick', damage: 220, atk: 198, def: 143, agi: 33, luk: 44,
      minAngle: 20, maxAngle: 65, crater: 45, price: 1400, currency: 'cupons',
      projColor: '#b45309', trailColor: '#fdba74', desc: 'Oficial (20°–65°). Combinação brutal de ATQ 198 e DEF 143.'
    },
    {
      id: 'sfruit', name: 'SUPER Cesta de Frutas (WOW)', tier: 'super',
      sprite: 'w_sfruit', damage: 210, atk: 44, def: 33, agi: 143, luk: 198,
      minAngle: 20, maxAngle: 50, crater: 36, price: 1350, currency: 'cupons',
      projColor: '#4ade80', trailColor: '#bbf7d0', desc: 'Oficial (20°–50°). Agilidade e sorte altíssimas.'
    },
    {
      id: 'sopsbox', name: 'SUPER Kit Médico (WOW)', tier: 'super',
      sprite: 'w_sopsbox', damage: 210, atk: 143, def: 33, agi: 198, luk: 44,
      minAngle: 15, maxAngle: 45, crater: 34, price: 1350, currency: 'cupons',
      projColor: '#f8fafc', trailColor: '#f43f5e', desc: 'Oficial (15°–45°). Tiros rasantes velozes.'
    },
    {
      id: 'sclosestool', name: 'SUPER Desentupidor (WOW)', tier: 'super',
      sprite: 'w_sclosestool', damage: 220, atk: 44, def: 198, agi: 33, luk: 143,
      minAngle: 20, maxAngle: 45, crater: 44, price: 1400, currency: 'cupons',
      projColor: '#a78bfa', trailColor: '#ddd6fe', desc: 'Oficial (20°–45°). Defesa pesada e ótimo buraco.'
    },
    {
      id: 'stelevision', name: 'SUPER Televisão (WOW)', tier: 'super',
      sprite: 'w_stelevision', damage: 220, atk: 104, def: 105, agi: 104, luk: 105,
      minAngle: 50, maxAngle: 70, crater: 40, price: 1450, currency: 'cupons',
      projColor: '#60a5fa', trailColor: '#93c5fd', desc: 'Oficial (50°–70°). Equilíbrio perfeito em todos os atributos.'
    },
    {
      id: 'goldgun', name: 'VIP AK-48 Dourada', tier: 'super',
      sprite: 'w_goldgun', damage: 215, atk: 300, def: 55, agi: 20, luk: 15,
      minAngle: 20, maxAngle: 40, crater: 34, price: 1900, currency: 'cupons',
      projColor: '#fbbf24', trailColor: '#fef08a', desc: 'Oficial (20°–40°, ATQ 300). O maior ataque base das clássicas.'
    },
    {
      id: 'queenbow', name: 'Arco da Rainha Formiga', tier: 'super',
      sprite: 'w_queenbow', damage: 218, atk: 170, def: 130, agi: 185, luk: 170,
      minAngle: 25, maxAngle: 65, crater: 32, price: 1750, currency: 'cupons',
      projColor: '#c084fc', trailColor: '#e879f9', desc: 'Drop clássico da Rainha Formiga Daenerys.'
    },

    // === 10 ARMAS VIP & CLÁSSICAS (EXACT TemplateAlllist.xml IDs 7001-7014) ===
    {
      id: 'vip_cannon', name: 'VIP Canhão', tier: 'vip',
      sprite: 'w_sbombpack', damage: 205, atk: 250, def: 60, agi: 40, luk: 30,
      minAngle: 20, maxAngle: 50, crater: 44, price: 6500, currency: 'gold',
      projColor: '#fb923c', trailColor: '#fed7aa', desc: 'Oficial (20°–50°, ATQ 250).'
    },
    {
      id: 'vip_bomb', name: 'VIP Granada', tier: 'vip',
      sprite: 'w_bsh', damage: 200, atk: 40, def: 250, agi: 30, luk: 60,
      minAngle: 55, maxAngle: 70, crater: 40, price: 6000, currency: 'gold',
      projColor: '#ef4444', trailColor: '#fecaca', desc: 'Oficial (55°–70°, DEF 250).'
    },
    {
      id: 'vip_dart', name: 'VIP Estrela Ninja', tier: 'vip',
      sprite: 'w_sdart', damage: 190, atk: 60, def: 30, agi: 250, luk: 40,
      minAngle: 15, maxAngle: 50, crater: 28, price: 5800, currency: 'gold',
      projColor: '#cbd5e1', trailColor: '#f1f5f9', desc: 'Oficial (15°–50°, AGI 250).'
    },
    {
      id: 'vip_thunder', name: 'VIP Trovão', tier: 'vip',
      sprite: 'w_selectricbar', damage: 200, atk: 30, def: 40, agi: 60, luk: 250,
      minAngle: 25, maxAngle: 60, crater: 34, price: 6200, currency: 'gold',
      projColor: '#38bdf8', trailColor: '#7dd3fc', desc: 'Oficial (25°–60°, SOR 250).'
    },
    {
      id: 'vip_brick', name: 'VIP Tijolo', tier: 'vip',
      sprite: 'w_sbrick', damage: 200, atk: 180, def: 130, agi: 30, luk: 40,
      minAngle: 20, maxAngle: 65, crater: 40, price: 5800, currency: 'gold',
      projColor: '#d97706', trailColor: '#fde68a', desc: 'Oficial (20°–65°).'
    },
    {
      id: 'vip_fruit', name: 'VIP Cesta de Frutas', tier: 'vip',
      sprite: 'w_sfruit', damage: 195, atk: 40, def: 30, agi: 130, luk: 180,
      minAngle: 20, maxAngle: 50, crater: 34, price: 5500, currency: 'gold',
      projColor: '#22c55e', trailColor: '#86efac', desc: 'Oficial (20°–50°).'
    },
    {
      id: 'vip_medkit', name: 'VIP Kit Médico', tier: 'vip',
      sprite: 'w_sopsbox', damage: 195, atk: 130, def: 30, agi: 180, luk: 40,
      minAngle: 15, maxAngle: 45, crater: 32, price: 5500, currency: 'gold',
      projColor: '#f43f5e', trailColor: '#fda4af', desc: 'Oficial (15°–45°).'
    },
    {
      id: 'ak48', name: 'VIP AK-48', tier: 'comum',
      sprite: 'w_gun', damage: 185, atk: 100, def: 48, agi: 18, luk: 15,
      minAngle: 35, maxAngle: 60, crater: 32, price: 2500, currency: 'gold',
      projColor: '#facc15', trailColor: '#fef08a', desc: 'Oficial (35°–60°). Clássica AK-48.'
    },
    {
      id: 'bow', name: 'VIP Arco Clássico', tier: 'comum',
      sprite: 'w_bow', damage: 175, atk: 100, def: 24, agi: 16, luk: 10,
      minAngle: 35, maxAngle: 65, crater: 28, price: 1500, currency: 'gold',
      projColor: '#a3e635', trailColor: '#d9f99d', desc: 'Oficial (35°–65°).'
    },
    {
      id: 'axe', name: 'VIP Machado de Pedra', tier: 'comum',
      sprite: 'w_axe', damage: 175, atk: 16, def: 100, agi: 10, luk: 24,
      minAngle: 25, maxAngle: 60, crater: 34, price: 800, currency: 'gold',
      projColor: '#9ca3af', trailColor: '#e5e7eb', desc: 'Oficial (25°–60°). Arma inicial.'
    }
  ];
  const WEAPON_BY_ID = Object.fromEntries(WEAPONS.map(w => [w.id, w]));

  /* =========================================================
     3. 12 COMBAT ITEMS + POW
     ========================================================= */
  // EXACT TemplateAlllist.xml Category 10 (Property4 = Energy Cost)
  const COMBAT_ITEMS = [
    { id: 'plus2', key: '1', label: '+2', icon: 'ic_plus2', cost: 110, desc: '+2 Disparos (3x sequência) — 110⚡' },
    { id: 'plus1', key: '2', label: '+1', icon: 'ic_plus1', cost: 110, desc: '+1 Disparo (2x sequência) — 110⚡' },
    { id: 'triple', key: '3', label: 'Triplo', icon: 'ic_triple', cost: 110, desc: '3 projéteis simultâneos — 110⚡' },
    { id: 'dmg50', key: '4', label: '+50%', icon: 'ic_dmg50', cost: 85, desc: 'Dano +50% — 85⚡' },
    { id: 'dmg40', key: '5', label: '+40%', icon: 'ic_dmg40', cost: 80, desc: 'Dano +40% — 80⚡' },
    { id: 'dmg30', key: '6', label: '+30%', icon: 'ic_dmg30', cost: 70, desc: 'Dano +30% — 70⚡' },
    { id: 'dmg20', key: 'Q', label: '+20%', icon: 'ic_dmg20', cost: 55, desc: 'Dano +20% — 55⚡' },
    { id: 'dmg10', key: 'E', label: '+10%', icon: 'ic_dmg10', cost: 50, desc: 'Dano +10% — 50⚡' },
    { id: 'fly', key: '7', label: 'Voo', icon: 'ic_fly', cost: 150, desc: 'Teleporta para o impacto — 150⚡' },
    { id: 'ice', key: '8', label: 'Gelo', icon: 'ic_ice', cost: 150, desc: 'Congela alvo (2 turnos) — 150⚡' },
    { id: 'heal', key: '9', label: 'Cura', icon: 'ic_heal', cost: 150, instant: true, desc: '+500 HP imediato — 150⚡' },
    { id: 'invis', key: '0', label: 'Invis.', icon: 'ic_invis', cost: 50, instant: true, desc: 'Invisível por 3 turnos — 50⚡' },
    { id: 'homing', key: 'Z', label: 'Guia', icon: 'ic_homing', cost: 120, desc: 'Teleguiado no alvo — 120⚡' },
    { id: 'pierce', key: 'X', label: 'Perfur.', icon: 'ic_pierce', cost: 55, desc: 'Ignora 100% da armadura — 55⚡' },
    { id: 'windchg', key: 'C', label: 'Vento', icon: 'ic_wind', cost: 50, instant: true, desc: 'Altera direção/força do vento agora — 50⚡' },
    { id: 'fury', key: 'V', label: 'Fúria', icon: 'ic_fury', cost: 120, instant: true, desc: '+100 Dander (Fúria) imediato — 120⚡' },
    { id: 'nocrater', key: 'N', label: 'S/Bur.', icon: 'ic_nocrater', cost: 50, desc: 'Não cava cratera neste tiro — 50⚡' },
    { id: 'atomic', key: 'M', label: 'Atôm.', icon: 'ic_atomic', cost: 110, desc: 'Bomba Atômica (cratera 2.2x) — 110⚡' }
  ];

  // Official 3-frame DDTank v2.3 Avatars (show.png from Resource/image/equip)
  const AVATARS = [
    { id: 'avatar_3', name: 'Capitão Pirata (v2.3)' },
    { id: 'avatar_1', name: 'Princesa Oriental (v2.3)' },
    { id: 'avatar_2', name: 'Ninja Yoruichi (v2.3)' },
    { id: 'avatar_4', name: 'Guerreiro Real (v2.3)' },
    { id: 'avatar_5', name: 'Atirador Clássico (v2.3)' },
    { id: 'avatar_6', name: 'Traje Especial #1 (v2.3)' },
    { id: 'avatar_7', name: 'Traje Especial #2 (v2.3)' },
    { id: 'avatar_8', name: 'Traje Especial #3 (v2.3)' }
  ];
  const BOSS_QUOTES = {
    queen: ['"A colônia vai devorar vocês!"', '"Sintam o veneno da Rainha Formiga!"', '"Guardas, protejam o ninho!"'],
    baroff: ['"Nenhum humano passa por Baroff!"', '"Machadada do Reino Bugu!"'],
    mathias: ['"Comandante Mathias na mira!"', '"Vocês não sobreviverão ao 65°!"'],
    king: ['"Sentirão a fúria do Rei Bugu Niluo!"', '"Ajoelhem-se diante do trono Bugu!"'],
    minotaur: ['"RAAARGH! O Minotauro vai esmagar tudo!"', '"Chifrada sísmica no terreno!"'],
    demon: ['"Ajoelhem-se perante o Lorde Demônio!"', '"As chamas do Castelo Sombrio consomem vocês!"']
  };

  // EXACT TemplateAlllist.xml Category 17 (Deputy / Secondary Weapons)
  const OFFHANDS = [
    { id: 'angel1', name: 'Anjo da Bênção', kind: 'heal', val: 500, cost: 110, icon: '👼', sprite: 'off_angel', price: 800, curr: 'cupons', desc: 'Oficial Cat 17 (17001): Recupera +500 HP em combate (110⚡, recarga 2T).' },
    { id: 'angel2', name: 'VIP Anjo Dourado', kind: 'heal', val: 700, cost: 110, icon: '✨', sprite: 'off_angel', price: 1800, curr: 'cupons', desc: 'Oficial Cat 17 (17002): Recupera +700 HP em combate (110⚡, recarga 2T).' },
    { id: 'shield1', name: 'Escudo de Galinha', kind: 'shield', val: 50, cost: 110, icon: '🛡', sprite: 'off_shield', price: 900, curr: 'cupons', desc: 'Oficial Cat 17 (17003): +50 Armadura por 2 turnos (110⚡).' },
    { id: 'shield2', name: 'Escudo Bolobala', kind: 'shield', val: 80, cost: 110, icon: '🔰', sprite: 'off_shield', price: 1900, curr: 'cupons', desc: 'Oficial Cat 17 (17004): +80 Armadura por 2 turnos (110⚡).' }
  ];
  const OFFHAND_BY_ID = Object.fromEntries(OFFHANDS.map(o => [o.id, o]));

  /* =========================================================
     4. REAL MAPS & CLASSIC INSTANCES
     ========================================================= */
  const INSTANCES = [
    {
      id: 'training', name: 'Treinamento de Recruta', mapId: 'classic',
      desc: 'Treino oficial contra Recruta e Sargento Bugu no terreno clássico 1011.',
      recFC: 800,
      stages: [{
        title: 'Campo de Recruta (Mapa 1011)',
        enemies: [
          { name: 'Recruta Bugu', hp: 520, atk: 55, def: 30, color: '#22c55e', size: 22, role: 'bugu' },
          { name: 'Sargento Bugu', hp: 820, atk: 78, def: 45, color: '#16a34a', size: 27, role: 'boss', bossSkill: 'baroff' }
        ]
      }],
      rewards: { gold: 900, cupons: 180, medals: 2, xp: 180, rareDrop: null }
    },
    {
      id: 'anthill', name: 'Formigueiro (Rainha Formiga)', mapId: '1120',
      desc: 'Mapa oficial 1120 (Galeria do Formigueiro)! Derrote a colônia e a Rainha Formiga Daenerys.',
      recFC: 1800,
      stages: [
        {
          title: 'Estágio 1 — Túnel das Formigas',
          enemies: [
            { name: 'Formiga Operária', hp: 780, atk: 90, def: 50, color: '#d97706', size: 22, role: 'ant' },
            { name: 'Formiga Soldado', hp: 980, atk: 110, def: 65, color: '#b45309', size: 25, role: 'ant' }
          ]
        },
        {
          title: 'Estágio 2 — Rainha Formiga Daenerys',
          enemies: [
            { name: 'Guarda Real', hp: 860, atk: 105, def: 65, color: '#ea580c', size: 23, role: 'ant' },
            { name: 'Rainha Formiga Daenerys', hp: 2200, atk: 155, def: 95, color: '#c026d3', size: 35, role: 'boss', bossSkill: 'queen' }
          ]
        }
      ],
      rewards: { gold: 2200, cupons: 450, medals: 5, xp: 420, rareDrop: 'boomerang' }
    },
    {
      id: 'bugu', name: 'Reino Bugu (Mathias & Rei Bugu)', mapId: 'arena',
      desc: 'Mapa oficial 1052! Vença Baroff, Comandante Mathias e Rei Bugu Niluo!',
      recFC: 3200,
      stages: [
        {
          title: 'Estágio 1 — Baroff',
          enemies: [
            { name: 'Arqueiro Bugu', hp: 1100, atk: 130, def: 75, color: '#10b981', size: 23, role: 'bugu' },
            { name: 'Baroff', hp: 2100, atk: 165, def: 110, color: '#059669', size: 31, role: 'boss', bossSkill: 'baroff' }
          ]
        },
        {
          title: 'Estágio 2 — Comandante Mathias',
          enemies: [{ name: 'Comandante Mathias', hp: 2800, atk: 195, def: 130, color: '#eab308', size: 33, role: 'boss', bossSkill: 'mathias' }]
        },
        {
          title: 'Estágio 3 — Rei Bugu Niluo',
          enemies: [{ name: 'Rei Bugu Niluo', hp: 3800, atk: 230, def: 155, color: '#f59e0b', size: 38, role: 'boss', bossSkill: 'king' }]
        }
      ],
      rewards: { gold: 4200, cupons: 820, medals: 10, xp: 850, rareDrop: 'pike' }
    },
    {
      id: 'castle', name: 'Castelo Sombrio (Minotauro & Lorde Demônio)', mapId: '1088',
      desc: 'Mapa oficial 1088 (Castelo do Demônio)! Encare o Minotauro Furioso e o Lorde Demônio!',
      recFC: 5200,
      stages: [
        {
          title: 'Estágio 1 — Minotauro Furioso',
          enemies: [{ name: 'Minotauro Furioso', hp: 3900, atk: 255, def: 175, color: '#dc2626', size: 37, role: 'boss', bossSkill: 'minotaur' }]
        },
        {
          title: 'Estágio 2 — Lorde Demônio',
          enemies: [{ name: 'Lorde Demônio', hp: 5400, atk: 310, def: 210, color: '#7e22ce', size: 40, role: 'boss', bossSkill: 'demon' }]
        }
      ],
      rewards: { gold: 6800, cupons: 1400, medals: 16, xp: 1400, rareDrop: 'bullhead' }
    }
  ];

  const DIFFICULTIES = [
    { id: 'facil', name: 'Fácil', mult: 0.75, rewMult: 0.85 },
    { id: 'normal', name: 'Normal', mult: 1.0, rewMult: 1.0 },
    { id: 'dificil', name: 'Difícil', mult: 1.45, rewMult: 1.5 },
    { id: 'heroico', name: 'Heroico', mult: 2.0, rewMult: 2.2 }
  ];

  const ARENA_MAPS = [
    { id: 'arena', name: 'Bosque Bugu (1052)', mapId: 'arena' },
    { id: 'classic', name: 'Árvores Sombrias (1011)', mapId: 'classic' },
    { id: '1082', name: 'Ponte do Céu (1082)', mapId: '1082' },
    { id: '1087', name: 'Ponte Arco-Íris (1087)', mapId: '1087' },
    { id: '1118', name: 'Cidade do Céu (1118)', mapId: '1118' },
    { id: '1120', name: 'Formigueiro Real (1120)', mapId: '1120' },
    { id: '1088', name: 'Castelo do Demônio (1088)', mapId: '1088' },
    { id: 'ant', name: 'Vila das Formigas (1072)', mapId: 'ant' },
    { id: 'castle', name: 'Noite de Natal (1078)', mapId: 'castle' },
    { id: '1114', name: 'Navio Pirata (1114)', mapId: '1114' },
    { id: '1109', name: 'Roda Gigante (1109)', mapId: '1109' },
    { id: '1093', name: 'Trem Expresso (1093)', mapId: '1093' },
    { id: '1089', name: 'Baía Ensolarada (1089)', mapId: '1089' },
    { id: '1092', name: 'Fundo do Mar (1092)', mapId: '1092' },
    { id: '1076', name: 'Palácio Real (1076)', mapId: '1076' }
  ];

  /* =========================================================
     5. PLAYER STATE & LOCALSTORAGE
     ========================================================= */
  function createWeaponInstance(weaponId, level = 0) {
    return {
      uid: 'w_' + Math.random().toString(36).slice(2, 9),
      weaponId, level,
      comp: { atk: 0, def: 0, agi: 0, luk: 0 },
      holes: [null, null, null, null] // OpenHole: +3 (Ataque), +6 (Atributo), +9 (Defesa), +12 (Livre/Atributo)
    };
  }
  function getOpenHoleCount(level) {
    return Math.min(4, Math.floor((level || 0) / 3));
  }
  function getWeaponEvoTier(level) {
    if (level >= 12) return 2; // +12 Mítica (StrengthenGoodsInfo)
    if (level >= 10) return 1; // +10 Dourada (StrengthenGoodsInfo)
    return 0;
  }
  function getWeaponDisplayName(base, level) {
    const evo = getWeaponEvoTier(level);
    const prefix = evo === 2 ? '👑 ' : evo === 1 ? '★ ' : '';
    return `${prefix}${base.name}${level > 0 ? ' +' + level : ''}`;
  }

  // Exact TemplateAlllist.xml Cat 11 (Property1=31) Pearls
  const PEARLS_DB = [
    { id: 'p_heavy', type: 'atk', icon: '🔴', name: 'Pérola Ataque — Dano Pesado Nv.2', desc: '14% de chance de +140 de dano extra no impacto.', proc: 'heavy', chance: 0.14, val: 140, price: 320, curr: 'cupons' },
    { id: 'p_vamp', type: 'atk', icon: '🩸', name: 'Pérola Ataque — Vampiro Nv.2', desc: '15% de chance de drenar 18% do dano causado como HP.', proc: 'vamp', chance: 0.15, val: 0.18, price: 380, curr: 'cupons' },
    { id: 'p_pierce', type: 'atk', icon: '🗡️', name: 'Pérola Ataque — Perfurar Nv.2', desc: '12% de chance de ignorar 100% da armadura no tiro.', proc: 'pierce', chance: 0.12, val: 1, price: 400, curr: 'cupons' },
    { id: 'p_crit', type: 'atk', icon: '⚡', name: 'Pérola Ataque — Crítico Letal Nv.2', desc: '12% de chance de garantir golpe Crítico no impacto.', proc: 'crit', chance: 0.12, val: 1, price: 360, curr: 'cupons' },
    { id: 'p_burn', type: 'atk', icon: '🔥', name: 'Pérola Ataque — Queimadura Nv.2', desc: '14% de chance de causar +180 de dano ígneo.', proc: 'burn', chance: 0.14, val: 180, price: 340, curr: 'cupons' },
    { id: 'p_ice', type: 'atk', icon: '❄️', name: 'Pérola Ataque — Gelo Arcano Nv.1', desc: '8% de chance de congelar o alvo por 1 turno.', proc: 'ice', chance: 0.08, val: 1, price: 420, curr: 'cupons' },
    { id: 'p_stone', type: 'def', icon: '🛡️', name: 'Pérola Defesa — Pele de Pedra Nv.2', desc: '18% de chance de reduzir o dano recebido em 25%.', proc: 'stone', chance: 0.18, val: 0.25, price: 300, curr: 'cupons' },
    { id: 'p_absorb', type: 'def', icon: '💠', name: 'Pérola Defesa — Absorção Nv.2', desc: '12% de chance de absorver o golpe e curar 50% do dano.', proc: 'absorb', chance: 0.12, val: 0.5, price: 420, curr: 'cupons' },
    { id: 'p_recover', type: 'def', icon: '💚', name: 'Pérola Defesa — Recuperação Nv.2', desc: '16% de chance de restaurar +180 HP ao sofrer dano.', proc: 'recover', chance: 0.16, val: 180, price: 320, curr: 'cupons' },
    { id: 'p_attr_atk', type: 'attr', icon: '🟡', name: 'Pérola Atributo — Ataque Nv.3', desc: '+32 ATQ permanente na arma.', stat: 'atk', val: 32, price: 1400, curr: 'gold' },
    { id: 'p_attr_def', type: 'attr', icon: '🟢', name: 'Pérola Atributo — Defesa Nv.3', desc: '+32 DEF permanente na arma.', stat: 'def', val: 32, price: 1400, curr: 'gold' },
    { id: 'p_attr_agi', type: 'attr', icon: '🔵', name: 'Pérola Atributo — Agilidade Nv.3', desc: '+32 AGI permanente na arma.', stat: 'agi', val: 32, price: 1400, curr: 'gold' },
    { id: 'p_attr_luk', type: 'attr', icon: '🟠', name: 'Pérola Atributo — Sorte Nv.3', desc: '+32 SOR permanente na arma.', stat: 'luk', val: 32, price: 1400, curr: 'gold' },
    { id: 'p_attr_dmg', type: 'attr', icon: '💎', name: 'Pérola Atributo — Dano Nv.3', desc: '+18 Dano permanente na arma.', stat: 'damage', val: 18, price: 280, curr: 'cupons' }
  ];
  const PEARL_BY_ID = Object.fromEntries(PEARLS_DB.map(p => [p.id, p]));
  const HOLE_SPECS = [
    { idx: 0, reqLvl: 3, accept: 'atk', label: 'Ataque (+3)' },
    { idx: 1, reqLvl: 6, accept: 'attr', label: 'Atributo (+6)' },
    { idx: 2, reqLvl: 9, accept: 'def', label: 'Defesa (+9)' },
    { idx: 3, reqLvl: 12, accept: 'any', label: 'Mítico (+12)' }
  ];

  // Exact TemplateAlllist.xml Cat 8 (Pulseiras) & Cat 9 (Anéis) +0 to +5 Fusion Progression
  // Official multiplier curve from 9002..9502 & 8004..8504: 5->7->9->13->19->26, 10->14->19->27->38->53
  const JEWELRY_MULT = [1.0, 1.4, 1.9, 2.7, 3.8, 5.3];
  const JEWELRY_BASES = [
    { id: 'j_ring_rom', kind: 'ring', name: 'Anel Romântico', sprite: 'eq_ring2', atk: 5, def: 5, agi: 5, luk: 10, hp: 40, price: 850, curr: 'gold' },
    { id: 'j_ring_sky', kind: 'ring', name: 'Anel Asa Celestial', sprite: 'eq_ring1', atk: 5, def: 5, agi: 10, luk: 5, hp: 40, price: 850, curr: 'gold' },
    { id: 'j_ring_p', kind: 'ring', name: 'Anel Letra P', sprite: 'eq_ring1', atk: 10, def: 5, agi: 5, luk: 5, hp: 40, price: 950, curr: 'gold' },
    { id: 'j_brac_demon', kind: 'brac', name: 'Pulseira do Demônio', sprite: 'eq_ring2', atk: 10, def: 5, agi: 5, luk: 5, hp: 35, price: 900, curr: 'gold' },
    { id: 'j_brac_bless', kind: 'brac', name: 'Pulseira da Bênção', sprite: 'eq_ring1', atk: 5, def: 5, agi: 5, luk: 10, hp: 35, price: 850, curr: 'gold' },
    { id: 'j_brac_eternal', kind: 'brac', name: 'Pulseira Eterna', sprite: 'eq_ring1', atk: 5, def: 10, agi: 5, luk: 5, hp: 50, price: 900, curr: 'gold' }
  ];
  const JEWELRY_BASE_BY_ID = Object.fromEntries(JEWELRY_BASES.map(j => [j.id, j]));
  function getJewelryInfo(key) {
    if (!key) return null;
    const m = /^(.+)_(\d)$/.exec(key);
    if (!m) return null;
    const base = JEWELRY_BASE_BY_ID[m[1]];
    if (!base) return null;
    const lvl = Math.min(5, Math.max(0, parseInt(m[2], 10)));
    const mult = JEWELRY_MULT[lvl];
    return {
      key, baseId: base.id, kind: base.kind, lvl, sprite: base.sprite,
      name: `${base.name}${lvl > 0 ? ' +' + lvl : ' +0'}`,
      atk: Math.round(base.atk * mult), def: Math.round(base.def * mult),
      agi: Math.round(base.agi * mult), luk: Math.round(base.luk * mult),
      hp: Math.round(base.hp * mult)
    };
  }

  const ACCESSORIES = [
    { id: 'wing_angel', slot: 'wing', name: 'Asas de Anjo Douradas', sprite: 'eq_wing1', atk: 25, def: 25, agi: 30, luk: 25, hp: 180, price: 1200, curr: 'cupons' },
    { id: 'wing_demon', slot: 'wing', name: 'Asas do Demônio Sombrio', sprite: 'eq_wing2', atk: 42, def: 32, agi: 38, luk: 35, hp: 260, price: 2200, curr: 'cupons' },
    { id: 'ring_royal', slot: 'ring1', name: 'Anel do Rei +3', sprite: 'eq_ring1', atk: 28, def: 22, agi: 24, luk: 30, hp: 120, price: 900, curr: 'cupons' },
    { id: 'ring_rom', slot: 'ring2', name: 'Anel Romântico +4', sprite: 'eq_ring2', atk: 32, def: 28, agi: 28, luk: 36, hp: 150, price: 1100, curr: 'cupons' },
    { id: 'neck_life', slot: 'neck', name: 'Colar da Vida +4', sprite: 'eq_neck1', atk: 15, def: 30, agi: 15, luk: 20, hp: 420, price: 1000, curr: 'cupons' },
    { id: 'suit_classic', slot: 'suit', name: 'Terno Clássico DDTank', sprite: 'eq_suit1', atk: 20, def: 35, agi: 22, luk: 22, hp: 220, price: 2500, curr: 'gold' },
    { id: 'suit_hero', slot: 'suit', name: 'Armadura do Herói v2.3', sprite: 'eq_suit2', atk: 38, def: 48, agi: 30, luk: 32, hp: 340, price: 1500, curr: 'cupons' }
  ];
  const ACC_BY_ID = Object.fromEntries(ACCESSORIES.map(a => [a.id, a]));

  function defaultState() {
    const wBoom = createWeaponInstance('boomerang', 5);
    const wAk = createWeaponInstance('ak48', 3);
    const wAxe = createWeaponInstance('axe', 0);
    return {
      nick: 'AtiradorBR',
      look: { avatarId: 'avatar_3', gender: 'm', hair: '#3b1d0a', hat: 'bandana', eyes: 'classic', suitColor: '#1d4ed8' },
      level: 5, xp: 120,
      gold: 18500, cupons: 4800, medals: 25,
      wins: 0, pveClears: 0, forgesDone: 0, powUsed: 0,
      guildLevel: 1, churchBlessing: false,
      equippedUid: wBoom.uid,
      equippedAcc: { wing: 'wing_angel', ring1: 'ring_royal', ring2: 'ring_rom', neck: 'neck_life', suit: 'suit_classic', brac1: 'j_brac_demon_1', brac2: null },
      ownedAcc: ['wing_angel', 'ring_royal', 'ring_rom', 'neck_life', 'suit_classic'],
      jewelry: { j_ring_rom_0: 4, j_brac_demon_0: 4, j_brac_demon_1: 1, j_ring_p_0: 4 },
      pearls: { p_heavy: 1, p_vamp: 1, p_attr_atk: 1, p_stone: 1 },
      equippedOffhand: 'angel1',
      ownedOffhands: ['angel1'],
      weapons: [wBoom, wAk, wAxe],
      materials: {
        stone1: 8, stone2: 6, stone3: 5, stone4: 4, stone5: 2,
        tiger1: 4, tiger2: 2, tiger3: 1,
        turtle1: 4, turtle2: 2, turtle3: 1,
        dragon1: 4, dragon2: 2, dragon3: 1,
        phoenix1: 4, phoenix2: 2, phoenix3: 1,
        amulet15: 4, amulet25: 2, godSymbol: 3
      },
      questsClaimed: {},
      chatLog: [
        '<span class="chat-sys">[Sistema]</span> Bem-vindo ao DDTank v2.3 Brasil! Pacote Completo Web.rar + Resource.rar ativo: Áudio MP3 original (audio.swf), Explosões Raras, Emotes, Eventos e 92 Assets Oficiais!',
        '<span class="chat-rare">[Raro]</span> Verdadeiro Bumerangue do Amor +5 equipado (1 buraco de pérola aberto)!'
      ]
    };
  }

  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.weapons) && parsed.weapons.length > 0) {
          const merged = Object.assign(defaultState(), parsed);
          merged.weapons.forEach(w => { if (!Array.isArray(w.holes) || w.holes.length < 4) w.holes = [null, null, null, null]; });
          if (!merged.pearls) merged.pearls = { p_heavy: 1, p_vamp: 1, p_attr_atk: 1, p_stone: 1 };
          if (!merged.jewelry) merged.jewelry = { j_ring_rom_0: 4, j_brac_demon_0: 4, j_brac_demon_1: 1, j_ring_p_0: 4 };
          if (!merged.look) merged.look = { avatarId: 'avatar_3', gender: 'm', hair: '#3b1d0a', hat: 'bandana', eyes: 'classic', suitColor: '#1d4ed8' };
          if (!merged.look.avatarId) merged.look.avatarId = 'avatar_3';
          return merged;
        }
      }
    } catch (e) {}
    return defaultState();
  }
  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
    updateTopBar();
  }
  function pushChat(html) {
    state.chatLog.push(html);
    if (state.chatLog.length > 20) state.chatLog.shift();
    renderChat();
  }
  function renderChat() {
    const el = document.getElementById('plaza-chat-log');
    if (el) {
      el.innerHTML = state.chatLog.map(m => `<div>${m}</div>`).join('');
      el.scrollTop = el.scrollHeight;
    }
  }

  function getEquipped() {
    return state.weapons.find(w => w.uid === state.equippedUid) || state.weapons[0];
  }
  function calcWeaponStats(inst) {
    const base = WEAPON_BY_ID[inst.weaponId] || WEAPONS[0];
    const evoTier = getWeaponEvoTier(inst.level);
    const evoDmgBonus = evoTier === 2 ? 1.25 : evoTier === 1 ? 1.12 : 1.0; // StrengthenGoodsInfo +10/+12
    const mult = Math.pow(1.1, inst.level) * evoDmgBonus;
    let pDmg = 0, pAtk = 0, pDef = 0, pAgi = 0, pLuk = 0;
    const openCnt = getOpenHoleCount(inst.level);
    (inst.holes || []).slice(0, openCnt).forEach(pid => {
      const p = pid ? PEARL_BY_ID[pid] : null;
      if (p && p.type === 'attr') {
        if (p.stat === 'damage') pDmg += p.val;
        if (p.stat === 'atk') pAtk += p.val;
        if (p.stat === 'def') pDef += p.val;
        if (p.stat === 'agi') pAgi += p.val;
        if (p.stat === 'luk') pLuk += p.val;
      }
    });
    const damage = Math.round(base.damage * mult) + pDmg;
    const atk = Math.round(base.atk * (1 + inst.level * 0.05)) + (inst.comp?.atk || 0) + pAtk;
    const def = Math.round(base.def * (1 + inst.level * 0.05)) + (inst.comp?.def || 0) + pDef;
    const agi = Math.round(base.agi * (1 + inst.level * 0.05)) + (inst.comp?.agi || 0) + pAgi;
    const luk = Math.round(base.luk * (1 + inst.level * 0.05)) + (inst.comp?.luk || 0) + pLuk;
    return { base, damage, atk, def, agi, luk, evoTier };
  }
  function calcPlayerStats() {
    const eq = getEquipped();
    const ws = calcWeaponStats(eq);
    const lvlBonus = (state.level - 1) * 14;
    let accAtk = 0, accDef = 0, accAgi = 0, accLuk = 0, accHp = 0;
    Object.values(state.equippedAcc || {}).forEach(aid => {
      if (!aid) return;
      const a = ACC_BY_ID[aid] || getJewelryInfo(aid);
      if (a) { accAtk += a.atk; accDef += a.def; accAgi += a.agi; accLuk += a.luk; accHp += (a.hp || 0); }
    });
    const atk = ws.atk + 60 + lvlBonus + accAtk;
    const def = ws.def + 55 + lvlBonus + accDef;
    const agi = ws.agi + 50 + Math.round(lvlBonus * 0.8) + accAgi;
    const luk = ws.luk + 50 + Math.round(lvlBonus * 0.8) + accLuk + (state.churchBlessing ? 35 : 0);
    const maxHp = 1200 + (state.level - 1) * 130 + Math.round(def * 2.2) + eq.level * 65 + accHp;
    const fc = Math.round(ws.damage * 4.5 + atk * 2.6 + def * 2.2 + agi * 2.0 + luk * 2.1 + maxHp * 0.35);
    return { eq, ws, atk, def, agi, luk, maxHp, fc };
  }
  function addXp(amount) {
    state.xp += amount;
    let needed = state.level * 220;
    while (state.xp >= needed) {
      state.xp -= needed;
      state.level++;
      needed = state.level * 220;
      state.gold += 500; state.cupons += 100;
      toast(`🎉 Nível ${state.level}! +500 Ouro e +100 Cupons!`);
      pushChat(`<span class="chat-sys">[Nível]</span> ${state.nick} alcançou o Nível ${state.level}!`);
      SFX.forgeOk();
    }
    saveState();
  }

  /* =========================================================
     6. QUESTS
     ========================================================= */
  const QUESTS = [
    { id: 'q_win1', title: 'Batismo de Fogo', desc: 'Vença 1 batalha (Salão de Jogos ou Expedição).', goal: 1, getVal: () => state.wins, reward: { gold: 2500, cupons: 400, stone3: 2 } },
    { id: 'q_forge1', title: 'Aprendiz do Ferreiro', desc: 'Realize 2 tentativas de Fortalecimento no Ferreiro.', goal: 2, getVal: () => state.forgesDone, reward: { gold: 3000, cupons: 500, amulet15: 2, godSymbol: 1 } },
    { id: 'q_pow1', title: 'Explosão de Fúria', desc: 'Use o Especial POW 1 vez em combate.', goal: 1, getVal: () => state.powUsed, reward: { gold: 2000, cupons: 600, stone4: 2 } },
    { id: 'q_pve2', title: 'Caçador de Instâncias', desc: 'Complete 2 instâncias PvE na Expedição.', goal: 2, getVal: () => state.pveClears, reward: { gold: 5000, cupons: 1200, medals: 8, stone5: 1 } },
    { id: 'q_rare', title: 'Arsenal Lendário', desc: 'Possua 2 Armas Raras (Bumerangue, Lança ou Cabeça de Boi).', goal: 2, getVal: () => state.weapons.filter(w => WEAPON_BY_ID[w.weaponId]?.tier === 'rara').length, reward: { gold: 8000, cupons: 2000, medals: 15, stone5: 2, godSymbol: 2 } },
    { id: 'q_str8', title: 'Mestre da Forja (+8)', desc: 'Fortaleça qualquer arma para +8 ou superior (QuestList.xml).', goal: 8, getVal: () => Math.max(...state.weapons.map(w => w.level || 0)), reward: { gold: 6500, cupons: 1500, stone5: 2, godSymbol: 2 } },
    { id: 'q_pearl', title: 'Poder das Pérolas', desc: 'Encruste pelo menos 1 Pérola em um buraco de arma no Ferreiro.', goal: 1, getVal: () => state.weapons.reduce((acc, w) => acc + (w.holes || []).filter(Boolean).length, 0), reward: { gold: 4000, cupons: 900, stone4: 2 } },
    { id: 'q_jewel', title: 'Joalheiro v2.3', desc: 'Funda qualquer Anel ou Pulseira para +1 ou superior (4→1).', goal: 1, getVal: () => Object.entries(state.jewelry || {}).filter(([k, q]) => q > 0 && !k.endsWith('_0')).length, reward: { gold: 5000, cupons: 1100, amulet25: 2 } }
  ];

  // Official Server Events from Web.rar -> Request/ActiveList.xml
  const SERVER_EVENTS = [
    { id: 'ev_54', title: '🎉 Pacote de Boas-Vindas DDTank v2.3 (ActiveID 54)', desc: 'Bônus oficial de inauguração do servidor: Ouro, Cupons e Medalhas extras para equipar sua conta!', reward: { gold: 10000, cupons: 1500, medals: 10 } },
    { id: 'ev_53', title: '⚡ Experiência em Dobro 200% (ActiveID 53)', desc: 'Receba bônus de XP e Pedras Nv.3 para subir de nível e abrir buracos de pérolas!', reward: { gold: 3000, stone3: 4, stone4: 2 } },
    { id: 'ev_52', title: '🏰 Glória da Sociedade (ActiveID 52)', desc: 'Recompensa oficial da Guilda: Pedras de Fortalecimento e Pérolas de Composição!', reward: { tiger2: 3, turtle2: 3, dragon2: 3, phoenix2: 3 } },
    { id: 'ev_51', title: '⚓ Desafio do Guarda das Docas (ActiveID 51)', desc: 'Pacote clássico das Docas: +4x Anéis Românticos +0 prontos para Fusão 4→1 + Amuletos!', reward: { amulet15: 3, amulet25: 2, godSymbol: 2 } }
  ];

  function toast(msg) {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3300);
  }

  function updateTopBar() {
    const ps = calcPlayerStats();
    document.getElementById('ui-nick').textContent = state.nick;
    document.getElementById('ui-lvl').textContent = `Nv. ${state.level}`;
    document.getElementById('ui-fc').textContent = `FC ${ps.fc.toLocaleString('pt-BR')}`;
    const needed = state.level * 220;
    document.getElementById('ui-xp-fill').style.width = `${Math.min(100, Math.round((state.xp / needed) * 100))}%`;
    document.getElementById('ui-gold').textContent = state.gold.toLocaleString('pt-BR');
    document.getElementById('ui-cupons').textContent = state.cupons.toLocaleString('pt-BR');
    document.getElementById('ui-medals').textContent = state.medals.toLocaleString('pt-BR');

    document.getElementById('plaza-weapon-img').src = ASSETS[ps.ws.base.sprite] || '';
    document.getElementById('plaza-weapon-name').textContent = getWeaponDisplayName(ps.ws.base, ps.eq.level);
    document.getElementById('plaza-weapon-stats').textContent = `Dano: ${ps.ws.damage} • ${ps.ws.base.minAngle}°–${ps.ws.base.maxAngle}°`;
    document.getElementById('plaza-weapon-perk').textContent = ps.ws.base.tier === 'rara' ? '✨ Arma Rara Equipada' : `Tier ${ps.ws.base.tier.toUpperCase()}`;
    renderChat();
  }

  /* =========================================================
     7. MODAL SYSTEM (ALL 10 PLAZA BUILDINGS + DOCK!)
     ========================================================= */
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalTabs = document.getElementById('modal-tabs');
  const modalBody = document.getElementById('modal-body');

  function openModal(title, tabs, renderFn) {
    SFX.click();
    modalTitle.innerHTML = title;
    modalBackdrop.classList.add('open');
    if (tabs && tabs.length) {
      modalTabs.style.display = 'flex';
      modalTabs.innerHTML = '';
      tabs.forEach((t, idx) => {
        const b = document.createElement('button');
        b.className = 'tab-btn' + (idx === 0 ? ' active' : '');
        b.textContent = t.label;
        b.addEventListener('click', () => {
          SFX.click();
          modalTabs.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          renderFn(t.id);
        });
        modalTabs.appendChild(b);
      });
      renderFn(tabs[0].id);
    } else {
      modalTabs.style.display = 'none';
      renderFn('default');
    }
  }
  function closeModal() { modalBackdrop.classList.remove('open'); }
  document.getElementById('modal-close').addEventListener('click', () => { SFX.click(); closeModal(); });
  modalBackdrop.addEventListener('click', e => { if (e.target === modalBackdrop) closeModal(); });

  function openSection(sec) {
    if (sec === 'arena') showArenaModal();
    else if (sec === 'expedition') showExpeditionModal();
    else if (sec === 'bag') showBagModal();
    else if (sec === 'smith') showSmithModal();
    else if (sec === 'shop') showShopModal();
    else if (sec === 'quests') showQuestsModal();
    else if (sec === 'profile') showProfileModal();
    else if (sec === 'auction') showAuctionModal();
    else if (sec === 'lab') showLabModal();
    else if (sec === 'guild') showGuildModal();
    else if (sec === 'spa') showSpaModal();
    else if (sec === 'church') showChurchModal();
    else if (sec === 'fame') showFameModal();
  }
  document.querySelectorAll('[data-open]').forEach(btn => btn.addEventListener('click', () => openSection(btn.dataset.open)));
  document.getElementById('btn-open-profile').addEventListener('click', () => openSection('profile'));
  document.getElementById('btn-sound').addEventListener('click', () => {
    SFX.muted = !SFX.muted; SFX.syncMute();
    document.getElementById('btn-sound').textContent = SFX.muted ? '🔇 Mudo' : '🔊 Som';
    if (!SFX.muted) SFX.click();
  });
  document.getElementById('btn-help').addEventListener('click', () => {
    openModal('❓ Guia Rápido DDTank v2.3 Brasil', null, () => {
      modalBody.innerHTML = `<div class="smith-box" style="line-height:1.6;font-size:13px;">
        <p><b style="color:#fde047;">⌨️ Controles de Batalha:</b></p>
        <ul>
          <li><b>← / →</b>: Movimentar personagem (consome Energia).</li>
          <li><b>↑ / ↓</b>: Ajustar ângulo na Bússola (respeitando o limite real do XML da sua arma).</li>
          <li><b>Segurar ESPAÇO (ou botão ATIRAR)</b>: Carrega força 0–100; solte para disparar. A linha vermelha marca a memória do último tiro!</li>
          <li><b>1–9, 0, Z, X</b>: 12 itens de combate (+2, +1, Triplo, +50%, +40%, +30%, Voo, Gelo, Cura, Invisível, Teleguiado, Perfurar).</li>
          <li><b>B</b>: Especial <b>POW</b> (com cut-in dramático quando Fúria = 100%). <b>P</b>: Pular turno.</li>
        </ul>
        <p><b style="color:#fde047;">🏛 Prédios da Praça Principal (hall.swf):</b> Todos os 10 prédios são funcionais: Salão de Jogos, Expedição, Ferreiro, Shopping, Leilão, Laboratório (calculadora 65°/50°), Sociedade (+% na forja), Fontes Termais (XP), Igreja (+Sorte) e Hall da Fama!</p>
      </div>`;
    });
  });

  /* ---------- SALÃO DE JOGOS — SALA DE ESPERA COMPLETA (room.swf) ---------- */
  function showArenaModal() {
    let selMap = ARENA_MAPS[0].id, selMode = '1v1', selTier = 'normal', selTime = 10;
    let roomName = 'X1 Raiz — Sem Choro (v2.3)', playerTeam = 'blue', playerReady = true;
    let slotRed2 = false, slotBlue2 = false;
    const roomLog = [
      '<span style="color:#fde047;">[Sala #104]</span> Bem-vindo à Sala de Espera Livre! Configure o mapa e clique em Iniciar.',
      '<span style="color:#f87171;">[SniperBR]</span> Tô pronto! Pode puxar no 65°!'
    ];
    const pushRoom = (m) => { roomLog.push(m); if (roomLog.length > 8) roomLog.shift(); };

    openModal('⚔️ Sala de Espera #104 — Salão de Jogos (room.swf)', null, () => {
      const render = () => {
        const ps = calcPlayerStats();
        const mapObj = ARENA_MAPS.find(m => m.id === selMap) || ARENA_MAPS[0];
        const diff = DIFFICULTIES.find(d => d.id === selTier) || DIFFICULTIES[1];
        const evoBadge = ps.ws.evoTier === 2 ? '<span class="evo-badge-12">MÍTICA +12</span>' : ps.ws.evoTier === 1 ? '<span class="evo-badge-10">EVO +10</span>' : '';
        const botFc1 = Math.round(ps.fc * (0.88 * diff.mult));
        const botFc2 = Math.round(ps.fc * (0.96 * diff.mult));

        const playerCard = `
          <div class="room-card ${playerTeam}">
            <span class="room-ready-stamp ${playerReady ? 'ok' : 'wait'}">${playerReady ? '✔ PRONTO' : 'AGUARDANDO'}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${ASSETS[ps.ws.base.sprite] || ''}" style="width:42px;height:42px;border-radius:8px;border:1px solid #d97706;background:#1a0e06;">
              <div>
                <div style="font-size:12.5px;font-weight:900;color:#fff8dc;">👑 ${state.nick} <span style="color:#fde047;">Nv.${state.level}</span></div>
                <div style="font-size:10.5px;color:#38bdf8;font-weight:800;">FC ${ps.fc.toLocaleString('pt-BR')} • Soc. Nv.${state.guildLevel}</div>
              </div>
            </div>
            <div style="font-size:10.5px;color:#fde68a;">${getWeaponDisplayName(ps.ws.base, ps.eq.level)} ${evoBadge}</div>
            <div style="display:flex;gap:5px;margin-top:auto;">
              <button class="ddt-sm-btn" id="rm-toggle-ready" style="flex:1;">${playerReady ? 'Cancelar Pronto' : '✔ Ficar Pronto'}</button>
              <button class="ddt-sm-btn" id="rm-swap-team">⇄ Time</button>
            </div>
          </div>`;

        const rival1Card = `
          <div class="room-card ${playerTeam === 'blue' ? 'red' : 'blue'}">
            <span class="room-ready-stamp ok">✔ PRONTO</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${ASSETS['w_gun'] || ''}" style="width:42px;height:42px;border-radius:8px;border:1px solid #ef4444;background:#1a0e06;">
              <div>
                <div style="font-size:12.5px;font-weight:900;color:#fff8dc;">🎯 SniperBR <span style="color:#fca5a5;">Nv.${state.level + 1}</span></div>
                <div style="font-size:10.5px;color:#f87171;font-weight:800;">FC ${botFc1.toLocaleString('pt-BR')} • IA ${diff.name}</div>
              </div>
            </div>
            <div style="font-size:10.5px;color:#fde68a;">SUPER Arma +${Math.min(12, ps.eq.level + 1)}</div>
            <div style="font-size:10px;color:#d6c2a1;margin-top:auto;">Desafiante principal do X1</div>
          </div>`;

        const rival2Card = slotRed2 ? `
          <div class="room-card ${playerTeam === 'blue' ? 'red' : 'blue'}">
            <span class="room-ready-stamp ok">✔ PRONTO</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${ASSETS['w_pike'] || ''}" style="width:42px;height:42px;border-radius:8px;border:1px solid #ef4444;background:#1a0e06;">
              <div>
                <div style="font-size:12.5px;font-weight:900;color:#fff8dc;">🔥 ReiDo65 <span style="color:#fca5a5;">Nv.${state.level + 2}</span></div>
                <div style="font-size:10.5px;color:#f87171;font-weight:800;">FC ${botFc2.toLocaleString('pt-BR')} • IA ${diff.name}</div>
              </div>
            </div>
            <div style="font-size:10.5px;color:#fde68a;">Lança da Antiguidade +${Math.min(12, ps.eq.level + 2)}</div>
            <button class="ddt-sm-btn" id="rm-rem-r2" style="margin-top:auto;">✖ Remover Rival 2</button>
          </div>` : `
          <div class="room-card empty">
            <div style="font-size:11px;color:#a89378;margin-bottom:6px;">Slot Rival 2 (Vazio)</div>
            <button class="ddt-sm-btn" id="rm-add-r2">+ Adicionar Bot (1v2)</button>
          </div>`;

        const ally2Card = slotBlue2 ? `
          <div class="room-card ${playerTeam}">
            <span class="room-ready-stamp ok">✔ PRONTO</span>
            <div style="font-size:11.5px;font-weight:900;color:#93c5fd;">🛡️ Slot Trancado (GvG)</div>
            <div style="font-size:10px;color:#d6c2a1;">Modo solo 1v1 / 1v2 ativo</div>
            <button class="ddt-sm-btn" id="rm-toggle-b2" style="margin-top:auto;">🔓 Abrir Slot</button>
          </div>` : `
          <div class="room-card empty">
            <div style="font-size:11px;color:#a89378;margin-bottom:6px;">Slot Aliado (Aberto)</div>
            <button class="ddt-sm-btn" id="rm-toggle-b2">🔒 Fechar Slot</button>
          </div>`;

        const leftSlots = playerTeam === 'blue' ? (playerCard + ally2Card) : (rival1Card + rival2Card);
        const rightSlots = playerTeam === 'blue' ? (rival1Card + rival2Card) : (playerCard + ally2Card);

        modalBody.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;background:rgba(0,0,0,0.4);padding:7px 10px;border-radius:9px;border:1px solid #8a5620;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="background:#b45309;color:#fff;font-size:11px;font-weight:900;padding:2px 8px;border-radius:6px;">SALA #104</span>
              <input id="rm-name-inp" value="${roomName}" style="background:#1c1008;color:#fde047;border:1px solid #8a5620;border-radius:6px;padding:3px 8px;font-weight:800;font-size:12px;width:210px;">
            </div>
            <div style="display:flex;gap:5px;">
              <button class="${selMode === '1v1' ? 'btn-primary' : 'ddt-sm-btn'}" data-mode="1v1">Livre 1v1</button>
              <button class="${selMode === '2v2' ? 'btn-primary' : 'ddt-sm-btn'}" data-mode="2v2">Desafio 1v2</button>
              <button class="${selMode === 'gvg' ? 'btn-primary' : 'ddt-sm-btn'}" data-mode="gvg">GvG Sociedade</button>
            </div>
          </div>

          <div class="room-layout">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div class="room-team-box">
                <div style="font-size:11.5px;font-weight:900;color:#38bdf8;margin-bottom:6px;">🔵 TIME AZUL</div>
                <div class="room-slots-grid">${leftSlots}</div>
              </div>
              <div class="room-team-box">
                <div style="font-size:11.5px;font-weight:900;color:#f87171;margin-bottom:6px;">🔴 TIME VERMELHO</div>
                <div class="room-slots-grid">${rightSlots}</div>
              </div>
              <div class="room-chat-mini">${roomLog.map(l => `<div>${l}</div>`).join('')}</div>
            </div>

            <div class="smith-box" style="display:flex;flex-direction:column;justify-content:space-between;gap:9px;">
              <div>
                <div style="font-size:12px;font-weight:900;color:#fde047;margin-bottom:5px;">🗺️ Mapa Selecionado: ${mapObj.name}</div>
                <img src="${ASSETS['map_' + mapObj.mapId] || ''}" style="width:100%;height:96px;object-fit:cover;border-radius:8px;border:2px solid #d97706;margin-bottom:6px;">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px;">
                  ${ARENA_MAPS.map(m => `<button class="${selMap === m.id ? 'btn-primary' : 'ddt-sm-btn'}" data-map="${m.id}" style="font-size:10.5px;padding:4px 6px;">${m.name}</button>`).join('')}
                </div>
                <div style="font-size:11.5px;color:#fde047;font-weight:900;margin-bottom:4px;">🤖 Dificuldade dos Rivais:</div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
                  ${DIFFICULTIES.map(d => `<button class="${selTier === d.id ? 'btn-primary' : 'ddt-sm-btn'}" data-diff="${d.id}">${d.name}</button>`).join('')}
                </div>
                <div style="font-size:11.5px;color:#fde047;font-weight:900;margin-bottom:4px;">⏱ Tempo por Turno (BaseGame.cs):</div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${[5, 7, 10, 15, 20].map(t => `<button class="${selTime === t ? 'btn-primary' : 'ddt-sm-btn'}" data-time="${t}">${t}s</button>`).join('')}
                </div>
              </div>
              <button class="btn-primary" id="btn-start-arena" style="padding:12px;font-size:14.5px;" ${!playerReady ? 'disabled' : ''}>🚀 INICIAR COMBATE (${selTime}s)</button>
            </div>
          </div>`;

        document.getElementById('rm-name-inp').addEventListener('change', e => { roomName = e.target.value || roomName; });
        document.getElementById('rm-toggle-ready').addEventListener('click', () => { playerReady = !playerReady; SFX.click(); render(); });
        document.getElementById('rm-swap-team').addEventListener('click', () => {
          playerTeam = playerTeam === 'blue' ? 'red' : 'blue';
          pushRoom(`<span style="color:#93c5fd;">[Sala]</span> ${state.nick} trocou para o Time ${playerTeam === 'blue' ? 'Azul' : 'Vermelho'}.`);
          SFX.click(); render();
        });
        const btnAddR2 = document.getElementById('rm-add-r2');
        if (btnAddR2) btnAddR2.addEventListener('click', () => { slotRed2 = true; selMode = '2v2'; pushRoom('<span style="color:#f87171;">[ReiDo65]</span> Entrou na sala!'); SFX.click(); render(); });
        const btnRemR2 = document.getElementById('rm-rem-r2');
        if (btnRemR2) btnRemR2.addEventListener('click', () => { slotRed2 = false; selMode = '1v1'; SFX.click(); render(); });
        const btnTogB2 = document.getElementById('rm-toggle-b2');
        if (btnTogB2) btnTogB2.addEventListener('click', () => { slotBlue2 = !slotBlue2; SFX.click(); render(); });

        modalBody.querySelectorAll('[data-map]').forEach(b => b.addEventListener('click', () => {
          selMap = b.dataset.map;
          const mo = ARENA_MAPS.find(x => x.id === selMap);
          pushRoom(`<span style="color:#fde047;">[Sala]</span> Mapa alterado para <b>${mo?.name}</b>.`);
          SFX.click(); render();
        }));
        modalBody.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
          selMode = b.dataset.mode;
          slotRed2 = (selMode === '2v2');
          SFX.click(); render();
        }));
        modalBody.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { selTier = b.dataset.diff; SFX.click(); render(); }));
        modalBody.querySelectorAll('[data-time]').forEach(b => b.addEventListener('click', () => { selTime = parseInt(b.dataset.time, 10); SFX.click(); render(); }));

        document.getElementById('btn-start-arena').addEventListener('click', () => {
          closeModal();
          const count = slotRed2 ? 2 : 1;
          const gvgMult = selMode === 'gvg' ? 1.15 : 1.0;
          const names = ['SniperBR', 'ReiDo65'];
          const enemies = [];
          for (let i = 0; i < count; i++) {
            enemies.push({
              name: names[i],
              hp: Math.round(ps.maxHp * (0.85 + 0.15 * i) * diff.mult * gvgMult),
              atk: Math.round(ps.atk * 0.8 * diff.mult * gvgMult),
              def: Math.round(ps.def * 0.75 * diff.mult * gvgMult),
              color: playerTeam === 'blue' ? (i === 0 ? '#ef4444' : '#f97316') : (i === 0 ? '#3b82f6' : '#06b6d4'),
              size: 23, role: 'playerBot'
            });
          }
          startBattle({
            mode: 'arena', title: `${roomName} — ${mapObj.name} (${diff.name})`, mapId: mapObj.mapId, turnTime: selTime,
            stages: [{ title: mapObj.name, enemies }],
            rewards: {
              gold: Math.round(1150 * diff.rewMult * count * gvgMult),
              cupons: Math.round(250 * diff.rewMult * count * gvgMult),
              medals: Math.max(1, Math.round(2 * diff.rewMult * gvgMult)),
              xp: Math.round(230 * diff.rewMult * count),
              rareDrop: diff.id === 'heroico' ? 'boomerang' : null
            }
          });
        });
      };
      render();
    });
  }

  /* ---------- EXPEDIÇÃO / DOCAS ---------- */
  function showExpeditionModal() {
    let selDiff = 'normal';
    openModal('⚓ Expedição — Instâncias PvE v2.3', null, () => {
      const render = () => {
        const diff = DIFFICULTIES.find(d => d.id === selDiff) || DIFFICULTIES[1];
        modalBody.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span style="font-size:12px;color:#fde68a;">Escolha a dificuldade da Instância:</span>
            <div style="display:flex;gap:5px;">
              ${DIFFICULTIES.map(d => `<button class="${selDiff === d.id ? 'btn-primary' : 'ddt-sm-btn'}" data-diff="${d.id}">${d.name}</button>`).join('')}
            </div>
          </div>
          <div class="grid-cards" style="grid-template-columns:repeat(auto-fill, minmax(260px, 1fr));">
            ${INSTANCES.map(inst => `
              <div class="item-card ${inst.id === 'castle' ? 'tier-rara' : 'tier-vip'}">
                <img src="${ASSETS['map_' + inst.mapId] || ''}" style="width:100%;height:92px;object-fit:cover;border-radius:8px;border:1px solid #8a5620;">
                <div class="item-name" style="font-size:14px;color:#fde047;">${inst.name}</div>
                <div class="card-desc">${inst.desc}</div>
                <div class="stats-mini">
                  <span>Estágios: <b>${inst.stages.length}</b></span>
                  <span>FC Rec.: <b>${Math.round(inst.recFC * diff.mult)}</b></span>
                  <span>Ouro: <b>${Math.round(inst.rewards.gold * diff.rewMult)}</b></span>
                  <span>Cupons: <b>${Math.round(inst.rewards.cupons * diff.rewMult)}</b></span>
                </div>
                ${inst.rewards.rareDrop ? `<div style="font-size:11px;color:#fde047;font-weight:900;">✨ Drop Raro nos Flip Cards: ${WEAPON_BY_ID[inst.rewards.rareDrop].name}</div>` : ''}
                <button class="btn-primary" data-inst="${inst.id}">⚔️ Embarcar (${diff.name})</button>
              </div>`).join('')}
          </div>`;
        modalBody.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => { selDiff = b.dataset.diff; render(); }));
        modalBody.querySelectorAll('[data-inst]').forEach(b => b.addEventListener('click', () => {
          const inst = INSTANCES.find(x => x.id === b.dataset.inst);
          closeModal();
          const scaledStages = inst.stages.map(st => ({
            title: st.title,
            enemies: st.enemies.map(en => ({ ...en, hp: Math.round(en.hp * diff.mult), atk: Math.round(en.atk * diff.mult), def: Math.round(en.def * diff.mult) }))
          }));
          startBattle({
            mode: 'pve', title: `${inst.name} (${diff.name})`, mapId: inst.mapId, stages: scaledStages,
            rewards: {
              gold: Math.round(inst.rewards.gold * diff.rewMult),
              cupons: Math.round(inst.rewards.cupons * diff.rewMult),
              medals: Math.round(inst.rewards.medals * diff.rewMult),
              xp: Math.round(inst.rewards.xp * diff.rewMult),
              rareDrop: inst.rewards.rareDrop
            }
          });
        }));
      };
      render();
    });
  }

  /* ---------- MOCHILA COMPLETA (EXATO bagandinfo.swf) ---------- */
  function showBagModal() {
    let bagTab = 'equip';
    let wardrobeCat = 'head';
    let selectedBagKey = null;

    openModal('🎒 Mochila & Informações do Personagem (DDTank v2.3)', null, () => {
      const renderBag = () => {
        const ps = calcPlayerStats();
        const eqAcc = state.equippedAcc || {};
        const slotHtml = (label, imgKey, lvl, clickId) => `
          <div class="eq-slot ${imgKey ? 'filled' : ''}" data-eqslot="${clickId || ''}" title="${label}">
            ${imgKey ? `<img src="${ASSETS[imgKey] || ''}" alt="${label}">` : `<span>${label}</span>`}
            ${lvl > 0 ? `<span class="eq-lvl">+${lvl}</span>` : ''}
          </div>`;

        // Build 49-cell inventory list based on tab
        const cells = [];
        if (bagTab === 'equip') {
          state.weapons.forEach(w => {
            const b = WEAPON_BY_ID[w.weaponId];
            cells.push({ key: 'w:' + w.uid, type: 'weapon', inst: w, base: b, img: b.sprite, tag: w.level > 0 ? '+' + w.level : '', equipped: w.uid === state.equippedUid });
          });
          (state.ownedAcc || []).forEach(aid => {
            const a = ACC_BY_ID[aid];
            if (a) cells.push({ key: 'a:' + a.id, type: 'acc', acc: a, img: a.sprite, tag: '', equipped: Object.values(eqAcc).includes(a.id) });
          });
          Object.entries(state.jewelry || {}).forEach(([jKey, qty]) => {
            if (qty > 0) {
              const ji = getJewelryInfo(jKey);
              if (ji) cells.push({ key: 'j:' + jKey, type: 'jewelry', ji, qty, img: ji.sprite, tag: `+${ji.lvl}${qty > 1 ? ' x' + qty : ''}`, equipped: Object.values(eqAcc).includes(jKey) });
            }
          });
        } else if (bagTab === 'items') {
          Object.entries(state.pearls || {}).forEach(([pid, qty]) => {
            if (qty > 0 && PEARL_BY_ID[pid]) {
              const p = PEARL_BY_ID[pid];
              cells.push({ key: 'p:' + pid, type: 'pearl', pearl: p, qty, emoji: p.icon, name: p.name, tag: 'x' + qty });
            }
          });
          const matNames = {
            stone1:'Pedra Fort. Nv.1', stone2:'Pedra Fort. Nv.2', stone3:'Pedra Fort. Nv.3', stone4:'Pedra Fort. Nv.4', stone5:'Pedra Fort. Nv.5',
            tiger1:'Pérola Tigre Nv.1', tiger2:'Pérola Tigre Nv.2', tiger3:'Pérola Tigre Nv.3',
            turtle1:'Pérola Tartaruga Nv.1', turtle2:'Pérola Tartaruga Nv.2', turtle3:'Pérola Tartaruga Nv.3',
            dragon1:'Pérola Dragão Nv.1', dragon2:'Pérola Dragão Nv.2', dragon3:'Pérola Dragão Nv.3',
            phoenix1:'Pérola Fênix Nv.1', phoenix2:'Pérola Fênix Nv.2', phoenix3:'Pérola Fênix Nv.3',
            amulet15:'Amuleto Sorte +15%', amulet25:'Amuleto Sorte +25%', godSymbol:'Símbolo dos Deuses'
          };
          Object.entries(matNames).forEach(([mk, mn]) => {
            const q = state.materials[mk] || 0;
            if (q > 0) cells.push({ key: 'm:' + mk, type: 'mat', matKey: mk, name: mn, qty: q, tag: 'x' + q });
          });
        } else {
          ACCESSORIES.forEach(a => {
            cells.push({ key: 'buy:' + a.id, type: 'buyAcc', acc: a, img: a.sprite, tag: a.price + (a.curr === 'gold' ? '🪙' : '💎') });
          });
          OFFHANDS.forEach(o => {
            cells.push({ key: 'off:' + o.id, type: 'offhand', off: o, img: o.sprite, emoji: o.icon, tag: (state.ownedOffhands || []).includes(o.id) ? (state.equippedOffhand === o.id ? 'EQ' : '✔') : o.price + '💎', equipped: state.equippedOffhand === o.id });
          });
        }

        if (!selectedBagKey && cells.length) selectedBagKey = cells[0].key;
        const selCell = cells.find(c => c.key === selectedBagKey) || cells[0];

        let inspectorHtml = '<div style="color:#d6c2a1;">Selecione um item nos slots ao lado para ver detalhes e equipar.</div>';
        if (selCell) {
          if (selCell.type === 'weapon') {
            const ws = calcWeaponStats(selCell.inst);
            const openH = getOpenHoleCount(selCell.inst.level);
            const holeStr = (selCell.inst.holes || [null,null,null,null]).map((pid, idx) => idx < openH ? (pid ? PEARL_BY_ID[pid]?.icon || '🔮' : '⭕') : '🔒').join(' ');
            const evoTag = ws.evoTier === 2 ? ' <span class="evo-badge-12">MÍTICA +12</span>' : ws.evoTier === 1 ? ' <span class="evo-badge-10">EVO +10</span>' : '';
            inspectorHtml = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <div style="font-weight:900;color:#fde047;font-size:13px;">${getWeaponDisplayName(ws.base, selCell.inst.level)}${evoTag}</div>
                  <div style="font-size:11px;color:#fde68a;">Dano: <b>${ws.damage}</b> • Ângulo: <b>${ws.base.minAngle}°–${ws.base.maxAngle}°</b> • ATQ:${ws.atk} DEF:${ws.def} AGI:${ws.agi} SOR:${ws.luk}</div>
                  <div style="font-size:10.5px;color:#93c5fd;margin-top:2px;">Buracos de Pérola (${openH}/4): ${holeStr}</div>
                </div>
                <div style="display:flex;gap:5px;">
                  ${selCell.equipped ? `<button class="btn-green" disabled>✔ Equipada</button>` : `<button class="btn-primary" id="bag-act-equip">Equipar</button>`}
                  ${!selCell.equipped && state.weapons.length > 1 ? `<button class="btn-red" id="bag-act-sell">Vender</button>` : ''}
                </div>
              </div>`;
          } else if (selCell.type === 'jewelry') {
            const ji = selCell.ji;
            inspectorHtml = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div style="font-weight:900;color:#fde047;font-size:13px;">${ji.name} (Qtd: ${selCell.qty})</div>
                  <div style="font-size:11px;color:#fde68a;">ATQ:+${ji.atk} DEF:+${ji.def} AGI:+${ji.agi} SOR:+${ji.luk} HP:+${ji.hp} • Fundível 4→1 no Ferreiro</div>
                </div>
                <button class="${selCell.equipped ? 'btn-red' : 'btn-primary'}" id="bag-act-jewel">${selCell.equipped ? 'Desequipar' : 'Equipar'}</button>
              </div>`;
          } else if (selCell.type === 'pearl') {
            const p = selCell.pearl;
            inspectorHtml = `<div style="font-weight:900;color:#fde047;font-size:13px;">${p.icon} ${p.name} (Qtd: ${selCell.qty})</div>
              <div style="font-size:11px;color:#fde68a;margin-top:2px;">${p.desc}</div>
              <div style="font-size:10.5px;color:#93c5fd;margin-top:2px;">Vá ao Ferreiro → aba 🔮 Encrustar para colocar em um buraco aberto (+3/+6/+9/+12).</div>`;
          } else if (selCell.type === 'acc') {
            const a = selCell.acc;
            inspectorHtml = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div style="font-weight:900;color:#fde047;font-size:13px;">${a.name}</div>
                  <div style="font-size:11px;color:#fde68a;">ATQ:+${a.atk} DEF:+${a.def} AGI:+${a.agi} SOR:+${a.luk} HP:+${a.hp}</div>
                </div>
                <button class="${selCell.equipped ? 'btn-red' : 'btn-primary'}" id="bag-act-acc">${selCell.equipped ? 'Desequipar' : 'Equipar'}</button>
              </div>`;
          } else if (selCell.type === 'mat') {
            inspectorHtml = `<div style="font-weight:900;color:#fde047;font-size:13px;">${selCell.name} (Quantidade: ${selCell.qty})</div>
              <div style="font-size:11px;color:#d6c2a1;margin-top:3px;">Usado no Ferreiro para Fortalecimento (+1 a +12), Composição ou Fusão (4→1).</div>`;
          } else if (selCell.type === 'buyAcc') {
            const a = selCell.acc;
            const owned = (state.ownedAcc || []).includes(a.id);
            inspectorHtml = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div style="font-weight:900;color:#fde047;font-size:13px;">${a.name}</div>
                  <div style="font-size:11px;color:#fde68a;">ATQ:+${a.atk} DEF:+${a.def} AGI:+${a.agi} SOR:+${a.luk} HP:+${a.hp}</div>
                </div>
                <button class="btn-primary" id="bag-act-buyacc" ${owned ? 'disabled' : ''}>${owned ? '✔ Já possui' : `Comprar (${a.price} ${a.curr === 'gold' ? '🪙' : '💎'})`}</button>
              </div>`;
          } else if (selCell.type === 'offhand') {
            const o = selCell.off;
            const owned = (state.ownedOffhands || []).includes(o.id);
            const eq = state.equippedOffhand === o.id;
            inspectorHtml = `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div>
                  <div style="font-weight:900;color:#fde047;font-size:13px;">${o.icon} ${o.name}</div>
                  <div style="font-size:11px;color:#fde68a;">${o.desc}</div>
                </div>
                <button class="${eq ? 'btn-green' : 'btn-primary'}" id="bag-act-off" ${eq ? 'disabled' : ''}>${eq ? '✔ Equipada' : owned ? 'Equipar' : `Comprar (${o.price} 💎)`}</button>
              </div>`;
          }
        }

        const gridHtml = [];
        for (let i = 0; i < 35; i++) {
          const c = cells[i];
          if (c) {
            gridHtml.push(`<div class="bag-cell ${selCell && selCell.key === c.key ? 'sel' : ''}" data-bkey="${c.key}" title="${c.base?.name || c.acc?.name || c.name}">
              ${c.img ? `<img src="${ASSETS[c.img] || ''}" alt="">` : `<span style="font-size:18px;">${c.emoji || '💎'}</span>`}
              ${c.tag ? `<span class="qty-tag">${c.tag}</span>` : ''}
              ${c.equipped ? `<span style="position:absolute;top:1px;left:2px;font-size:8.5px;color:#4ade80;font-weight:900;">E</span>` : ''}
            </div>`);
          } else {
            gridHtml.push('<div class="bag-cell"></div>');
          }
        }

        modalBody.innerHTML = `
          <div class="bag-layout">
            <!-- LEFT: EXACT bagandinfo.swf PAPERDOLL -->
            <div class="paperdoll-panel">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px;font-weight:900;">
                <span>👤 ${state.nick} • Sociedade Nv.${state.guildLevel}</span>
                <span style="color:#b91c1c;">FC: ${ps.fc.toLocaleString('pt-BR')}</span>
              </div>
              <div class="paperdoll-top">
                <div class="eq-col">
                  ${(() => {
                    const mod = window.DDT_AVATAR ? window.DDT_AVATAR.ensureModularLook(state) : null;
                    const modSlot = (label, cat) => {
                      const url = mod && window.DDT_AVATAR ? window.DDT_AVATAR.getIconUrl(mod.gender, cat, mod[cat]) : null;
                      return `<div class="eq-slot ${url ? 'filled' : ''}" data-wjump="${cat}" title="Clique para trocar ${label} no Vestiário">
                        ${url ? `<img src="${url}" alt="${label}">` : `<span>${label}</span>`}
                      </div>`;
                    };
                    return modSlot('Chapéu','head') + modSlot('Óculos','glass') + modSlot('Cabelo','hair') + modSlot('Rosto','face') + modSlot('Roupa','cloth') + modSlot('Efeito','eff');
                  })()}
                  ${slotHtml('Terno', ACC_BY_ID[eqAcc.suit]?.sprite, 0, 'suit')}
                  ${slotHtml('Asas', ACC_BY_ID[eqAcc.wing]?.sprite, 0, 'wing')}
                </div>
                <div class="paperdoll-center">
                  <canvas id="bag-hero-canvas" width="146" height="158"></canvas>
                  <div class="eq-bottom-3">
                    ${slotHtml('Arma', ps.ws.base.sprite, ps.eq.level, 'weapon')}
                    ${(() => { const oh = OFFHAND_BY_ID[state.equippedOffhand]; return slotHtml(oh?.name || 'Anjo', oh?.sprite || null, 0, 'offhand'); })()}
                    ${slotHtml('Insígnia', null, 0, '')}
                  </div>
                </div>
                <div class="eq-col">
                  ${(() => { const b1 = getJewelryInfo(eqAcc.brac1); return slotHtml('Pulseira 1', b1?.sprite || null, b1?.lvl || 0, 'brac1'); })()}
                  ${(() => { const r1 = ACC_BY_ID[eqAcc.ring1] || getJewelryInfo(eqAcc.ring1); return slotHtml('Anel 1', r1?.sprite || null, r1?.lvl ?? (eqAcc.ring1 === 'ring_royal' ? 3 : 0), 'ring1'); })()}
                  ${(() => { const b2 = getJewelryInfo(eqAcc.brac2); return slotHtml('Pulseira 2', b2?.sprite || null, b2?.lvl || 0, 'brac2'); })()}
                  ${(() => { const r2 = ACC_BY_ID[eqAcc.ring2] || getJewelryInfo(eqAcc.ring2); return slotHtml('Anel 2', r2?.sprite || null, r2?.lvl ?? (eqAcc.ring2 === 'ring_rom' ? 4 : 0), 'ring2'); })()}
                  ${slotHtml('Colar', ACC_BY_ID[eqAcc.neck]?.sprite, 4, 'neck')}
                  ${slotHtml('Balão', null, 0, '')}
                  ${slotHtml('Aliança', null, 0, '')}
                  ${slotHtml('Auxiliar', null, 0, '')}
                </div>
              </div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin:6px 0 4px;">
                <button class="btn-primary" id="look-avatar" style="font-size:10.5px;padding:3px 8px;" title="Alternar entre os 5 trajes oficiais extraídos de Resource/image/equip">🎭 ${AVATARS.find(a => a.id === (state.look?.avatarId || 'avatar_3'))?.name || 'Traje Oficial'}</button>
              </div>
              <div class="paperdoll-stats-box">
                <div class="attr-4">
                  <div class="attr-pill"><span>ATQ</span><b>${ps.atk}</b></div>
                  <div class="attr-pill"><span>AGI</span><b>${ps.agi}</b></div>
                  <div class="attr-pill"><span>DEF</span><b>${ps.def}</b></div>
                  <div class="attr-pill"><span>SOR</span><b>${ps.luk}</b></div>
                </div>
                <div class="bar-4">
                  <div class="stat-bar-row"><span class="lbl">Dano</span><div class="stat-bar-track" style="background:linear-gradient(90deg,#f59e0b,#d97706);">${ps.ws.damage}</div></div>
                  <div class="stat-bar-row"><span class="lbl">Armadura</span><div class="stat-bar-track" style="background:linear-gradient(90deg,#3b82f6,#1d4ed8);">${Math.round(ps.def * 0.65)}</div></div>
                  <div class="stat-bar-row"><span class="lbl">HP</span><div class="stat-bar-track" style="background:linear-gradient(90deg,#ef4444,#b91c1c);">${ps.maxHp}</div></div>
                  <div class="stat-bar-row"><span class="lbl">Energia</span><div class="stat-bar-track" style="background:linear-gradient(90deg,#22c55e,#15803d);">240</div></div>
                </div>
              </div>
            </div>

            <!-- RIGHT: INVENTORY 7x5 GRID + TABS -->
            <div class="smith-box" style="display:flex;flex-direction:column;">
              <div style="display:flex;gap:4px;margin-bottom:8px;flex-wrap:wrap;">
                <button class="${bagTab === 'equip' ? 'btn-primary' : 'ddt-sm-btn'}" data-btab="equip">⚔️ Equipamentos</button>
                <button class="${bagTab === 'items' ? 'btn-primary' : 'ddt-sm-btn'}" data-btab="items">💎 Itens</button>
                <button class="${bagTab === 'accshop' ? 'btn-primary' : 'ddt-sm-btn'}" data-btab="accshop">🪽 Acessórios</button>
                <button class="${bagTab === 'wardrobe' ? 'btn-primary' : 'ddt-sm-btn'}" data-btab="wardrobe">🎭 Vestiário</button>
              </div>
              ${bagTab === 'wardrobe' && window.DDT_AVATAR
                ? window.DDT_AVATAR.renderWardrobeHtml(window.DDT_AVATAR.ensureModularLook(state), wardrobeCat)
                : `<div class="bag-grid-49">${gridHtml.join('')}</div><div class="bag-inspector">${inspectorHtml}</div>`}
            </div>
          </div>`;

        // Render live chibi preview on #bag-hero-canvas
        const hc = document.getElementById('bag-hero-canvas');
        if (hc) {
          const hctx = hc.getContext('2d');
          hctx.clearRect(0, 0, 146, 158);
          // Wings behind hero
          if (eqAcc.wing) {
            hctx.fillStyle = eqAcc.wing === 'wing_demon' ? 'rgba(147,51,234,0.65)' : 'rgba(253,224,71,0.75)';
            hctx.beginPath();
            hctx.ellipse(42, 74, 28, 13, -0.45, 0, Math.PI * 2);
            hctx.ellipse(104, 74, 28, 13, 0.45, 0, Math.PI * 2);
            hctx.fill();
          }
          const lk = state.look || { gender: 'm', hair: '#3b1d0a', hat: 'bandana', eyes: 'classic' };
          // Real circlelight_1.swf / circlelight_2.swf aura for +10/+12
          if (ps.eq.level >= 10) {
            const auraImg = getImg(ps.eq.level >= 12 ? 'aura_12' : 'aura_10');
            if (auraImg && auraImg.complete) hctx.drawImage(auraImg, 13, 24, 120, 120);
            else if (auraImg) auraImg.onload = () => hctx.drawImage(auraImg, 13, 24, 120, 120);
          } else if (ps.eq.level >= 7) {
            hctx.strokeStyle = '#38bdf8'; hctx.lineWidth = 4;
            hctx.beginPath(); hctx.arc(73, 84, 48, 0, Math.PI * 2); hctx.stroke();
          }
          // Real official multi-layer modular DDTank v2.3 Avatar (assets/full_pack/equip/)
          const avImg = getImg(lk.avatarId || 'avatar_3');
          const modLook = window.DDT_AVATAR ? window.DDT_AVATAR.ensureModularLook(state) : null;
          const redrawHero = () => {
            if (!document.body.contains(hc)) return;
            hctx.clearRect(0, 0, 146, 158);
            if (eqAcc.wing) {
              hctx.fillStyle = eqAcc.wing === 'wing_demon' ? 'rgba(147,51,234,0.65)' : 'rgba(253,224,71,0.75)';
              hctx.beginPath();
              hctx.ellipse(42, 74, 28, 13, -0.45, 0, Math.PI * 2);
              hctx.ellipse(104, 74, 28, 13, 0.45, 0, Math.PI * 2);
              hctx.fill();
            }
            if (ps.eq.level >= 10) {
              const aIm = getImg(ps.eq.level >= 12 ? 'aura_12' : 'aura_10');
              if (aIm && aIm.complete) hctx.drawImage(aIm, 13, 24, 120, 120);
            } else if (ps.eq.level >= 7) {
              hctx.strokeStyle = '#38bdf8'; hctx.lineWidth = 4;
              hctx.beginPath(); hctx.arc(73, 84, 48, 0, Math.PI * 2); hctx.stroke();
            }
            if (window.DDT_AVATAR && modLook) {
              window.DDT_AVATAR.drawModular(hctx, modLook, 22, 24, 102, 124, 0, 1, avImg, redrawHero);
            } else if (avImg && avImg.complete && avImg.naturalWidth) {
              const fw = avImg.naturalWidth / 3, fh = avImg.naturalHeight;
              hctx.drawImage(avImg, 0, 0, fw, fh, 26, 28, 94, 118);
            }
            const wi2 = getImg(ps.ws.base.sprite);
            if (wi2 && wi2.complete) hctx.drawImage(wi2, 84, 76, 50, 50);
          };
          redrawHero();
          // Weapon in hand
          const wi = getImg(ps.ws.base.sprite);
          if (wi && wi.complete) hctx.drawImage(wi, 84, 76, 50, 50);
          else if (wi) wi.onload = () => hctx.drawImage(wi, 84, 76, 50, 50);
        }

        document.getElementById('look-avatar')?.addEventListener('click', () => {
          const idx = AVATARS.findIndex(a => a.id === (state.look?.avatarId || 'avatar_3'));
          state.look.avatarId = AVATARS[(idx + 1) % AVATARS.length].id;
          SFX.forgeOk(); saveState(); renderBag();
        });
        modalBody.querySelectorAll('[data-btab]').forEach(b => b.addEventListener('click', () => {
          bagTab = b.dataset.btab; selectedBagKey = null; SFX.click(); renderBag();
        }));
        modalBody.querySelectorAll('[data-wjump]').forEach(el => el.addEventListener('click', () => {
          wardrobeCat = el.dataset.wjump; bagTab = 'wardrobe'; SFX.click(); renderBag();
        }));
        modalBody.querySelectorAll('[data-wgender]').forEach(b => b.addEventListener('click', () => {
          if (!window.DDT_AVATAR) return;
          state.look.modular = window.DDT_AVATAR.defaultLook(b.dataset.wgender);
          state.look.gender = b.dataset.wgender;
          SFX.forgeOk(); saveState(); renderBag();
        }));
        modalBody.querySelectorAll('[data-wcat]').forEach(b => b.addEventListener('click', () => {
          wardrobeCat = b.dataset.wcat; SFX.click(); renderBag();
        }));
        modalBody.querySelectorAll('[data-witem]').forEach(el => el.addEventListener('click', () => {
          if (!window.DDT_AVATAR) return;
          const m = window.DDT_AVATAR.ensureModularLook(state);
          m[wardrobeCat] = el.dataset.witem;
          SFX.click(); saveState(); renderBag();
        }));
        document.getElementById('btn-wardrobe-random')?.addEventListener('click', () => {
          if (!window.DDT_AVATAR) return;
          const m = window.DDT_AVATAR.ensureModularLook(state);
          const c = window.DDT_AVATAR.EQUIP_CATALOG[m.gender];
          const pick = arr => arr[Math.floor(Math.random() * arr.length)] || 'default';
          m.cloth = pick(c.cloth); m.face = pick(c.face); m.hair = pick(c.hair);
          m.head = Math.random() < 0.85 ? pick(c.head) : 'none';
          m.glass = Math.random() < 0.45 ? pick(c.glass) : 'none';
          m.eff = Math.random() < 0.35 ? pick(c.eff) : 'none';
          SFX.forgeOk(); saveState(); renderBag();
        });
        modalBody.querySelectorAll('[data-bkey]').forEach(el => el.addEventListener('click', () => {
          selectedBagKey = el.dataset.bkey; SFX.click(); renderBag();
        }));
        const btnEq = document.getElementById('bag-act-equip');
        if (btnEq && selCell?.inst) btnEq.addEventListener('click', () => {
          state.equippedUid = selCell.inst.uid; SFX.forgeOk(); saveState(); toast('⚔️ Arma equipada!'); renderBag();
        });
        const btnSell = document.getElementById('bag-act-sell');
        if (btnSell && selCell?.inst) btnSell.addEventListener('click', () => {
          const idx = state.weapons.findIndex(w => w.uid === selCell.inst.uid);
          if (idx >= 0) {
            const gain = 600 + state.weapons[idx].level * 400;
            state.weapons.splice(idx, 1); state.gold += gain; selectedBagKey = null;
            SFX.click(); saveState(); toast(`💰 Vendida por +${gain} Ouro!`); renderBag();
          }
        });
        const btnJewel = document.getElementById('bag-act-jewel');
        if (btnJewel && selCell?.ji) btnJewel.addEventListener('click', () => {
          const ji = selCell.ji;
          if (!state.equippedAcc) state.equippedAcc = {};
          const s1 = ji.kind === 'ring' ? 'ring1' : 'brac1';
          const s2 = ji.kind === 'ring' ? 'ring2' : 'brac2';
          if (state.equippedAcc[s1] === ji.key) delete state.equippedAcc[s1];
          else if (state.equippedAcc[s2] === ji.key) delete state.equippedAcc[s2];
          else if (!state.equippedAcc[s1]) state.equippedAcc[s1] = ji.key;
          else state.equippedAcc[s2] = ji.key;
          SFX.forgeOk(); saveState(); renderBag();
        });
        const btnAcc = document.getElementById('bag-act-acc');
        if (btnAcc && selCell?.acc) btnAcc.addEventListener('click', () => {
          const a = selCell.acc;
          if (!state.equippedAcc) state.equippedAcc = {};
          if (state.equippedAcc[a.slot] === a.id) delete state.equippedAcc[a.slot];
          else state.equippedAcc[a.slot] = a.id;
          SFX.click(); saveState(); renderBag();
        });
        const btnBuyAcc = document.getElementById('bag-act-buyacc');
        const btnOff = document.getElementById('bag-act-off');
        if (btnOff && selCell?.off) btnOff.addEventListener('click', () => {
          const o = selCell.off;
          if (!state.ownedOffhands) state.ownedOffhands = ['angel1'];
          if (!state.ownedOffhands.includes(o.id)) {
            if (state.cupons < o.price) return toast('❌ Cupons insuficientes!');
            state.cupons -= o.price;
            state.ownedOffhands.push(o.id);
          }
          state.equippedOffhand = o.id;
          SFX.forgeOk(); saveState(); toast(`${o.icon} ${o.name} equipado!`); renderBag();
        });
        if (btnBuyAcc && selCell?.acc) btnBuyAcc.addEventListener('click', () => {
          const a = selCell.acc;
          if (state[a.curr] < a.price) return toast('❌ Saldo insuficiente!');
          state[a.curr] -= a.price;
          if (!state.ownedAcc) state.ownedAcc = [];
          state.ownedAcc.push(a.id);
          if (!state.equippedAcc) state.equippedAcc = {};
          state.equippedAcc[a.slot] = a.id;
          SFX.forgeOk(); saveState(); toast(`🎉 ${a.name} equipado!`); renderBag();
        });
      };
      renderBag();
    });
  }

  /* ---------- FERREIRO (+1 a +12, COMPOSIÇÃO, FUSÃO, TRANSFERÊNCIA) ---------- */
  function showSmithModal() {
    let selUid = state.equippedUid, selStone = 'stone3', stoneQty = 1, useAmulet = 'none', useGod = false;
    const guildBonus = (state.guildLevel - 1) * 5;
    openModal(`🔨 Ferreiro Clássico (3 Slots • Pérolas • Fusão 4→1 • Soc. +${guildBonus}%)`, [
      { id: 'strengthen', label: '🔥 Fortalecimento' },
      { id: 'embed', label: '🔮 Encrustar (Pérolas)' },
      { id: 'compose', label: '✨ Composição' },
      { id: 'fusion', label: '⚗️ Fusão (4 → 1)' },
      { id: 'transfer', label: '🔄 Transferência' }
    ], (tab) => {
      if (tab === 'strengthen') {
        const renderStr = () => {
          const inst = state.weapons.find(w => w.uid === selUid) || state.weapons[0];
          selUid = inst.uid;
          const ws = calcWeaponStats(inst);
          const stoneLvl = parseInt(selStone.replace('stone', ''), 10);
          const avail = state.materials[selStone] || 0;
          const effQty = Math.min(3, Math.max(1, stoneQty));
          // Exact ItemStrengthenHandler.cs 3-stone sum + Consortia + Lucky Charm
          const stoneWeights = [0.45, 0.72, 1.0, 1.45, 2.15];
          const baseLevelRates = [95, 82, 70, 58, 46, 36, 27, 20, 15, 11, 8, 5];
          let rate = inst.level >= 12 ? 0 : Math.min(100, Math.round((baseLevelRates[inst.level] || 5) * stoneWeights[stoneLvl - 1] * (0.65 + effQty * 0.35)) + guildBonus);
          if (useAmulet === 'amulet15' && (state.materials.amulet15 || 0) > 0) rate = Math.min(100, Math.round(rate * 1.15));
          if (useAmulet === 'amulet25' && (state.materials.amulet25 || 0) > 0) rate = Math.min(100, Math.round(rate * 1.25));
          const goldCost = (inst.level + 1) * 350;

          modalBody.innerHTML = `<div class="smith-grid">
            <div class="smith-box">
              <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">Selecione a Arma</h3>
              <div style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;">
                ${state.weapons.map(w => {
                  const b = WEAPON_BY_ID[w.weaponId];
                  return `<button class="item-card ${w.uid === selUid ? 'equipped' : ''}" data-sw="${w.uid}" style="flex-direction:row;align-items:center;padding:5px 8px;">
                    <img src="${ASSETS[b.sprite] || ''}" style="width:36px;height:36px;object-fit:contain;">
                    <div style="text-align:left;font-size:12px;font-weight:900;color:#fff8dc;">${b.name} <span style="color:#fde047;">+${w.level}</span></div>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="forge-stage">
              <div class="forge-slot ${ws.evoTier === 2 ? 'evo12' : ws.evoTier === 1 ? 'evo10' : ''}">
                <img src="${ASSETS[ws.base.sprite] || ''}" alt="">
                <span style="position:absolute;bottom:2px;right:4px;font-weight:900;color:#fde047;font-size:13px;">+${inst.level}</span>
              </div>
              <div style="font-weight:900;font-size:14px;">${getWeaponDisplayName(ws.base, inst.level)} ${ws.evoTier === 2 ? '<span class="evo-badge-12">MÍTICA +12</span>' : ws.evoTier === 1 ? '<span class="evo-badge-10">EVO +10</span>' : ''}</div>
              <div style="font-size:12px;color:#fde68a;">Dano: <b>${ws.damage}</b> → Próximo (+${Math.min(12, inst.level + 1)}): <b style="color:#4ade80;">${calcWeaponStats({ ...inst, level: Math.min(12, inst.level + 1) }).damage}</b> • Buracos: <b>${getOpenHoleCount(inst.level)}/4</b></div>
              ${inst.level === 9 ? '<div style="font-size:11px;color:#fde047;font-weight:900;">🌟 Próximo nível ativa Evolução Visual +10 (+12% Dano)!</div>' : inst.level === 11 ? '<div style="font-size:11px;color:#f472b6;font-weight:900;">👑 Próximo nível ativa Evolução Mítica +12 (+25% Dano + 4º Buraco)!</div>' : ''}
              <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;">
                ${[1,2,3,4,5].map(n => `<button class="${selStone === 'stone'+n ? 'btn-primary' : 'ddt-sm-btn'}" data-st="stone${n}">Pedra Nv.${n} (${state.materials['stone'+n] || 0})</button>`).join('')}
              </div>
              <div style="display:flex;gap:5px;align-items:center;justify-content:center;font-size:11.5px;">
                <span style="color:#fde68a;font-weight:800;">Slots de Pedra (1–3):</span>
                ${[1,2,3].map(q => `<button class="${stoneQty === q ? 'btn-primary' : 'ddt-sm-btn'}" data-sq="${q}">${q}x Pedra</button>`).join('')}
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
                <button class="${useAmulet === 'amulet15' ? 'btn-primary' : 'ddt-sm-btn'}" id="btn-am15">🍀 +15% (${state.materials.amulet15 || 0})</button>
                <button class="${useAmulet === 'amulet25' ? 'btn-primary' : 'ddt-sm-btn'}" id="btn-am25">🍀 +25% (${state.materials.amulet25 || 0})</button>
                <button class="${useGod ? 'btn-green' : 'ddt-sm-btn'}" id="btn-god">🛡 Símbolo Deuses (${state.materials.godSymbol || 0})</button>
              </div>
              <div class="rate-pill">Taxa de Sucesso: ${inst.level >= 12 ? 'MÁXIMO (+12)' : rate + '%'}</div>
              <div class="forge-progress-wrap" id="forge-progress-wrap" style="display:none;"><div class="forge-progress-fill" id="forge-progress-fill"></div><span id="forge-progress-txt">🔨 Forjando...</span></div>
              <button class="btn-primary" id="btn-do-forge" ${inst.level >= 12 ? 'disabled' : ''} style="width:100%;padding:10px;font-size:14px;">🔥 FORTALECER (${goldCost} Ouro)</button>
            </div>
          </div>`;
          modalBody.querySelectorAll('[data-sw]').forEach(b => b.addEventListener('click', () => { selUid = b.dataset.sw; renderStr(); }));
          modalBody.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { selStone = b.dataset.st; renderStr(); }));
          modalBody.querySelectorAll('[data-sq]').forEach(b => b.addEventListener('click', () => { stoneQty = parseInt(b.dataset.sq, 10); renderStr(); }));
          document.getElementById('btn-am15').addEventListener('click', () => { useAmulet = useAmulet === 'amulet15' ? 'none' : 'amulet15'; renderStr(); });
          document.getElementById('btn-am25').addEventListener('click', () => { useAmulet = useAmulet === 'amulet25' ? 'none' : 'amulet25'; renderStr(); });
          document.getElementById('btn-god').addEventListener('click', () => { useGod = !useGod; renderStr(); });
          let forgingNow = false;
          document.getElementById('btn-do-forge').addEventListener('click', () => {
            if (forgingNow || inst.level >= 12) return;
            if ((state.materials[selStone] || 0) < effQty) return toast(`❌ Precisa de ${effQty}x Pedra desse nível!`);
            if (state.gold < goldCost) return toast('❌ Ouro insuficiente!');
            forgingNow = true;
            const btnF = document.getElementById('btn-do-forge');
            const pWrap = document.getElementById('forge-progress-wrap');
            const pFill = document.getElementById('forge-progress-fill');
            const fSlot = modalBody.querySelector('.forge-slot');
            if (btnF) { btnF.disabled = true; btnF.textContent = '🔨 Batendo na Bigorna...'; }
            if (fSlot) fSlot.classList.add('forging');
            if (pWrap && pFill) {
              pWrap.style.display = 'block';
              pFill.style.width = '0%';
              requestAnimationFrame(() => { pFill.style.width = '100%'; });
            }
            SFX.click();
            setTimeout(() => {
            state.gold -= goldCost; state.materials[selStone] -= effQty;
            if (useAmulet !== 'none' && (state.materials[useAmulet] || 0) > 0) state.materials[useAmulet]--;
            const prot = useGod && (state.materials.godSymbol || 0) > 0;
            if (prot) state.materials.godSymbol--;
            state.forgesDone++;
            if (Math.random() * 100 <= rate) {
              inst.level++; SFX.forgeOk();
              // Exact ItemStrengthenHandler.cs: OpenHole at +3/+6/+9/+12 + StrengthenGoodsInfo at +10/+12
              if (inst.level === 3 || inst.level === 6 || inst.level === 9 || inst.level === 12) {
                toast(`🕳️ SUCESSO +${inst.level}! Novo Buraco de Pérola aberto!`);
              } else {
                toast(`✨ SUCESSO! ${ws.base.name} +${inst.level}!`);
              }
              if (inst.level === 10) {
                pushChat(`<span class="chat-rare">[Servidor]</span> 🌟 EVOLUÇÃO DOURADA! ${state.nick} evoluiu ${ws.base.name} para +10!`);
              } else if (inst.level === 12) {
                pushChat(`<span class="chat-rare">[Servidor]</span> 👑 EVOLUÇÃO MÍTICA! ${state.nick} atingiu o poder máximo com ${ws.base.name} +12!`);
              } else if (inst.level >= 8) {
                pushChat(`<span class="chat-rare">[Ferreiro]</span> Parabéns! ${state.nick} fortaleceu ${ws.base.name} para +${inst.level}!`);
              }
            } else {
              SFX.forgeFail();
              if (inst.level >= 5 && !prot) { inst.level--; toast(`💥 Falhou! Nível caiu para +${inst.level}.`); }
              else toast(prot ? '🛡 Símbolo dos Deuses protegeu o nível!' : '💨 Fortalecimento falhou!');
            }
            saveState(); forgingNow = false; renderStr();
            }, 680);
          });
        };
        renderStr();
      } else if (tab === 'embed') {
        let selHole = 0;
        const renderEmbed = () => {
          const inst = state.weapons.find(w => w.uid === selUid) || state.weapons[0];
          selUid = inst.uid;
          if (!Array.isArray(inst.holes) || inst.holes.length < 4) inst.holes = [null, null, null, null];
          const openCnt = getOpenHoleCount(inst.level);
          const holeSpec = HOLE_SPECS[selHole] || HOLE_SPECS[0];
          const holeOpen = selHole < openCnt;
          const compatPearls = Object.entries(state.pearls || {}).filter(([pid, qty]) => {
            if (qty <= 0 || !PEARL_BY_ID[pid]) return false;
            const p = PEARL_BY_ID[pid];
            return holeSpec.accept === 'any' || p.type === holeSpec.accept;
          });

          modalBody.innerHTML = `<div class="smith-grid">
            <div class="smith-box">
              <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">Selecione a Arma</h3>
              <div style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;">
                ${state.weapons.map(w => {
                  const b = WEAPON_BY_ID[w.weaponId];
                  return `<button class="item-card ${w.uid === selUid ? 'equipped' : ''}" data-ew="${w.uid}" style="flex-direction:row;align-items:center;padding:5px 8px;">
                    <img src="${ASSETS[b.sprite] || ''}" style="width:34px;height:34px;object-fit:contain;">
                    <div style="text-align:left;font-size:11.5px;font-weight:900;color:#fff8dc;">${getWeaponDisplayName(b, w.level)} <span style="color:#93c5fd;">(${getOpenHoleCount(w.level)}/4)</span></div>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div class="smith-box">
              <h3 style="margin:0 0 6px;color:#fde047;font-size:13px;">🔮 Buracos de Pérola (OpenHole: +3 / +6 / +9 / +12)</h3>
              <div class="hole-row">
                ${HOLE_SPECS.map(h => {
                  const isOpen = h.idx < openCnt;
                  const pid = inst.holes[h.idx];
                  const p = pid ? PEARL_BY_ID[pid] : null;
                  return `<div class="hole-chip ${p ? 'filled' : isOpen ? 'open' : ''} ${selHole === h.idx ? 'sel' : ''}" data-hidx="${h.idx}" title="${h.label}">
                    <span style="font-size:18px;">${p ? p.icon : isOpen ? '⭕' : '🔒'}</span>
                    <span style="font-size:8.5px;font-weight:900;">+${h.reqLvl}</span>
                  </div>`;
                }).join('')}
              </div>
              <div style="background:rgba(0,0,0,0.4);padding:7px 9px;border-radius:8px;margin-bottom:8px;font-size:11.5px;">
                <div><b style="color:#fde047;">Buraco ${selHole + 1} (${holeSpec.label}):</b> ${!holeOpen ? `<span style="color:#f87171;">Bloqueado — fortaleça a arma para +${holeSpec.reqLvl}.</span>` : inst.holes[selHole] ? `<span style="color:#4ade80;">${PEARL_BY_ID[inst.holes[selHole]]?.name}</span> <button class="ddt-sm-btn" id="btn-unembed" style="margin-left:6px;">Remover</button>` : '<span style="color:#93c5fd;">Aberto! Escolha uma pérola compatível abaixo.</span>'}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:5px;max-height:165px;overflow-y:auto;">
                ${!holeOpen ? '<div style="font-size:11.5px;color:#a89378;">Fortaleça esta arma para abrir este buraco.</div>' : compatPearls.length === 0 ? '<div style="font-size:11.5px;color:#d6c2a1;">Sem pérolas compatíveis na mochila. Compre no Shopping → aba 🔮 Pérolas & Joias!</div>' : compatPearls.map(([pid, qty]) => {
                  const p = PEARL_BY_ID[pid];
                  return `<div style="display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0.38);padding:6px 8px;border-radius:8px;gap:6px;">
                    <div><div style="font-size:11.5px;font-weight:900;color:#fff8dc;">${p.icon} ${p.name} (x${qty})</div><div style="font-size:10px;color:#d6c2a1;">${p.desc}</div></div>
                    <button class="btn-primary" data-ep="${pid}" style="padding:4px 8px;font-size:11px;">Encrustar (200🪙)</button>
                  </div>`;
                }).join('')}
              </div>
            </div>
          </div>`;
          modalBody.querySelectorAll('[data-ew]').forEach(b => b.addEventListener('click', () => { selUid = b.dataset.ew; renderEmbed(); }));
          modalBody.querySelectorAll('[data-hidx]').forEach(b => b.addEventListener('click', () => { selHole = parseInt(b.dataset.hidx, 10); renderEmbed(); }));
          const btnUn = document.getElementById('btn-unembed');
          if (btnUn) btnUn.addEventListener('click', () => {
            const oldP = inst.holes[selHole];
            if (oldP) { state.pearls[oldP] = (state.pearls[oldP] || 0) + 1; inst.holes[selHole] = null; SFX.click(); saveState(); toast('🔮 Pérola removida para a mochila.'); renderEmbed(); }
          });
          modalBody.querySelectorAll('[data-ep]').forEach(b => b.addEventListener('click', () => {
            const pid = b.dataset.ep;
            if (!holeOpen) return toast('❌ Buraco bloqueado!');
            if (state.gold < 200) return toast('❌ Ouro insuficiente (200 Ouro)!');
            if ((state.pearls[pid] || 0) <= 0) return;
            state.gold -= 200;
            state.pearls[pid]--;
            if (inst.holes[selHole]) state.pearls[inst.holes[selHole]] = (state.pearls[inst.holes[selHole]] || 0) + 1;
            inst.holes[selHole] = pid;
            SFX.forgeOk(); saveState(); toast(`🔮 ${PEARL_BY_ID[pid].name} encrustada!`); renderEmbed();
          }));
        };
        renderEmbed();
      } else if (tab === 'compose') {
        const renderComp = () => {
          const inst = state.weapons.find(w => w.uid === selUid) || state.weapons[0];
          selUid = inst.uid;
          const pearls = [
            { key: 'tiger', stat: 'atk', name: 'Tigre (+ATQ)', color: '#f87171' },
            { key: 'turtle', stat: 'def', name: 'Tartaruga (+DEF)', color: '#4ade80' },
            { key: 'dragon', stat: 'agi', name: 'Dragão (+AGI)', color: '#38bdf8' },
            { key: 'phoenix', stat: 'luk', name: 'Fênix (+SOR)', color: '#fbbf24' }
          ];
          modalBody.innerHTML = `<div class="smith-grid">
            <div class="smith-box">
              <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">Arma Alvo</h3>
              ${state.weapons.map(w => {
                const b = WEAPON_BY_ID[w.weaponId];
                return `<button class="item-card ${w.uid === selUid ? 'equipped' : ''}" data-cw="${w.uid}" style="flex-direction:row;align-items:center;padding:5px 8px;margin-bottom:6px;width:100%;">
                  <img src="${ASSETS[b.sprite] || ''}" style="width:34px;height:34px;">
                  <div style="text-align:left;font-size:12px;font-weight:900;color:#fff8dc;">${b.name} +${w.level}</div>
                </button>`;
              }).join('')}
            </div>
            <div class="smith-box">
              <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">Composição (Máx +50 cada)</h3>
              <div class="stats-mini" style="margin-bottom:9px;">
                <span>ATQ: <b>+${inst.comp.atk}</b></span><span>DEF: <b>+${inst.comp.def}</b></span>
                <span>AGI: <b>+${inst.comp.agi}</b></span><span>SOR: <b>+${inst.comp.luk}</b></span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${pearls.map(p => `<div style="display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,0.35);padding:6px 8px;border-radius:8px;">
                  <span style="font-size:12px;font-weight:900;color:${p.color};">${p.name}</span>
                  <div style="display:flex;gap:4px;">${[1,2,3].map(lv => `<button class="ddt-sm-btn" data-comp="${p.key}${lv}" data-stat="${p.stat}" data-lv="${lv}">Nv.${lv} (${state.materials[p.key+lv] || 0})</button>`).join('')}</div>
                </div>`).join('')}
              </div>
            </div>
          </div>`;
          modalBody.querySelectorAll('[data-cw]').forEach(b => b.addEventListener('click', () => { selUid = b.dataset.cw; renderComp(); }));
          modalBody.querySelectorAll('[data-comp]').forEach(b => b.addEventListener('click', () => {
            const k = b.dataset.comp, stat = b.dataset.stat, lv = parseInt(b.dataset.lv, 10);
            if ((state.materials[k] || 0) <= 0) return toast('❌ Sem pérolas desse nível!');
            const targetVal = lv * 10;
            if (inst.comp[stat] >= targetVal) return toast(`✨ Composição já está em +${inst.comp[stat]} (use Pérola Nv.${lv + 1})!`);
            state.materials[k]--;
            const compRates = [80, 55, 35, 22, 12];
            const chance = Math.min(100, (compRates[lv - 1] || 30) + guildBonus);
            if (Math.random() * 100 <= chance) {
              inst.comp[stat] = targetVal; SFX.forgeOk();
              toast(`✨ Composição sucesso! ${stat.toUpperCase()} agora é +${targetVal}!`);
            } else { SFX.forgeFail(); toast('💨 Pérola falhou na composição.'); }
            saveState(); renderComp();
          }));
        };
        renderComp();
      } else if (tab === 'fusion') {
        const renderFus = () => {
          const jRates = [88, 78, 68, 56, 45];
          const jewelEntries = Object.entries(state.jewelry || {}).filter(([k, q]) => {
            const ji = getJewelryInfo(k);
            return ji && ji.lvl < 5 && q > 0;
          });
          const rows = [
            { from: 'stone1', to: 'stone2', label: '4x Pedra Nv.1 → 1x Pedra Nv.2' },
            { from: 'stone2', to: 'stone3', label: '4x Pedra Nv.2 → 1x Pedra Nv.3' },
            { from: 'stone3', to: 'stone4', label: '4x Pedra Nv.3 → 1x Pedra Nv.4' },
            { from: 'stone4', to: 'stone5', label: '4x Pedra Nv.4 → 1x Pedra Nv.5' },
            { from: 'tiger1', to: 'tiger2', label: '4x Tigre Nv.1 → 1x Tigre Nv.2' },
            { from: 'turtle1', to: 'turtle2', label: '4x Tartaruga Nv.1 → 1x Tartaruga Nv.2' },
            { from: 'dragon1', to: 'dragon2', label: '4x Dragão Nv.1 → 1x Dragão Nv.2' },
            { from: 'phoenix1', to: 'phoenix2', label: '4x Fênix Nv.1 → 1x Fênix Nv.2' }
          ];
          modalBody.innerHTML = `
            <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">💍 Fusão 4 → 1 de Anéis & Pulseiras (ItemFusionHandler.cs • 400 Ouro)</h3>
            <div class="grid-cards" style="margin-bottom:14px;">
              ${jewelEntries.length === 0 ? '<div style="font-size:12px;color:#d6c2a1;">Compre 4x Anéis ou Pulseiras +0 no Shopping (aba 🔮 Pérolas & Joias) para fundir até +5!</div>' : jewelEntries.map(([jKey, qty]) => {
                const ji = getJewelryInfo(jKey);
                const nextKey = `${ji.baseId}_${ji.lvl + 1}`;
                const nextJi = getJewelryInfo(nextKey);
                const chance = Math.min(100, (jRates[ji.lvl] || 45) + guildBonus);
                return `<div class="item-card ${qty >= 4 ? 'tier-rara' : ''}">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <img src="${ASSETS[ji.sprite] || ''}" style="width:36px;height:36px;object-fit:contain;">
                    <div>
                      <div style="font-weight:900;font-size:12px;color:#fde047;">4x ${ji.name} → ${nextJi.name}</div>
                      <div style="font-size:10.5px;color:#93c5fd;">Prévia: ATQ+${nextJi.atk} DEF+${nextJi.def} AGI+${nextJi.agi} SOR+${nextJi.luk}</div>
                    </div>
                  </div>
                  <div style="font-size:11px;color:#fde68a;">Possui: <b>${qty}</b> / 4 • Taxa: <b style="color:#4ade80;">${chance}%</b></div>
                  <button class="btn-primary" data-jfrom="${jKey}" data-jto="${nextKey}" data-jrate="${chance}" ${qty < 4 ? 'disabled' : ''}>⚗️ Fundir Joia (400 Ouro)</button>
                </div>`;
              }).join('')}
            </div>
            <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">🪨 Fusão 4 → 1 de Pedras & Pérolas de Composição (100% • 400 Ouro)</h3>
            <div class="grid-cards">${rows.map(r => `<div class="item-card">
              <div style="font-weight:900;font-size:12px;color:#fde047;">${r.label}</div>
              <div style="font-size:11.5px;color:#fde68a;">Possui: <b>${state.materials[r.from] || 0}</b> / 4</div>
              <button class="btn-blue" data-from="${r.from}" data-to="${r.to}" ${(state.materials[r.from] || 0) < 4 ? 'disabled' : ''}>⚗️ Fundir (400 Ouro)</button>
            </div>`).join('')}</div>`;
          modalBody.querySelectorAll('[data-jfrom]').forEach(b => b.addEventListener('click', () => {
            const jf = b.dataset.jfrom, jt = b.dataset.jto, rate = parseInt(b.dataset.jrate, 10);
            if ((state.jewelry[jf] || 0) < 4 || state.gold < 400) return toast('❌ Precisa de 4 joias iguais e 400 Ouro!');
            state.jewelry[jf] -= 4; state.gold -= 400;
            if (Math.random() * 100 <= rate) {
              state.jewelry[jt] = (state.jewelry[jt] || 0) + 1;
              const nji = getJewelryInfo(jt);
              SFX.forgeOk(); toast(`💍 SUCESSO! Fundiu ${nji.name}!`);
              if (nji.lvl >= 3) pushChat(`<span class="chat-rare">[Fusão]</span> ${state.nick} fundiu ${nji.name} no Ferreiro!`);
            } else {
              SFX.forgeFail(); toast('💨 Fusão falhou! Os 4 itens foram consumidos.');
            }
            saveState(); renderFus();
          }));
          modalBody.querySelectorAll('[data-from]').forEach(b => b.addEventListener('click', () => {
            const f = b.dataset.from, t = b.dataset.to;
            if ((state.materials[f] || 0) < 4 || state.gold < 400) return toast('❌ Materiais/Ouro insuficiente!');
            state.materials[f] -= 4; state.gold -= 400; state.materials[t] = (state.materials[t] || 0) + 1;
            SFX.forgeOk(); saveState(); toast('✨ Fusão concluída!'); renderFus();
          }));
        };
        renderFus();
      } else if (tab === 'transfer') {
        let srcUid = state.weapons[0]?.uid, dstUid = state.weapons[1]?.uid || state.weapons[0]?.uid;
        const renderTr = () => {
          modalBody.innerHTML = `<div class="smith-box" style="max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:12px;">
            <p style="margin:0;font-size:12.5px;color:#fde68a;">Transfira Fortalecimento (+1 a +12) e Composição entre duas armas (1.500 Ouro).</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div><label style="font-size:11px;color:#fde047;font-weight:900;">Origem</label>
                <select id="tr-src" style="width:100%;padding:7px;border-radius:8px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;margin-top:4px;">
                  ${state.weapons.map(w => `<option value="${w.uid}" ${w.uid === srcUid ? 'selected' : ''}>${WEAPON_BY_ID[w.weaponId].name} (+${w.level})</option>`).join('')}
                </select></div>
              <div><label style="font-size:11px;color:#38bdf8;font-weight:900;">Destino</label>
                <select id="tr-dst" style="width:100%;padding:7px;border-radius:8px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;margin-top:4px;">
                  ${state.weapons.map(w => `<option value="${w.uid}" ${w.uid === dstUid ? 'selected' : ''}>${WEAPON_BY_ID[w.weaponId].name} (+${w.level})</option>`).join('')}
                </select></div>
            </div>
            <button class="btn-primary" id="btn-do-transfer">🔄 Executar Transferência (1.500 Ouro)</button>
          </div>`;
          document.getElementById('tr-src').addEventListener('change', e => { srcUid = e.target.value; });
          document.getElementById('tr-dst').addEventListener('change', e => { dstUid = e.target.value; });
          document.getElementById('btn-do-transfer').addEventListener('click', () => {
            if (srcUid === dstUid) return toast('❌ Escolha armas diferentes!');
            if (state.gold < 1500) return toast('❌ Ouro insuficiente!');
            const a = state.weapons.find(w => w.uid === srcUid), b = state.weapons.find(w => w.uid === dstUid);
            state.gold -= 1500;
            const tl = a.level, tc = { ...a.comp }, th = [...(a.holes || [null,null,null,null])];
            a.level = b.level; a.comp = { ...b.comp }; a.holes = [...(b.holes || [null,null,null,null])];
            b.level = tl; b.comp = tc; b.holes = th;
            SFX.forgeOk(); saveState(); toast('🔄 Transferência concluída!'); renderTr();
          });
        };
        renderTr();
      }
    });
  }

  /* ---------- SHOPPING ---------- */
  function showShopModal() {
    openModal('🛒 Shopping — 24 Armas, Pérolas & Joias', [
      { id: 'raras', label: '⭐ Armas Raras (3)' },
      { id: 'super', label: '💜 SUPER (11)' },
      { id: 'vip', label: '💙 VIP & Clássicas (10)' },
      { id: 'stones', label: '🔨 Pedras & Amuletos' },
      { id: 'pearls', label: '🔮 Pérolas & Joias' }
    ], (tab) => {
      if (tab === 'stones') {
        const mats = [
          { key: 'stone2', name: 'Pedra Fortalecimento Nv.2', price: 600, curr: 'gold' },
          { key: 'stone3', name: 'Pedra Fortalecimento Nv.3', price: 1500, curr: 'gold' },
          { key: 'stone4', name: 'Pedra Fortalecimento Nv.4', price: 320, curr: 'cupons' },
          { key: 'stone5', name: 'Pedra Fortalecimento Nv.5', price: 750, curr: 'cupons' },
          { key: 'amulet15', name: 'Amuleto da Sorte (+15%)', price: 220, curr: 'cupons' },
          { key: 'amulet25', name: 'Amuleto da Sorte (+25%)', price: 420, curr: 'cupons' },
          { key: 'godSymbol', name: 'Símbolo dos Deuses', price: 500, curr: 'cupons' },
          { key: 'tiger2', name: 'Pérola Tigre Nv.2 (+ATQ)', price: 900, curr: 'gold' },
          { key: 'turtle2', name: 'Pérola Tartaruga Nv.2 (+DEF)', price: 900, curr: 'gold' },
          { key: 'dragon2', name: 'Pérola Dragão Nv.2 (+AGI)', price: 900, curr: 'gold' },
          { key: 'phoenix2', name: 'Pérola Fênix Nv.2 (+SOR)', price: 900, curr: 'gold' }
        ];
        modalBody.innerHTML = `<div class="grid-cards">${mats.map(m => `<div class="item-card">
          <div style="font-weight:900;font-size:12px;color:#fde047;">${m.name}</div>
          <div style="font-size:11px;color:#d6c2a1;">Na mochila: ${state.materials[m.key] || 0}</div>
          <button class="btn-primary" data-bm="${m.key}" data-p="${m.price}" data-c="${m.curr}">Comprar (${m.price} ${m.curr === 'gold' ? '🪙' : '💎'})</button>
        </div>`).join('')}</div>`;
        modalBody.querySelectorAll('[data-bm]').forEach(b => b.addEventListener('click', () => {
          const k = b.dataset.bm, p = parseInt(b.dataset.p, 10), c = b.dataset.c;
          if (state[c] < p) return toast('❌ Saldo insuficiente!');
          state[c] -= p; state.materials[k] = (state.materials[k] || 0) + 1;
          SFX.forgeOk(); saveState(); toast('🛒 Comprado!'); showShopModal();
        }));
      } else if (tab === 'pearls') {
        modalBody.innerHTML = `
          <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">💍 Anéis & Pulseiras +0 (Para Fusão 4 → 1 no Ferreiro)</h3>
          <div class="grid-cards" style="margin-bottom:14px;">
            ${JEWELRY_BASES.map(j => {
              const k0 = j.id + '_0';
              return `<div class="item-card">
                <div style="display:flex;align-items:center;gap:8px;">
                  <img src="${ASSETS[j.sprite] || ''}" style="width:34px;height:34px;">
                  <div style="font-weight:900;font-size:12px;color:#fde047;">${j.name} +0</div>
                </div>
                <div style="font-size:10.5px;color:#d6c2a1;">ATQ:${j.atk} DEF:${j.def} AGI:${j.agi} SOR:${j.luk} • Na mochila: <b>${state.jewelry?.[k0] || 0}</b></div>
                <div style="display:flex;gap:5px;">
                  <button class="btn-primary" data-bj="${k0}" data-q="1" data-p="${j.price}" style="flex:1;">1x (${j.price}🪙)</button>
                  <button class="btn-blue" data-bj="${k0}" data-q="4" data-p="${j.price * 4}" style="flex:1;">4x (${j.price * 4}🪙)</button>
                </div>
              </div>`;
            }).join('')}
          </div>
          <h3 style="margin:0 0 8px;color:#fde047;font-size:13px;">🔮 Pérolas de Encrustação (TemplateAlllist.xml Cat 11)</h3>
          <div class="grid-cards">
            ${PEARLS_DB.map(p => `<div class="item-card">
              <div style="font-weight:900;font-size:12px;color:#fde047;">${p.icon} ${p.name}</div>
              <div style="font-size:10.5px;color:#d6c2a1;">${p.desc}</div>
              <div style="font-size:10.5px;color:#93c5fd;">Na mochila: <b>${state.pearls?.[p.id] || 0}</b></div>
              <button class="btn-primary" data-bp="${p.id}" data-p="${p.price}" data-c="${p.curr}">Comprar (${p.price} ${p.curr === 'gold' ? '🪙' : '💎'})</button>
            </div>`).join('')}
          </div>`;
        modalBody.querySelectorAll('[data-bj]').forEach(b => b.addEventListener('click', () => {
          const k = b.dataset.bj, q = parseInt(b.dataset.q, 10), p = parseInt(b.dataset.p, 10);
          if (state.gold < p) return toast('❌ Ouro insuficiente!');
          state.gold -= p; state.jewelry[k] = (state.jewelry[k] || 0) + q;
          SFX.forgeOk(); saveState(); toast(`💍 +${q} joia(s) adicionadas para fusão!`); showShopModal();
        }));
        modalBody.querySelectorAll('[data-bp]').forEach(b => b.addEventListener('click', () => {
          const pid = b.dataset.bp, p = parseInt(b.dataset.p, 10), c = b.dataset.c;
          if (state[c] < p) return toast('❌ Saldo insuficiente!');
          state[c] -= p; state.pearls[pid] = (state.pearls[pid] || 0) + 1;
          SFX.forgeOk(); saveState(); toast('🔮 Pérola comprada! Encruste no Ferreiro.'); showShopModal();
        }));
      } else {
        const list = WEAPONS.filter(w => tab === 'raras' ? w.tier === 'rara' : tab === 'super' ? w.tier === 'super' : (w.tier === 'vip' || w.tier === 'comum'));
        modalBody.innerHTML = `<div class="grid-cards">${list.map(w => `<div class="item-card tier-${w.tier}">
          <div class="item-head">
            <img class="item-icon" src="${ASSETS[w.sprite] || ''}" alt="${w.name}">
            <div><div class="item-name">${w.name}</div><span class="tier-tag tag-${w.tier}">${w.tier}</span></div>
          </div>
          <div class="stats-mini">
            <span>Dano: <b>${w.damage}</b></span><span>Ângulo: <b>${w.minAngle}°–${w.maxAngle}°</b></span>
            <span>ATQ: <b>${w.atk}</b></span><span>DEF: <b>${w.def}</b></span>
            <span>AGI: <b>${w.agi}</b></span><span>SOR: <b>${w.luk}</b></span>
          </div>
          <div class="card-desc">${w.desc}</div>
          <button class="btn-primary" data-bw="${w.id}">Comprar (${w.price.toLocaleString('pt-BR')} ${w.currency === 'gold' ? '🪙' : '💎'})</button>
        </div>`).join('')}</div>`;
        modalBody.querySelectorAll('[data-bw]').forEach(b => b.addEventListener('click', () => {
          const w = WEAPON_BY_ID[b.dataset.bw];
          if (state[w.currency] < w.price) return toast('❌ Saldo insuficiente!');
          state[w.currency] -= w.price;
          state.weapons.push(createWeaponInstance(w.id, 0));
          SFX.forgeOk(); saveState();
          toast(`🎉 ${w.name} comprada!`);
          if (w.tier === 'rara') pushChat(`<span class="chat-rare">[Shopping]</span> ${state.nick} adquiriu a arma rara ${w.name}!`);
        }));
      }
    });
  }

  /* ---------- EXTRA CLASSIC PLAZA BUILDINGS (LEILÃO, LAB, SOCIEDADE, SPA, IGREJA, HALL DA FAMA) ---------- */
  function showAuctionModal() {
    openModal('⚖️ Casa de Leilões — Ofertas Relâmpago', null, () => {
      const deals = [
        { id: 'pike', label: 'Verdadeira Lança da Antiguidade +3', cost: 2600, curr: 'cupons', lvl: 3 },
        { id: 'bullhead', label: 'Verdadeira Cabeça de Boi +3', cost: 2900, curr: 'cupons', lvl: 3 },
        { id: 'goldgun', label: 'VIP AK-48 Dourada +5', cost: 1600, curr: 'cupons', lvl: 5 }
      ];
      modalBody.innerHTML = `<div class="grid-cards">${deals.map(d => {
        const w = WEAPON_BY_ID[d.id];
        return `<div class="item-card tier-${w.tier}">
          <div class="item-head"><img class="item-icon" src="${ASSETS[w.sprite] || ''}"><div class="item-name">${d.label}</div></div>
          <div class="card-desc">Arremate imediato já fortalecido (+${d.lvl})!</div>
          <button class="btn-primary" data-auc="${d.id}" data-cost="${d.cost}" data-lvl="${d.lvl}">⚖️ Arrematar (${d.cost} 💎)</button>
        </div>`;
      }).join('')}</div>`;
      modalBody.querySelectorAll('[data-auc]').forEach(b => b.addEventListener('click', () => {
        const cost = parseInt(b.dataset.cost, 10), lvl = parseInt(b.dataset.lvl, 10);
        if (state.cupons < cost) return toast('❌ Cupons insuficientes!');
        state.cupons -= cost;
        state.weapons.push(createWeaponInstance(b.dataset.auc, lvl));
        SFX.victory(); saveState();
        toast(`⚖️ Arrematou ${WEAPON_BY_ID[b.dataset.auc].name} +${lvl}!`);
      }));
    });
  }

  function showLabModal() {
    openModal('📐 Laboratório de Combate — Tabela de Ângulo & Vento', null, () => {
      modalBody.innerHTML = `<div class="smith-box" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
        <p style="margin:0;color:#fde68a;">Simule o cálculo clássico de <b>Ângulo 65° / 50° / 30°</b> compensando o vento (fórmula tradicional DDTank: <code>Ângulo Real = Base ± (Vento × 2)</code>):</p>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <div><label>Distância (1–20):</label><input id="lab-dist" type="number" value="10" min="1" max="20" style="width:100%;padding:6px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;border-radius:6px;"></div>
          <div><label>Vento (-5 a +5):</label><input id="lab-wind" type="number" step="0.5" value="1.5" min="-5" max="5" style="width:100%;padding:6px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;border-radius:6px;"></div>
          <div><label>Ângulo Base:</label><select id="lab-base" style="width:100%;padding:6px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;border-radius:6px;"><option value="65">65° (Alto)</option><option value="50">50° (Médio)</option><option value="30">30° (Baixo)</option></select></div>
        </div>
        <div id="lab-out" style="background:rgba(0,0,0,0.45);padding:10px;border-radius:8px;border:1px solid #f5b935;color:#4ade80;font-weight:900;font-size:14px;"></div>
      </div>`;
      const calc = () => {
        const d = parseFloat(document.getElementById('lab-dist').value) || 10;
        const w = parseFloat(document.getElementById('lab-wind').value) || 0;
        const base = parseInt(document.getElementById('lab-base').value, 10);
        const adjAng = Math.round(base + w * 2);
        const pwr = Math.min(100, Math.max(15, Math.round(Math.sqrt(d / 20) * (base === 65 ? 92 : base === 50 ? 82 : 74))));
        document.getElementById('lab-out').textContent = `🎯 Ajuste Recomendado: Ângulo ${adjAng}° • Força ~${pwr}`;
      };
      ['lab-dist', 'lab-wind', 'lab-base'].forEach(id => document.getElementById(id).addEventListener('input', calc));
      calc();
    });
  }

  function showGuildModal() {
    openModal('🏰 Sociedade — Clube do Ferreiro', null, () => {
      const renderG = () => {
        const cost = state.guildLevel * 3000;
        modalBody.innerHTML = `<div class="smith-box" style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;">
          <div style="font-size:18px;font-weight:900;color:#fde047;">Sociedade Brasil Nv. ${state.guildLevel}</div>
          <div style="font-size:13px;color:#86efac;">Bônus ativo no Ferreiro: <b>+${(state.guildLevel - 1) * 5}%</b> de chance de sucesso!</div>
          <button class="btn-primary" id="btn-up-guild" ${state.guildLevel >= 5 ? 'disabled' : ''}>
            ${state.guildLevel >= 5 ? '⭐ Nível Máximo (Nv.5)' : `⬆️ Doar e Subir para Nv.${state.guildLevel + 1} (${cost} Ouro)`}
          </button>
        </div>`;
        document.getElementById('btn-up-guild').addEventListener('click', () => {
          if (state.guildLevel >= 5 || state.gold < cost) return toast('❌ Ouro insuficiente!');
          state.gold -= cost; state.guildLevel++; SFX.forgeOk(); saveState();
          toast(`🏰 Sociedade subiu para Nv.${state.guildLevel}!`); renderG();
        });
      };
      renderG();
    });
  }

  function showSpaModal() {
    openModal('♨️ Fontes Termais — Relaxamento & XP', null, () => {
      modalBody.innerHTML = `<div class="smith-box" style="text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;">
        <p style="margin:0;font-size:13px;color:#fde68a;">Descanse nas Fontes Termais clássicas para receber <b>+150 XP</b> e <b>+300 Ouro</b>!</p>
        <button class="btn-green" id="btn-spa-relax">♨️ Banhar-se nas Fontes Termais</button>
      </div>`;
      document.getElementById('btn-spa-relax').addEventListener('click', () => {
        state.gold += 300; addXp(150); SFX.heal();
        toast('♨️ +150 XP e +300 Ouro recebidos!');
      });
    });
  }

  function showChurchModal() {
    openModal('⛪ Igreja — Salão de Casamento Oficial (DDTank v2.3)', null, () => {
      modalBody.innerHTML = `<div class="church-hall-stage">
        <canvas id="church-hall-canvas" width="520" height="210"></canvas>
        <p style="margin:8px 0 6px;font-size:12.5px;color:#fde68a;text-align:center;">Trajes nupciais reais de <b>assets/full_pack/church/</b> • Receba a Bênção permanente de <b>+35 Sorte</b> em combate!</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button class="btn-primary" id="btn-bless" ${state.churchBlessing ? 'disabled' : ''}>
            ${state.churchBlessing ? '✔ Bênção Ativa (+35 Sorte)' : '⛪ Ativar Bênção (1.000 Ouro)'}
          </button>
          <button class="btn-green" id="btn-church-fireworks">🎆 Soltar Fogos da Cerimônia</button>
        </div>
      </div>`;
      if (window.DDT_AVATAR) {
        const modLook = window.DDT_AVATAR.ensureModularLook(state);
        window.DDT_AVATAR.startChurchCanvas(document.getElementById('church-hall-canvas'), modLook, state.nick);
        document.getElementById('btn-church-fireworks')?.addEventListener('click', () => {
          window.DDT_AVATAR.spawnChurchFirework();
          setTimeout(() => window.DDT_AVATAR.spawnChurchFirework(), 180);
          SFX.forgeOk();
          pushChat(`<span class="chat-rare">[Igreja]</span> 🎆 ${state.nick} celebrou com fogos de artifício no Salão de Casamento!`);
        });
      }
      document.getElementById('btn-bless').addEventListener('click', () => {
        if (state.churchBlessing || state.gold < 1000) return toast('❌ Ouro insuficiente!');
        state.gold -= 1000; state.churchBlessing = true; SFX.victory(); saveState();
        if (window.DDT_AVATAR) { window.DDT_AVATAR.spawnChurchFirework(); window.DDT_AVATAR.spawnChurchFirework(); }
        toast('⛪ Bênção ativada! +35 Sorte permanente!'); showChurchModal();
      });
    });
  }

  function showFameModal() {
    openModal('🏆 Hall da Fama — Ranking do Servidor', null, () => {
      const ps = calcPlayerStats();
      const board = [
        { name: 'LendaDoBumerangue', fc: 14200, wins: 84 },
        { name: 'ReiDaLanca', fc: 11850, wins: 62 },
        { name: 'MinotauroBR', fc: 9400, wins: 45 },
        { name: state.nick + ' (Você)', fc: ps.fc, wins: state.wins, me: true },
        { name: 'Recruta65', fc: 3100, wins: 12 }
      ].sort((a, b) => b.fc - a.fc);
      modalBody.innerHTML = `<div style="display:flex;flex-direction:column;gap:7px;">${board.map((r, i) => `
        <div class="item-card ${r.me ? 'equipped' : ''}" style="flex-direction:row;justify-content:space-between;align-items:center;">
          <div style="font-weight:900;color:${i === 0 ? '#fde047' : '#fff'};">#${i + 1} ${r.name}</div>
          <div style="font-size:12px;color:#fde68a;">FC: <b>${r.fc.toLocaleString('pt-BR')}</b> • Vitórias: <b>${r.wins}</b></div>
        </div>`).join('')}</div>`;
    });
  }

  /* ---------- MISSÕES & PERFIL ---------- */
  function showQuestsModal() {
    openModal('📜 Missões & Eventos Oficiais (QuestList + ActiveList.xml)', [
      { id: 'quests', label: '📜 Missões (8)' },
      { id: 'events', label: '🎁 Eventos do Servidor (4)' }
    ], (tab) => {
      if (tab === 'events') {
        const renderEv = () => {
          modalBody.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">${SERVER_EVENTS.map(ev => {
            const claimed = !!state.questsClaimed[ev.id];
            const rewStr = Object.entries(ev.reward).map(([k, v]) => `${v} ${k}`).join(' • ');
            return `<div class="item-card tier-rara" style="flex-direction:row;align-items:center;justify-content:space-between;gap:10px;">
              <div>
                <div style="font-weight:900;font-size:13px;color:#fde047;">${ev.title}</div>
                <div style="font-size:11.5px;color:#f5deb3;">${ev.desc}</div>
                <div style="font-size:11px;color:#4ade80;margin-top:2px;">Prêmio: ${rewStr}</div>
              </div>
              <button class="${claimed ? 'ddt-sm-btn' : 'btn-primary'}" data-ev="${ev.id}" ${claimed ? 'disabled' : ''}>${claimed ? '✔ Resgatado' : '🎁 Resgatar'}</button>
            </div>`;
          }).join('')}</div>`;
          modalBody.querySelectorAll('[data-ev]').forEach(b => b.addEventListener('click', () => {
            const ev = SERVER_EVENTS.find(x => x.id === b.dataset.ev);
            if (!ev || state.questsClaimed[ev.id]) return;
            state.questsClaimed[ev.id] = true;
            for (const [k, v] of Object.entries(ev.reward)) {
              if (k === 'gold' || k === 'cupons' || k === 'medals') state[k] += v;
              else state.materials[k] = (state.materials[k] || 0) + v;
            }
            if (ev.id === 'ev_51') state.jewelry['j_ring_rom_0'] = (state.jewelry['j_ring_rom_0'] || 0) + 4;
            SFX.forgeOk(); saveState(); toast(`🎁 Evento "${ev.title}" resgatado!`); renderEv();
          }));
        };
        renderEv();
        return;
      }
      const renderQ = () => {
        modalBody.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">${QUESTS.map(q => {
          const val = Math.min(q.goal, q.getVal()), done = val >= q.goal, claimed = !!state.questsClaimed[q.id];
          const rewStr = Object.entries(q.reward).map(([k, v]) => `${v} ${k}`).join(' • ');
          return `<div class="item-card" style="flex-direction:row;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-weight:900;font-size:13.5px;color:#fde047;">${q.title}</div>
              <div style="font-size:11.5px;color:#f5deb3;">${q.desc}</div>
              <div style="font-size:11px;color:#38bdf8;margin-top:2px;">Progresso: <b>${val}/${q.goal}</b> | Prêmio: ${rewStr}</div>
            </div>
            <button class="${claimed ? 'ddt-sm-btn' : done ? 'btn-green' : 'ddt-sm-btn'}" data-claim="${q.id}" ${(!done || claimed) ? 'disabled' : ''}>
              ${claimed ? '✔ Concluída' : done ? '🎁 Resgatar' : 'Em andamento'}
            </button>
          </div>`;
        }).join('')}</div>`;
        modalBody.querySelectorAll('[data-claim]').forEach(b => b.addEventListener('click', () => {
          const q = QUESTS.find(x => x.id === b.dataset.claim);
          if (!q || state.questsClaimed[q.id] || q.getVal() < q.goal) return;
          state.questsClaimed[q.id] = true;
          for (const [k, v] of Object.entries(q.reward)) {
            if (k === 'gold' || k === 'cupons' || k === 'medals') state[k] += v;
            else state.materials[k] = (state.materials[k] || 0) + v;
          }
          SFX.victory(); saveState(); toast(`🎁 Missão "${q.title}" resgatada!`); renderQ();
        }));
      };
      renderQ();
    });
  }

  function showProfileModal() {
    openModal('👤 Perfil & Força de Combate', null, () => {
      const ps = calcPlayerStats();
      modalBody.innerHTML = `<div class="smith-grid">
        <div class="smith-box" style="display:flex;flex-direction:column;gap:9px;">
          <div style="display:flex;gap:8px;">
            <input id="inp-nick" value="${state.nick}" maxlength="16" style="flex:1;padding:7px;border-radius:8px;background:#1a0e06;color:#fff;border:1px solid #a66a2c;font-weight:900;">
            <button class="btn-blue" id="btn-save-nick">Salvar</button>
          </div>
          <div class="stats-mini" style="font-size:12px;padding:9px;">
            <span>FC: <b style="color:#fb923c;">${ps.fc.toLocaleString('pt-BR')}</b></span><span>Nível: <b>${state.level}</b></span>
            <span>HP Máx: <b style="color:#4ade80;">${ps.maxHp}</b></span><span>Dano Arma: <b style="color:#fde047;">${ps.ws.damage}</b></span>
            <span>ATQ: <b>${ps.atk}</b></span><span>DEF: <b>${ps.def}</b></span>
            <span>AGI: <b>${ps.agi}</b></span><span>SOR: <b>${ps.luk}</b></span>
            <span>Vitórias: <b>${state.wins}</b></span><span>PvE: <b>${state.pveClears}</b></span>
          </div>
          <button class="btn-red" id="btn-reset-save" style="margin-top:auto;">🗑 Resetar Save Local</button>
        </div>
        <div class="forge-stage">
          <img src="${ASSETS[ps.ws.base.sprite] || ''}" style="width:84px;height:84px;object-fit:contain;">
          <div style="font-weight:900;font-size:14px;color:#fde047;">${ps.ws.base.name} +${ps.eq.level}</div>
          <div style="font-size:11.5px;color:#f5deb3;text-align:center;">${ps.ws.base.desc}</div>
        </div>
      </div>`;
      document.getElementById('btn-save-nick').addEventListener('click', () => {
        const v = document.getElementById('inp-nick').value.trim();
        if (v) { state.nick = v; saveState(); toast('✅ Apelido salvo!'); }
      });
      document.getElementById('btn-reset-save').addEventListener('click', () => {
        state = defaultState(); saveState(); closeModal(); toast('🔄 Save reiniciado!');
      });
    });
  }

  /* =========================================================
     8. 2D CANVAS 60 FPS ENGINE WITH REAL fore.png TERRAIN!
     ========================================================= */
  const WORLD_W = 960;
  const WORLD_H = 480;
  const GRAVITY = 390;
  const WIND_ACCEL = 38;

  const canvas = document.getElementById('battle-canvas');
  const ctx = canvas.getContext('2d');
  const compassCanvas = document.getElementById('compass-canvas');
  const compCtx = compassCanvas.getContext('2d');
  const terrainCanvas = document.createElement('canvas');
  terrainCanvas.width = WORLD_W;
  terrainCanvas.height = WORLD_H;
  const tCtx = terrainCanvas.getContext('2d', { willReadFrequently: true });

  let battle = null, rafId = null;
  const imgCache = {};
  function getImg(key) {
    if (!key || !ASSETS[key]) return null;
    if (!imgCache[key]) { const im = new Image(); im.src = ASSETS[key]; imgCache[key] = im; }
    return imgCache[key];
  }

  function resizeBattleCanvas() {
    const wrap = document.getElementById('canvas-wrap');
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(200, Math.floor(rect.height * dpr));
  }
  window.addEventListener('resize', resizeBattleCanvas);

  function loadRealTerrain(mapId, onReady) {
    tCtx.clearRect(0, 0, WORLD_W, WORLD_H);
    const foreSrc = ASSETS['fore_' + mapId];
    if (foreSrc) {
      const im = new Image();
      im.onload = () => {
        tCtx.clearRect(0, 0, WORLD_W, WORLD_H);
        tCtx.drawImage(im, 0, 0, WORLD_W, WORLD_H);
        onReady();
      };
      im.onerror = () => { fallbackTerrain(); onReady(); };
      im.src = foreSrc;
    } else {
      fallbackTerrain();
      onReady();
    }
  }

  function fallbackTerrain() {
    tCtx.fillStyle = '#5c3a21';
    tCtx.fillRect(40, 340, WORLD_W - 80, 120);
    tCtx.fillStyle = '#4ade80';
    tCtx.fillRect(40, 336, WORLD_W - 80, 12);
  }

  function isSolid(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= WORLD_W || iy < 0 || iy >= WORLD_H) return false;
    return tCtx.getImageData(ix, iy, 1, 1).data[3] > 35;
  }

  function findGroundY(x) {
    for (let y = 30; y < WORLD_H - 12; y += 2) {
      if (isSolid(x, y)) return y;
    }
    return 320;
  }
  function calcTerrainSlope(u) {
    const yL = findGroundY(Math.max(12, u.x - 10));
    const yR = findGroundY(Math.min(WORLD_W - 12, u.x + 10));
    const rawDeg = Math.atan2(yL - yR, 20) * (180 / Math.PI) * u.facing;
    return Math.max(-35, Math.min(35, Math.round(rawDeg)));
  }

  function carveCrater(x, y, radius) {
    tCtx.save();
    tCtx.globalCompositeOperation = 'source-atop';
    tCtx.fillStyle = 'rgba(20, 10, 4, 0.72)';
    tCtx.beginPath();
    tCtx.arc(x, y, radius + 6, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.globalCompositeOperation = 'destination-out';
    tCtx.beginPath();
    tCtx.arc(x, y, radius, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.restore();
  }

  function startBattle(config) {
    SFX.init(); SFX.playBgm('bgm_battle');
    document.getElementById('plaza-view').style.display = 'none';
    document.getElementById('battle-view').classList.add('active');
    resizeBattleCanvas();

    battle = {
      config, stageIdx: 0, turnNum: 1, wind: 0,
      turnTimeMax: config.turnTime || 15,
      turnTimeLeft: config.turnTime || 15,
      lastTickSec: 99,
      units: [], projectiles: [], particles: [], shockwaves: [], expAnims: [], floatTexts: [], itemPopups: [], camX: 240, camY: 280, camZoom: 1.48, camManualUntil: 0, camManualX: 500, camManualY: 280, draggingMini: false,
      activeUnitId: null, phase: 'aim',
      charging: false, power: 0, powerDir: 1, lastPower: null, targetPin: null,
      selectedItems: [], powArmed: false,
      shake: 0, animClock: 0, keys: {}
    };

    setupStage(0);
    if (rafId) cancelAnimationFrame(rafId);
    let lastTs = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.033, (ts - lastTs) / 1000);
      lastTs = ts;
      if (battle) {
        battle.animClock += dt;
        updateBattle(dt);
        drawBattle();
        drawCompass();
        rafId = requestAnimationFrame(loop);
      }
    };
    rafId = requestAnimationFrame(loop);
  }

  function setupStage(stageIdx) {
    battle.stageIdx = stageIdx;
    const st = battle.config.stages[stageIdx];
    loadRealTerrain(battle.config.mapId, () => {
      if (!battle) return;
      const ps = calcPlayerStats();
      const prevPlayer = battle.units.find(u => u.isPlayer);
      const pX = 165;
      const playerUnit = {
        id: 'player', name: state.nick, isPlayer: true, team: 'player',
        x: pX, y: findGroundY(pX) - 22, vx: 0, vy: 0, facing: 1,
        angle: Math.max(ps.ws.base.minAngle, Math.min(ps.ws.base.maxAngle, 40)),
        minAngle: ps.ws.base.minAngle, maxAngle: ps.ws.base.maxAngle,
        hp: prevPlayer ? Math.min(ps.maxHp, prevPlayer.hp + Math.round(ps.maxHp * 0.25)) : ps.maxHp,
        maxHp: ps.maxHp, damage: ps.ws.damage, atk: ps.atk, def: ps.def, agi: ps.agi, luk: ps.luk,
        crater: ps.ws.base.crater, weapon: ps.ws.base, weaponLvl: ps.eq.level,
        stamina: 240, maxStamina: 240, rage: prevPlayer ? prevPlayer.rage : 80,
        delay: 0, frozen: 0, invis: 0, shieldBuff: 0, shieldTurns: 0, offhandCd: 0, slopeDeg: 0,
        size: 20, color: '#38bdf8', alive: true, swingAnim: 0, walkPhase: 0
      };

      const enemies = st.enemies.map((e, i) => {
        const ex = Math.min(WORLD_W - 110, 680 + i * 120);
        return {
          id: 'enemy_' + i, name: e.name, isPlayer: false, team: 'enemy',
          x: ex, y: findGroundY(ex) - e.size, vx: 0, vy: 0, facing: -1,
          angle: 48, minAngle: 15, maxAngle: 75,
          hp: e.hp, maxHp: e.hp, damage: Math.round(e.atk * 1.12),
          atk: e.atk, def: e.def, agi: 90, luk: 60,
          crater: e.role === 'boss' ? 40 : 26,
          stamina: 200, maxStamina: 200, rage: 0, delay: 120 + i * 55,
          frozen: 0, invis: 0, size: e.size || 22, color: e.color || '#ef4444',
          role: e.role || 'bugu', bossSkill: e.bossSkill || null, alive: true, swingAnim: 0, walkPhase: 0
        };
      });

      battle.units = [playerUnit, ...enemies];
      battle.projectiles = []; battle.particles = []; battle.floatTexts = [];
      battle.turnNum = 1;
      document.getElementById('hud-stage-label').textContent = st.title;
      document.getElementById('hud-angle-range').textContent = `Limite: ${playerUnit.minAngle}°–${playerUnit.maxAngle}°`;
      renderCombatItemsBar();
      if (stageIdx === 0) {
        const vs = document.getElementById('vs-overlay');
        const vc = document.getElementById('vs-cards');
        const opp = enemies[enemies.length - 1];
        vc.innerHTML = `
          <div class="vs-card"><img src="${ASSETS[playerUnit.weapon.sprite] || ''}" style="width:54px;height:54px;"><div style="font-weight:900;color:#38bdf8;margin-top:4px;">${playerUnit.name}</div><div style="font-size:11px;color:#fde68a;">FC ${ps.fc.toLocaleString('pt-BR')}</div></div>
          <div style="font-size:32px;font-weight:900;color:#ef4444;">VS</div>
          <div class="vs-card"><div style="font-size:36px;">${opp.role === 'boss' ? '👑' : '⚔️'}</div><div style="font-weight:900;color:#fca5a5;margin-top:4px;">${opp.name}</div><div style="font-size:11px;color:#fde68a;">HP ${opp.maxHp}</div></div>`;
        vs.classList.add('show');
        SFX.pow();
        setTimeout(() => { vs.classList.remove('show'); if (battle) nextTurn(); }, 1300);
      } else {
        nextTurn();
      }
    });
  }

  function nextTurn() {
    if (!battle || battle.phase === 'ended') return;
    const aliveP = battle.units.filter(u => u.alive && u.team === 'player');
    const aliveE = battle.units.filter(u => u.alive && u.team === 'enemy');
    if (aliveP.length === 0) return endBattle(false);
    if (aliveE.length === 0) {
      if (battle.stageIdx + 1 < battle.config.stages.length) {
        toast(`⚔️ Estágio vencido! Próximo: ${battle.config.stages[battle.stageIdx + 1].title}`);
        SFX.forgeOk();
        setTimeout(() => { if (battle) setupStage(battle.stageIdx + 1); }, 1000);
      } else endBattle(true);
      return;
    }

    battle.wind = Math.round((Math.random() * 10 - 5) * 10) / 10;
    const alive = battle.units.filter(u => u.alive).sort((a, b) => a.delay - b.delay);
    const active = alive[0];
    const minD = active.delay;
    alive.forEach(u => { u.delay -= minD; });

    battle.activeUnitId = active.id;
    battle.selectedItems = []; battle.powArmed = false;
    battle.charging = false; battle.power = 0;
    active.stamina = active.maxStamina;
    if (active.invis > 0) active.invis--;
    if (active.offhandCd > 0) active.offhandCd--;
    if (active.shieldTurns > 0) { active.shieldTurns--; if (active.shieldTurns === 0) active.shieldBuff = 0; }
    if (active.frozen > 0) {
      active.frozen--;
      addFloatText(active.x, active.y - 34, '❄ CONGELADO!', '#38bdf8');
      active.delay += 120;
      setTimeout(() => nextTurn(), 700);
      updateBattleHud();
      return;
    }

    battle.turnNum++;
    battle.turnTimeLeft = battle.turnTimeMax;
    battle.lastTickSec = Math.ceil(battle.turnTimeLeft);
    if (active.isPlayer) battle.phase = 'aim';
    else {
      battle.phase = 'ai';
      if (active.bossSkill && BOSS_QUOTES[active.bossSkill]) {
        const q = BOSS_QUOTES[active.bossSkill];
        active.speech = q[Math.floor(Math.random() * q.length)];
        active.speechTimer = 2.6;
      }
      setTimeout(() => runEnemyAI(active), 800);
    }
    updateBattleHud();
    renderCombatItemsBar();
  }

  function runEnemyAI(enemy) {
    if (!battle || !enemy.alive || battle.phase !== 'ai') return;
    const target = battle.units.find(u => u.isPlayer && u.alive);
    if (!target) return nextTurn();

    enemy.facing = target.x < enemy.x ? -1 : 1;
    if (enemy.role !== 'boss' && Math.random() < 0.45) moveUnit(enemy, (Math.random() < 0.5 ? -1 : 1) * 28);

    const dx = target.x - enemy.x, dy = target.y - enemy.y;
    const aimAngle = enemy.bossSkill === 'demon' ? 54 : 45 + (Math.random() * 10 - 5);
    enemy.angle = Math.round(aimAngle);
    const rad = (aimAngle * Math.PI) / 180;
    const dist = Math.abs(dx);
    let vNeed = Math.sqrt(Math.max(100, (dist * GRAVITY) / Math.max(0.35, Math.sin(2 * rad))));
    vNeed -= (battle.wind * WIND_ACCEL * enemy.facing) * 0.42;
    vNeed += (-dy) * 0.35;
    const err = target.invis > 0 ? (Math.random() * 240 - 120) : (Math.random() * 68 - 34);
    const speed = Math.max(190, Math.min(760, vNeed + err));
    const powerPct = Math.max(18, Math.min(98, Math.round(((speed - 140) / 620) * 100)));

    let shots = 1, spread = 1;
    if (enemy.bossSkill === 'queen' && Math.random() < 0.45) { addFloatText(enemy.x, enemy.y - 44, '👑 Flechas da Rainha!', '#e879f9'); spread = 3; }
    else if (enemy.bossSkill === 'mathias' && Math.random() < 0.45) { addFloatText(enemy.x, enemy.y - 44, '⚔️ Rajada de Mathias!', '#fde047'); shots = 2; }
    else if (enemy.bossSkill === 'king' && Math.random() < 0.5) { addFloatText(enemy.x, enemy.y - 44, '👑 Fúria do Rei Bugu!', '#f59e0b'); shots = 2; }
    else if (enemy.bossSkill === 'minotaur' && Math.random() < 0.5) { addFloatText(enemy.x, enemy.y - 44, '🐂 Machado Sísmico!', '#ef4444'); enemy.crater = 52; }
    else if (enemy.bossSkill === 'demon' && Math.random() < 0.55) { addFloatText(enemy.x, enemy.y - 44, '😈 Meteoros Sombrios!', '#a855f7'); spread = 3; }

    fireVolley(enemy, powerPct, { shots, spread, dmgMult: 1, fly: false, ice: false, homing: false, pierce: 0, isPow: false });
  }

  function showPowCutin(shooter) {
    const el = document.getElementById('pow-cutin');
    const img = document.getElementById('pow-cutin-img');
    const txt = document.getElementById('pow-cutin-text');
    img.src = ASSETS[shooter.weapon?.sprite] || '';
    const labels = {
      boomerang: 'POW! TEMPESTADE DO AMOR!',
      pike: 'POW! TROVÃO ANCESTRAL!',
      bullhead: 'POW! FÚRIA DO MINOTAURO!'
    };
    txt.textContent = labels[shooter.weapon?.rareType] || 'ESPECIAL POW!';
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 950);
  }

  function fireVolley(shooter, powerPct, mods) {
    battle.phase = 'firing';
    const speedBase = 140 + (powerPct / 100) * 620;
    const isRare = shooter.isPlayer && shooter.weapon?.tier === 'rara';

    if (mods.isPow) {
      SFX.pow();
      battle.shake = 14;
      state.powUsed++; saveState();
      showPowCutin(shooter);
    }

    let firedCount = 0;
    const spawnShot = () => {
      if (!battle) return;
      shooter.swingAnim = 0.35;
      SFX.shoot(isRare || mods.isPow);
      const angles = mods.spread === 3 ? [-5, 0, 5] : [0];
      const effBaseAng = shooter.angle + (shooter.isPlayer ? (shooter.slopeDeg || 0) : 0);
      angles.forEach(dA => {
        const r = ((effBaseAng + dA) * Math.PI) / 180;
        const craterMult = mods.nocrater ? 0 : (mods.atomic ? 2.2 : (mods.isPow ? 1.45 : 1)) * (mods.fly ? 0 : 1);
        battle.projectiles.push({
          x: shooter.x + shooter.facing * 18, y: shooter.y - 10,
          vx: Math.cos(r) * speedBase * shooter.facing, vy: -Math.sin(r) * speedBase,
          shooterId: shooter.id, team: shooter.team,
          dmgMult: mods.dmgMult * (mods.spread === 3 ? 0.62 : 1) * (mods.atomic ? 1.25 : 1),
          crater: Math.round(shooter.crater * craterMult),
          fly: mods.fly, ice: mods.ice, homing: mods.homing,
          pierce: mods.pierce || (shooter.weapon?.rareType === 'pike' ? 0.25 : 0),
          isPow: mods.isPow, rareType: shooter.weapon?.rareType || null,
          sprite: shooter.weapon?.sprite || null,
          color: mods.ice ? '#38bdf8' : mods.fly ? '#f8fafc' : (shooter.weapon?.projColor || '#f97316'),
          trailColor: mods.ice ? '#bae6fd' : (shooter.weapon?.trailColor || '#fde047'),
          spin: 0, age: 0, trail: []
        });
      });
      firedCount++;
      if (firedCount < mods.shots) setTimeout(spawnShot, 230);
    };
    const agiReduce = Math.min(55, Math.round((shooter.agi || 50) * 0.14));
    shooter.delay += Math.max(85, 145 + (mods.shots - 1) * 42 + (mods.isPow ? 85 : 0) - agiReduce);
    setTimeout(spawnShot, mods.isPow ? 420 : 0);
  }

  function triggerPlayerFire() {
    if (!battle || battle.phase !== 'aim') return;
    const player = battle.units.find(u => u.id === battle.activeUnitId && u.isPlayer);
    if (!player) return;
    const pwr = Math.max(8, Math.round(battle.power));
    battle.lastPower = pwr;
    battle.charging = false;

    const sel = battle.selectedItems;
    let shots = 1 + (sel.includes('plus2') ? 2 : 0) + (sel.includes('plus1') ? 1 : 0);
    let spread = sel.includes('triple') ? 3 : 1;
    let dmgMult = 1
      * (sel.includes('dmg50') ? 1.5 : 1) * (sel.includes('dmg40') ? 1.4 : 1)
      * (sel.includes('dmg30') ? 1.3 : 1) * (sel.includes('dmg20') ? 1.2 : 1)
      * (sel.includes('dmg10') ? 1.1 : 1);
    let isPow = false;
    // EXACT Player.cs L2856: if (base.Dander >= 200)
    if (battle.powArmed && player.rage >= 200) {
      isPow = true; player.rage = 0;
      dmgMult *= player.weapon?.rareType === 'bullhead' ? 2.4 : 2.0;
      if (player.weapon?.rareType === 'boomerang') spread = 3;
      if (player.weapon?.rareType === 'pike') shots = Math.max(shots, 2);
    }
    fireVolley(player, pwr, {
      shots, spread, dmgMult, fly: sel.includes('fly'), ice: sel.includes('ice'),
      homing: sel.includes('homing'), pierce: sel.includes('pierce') ? 1 : 0,
      nocrater: sel.includes('nocrater'), atomic: sel.includes('atomic'), isPow
    });
    updateBattleHud();
  }

  function moveUnit(unit, dx) {
    if (!unit.alive || unit.stamina <= 0) return;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 5);
    unit.facing = dx >= 0 ? 1 : -1;
    const nx = Math.max(24, Math.min(WORLD_W - 24, unit.x + step));
    for (let lift = 0; lift <= 14; lift++) {
      if (!isSolid(nx, unit.y + unit.size - lift - 2)) {
        unit.x = nx; unit.y -= lift;
        unit.walkPhase += Math.abs(step) * 0.35;
        unit.stamina = Math.max(0, unit.stamina - Math.abs(step) * 1.4);
        return;
      }
    }
  }

  function addFloatText(x, y, text, color = '#fff') {
    battle.floatTexts.push({ x, y, text, color, life: 1.35, vy: -36 });
  }
  function spawnParticles(x, y, color, count, big) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (big ? 85 : 45) + Math.random() * (big ? 190 : 120);
      battle.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35,
        r: (big ? 4 : 2.5) + Math.random() * (big ? 5 : 3.5),
        color: i % 3 === 0 ? '#fde047' : color, life: 0.45 + Math.random() * 0.4
      });
    }
  }

  function resolveImpact(p) {
    const shooter = battle.units.find(u => u.id === p.shooterId);
    if (p.fly && shooter && shooter.alive) {
      shooter.x = Math.max(30, Math.min(WORLD_W - 30, p.x));
      shooter.y = Math.max(30, p.y - shooter.size - 4);
      SFX.heal(); addFloatText(shooter.x, shooter.y - 28, '✈ VOO!', '#38bdf8');
      spawnParticles(shooter.x, shooter.y, '#38bdf8', 18, false);
      return;
    }

    const big = p.isPow || p.rareType === 'bullhead';
    SFX.explode(big);
    if (big) battle.shake = Math.max(battle.shake, 11);
    if (p.crater > 0) carveCrater(p.x, p.y, p.crater);
    spawnParticles(p.x, p.y, p.color, big ? 48 : 24, big);
    battle.shockwaves.push({ x: p.x, y: p.y, r: 8, maxR: big ? 115 : 68, color: p.color, life: 0.42, rareType: p.rareType, isPow: p.isPow });
    const expSpr = p.isPow ? 'fx_exp_pow' : (p.rareType === 'pike' && ASSETS['fx_exp_pike']) ? 'fx_exp_pike' : (p.rareType && ASSETS['fx_exp_rare']) ? 'fx_exp_rare' : 'fx_exp_normal';
    const expFsz = (expSpr === 'fx_exp_normal') ? 112 : 128;
    battle.expAnims.push({ x: p.x, y: p.y, t: 0, dur: big ? 0.58 : 0.44, sprite: expSpr, frameSz: expFsz, scale: big ? 1.48 : 1.12 });

    const blastR = Math.max(48, p.crater + 24);
    battle.units.forEach(u => {
      if (!u.alive) return;
      const d = Math.hypot(u.x - p.x, u.y - p.y);
      if (d <= blastR + u.size) {
        if (p.ice) {
          u.frozen = 2; SFX.ice();
          addFloatText(u.x, u.y - 34, '❄ CONGELADO (2T)', '#38bdf8');
          return;
        }
        // Onda 2: Collect active encrusted Attack/Defense pearls on player's weapon
        const eqInst = getEquipped();
        const openH = getOpenHoleCount(eqInst.level);
        const eqPearls = (eqInst.holes || []).slice(0, openH).map(pid => PEARL_BY_ID[pid]).filter(Boolean);
        let pearlPierce = false, pearlCrit = false, pearlExtraDmg = 0, pearlVamp = 0, pearlFreeze = false;
        if (shooter && shooter.isPlayer && u.id !== shooter.id) {
          eqPearls.filter(pr => pr.type === 'atk').forEach(pr => {
            if (Math.random() < pr.chance) {
              if (pr.proc === 'pierce') { pearlPierce = true; addFloatText(u.x, u.y - 54, '🔮 PERFURAR!', '#38bdf8'); }
              if (pr.proc === 'crit') { pearlCrit = true; addFloatText(u.x, u.y - 54, '⚡ PÉROLA CRÍTICO!', '#fde047'); }
              if (pr.proc === 'heavy') { pearlExtraDmg += pr.val; addFloatText(u.x, u.y - 54, `🔴 DANO PESADO +${pr.val}`, '#fb7185'); }
              if (pr.proc === 'burn') { pearlExtraDmg += pr.val; addFloatText(u.x, u.y - 54, `🔥 QUEIMADURA +${pr.val}`, '#f97316'); }
              if (pr.proc === 'vamp') { pearlVamp = Math.max(pearlVamp, pr.val); }
              if (pr.proc === 'ice') { pearlFreeze = true; }
            }
          });
        }
        // EXACT SimpleBomb.cs MakeDamage() C# reverse-engineered formula
        const ignoreArmor = p.pierce >= 1 || pearlPierce;
        const armorScale = ignoreArmor ? 0 : (1 - (typeof p.pierce === 'number' ? p.pierce : 0));
        const baseDamage = shooter?.damage || 150;
        const attack = shooter?.atk || 80;
        const lucky = shooter?.luk || 50;
        const grade = shooter?.isPlayer ? state.level : 5;
        const baseGuard = (u.def * 0.65 + (u.shieldBuff || 0)) * armorScale;
        const defence = u.def * armorScale;
        const dr1Num = Math.max(0, baseGuard - 3 * grade);
        const DR1 = 0.95 * dr1Num / (500.0 + dr1Num);
        const DR2 = (defence - lucky >= 0) ? (0.95 * (defence - lucky) / (600.0 + defence - lucky)) : 0.0;
        let raw = baseDamage * (1.0 + attack * 0.001) * (1.0 - (DR1 + DR2 - DR1 * DR2)) * p.dmgMult;
        // Exact SimpleBomb.cs distance falloff: 1.0 - distance / radius / 4.0
        const distRatio = Math.min(1, d / (blastR + u.size));
        raw *= (1.0 - distRatio / 4.0);
        const critChance = Math.min(0.85, (lucky / 1200) + 0.08 + (p.rareType === 'boomerang' ? 0.25 : 0));
        const isCrit = pearlCrit || Math.random() < critChance;
        if (isCrit) raw *= (1.5 + lucky * 0.0005);
        raw += pearlExtraDmg;
        // Onda 2: Defense pearls when player takes damage
        let absorbed = false;
        if (u.isPlayer && shooter && shooter.id !== u.id) {
          eqPearls.filter(pr => pr.type === 'def').forEach(pr => {
            if (Math.random() < pr.chance) {
              if (pr.proc === 'absorb') {
                absorbed = true;
                const heal = Math.round(raw * pr.val);
                u.hp = Math.min(u.maxHp, u.hp + heal);
                addFloatText(u.x, u.y - 46, `💠 ABSORÇÃO +${heal} HP!`, '#38bdf8');
              } else if (pr.proc === 'stone') {
                raw *= (1 - pr.val);
                addFloatText(u.x, u.y - 46, '🛡️ PELE DE PEDRA -25%', '#a3e635');
              } else if (pr.proc === 'recover') {
                u.hp = Math.min(u.maxHp, u.hp + pr.val);
                addFloatText(u.x, u.y - 46, `💚 RECUPERAÇÃO +${pr.val}`, '#4ade80');
              }
            }
          });
        }
        const dmg = absorbed ? 0 : Math.max(18, Math.round(raw));
        u.hp = Math.max(0, u.hp - dmg);
        if (dmg > 0) u.hurtTimer = 0.7;
        if (pearlVamp > 0 && dmg > 0 && shooter && shooter.alive) {
          const vh = Math.round(dmg * pearlVamp);
          shooter.hp = Math.min(shooter.maxHp, shooter.hp + vh);
          addFloatText(shooter.x, shooter.y - 40, `🩸 VAMPIRO +${vh} HP`, '#f43f5e');
        }
        if (pearlFreeze && u.alive) {
          u.frozen = 1;
          addFloatText(u.x, u.y - 54, '❄️ GELO ARCANO (1T)', '#38bdf8');
        }
        u.rage = Math.min(200, u.rage + 44);
        if (shooter && shooter.id !== u.id) shooter.rage = Math.min(200, shooter.rage + 34);
        if (!absorbed) addFloatText(u.x, u.y - 30, `${isCrit ? '💥 CRÍTICO ' : ''}-${dmg}`, isCrit ? '#fde047' : '#f87171');
        if (u.hp <= 0) {
          u.alive = false;
          addFloatText(u.x, u.y - 48, '💀 K.O.!', '#ef4444');
          spawnParticles(u.x, u.y, '#ef4444', 32, true);
        }
      }
    });
  }

  function updateBattle(dt) {
    if (!battle) return;
    const active = battle.units.find(u => u.id === battle.activeUnitId);
    if (battle.phase === 'aim' && active && active.isPlayer) {
      if (battle.keys['ArrowLeft'] || battle.keys['KeyA']) moveUnit(active, -120 * dt);
      if (battle.keys['ArrowRight'] || battle.keys['KeyD']) moveUnit(active, 120 * dt);
      if (battle.keys['ArrowUp'] || battle.keys['KeyW']) active.angle = Math.min(active.maxAngle, active.angle + 45 * dt);
      if (battle.keys['ArrowDown'] || battle.keys['KeyS']) active.angle = Math.max(active.minAngle, active.angle - 45 * dt);
      // EXACT BaseGame.cs Turn Timer Countdown with 5s warning ticks
      if (!battle.charging) {
        battle.turnTimeLeft -= dt;
        const secNow = Math.ceil(battle.turnTimeLeft);
        if (secNow !== battle.lastTickSec && secNow <= 5 && secNow > 0) {
          battle.lastTickSec = secNow;
          SFX.tone(880, 0.08, 'square', 0.09);
        }
        if (battle.turnTimeLeft <= 0) {
          addFloatText(active.x, active.y - 36, '⏱ TEMPO ESGOTADO!', '#fb7185');
          active.delay += 100;
          nextTurn();
          return;
        }
      }
      // EXACT EnergyView.as Power Bar: FORCE_MAX=2000, STEP=20 @ 25FPS => 25.0/sec (4.0s full sweep)
      if (battle.charging) {
        battle.power += battle.powerDir * 25.0 * dt;
        if (battle.power >= 100) { battle.power = 100; battle.powerDir = -1; }
        if (battle.power <= 0) {
          battle.power = 0; battle.charging = false; battle.powerDir = 1;
          toast('Barra retornou a 0 — segure Espaço novamente para carregar.');
        }
      }
    }

    battle.units.forEach(u => {
      if (!u.alive) return;
      if (u.swingAnim > 0) u.swingAnim = Math.max(0, u.swingAnim - dt);
      if (u.hurtTimer > 0) u.hurtTimer = Math.max(0, u.hurtTimer - dt);
      if (u.speechTimer > 0) u.speechTimer = Math.max(0, u.speechTimer - dt);
      if (!isSolid(u.x, u.y + u.size + 1)) {
        u.vy = Math.min(480, u.vy + GRAVITY * dt);
        u.y += u.vy * dt;
      } else {
        u.vy = 0;
        while (isSolid(u.x, u.y + u.size - 1) && u.y > 16) u.y -= 1;
        if (u.isPlayer) u.slopeDeg = calcTerrainSlope(u);
      }
      if (u.y > WORLD_H + 18) {
        u.alive = false; u.hp = 0; SFX.explode(true);
        addFloatText(u.x, WORLD_H - 34, '🌊 CAIU NO ABISMO!', '#38bdf8');
      }
    });

    for (let i = battle.projectiles.length - 1; i >= 0; i--) {
      const p = battle.projectiles[i];
      p.age += dt; p.spin += dt * 15;
      // BallList.xml DragIndex aerodynamic resistance + Wind + Gravity
      const drag = 0.065;
      p.vx += (battle.wind * WIND_ACCEL * (p.rareType === 'boomerang' ? 1.25 : 1) - p.vx * drag) * dt;
      p.vy += (GRAVITY - p.vy * drag) * dt;

      if (p.homing && p.age > 0.22) {
        const tgt = battle.units.find(u => u.alive && u.team !== p.team);
        if (tgt) {
          const dx = tgt.x - p.x, dy = tgt.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * 520 * dt; p.vy += (dy / d) * 520 * dt;
        }
      }

      let hit = false;
      for (let s = 0; s < 4; s++) {
        p.x += (p.vx * dt) / 4; p.y += (p.vy * dt) / 4;
        if (p.x < -70 || p.x > WORLD_W + 70 || p.y > WORLD_H + 50) { hit = 'out'; break; }
        if (p.y > 0 && isSolid(p.x, p.y)) { hit = 'ground'; break; }
        if (p.age > 0.08) {
          for (const u of battle.units) {
            if (!u.alive || (u.id === p.shooterId && p.age < 0.35)) continue;
            if (Math.hypot(u.x - p.x, u.y - p.y) <= u.size + 6) { hit = 'unit'; break; }
          }
          if (hit) break;
        }
      }
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 16) p.trail.shift();
      if (hit) {
        if (hit !== 'out') resolveImpact(p);
        battle.projectiles.splice(i, 1);
      }
    }

    for (let i = battle.shockwaves.length - 1; i >= 0; i--) {
      const sw = battle.shockwaves[i];
      sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 11);
      if (sw.life <= 0) battle.shockwaves.splice(i, 1);
    }
    for (let i = battle.expAnims.length - 1; i >= 0; i--) {
      battle.expAnims[i].t += dt;
      if (battle.expAnims[i].t >= battle.expAnims[i].dur) battle.expAnims.splice(i, 1);
    }
    for (let i = battle.particles.length - 1; i >= 0; i--) {
      const pt = battle.particles[i];
      pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt;
      if (pt.life <= 0) battle.particles.splice(i, 1);
    }
    for (let i = (battle.itemPopups || []).length - 1; i >= 0; i--) {
      const ip = battle.itemPopups[i];
      ip.life -= dt; ip.y -= 28 * dt;
      if (ip.life <= 0) battle.itemPopups.splice(i, 1);
    }
    for (let i = battle.floatTexts.length - 1; i >= 0; i--) {
      const ft = battle.floatTexts[i];
      ft.life -= dt; ft.y += ft.vy * dt;
      if (ft.life <= 0) battle.floatTexts.splice(i, 1);
    }
    if (battle.shake > 0) battle.shake = Math.max(0, battle.shake - 28 * dt);
    if (battle.phase === 'firing' && battle.projectiles.length === 0) {
      battle.phase = 'wait';
      setTimeout(() => nextTurn(), 620);
    }
    updateBattleHud();
  }

  function drawChibiUnit(u) {
    ctx.save();
    const bob = Math.sin(battle.animClock * 4 + (u.isPlayer ? 0 : 2)) * 1.5 + Math.abs(Math.sin(u.walkPhase)) * -3;
    ctx.translate(u.x, u.y + bob);
    if (u.invis > 0) ctx.globalAlpha = u.isPlayer ? 0.42 : 0.15;

    // Active turn spotlight
    if (u.id === battle.activeUnitId) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, u.size, u.size + 6, 6, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Real circlelight_1.swf / circlelight_2.swf Rotating Enhancement Aura (+7 / +10 / +12)
    if (u.isPlayer && u.weaponLvl >= 7) {
      ctx.save();
      if (u.weaponLvl >= 10) {
        const auraImg = getImg(u.weaponLvl >= 12 ? 'aura_12' : 'aura_10');
        if (auraImg && auraImg.complete && auraImg.naturalWidth > 0) {
          ctx.rotate(battle.animClock * (u.weaponLvl >= 12 ? 1.8 : 1.1));
          const asz = u.size * 3.15;
          ctx.globalAlpha = 0.88;
          ctx.drawImage(auraImg, -asz / 2, -asz / 2, asz, asz);
        }
      } else {
        ctx.strokeStyle = 'rgba(56,189,248,0.6)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, u.size + 5 + Math.sin(battle.animClock * 6) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // 100% Parity: Multi-Frame Animated Boss Sprites (Living*.swf) & Real 3-Frame DDTank v2.3 Avatars (show.png)
    let animStrip = null, staticBoss = null, avatarKey = null;
    if (u.isPlayer) {
      avatarKey = state.look?.avatarId || 'avatar_3';
    } else if (u.role === 'playerBot') {
      avatarKey = u.id === 'enemy_0' ? 'avatar_2' : 'avatar_4';
    } else if (u.bossSkill === 'queen' && ASSETS['boss_queen_anim']) {
      animStrip = { key: 'boss_queen_anim', frames: 4, fsz: 112 };
    } else if (u.bossSkill === 'baroff' && ASSETS['boss_baroff_anim']) {
      animStrip = { key: 'boss_baroff_anim', frames: 4, fsz: 112 };
    } else if (u.bossSkill === 'mathias' && ASSETS['boss_mathias_anim']) {
      animStrip = { key: 'boss_mathias_anim', frames: 4, fsz: 112 };
    } else if (u.bossSkill === 'minotaur' && ASSETS['boss_minotaur_anim']) {
      animStrip = { key: 'boss_minotaur_anim', frames: 4, fsz: 112 };
    } else if (u.bossSkill === 'demon') {
      animStrip = { key: 'boss_demon_anim', frames: 4, fsz: 112 };
    } else if (u.role === 'ant' || u.role === 'bugu') {
      animStrip = { key: 'boss_ant_anim', frames: 4, fsz: 96 };
    } else if (u.role === 'boss') {
      staticBoss = 'boss_king';
    }

    if (animStrip) {
      const sImg = getImg(animStrip.key);
      if (sImg && sImg.complete && sImg.naturalWidth > 0) {
        const fr = Math.floor(battle.animClock * 5) % animStrip.frames;
        ctx.save(); ctx.scale(u.facing, 1);
        const dw = u.size * 2.8, dh = u.size * 2.8;
        ctx.drawImage(sImg, fr * animStrip.fsz, 0, animStrip.fsz, animStrip.fsz, -dw / 2, -dh + u.size * 0.98, dw, dh);
        ctx.restore();
      }
    } else if (staticBoss) {
      const bImg = getImg(staticBoss);
      if (bImg && bImg.complete && bImg.naturalWidth > 0) {
        ctx.save(); ctx.scale(u.facing, 1);
        const dw = u.size * 2.8, dh = u.size * 2.6;
        ctx.drawImage(bImg, -dw / 2, -dh + u.size * 0.95, dw, dh);
        ctx.restore();
      }
    } else if (avatarKey) {
      const avImg = getImg(avatarKey);
      // Frame 2 = crouch/hurt when charging or recently hit; Frame 1 = blink every 3.5s; Frame 0 = idle
      const fr = (u.hurtTimer > 0 || (u.isPlayer && battle.charging)) ? 2 : (Math.floor(battle.animClock * 2.4) % 7 === 0 ? 1 : 0);
      const dw = u.size * 2.65, dh = u.size * 3.15;
      if (window.DDT_AVATAR) {
        const look = u.isPlayer ? window.DDT_AVATAR.ensureModularLook(state) : window.DDT_AVATAR.getBotLook(u.id === 'enemy_0' ? 0 : 1);
        window.DDT_AVATAR.drawModular(ctx, look, -dw / 2, -dh + u.size * 1.05, dw, dh, fr, u.facing, avImg);
      } else if (avImg && avImg.complete && avImg.naturalWidth > 0) {
        const fw = avImg.naturalWidth / 3, fh = avImg.naturalHeight;
        ctx.save(); ctx.scale(u.facing, 1);
        ctx.drawImage(avImg, fr * fw, 0, fw, fh, -dw / 2, -dh + u.size * 1.05, dw, dh);
        ctx.restore();
      }
    }

    // Real Equipped Weapon Sprite with Charge/Swing Animation!
    if (u.isPlayer && u.weapon) {
      const wImg = getImg(u.weapon.sprite);
      if (wImg && wImg.complete && wImg.naturalWidth > 0) {
        ctx.save();
        ctx.scale(u.facing, 1);
        const swingRot = u.swingAnim > 0 ? -0.9 : (battle.charging ? -0.35 - (battle.power / 100) * 0.35 : 0);
        ctx.translate(8, 2);
        ctx.rotate(swingRot);
        ctx.drawImage(wImg, -6, -22, 34, 34);
        ctx.restore();
      }
    }

    // Aim vector line
    if (u.isPlayer && u.id === battle.activeUnitId && battle.phase === 'aim') {
      const rad = ((u.angle + (u.slopeDeg || 0)) * Math.PI) / 180;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(0, -4);
      ctx.lineTo(Math.cos(rad) * 52 * u.facing, -Math.sin(rad) * 52 - 4);
      ctx.stroke(); ctx.setLineDash([]);
    }

    // Frozen Ice Cube
    if (u.frozen > 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
      ctx.fillRect(-u.size - 4, -u.size - 6, (u.size + 4) * 2, (u.size + 6) * 2);
      ctx.strokeRect(-u.size - 4, -u.size - 6, (u.size + 4) * 2, (u.size + 6) * 2);
    }

    // HP Bar & Nameplate
    ctx.globalAlpha = 1;
    const bw = Math.max(54, u.size * 2.4);
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(-bw / 2, u.size + 6, bw, 7);
    ctx.fillStyle = u.team === 'player' ? '#4ade80' : '#ef4444';
    ctx.fillRect(-bw / 2 + 1, u.size + 7, (bw - 2) * Math.max(0, u.hp / u.maxHp), 5);
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.strokeText(`${u.name} (${u.hp})`, 0, u.size + 24);
    ctx.fillStyle = '#fff8dc';
    ctx.fillText(`${u.name} (${u.hp})`, 0, u.size + 24);
    ctx.restore();
  }

  function drawBattle() {
    if (!battle) return;
    const cw = canvas.width, ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    // === REAL DDTANK v2.3 DYNAMIC CAMERA (follows projectile, zooms on impact/POW, minimap pan) ===
    const baseScale = Math.max(cw / WORLD_W, ch / WORLD_H);
    let tgtX = WORLD_W * 0.5, tgtY = WORLD_H * 0.52, tgtZoom = 1.42;
    const nowMs = performance.now();
    if (battle.camManualUntil > nowMs) {
      tgtX = battle.camManualX; tgtY = battle.camManualY; tgtZoom = 1.38;
    } else if (battle.projectiles.length > 0) {
      const p0 = battle.projectiles[0];
      tgtX = p0.x; tgtY = Math.max(120, Math.min(WORLD_H - 90, p0.y));
      tgtZoom = p0.isPow ? 1.56 : 1.44;
    } else if (battle.expAnims && battle.expAnims.length > 0) {
      const ex = battle.expAnims[battle.expAnims.length - 1];
      tgtX = ex.x; tgtY = ex.y; tgtZoom = 1.65;
    } else {
      const act = battle.units.find(u => u.id === battle.activeUnitId && u.alive) || battle.units.find(u => u.isPlayer && u.alive);
      if (act) { tgtX = act.x; tgtY = act.y - 20; tgtZoom = battle.charging ? 1.52 : 1.44; }
    }
    battle.camX += (tgtX - battle.camX) * 0.11;
    battle.camY += (tgtY - battle.camY) * 0.11;
    battle.camZoom += (tgtZoom - battle.camZoom) * 0.09;

    const scale = baseScale * battle.camZoom;
    const viewW = cw / scale, viewH = ch / scale;
    const clampedX = Math.max(viewW / 2, Math.min(WORLD_W - viewW / 2, battle.camX));
    const clampedY = Math.max(viewH / 2, Math.min(WORLD_H - viewH / 2, battle.camY));
    const shakeX = battle.shake ? (Math.random() - 0.5) * battle.shake : 0;
    const shakeY = battle.shake ? (Math.random() - 0.5) * battle.shake : 0;
    const offX = cw / 2 - clampedX * scale + shakeX;
    const offY = ch / 2 - clampedY * scale + shakeY;

    // Parallax Background
    const bgImg = getImg('map_' + battle.config.mapId);
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const parX = -((clampedX / WORLD_W) - 0.5) * cw * 0.12;
      const parY = -((clampedY / WORLD_H) - 0.5) * ch * 0.08;
      ctx.drawImage(bgImg, parX - cw * 0.07, parY - ch * 0.05, cw * 1.14, ch * 1.10);
    } else {
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, cw, ch);
    }

    ctx.save();
    ctx.translate(offX, offY);
    ctx.scale(scale, scale);

    // REAL Destructible Terrain (fore.png)
    ctx.drawImage(terrainCanvas, 0, 0);

    // Units + Real DDTank Tombstone (ic_tomb) for K.O. units!
    battle.units.forEach(u => {
      if (u.alive) {
        drawChibiUnit(u);
        if (u.speech && u.speechTimer > 0) {
          ctx.save();
          ctx.font = 'bold 11px Trebuchet MS, sans-serif';
          const tw = ctx.measureText(u.speech).width + 16;
          ctx.fillStyle = 'rgba(255,250,235,0.95)';
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(u.x - tw / 2, u.y - u.size - 44, tw, 24, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3b1700'; ctx.textAlign = 'center';
          ctx.fillText(u.speech, u.x, u.y - u.size - 28);
          ctx.restore();
        }
      } else if (u.y < WORLD_H) {
        const tomb = getImg('ic_tomb');
        if (tomb && tomb.complete && tomb.naturalWidth > 0) {
          ctx.drawImage(tomb, u.x - 18, u.y - 14, 36, 36);
        }
      }
    });

    // Projectiles with REAL weapon art for Rare weapons!
    battle.projectiles.forEach(p => {
      if (p.trail.length > 1) {
        ctx.beginPath();
        p.trail.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.strokeStyle = p.trailColor; ctx.lineWidth = p.isPow ? 6 : 3; ctx.stroke();
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rareType === 'pike' ? Math.atan2(p.vy, p.vx) : p.spin);
      const spImg = p.sprite ? getImg(p.sprite) : null;
      if (spImg && spImg.complete && spImg.naturalWidth > 0 && !p.ice && !p.fly) {
        const sz = p.isPow ? 38 : 26;
        if (p.isPow) { ctx.shadowColor = '#fde047'; ctx.shadowBlur = 16; }
        ctx.drawImage(spImg, -sz / 2, -sz / 2, sz, sz);
      } else {
        ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, p.isPow ? 13 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    });

    // Onda 3: Real 6-frame SWF Explosion Animations (weapon_14.swf & weapon_39.swf)
    battle.expAnims.forEach(ea => {
      const eImg = getImg(ea.sprite);
      if (eImg && eImg.complete && eImg.naturalWidth > 0) {
        const frame = Math.min(5, Math.floor((ea.t / ea.dur) * 6));
        const sz = ea.frameSz;
        const drawSz = sz * ea.scale;
        ctx.save();
        ctx.globalAlpha = Math.max(0.15, 1 - (ea.t / ea.dur) * 0.55);
        ctx.drawImage(eImg, frame * sz, 0, sz, sz, ea.x - drawSz / 2, ea.y - drawSz / 2, drawSz, drawSz);
        ctx.restore();
      }
    });

    // Expanding Shockwaves & Rare Weapon FX (Lightning for Pike, Hearts for Boomerang, Magma Ring for Bullhead)
    battle.shockwaves.forEach(sw => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.life * 2.2);
      ctx.strokeStyle = sw.color; ctx.lineWidth = sw.isPow ? 6 : 3;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      if (sw.rareType === 'pike' && sw.isPow) {
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(sw.x, 0); ctx.lineTo(sw.x - 10, sw.y * 0.5); ctx.lineTo(sw.x + 8, sw.y * 0.75); ctx.lineTo(sw.x, sw.y); ctx.stroke();
      }
      ctx.restore();
    });
    // Particles
    battle.particles.forEach(pt => {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Float texts
        // Rising official item-activation icons above player head!
    (battle.itemPopups || []).forEach(ip => {
      const ic = getImg(ip.icon);
      if (ic && ic.complete && ic.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ip.life * 1.5);
        ctx.shadowColor = '#fde047'; ctx.shadowBlur = 12;
        ctx.drawImage(ic, ip.x - 16, ip.y - 16, 32, 32);
        ctx.restore();
      }
    });

    battle.floatTexts.forEach(ft => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.font = 'bold 14px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
    ctx.restore();

    // === REAL DDTANK v2.3 INTERACTIVE MINIMAP (Top-Right) ===
    const mw = Math.min(176, Math.round(cw * 0.24)), mh = Math.round(mw * (WORLD_H / WORLD_W));
    const mx = cw - mw - 12, my = 10;
    battle._miniRect = { x: mx, y: my, w: mw, h: mh };
    ctx.save();
    ctx.fillStyle = 'rgba(12, 18, 32, 0.78)';
    ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
    ctx.drawImage(terrainCanvas, mx, my, mw, mh);
    // Units on minimap
    battle.units.forEach(u => {
      if (!u.alive) return;
      ctx.fillStyle = u.isPlayer ? '#38bdf8' : '#ef4444';
      ctx.beginPath();
      ctx.arc(mx + (u.x / WORLD_W) * mw, my + (u.y / WORLD_H) * mh, u.role === 'boss' ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    // Flying projectile on minimap
    battle.projectiles.forEach(p => {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(mx + (p.x / WORLD_W) * mw, my + (p.y / WORLD_H) * mh, 2.8, 0, Math.PI * 2); ctx.fill();
    });
    // White camera viewport box
    const vx = mx + ((clampedX - viewW / 2) / WORLD_W) * mw;
    const vy = my + ((clampedY - viewH / 2) / WORLD_H) * mh;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    ctx.strokeRect(vx, vy, (viewW / WORLD_W) * mw, (viewH / WORLD_H) * mh);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
    ctx.strokeRect(mx - 2, my - 2, mw + 4, mh + 4);
    ctx.restore();
  }
  function drawCompass() {
    if (!battle) return;
    const player = battle.units.find(u => u.isPlayer);
    if (!player) return;
    compCtx.clearRect(0, 0, 52, 52);
    const cx = 26, cy = 26, r = 22;
    compCtx.fillStyle = '#0f172a';
    compCtx.beginPath(); compCtx.arc(cx, cy, r, 0, Math.PI * 2); compCtx.fill();
    compCtx.strokeStyle = '#f5b935'; compCtx.lineWidth = 2; compCtx.stroke();

    // Valid weapon angle green wedge
    const dir = player.facing;
    const sl = player.slopeDeg || 0;
    const minEff = player.minAngle + sl, maxEff = player.maxAngle + sl, curEff = player.angle + sl;
    const a1 = dir === 1 ? -(maxEff * Math.PI) / 180 : Math.PI + (minEff * Math.PI) / 180;
    const a2 = dir === 1 ? -(minEff * Math.PI) / 180 : Math.PI + (maxEff * Math.PI) / 180;
    compCtx.fillStyle = 'rgba(74, 222, 128, 0.38)';
    compCtx.beginPath(); compCtx.moveTo(cx, cy); compCtx.arc(cx, cy, r - 2, a1, a2); compCtx.closePath(); compCtx.fill();

    // Live effective angle needle (incl. terrain slope!)
    const curRad = dir === 1 ? -(curEff * Math.PI) / 180 : Math.PI + (curEff * Math.PI) / 180;
    compCtx.strokeStyle = '#fde047'; compCtx.lineWidth = 2.5;
    compCtx.beginPath(); compCtx.moveTo(cx, cy);
    compCtx.lineTo(cx + Math.cos(curRad) * (r - 2), cy + Math.sin(curRad) * (r - 2));
    compCtx.stroke();
  }

  function updateBattleHud() {
    if (!battle) return;
    const active = battle.units.find(u => u.id === battle.activeUnitId);
    const player = battle.units.find(u => u.isPlayer);
    document.getElementById('hud-turn-info').textContent = active
      ? `Turno ${battle.turnNum} • ${active.isPlayer ? 'Sua Vez!' : 'Vez de ' + active.name}` : 'Combate';
    document.getElementById('hud-wind-val').textContent = Math.abs(battle.wind).toFixed(1);
    document.getElementById('hud-wind-arrow').textContent = battle.wind > 0.05 ? '➡' : battle.wind < -0.05 ? '⬅' : '•';

    if (player) {
      const effAng = Math.round(player.angle + (player.slopeDeg || 0));
      document.getElementById('hud-angle').textContent = `${effAng}°`;
      document.getElementById('hud-angle-range').textContent = `Arma: ${player.minAngle}°–${player.maxAngle}° | Piso: ${(player.slopeDeg >= 0 ? '+' : '') + (player.slopeDeg || 0)}°`;
      document.getElementById('hud-stamina-fill').style.width = `${Math.round((player.stamina / player.maxStamina) * 100)}%`;
      document.getElementById('hud-rage-fill').style.width = `${Math.min(100, Math.round((player.rage / 200) * 100))}%`;
    }
    document.getElementById('hud-power-fill').style.width = `${battle.power}%`;
    document.getElementById('hud-power-num').textContent = Math.round(battle.power);
    const tmEl = document.getElementById('hud-timer');
    if (tmEl) {
      const sec = Math.max(0, Math.ceil(battle.turnTimeLeft));
      tmEl.textContent = sec;
      tmEl.classList.toggle('urgent', battle.phase === 'aim' && sec <= 5);
    }
    const gs = document.getElementById('hud-gray-strip');
    if (battle.lastPower !== null) {
      const lm = document.getElementById('hud-last-mark');
      lm.style.display = 'block'; lm.style.left = `${battle.lastPower}%`;
      if (gs) gs.style.width = `${battle.lastPower}%`;
      document.getElementById('hud-last-num').textContent = battle.lastPower;
    } else {
      document.getElementById('hud-last-mark').style.display = 'none';
      if (gs) gs.style.width = '0%';
      document.getElementById('hud-last-num').textContent = '—';
    }
    const fireBtn = document.getElementById('fire-btn');
    fireBtn.classList.toggle('charging', battle.charging);
    fireBtn.disabled = battle.phase !== 'aim';
  }

  function renderCombatItemsBar() {
    const bar = document.getElementById('combat-items-bar');
    if (!battle) return;
    const player = battle.units.find(u => u.isPlayer);
    bar.innerHTML = COMBAT_ITEMS.map(it => {
      const sel = battle.selectedItems.includes(it.id);
      const icSrc = it.icon && ASSETS[it.icon] ? ASSETS[it.icon] : '';
      return `<button class="c-item-btn ${sel ? 'selected' : ''}" data-citem="${it.id}" title="${it.desc} (${it.cost}⚡)" style="padding:3px 4px;min-width:48px;">
        <span class="k-hint">${it.key}</span>
        ${icSrc ? `<img src="${icSrc}" style="width:24px;height:24px;border-radius:4px;object-fit:cover;border:1px solid rgba(253,224,71,0.45);" alt="${it.label}">` : ''}
        <span style="font-size:9.5px;line-height:1;">${it.label}</span><span class="st-cost">${it.cost}⚡</span>
      </button>`;
    }).join('') + `
      <button class="c-item-btn" id="btn-offhand" style="min-width:54px;padding:3px 4px;border-color:#38bdf8;" title="${OFFHAND_BY_ID[state.equippedOffhand]?.desc || 'Arma Secundária'} (Tecla R)">
        <span class="k-hint">R</span>
        ${ASSETS[OFFHAND_BY_ID[state.equippedOffhand]?.sprite] ? `<img src="${ASSETS[OFFHAND_BY_ID[state.equippedOffhand].sprite]}" style="width:24px;height:24px;object-fit:contain;">` : (OFFHAND_BY_ID[state.equippedOffhand]?.icon || '👼')}
        <span style="font-size:9.5px;">Anjo</span>
        <span class="st-cost">${player && player.offhandCd > 0 ? player.offhandCd + 'T' : '110⚡'}</span>
      </button>
      <button class="c-item-btn pow-btn ${player && player.rage >= 200 ? 'ready' : ''} ${battle.powArmed ? 'selected' : ''}" id="btn-pow" style="min-width:56px;padding:3px 4px;" title="Especial POW (Tecla B — requer 200/200 Dander)">
        <span class="k-hint">B</span>
        ${ASSETS['ic_pow'] ? `<img src="${ASSETS['ic_pow']}" style="width:24px;height:24px;border-radius:4px;object-fit:cover;">` : '🔥'}
        <span style="font-size:9.5px;">POW</span><span class="st-cost">${player ? Math.round(player.rage) : 0}/200</span>
      </button>
      <button class="c-item-btn" id="btn-emote" style="min-width:44px;padding:3px 4px;border-color:#fde047;" title="Expressão Clássica em Batalha (7roadexpression.swf)">
        <span style="font-size:18px;">😄</span><span style="font-size:9px;">Emote</span>
      </button>`;
    bar.querySelectorAll('[data-citem]').forEach(btn => btn.addEventListener('click', () => activateCombatItem(btn.dataset.citem)));
    document.getElementById('btn-offhand').addEventListener('click', useOffhand);
    document.getElementById('btn-pow').addEventListener('click', togglePow);
    document.getElementById('btn-emote')?.addEventListener('click', () => {
      const pk = document.getElementById('emote-picker');
      if (!pk) return;
      if (!pk.dataset.built) {
        const keys = ['emote_0','emote_1','emote_2','emote_5','emote_13','emote_15','emote_16','emote_44','emote_52','emote_56'].filter(k => ASSETS[k]);
        pk.innerHTML = keys.map(k => `<button data-emk="${k}"><img src="${ASSETS[k]}" alt="${k}"></button>`).join('');
        pk.querySelectorAll('[data-emk]').forEach(b => b.addEventListener('click', () => {
          const fl = document.getElementById('battle-emote-float');
          const fi = document.getElementById('battle-emote-img');
          if (fl && fi) {
            fi.src = ASSETS[b.dataset.emk];
            fl.classList.add('show');
            clearTimeout(window._emT);
            window._emT = setTimeout(() => fl.classList.remove('show'), 2800);
          }
          pk.classList.remove('open');
          SFX.click();
        }));
        pk.dataset.built = '1';
      }
      pk.classList.toggle('open');
      SFX.click();
    });
  }

  function activateCombatItem(itemId) {
    if (!battle || battle.phase !== 'aim') return;
    const player = battle.units.find(u => u.isPlayer);
    const it = COMBAT_ITEMS.find(x => x.id === itemId);
    if (!player || !it || battle.selectedItems.includes(itemId)) return;
    if (player.stamina < it.cost) return toast('⚡ Energia insuficiente neste turno!');
    player.stamina -= it.cost;
    if (it.icon && ASSETS[it.icon]) {
      battle.itemPopups.push({ x: player.x, y: player.y - 36, icon: it.icon, life: 1.15, maxLife: 1.15 });
    }
    if (it.instant) {
      if (itemId === 'heal') {
        player.hp = Math.min(player.maxHp, player.hp + 500); SFX.heal();
        addFloatText(player.x, player.y - 34, '+500 HP 💚', '#4ade80');
      } else if (itemId === 'invis') {
        player.invis = 3; SFX.click();
        addFloatText(player.x, player.y - 34, '👻 INVISÍVEL (3T)', '#cbd5e1');
      } else if (itemId === 'windchg') {
        battle.wind = Math.round((Math.random() * 10 - 5) * 10) / 10;
        SFX.click();
        addFloatText(player.x, player.y - 34, `🌪 VENTO: ${battle.wind}`, '#38bdf8');
      } else if (itemId === 'fury') {
        player.rage = Math.min(200, player.rage + 100);
        SFX.pow();
        addFloatText(player.x, player.y - 34, '💢 +100 DANDER!', '#f97316');
      }
    } else { battle.selectedItems.push(itemId); SFX.click(); }
    renderCombatItemsBar(); updateBattleHud();
  }

  function useOffhand() {
    if (!battle || battle.phase !== 'aim') return;
    const player = battle.units.find(u => u.isPlayer);
    const oh = OFFHAND_BY_ID[state.equippedOffhand];
    if (!player || !oh) return toast('❌ Nenhuma Arma Secundária equipada na Mochila!');
    if (player.offhandCd > 0) return toast(`⏳ Recarga da Arma Secundária: ${player.offhandCd} turno(s).`);
    if (player.stamina < oh.cost) return toast('⚡ Precisa de 110 Energia para usar a Arma Secundária!');
    player.stamina -= oh.cost;
    player.offhandCd = 2;
    if (oh.kind === 'heal') {
      player.hp = Math.min(player.maxHp, player.hp + oh.val);
      SFX.heal();
      addFloatText(player.x, player.y - 36, `${oh.icon} +${oh.val} HP`, '#4ade80');
    } else {
      player.shieldBuff = oh.val;
      player.shieldTurns = 2;
      SFX.forgeOk();
      addFloatText(player.x, player.y - 36, `${oh.icon} +${oh.val} ARMADURA (2T)`, '#38bdf8');
    }
    renderCombatItemsBar(); updateBattleHud();
  }

  function togglePow() {
    if (!battle || battle.phase !== 'aim') return;
    const player = battle.units.find(u => u.isPlayer);
    if (!player || player.rage < 200) return toast(`🔥 Fúria em ${Math.round(player?.rage || 0)}/200 — encha até 200 ou use 💢 Fúria!`);
    battle.powArmed = !battle.powArmed; SFX.pow(); renderCombatItemsBar();
  }

  function endBattle(victory) {
    if (!battle || battle.phase === 'ended') return;
    battle.phase = 'ended';
    const rew = battle.config.rewards;
    if (victory) {
      SFX.victory(); state.wins++;
      if (battle.config.mode === 'pve') state.pveClears++;
      state.gold += rew.gold; state.cupons += rew.cupons; state.medals += rew.medals;
      addXp(rew.xp); saveState();
      showFlipCardsModal(rew);
    } else {
      SFX.defeat();
      openModal('💀 Derrota em Combate', null, () => {
        modalBody.innerHTML = `<div style="text-align:center;padding:18px;">
          <p style="font-size:15px;color:#fca5a5;">Você foi derrotado em <b>${battle.config.title}</b>.</p>
          <button class="btn-primary" id="btn-back-plaza-def">🏛 Voltar à Praça Principal</button>
        </div>`;
        document.getElementById('btn-back-plaza-def').addEventListener('click', () => { closeModal(); exitBattle(); });
      });
    }
  }

  function showFlipCardsModal(rew) {
    const pool = [
      { label: `+${Math.round(rew.gold * 0.6)} Ouro 🪙`, apply: () => { state.gold += Math.round(rew.gold * 0.6); } },
      { label: `+${Math.round(rew.cupons * 0.6)} Cupons 💎`, apply: () => { state.cupons += Math.round(rew.cupons * 0.6); } },
      { label: '2x Pedra Nv.4 🔨', apply: () => { state.materials.stone4 = (state.materials.stone4 || 0) + 2; } },
      { label: '1x Símbolo dos Deuses 🛡', apply: () => { state.materials.godSymbol = (state.materials.godSymbol || 0) + 1; } },
      { label: '2x Pérola Tigre Nv.2 🐯', apply: () => { state.materials.tiger2 = (state.materials.tiger2 || 0) + 2; } },
      rew.rareDrop
        ? { label: `⭐ ${WEAPON_BY_ID[rew.rareDrop].name}!`, rare: true, apply: () => { state.weapons.push(createWeaponInstance(rew.rareDrop, 0)); pushChat(`<span class="chat-rare">[Flip Card]</span> ${state.nick} ganhou ${WEAPON_BY_ID[rew.rareDrop].name}!`); } }
        : { label: '1x Pedra Nv.5 ✨', apply: () => { state.materials.stone5 = (state.materials.stone5 || 0) + 1; } }
    ].sort(() => Math.random() - 0.5);

    let picksLeft = 2; const picked = new Set();
    openModal('🏆 VITÓRIA! Escolha 2 Flip Cards', null, () => {
      const renderFlips = () => {
        modalBody.innerHTML = `<div style="text-align:center;margin-bottom:8px;font-size:12.5px;color:#fde68a;">
          Prêmio Base: <b>+${rew.gold} Ouro</b> • <b>+${rew.cupons} Cupons</b> • <b>+${rew.medals} Medalhas</b> • <b>+${rew.xp} XP</b><br>
          Cartas para virar: <b style="color:#4ade80;">${picksLeft}</b>
        </div>
        <div class="flip-grid">${pool.map((c, i) => {
          const rev = picked.has(i) || picksLeft === 0, ch = picked.has(i);
          return `<div class="flip-card ${rev ? 'revealed' : ''} ${!ch && picksLeft === 0 ? 'dimmed' : ''}" data-card="${i}">
            ${rev ? `<div style="font-size:12.5px;font-weight:900;color:${c.rare ? '#fde047' : '#fff'};">${c.label}</div>
            <div style="font-size:10px;color:${ch ? '#4ade80' : '#94a3b8'};margin-top:4px;">${ch ? '✔ RECEBIDO!' : 'Não escolhida'}</div>`
            : `<div style="font-size:28px;">🎴</div><div style="font-size:11px;font-weight:900;color:#fde047;">Carta #${i + 1}</div>`}
          </div>`;
        }).join('')}</div>
        <div style="text-align:center;margin-top:10px;">
          <button class="btn-primary" id="btn-finish-flips" ${picksLeft > 0 ? 'disabled' : ''}>🏛 Voltar à Praça Principal</button>
        </div>`;
        modalBody.querySelectorAll('[data-card]').forEach(el => el.addEventListener('click', () => {
          const i = parseInt(el.dataset.card, 10);
          if (picksLeft <= 0 || picked.has(i)) return;
          picked.add(i); picksLeft--; pool[i].apply(); SFX.forgeOk(); saveState(); renderFlips();
        }));
        document.getElementById('btn-finish-flips').addEventListener('click', () => { closeModal(); exitBattle(); });
      };
      renderFlips();
    });
  }

  function exitBattle() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null; battle = null;
    document.getElementById('battle-view').classList.remove('active');
    document.getElementById('plaza-view').style.display = 'flex';
    updateTopBar();
  }

  /* =========================================================
     9. INPUTS & BOOTSTRAP
     ========================================================= */
  window.addEventListener('keydown', e => {
    if (!battle || modalBackdrop.classList.contains('open')) return;
    battle.keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      if (battle.phase === 'aim' && !battle.charging) { battle.charging = true; battle.power = 0; battle.powerDir = 1; }
    } else if (e.code === 'KeyB') togglePow();
    else if (e.code === 'KeyP' && battle.phase === 'aim') {
      const p = battle.units.find(u => u.id === battle.activeUnitId);
      if (p) { p.delay += 100; nextTurn(); }
    } else {
      if (e.code === 'KeyR') { useOffhand(); return; }
      const km = { Digit1:'plus2', Digit2:'plus1', Digit3:'triple', Digit4:'dmg50', Digit5:'dmg40', Digit6:'dmg30', KeyQ:'dmg20', KeyE:'dmg10', Digit7:'fly', Digit8:'ice', Digit9:'heal', Digit0:'invis', KeyZ:'homing', KeyX:'pierce', KeyC:'windchg', KeyV:'fury', KeyN:'nocrater', KeyM:'atomic' };
      if (km[e.code]) activateCombatItem(km[e.code]);
    }
  });
  window.addEventListener('keyup', e => {
    if (!battle) return;
    battle.keys[e.code] = false;
    if (e.code === 'Space' && battle.charging) triggerPlayerFire();
  });

  function bindHold(id, code) {
    const el = document.getElementById(id);
    const down = ev => { ev.preventDefault(); if (battle) battle.keys[code] = true; };
    const up = () => { if (battle) battle.keys[code] = false; };
    el.addEventListener('mousedown', down); el.addEventListener('touchstart', down, { passive: false });
    window.addEventListener('mouseup', up); window.addEventListener('touchend', up);
  }
  bindHold('btn-move-left', 'ArrowLeft'); bindHold('btn-move-right', 'ArrowRight');
  bindHold('btn-ang-up', 'ArrowUp'); bindHold('btn-ang-down', 'ArrowDown');

  const fireBtn = document.getElementById('fire-btn');
  const startCh = ev => { ev.preventDefault(); if (battle && battle.phase === 'aim' && !battle.charging) { battle.charging = true; battle.power = 0; battle.powerDir = 1; } };
  const endCh = () => { if (battle && battle.charging) triggerPlayerFire(); };
  fireBtn.addEventListener('mousedown', startCh); fireBtn.addEventListener('touchstart', startCh, { passive: false });
  window.addEventListener('mouseup', endCh); window.addEventListener('touchend', endCh);
  document.getElementById('btn-pass-turn').addEventListener('click', () => {
    if (battle && battle.phase === 'aim') { const p = battle.units.find(u => u.id === battle.activeUnitId); if (p) { p.delay += 100; SFX.click(); nextTurn(); } }
  });
  document.getElementById('btn-exit-battle').addEventListener('click', () => { SFX.click(); exitBattle(); });
  document.getElementById('power-bar-ruler').addEventListener('click', ev => {
    if (!battle) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, Math.round(((ev.clientX - rect.left) / rect.width) * 100)));
    battle.targetPin = pct;
    const pin = document.getElementById('hud-target-pin');
    pin.style.display = 'block'; pin.style.left = pct + '%';
    SFX.click(); toast(`📏 Marcador de força fixado em ${pct}`);
  });

  window.addEventListener('load', () => {
    if (ASSETS.plaza_bg) {
      document.getElementById('plaza-canvas-stage').style.backgroundImage = `url(${ASSETS.plaza_bg})`;
    }
    if (ASSETS.hud_bar) {
      document.getElementById('battle-hud').style.backgroundImage = `url(${ASSETS.hud_bar}), linear-gradient(180deg, #2b1d12 0%, #170f09 100%)`;
    }
    updateTopBar();
  });


  // Minimap click/drag camera scouting (exact DDTank X1 feature)
  const panFromMini = (e) => {
    if (!battle || !battle._miniRect) return false;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
    const m = battle._miniRect;
    if (cx >= m.x && cx <= m.x + m.w && cy >= m.y && cy <= m.y + m.h) {
      battle.camManualX = ((cx - m.x) / m.w) * WORLD_W;
      battle.camManualY = ((cy - m.y) / m.h) * WORLD_H;
      battle.camManualUntil = performance.now() + 3500;
      return true;
    }
    return false;
  };
  canvas.addEventListener('pointerdown', (e) => { if (panFromMini(e)) battle.draggingMini = true; });
  canvas.addEventListener('pointermove', (e) => { if (battle && battle.draggingMini) panFromMini(e); });
  window.addEventListener('pointerup', () => { if (battle) battle.draggingMini = false; });

  window.DDT_GAME = { ASSETS, WEAPONS, WEAPON_BY_ID, ARENA_MAPS, SFX };


// Inicia trilha sonora oficial da Praça Principal (1012.flv -> bgm_plaza.mp3) na primeira interação
document.addEventListener('pointerdown', () => { if (!SFX.bgmKey) SFX.playBgm('bgm_plaza'); }, { once: true });

// === DRIVE PARITY EDITION: SPLASH & MOBILE TOUCH CONTROLS ===
(function initDriveParityUI() {
  const sp = document.getElementById('splash-screen');
  const inp = document.getElementById('splash-nick');
  const btn = document.getElementById('btn-enter-game');
  if (inp && state?.nick) inp.value = state.nick;
  if (btn && sp) {
    btn.addEventListener('click', () => {
      if (inp && inp.value.trim()) { state.nick = inp.value.trim(); saveState(); }
      sp.style.display = 'none';
      SFX.init();
      SFX.playBgm('bgm_plaza');
      SFX.forgeOk();
    });
  }
  const bindHold = (id, keyName) => {
    const el = document.getElementById(id);
    if (!el) return;
    const on = (e) => { e.preventDefault(); if (battle) battle.keys[keyName] = true; };
    const off = (e) => { e.preventDefault(); if (battle) battle.keys[keyName] = false; };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off);
    el.addEventListener('pointerleave', off);
    el.addEventListener('pointercancel', off);
  };
  bindHold('mp-left', 'ArrowLeft');
  bindHold('mp-right', 'ArrowRight');
  bindHold('mp-up', 'ArrowUp');
  bindHold('mp-down', 'ArrowDown');
})();

// Registra automaticamente novos mapas descompactados pelo pipeline import_all_8466.py
window.registerExtraMaps = function(maps108) {
  if (!Array.isArray(maps108)) return;
  const known = new Set(ARENA_MAPS.map(m => String(m.mapId)));
  maps108.forEach(m => {
    const id = String(m.id);
    if (!known.has(id) && ASSETS['map_' + id] && ASSETS['fore_' + id]) {
      ARENA_MAPS.push({ id, name: `${m.name || 'Mapa'} (${id})`, mapId: id });
      known.add(id);
    }
  });
};

})();
