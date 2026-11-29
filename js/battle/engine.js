// ============================================================================
// Motor de Batalha Clássico DDTank v2.3 Brasil (60 FPS)
// Sistema Real de Delay, Energia 240, Fúria/POW, Vento, Inclinação, IA & Bosses
// ============================================================================
import { PHYS, createProjectileVelocity, stepProjectile, solveBallisticShot, computeClassicFormulas } from '../core/physics.js';
import { preloadMap, loadImage } from '../core/assets.js';
import { AudioSys } from '../core/audio.js';
import { WEAPONS, WEAPON_BY_ID, COMBAT_SLOTS, TOOL_SLOTS, getAllMaps } from '../data/catalog.js';
import { GameState, computePlayerStats, grantRewards, saveState } from '../data/state.js';
import { DestructibleTerrain } from './terrain.js';
import { loadTerrain, loadBombSet, ballIdFor } from '../data/tiles.js';
import { BattleRenderer } from './renderer.js';

class Combatant {
  constructor(cfg) {
    this.id = cfg.id;
    this.name = cfg.name;
    this.team = cfg.team; // 'blue' | 'red'
    this.isHuman = !!cfg.isHuman;
    this.isBoss = !!cfg.isBoss;
    this.spriteKey = cfg.spriteKey;
    this.frames = cfg.frames || 1;
    this.weaponSpriteKey = cfg.weaponSpriteKey || null;
    this.auraKey = cfg.auraKey || null;
    this.weapon = cfg.weapon || WEAPON_BY_ID.sbombpack;
    this.skillName = cfg.skillName || this.weapon.powName || 'Especial POW';

    this.x = cfg.x;
    this.y = cfg.y;
    this.vy = 0;
    this.height = this.isBoss ? 82 : 58;
    this.facing = cfg.facing || 1;
    this.slope = 0;

    this.maxHp = cfg.maxHp;
    this.hp = cfg.maxHp;
    this.atk = cfg.atk;
    this.def = cfg.def;
    this.agi = cfg.agi;
    this.luk = cfg.luk;
    this.damage = cfg.damage;
    this.armor = cfg.armor;
    this.critChance = cfg.critChance || 0.12;
    this.crater = cfg.crater || this.weapon.crater || 38;
    this.healPower = cfg.healPower || 320;
    this.aiAccuracy = cfg.aiAccuracy || 0.86;

    this.minAngle = this.isBoss ? 15 : this.weapon.minAngle;
    this.maxAngle = this.isBoss ? 75 : this.weapon.maxAngle;
    this.angle = Math.round((this.minAngle + this.maxAngle) / 2);
    this.lastAngle = null;
    this.lastPower = null;

    this.energy = 240;
    this.maxEnergy = 240;
    this.rage = 0;
    this.delay = Math.max(40, Math.round(1000 - this.agi * 1.1 + Math.random() * 60));

    this.alive = true;
    this.frozenTurns = 0;
    this.invisTurns = 0;
    this.emoteImg = null;
    this.emoteTimer = 0;

    // Buffs do turno atual
    this.turnBuffs = this.emptyBuffs();
  }

  emptyBuffs() {
    return {
      extraShots: 0,
      spread: 1,
      dmgBonus: 0,
      dmgMult: 1,
      delayAdded: 0,
      isPow: false,
      isFly: false,
      isIce: false,
      isHoming: false,
      isAtomic: false,
      usedIds: [],
    };
  }

  getEffectiveMinAngle() {
    return Math.max(0, Math.min(88, this.minAngle + this.slope));
  }
  getEffectiveMaxAngle() {
    return Math.max(this.getEffectiveMinAngle() + 2, Math.min(90, this.maxAngle + this.slope));
  }
  clampAngle() {
    const lo = this.getEffectiveMinAngle();
    const hi = this.getEffectiveMaxAngle();
    this.angle = Math.max(lo, Math.min(hi, this.angle));
  }
}

export class BattleEngine {
  constructor(hudController, onExit) {
    this.hud = hudController;
    this.onExit = onExit;

    this.canvas = document.getElementById('battle-canvas');
    this.miniCanvas = document.getElementById('minimap-canvas');
    this.compCanvas = document.getElementById('compass-canvas');

    this.terrain = new DestructibleTerrain();
    this.renderer = new BattleRenderer(this.canvas, this.miniCanvas, this.compCanvas);

    this.running = false;
    this.rafId = null;
    this.lastTs = 0;

    this.mode = 'x1'; // 'x1' | '2v2' | 'expedition' | 'lab'
    this.config = null;
    this.images = {};
    this.actors = [];
    this.activeIdx = 0;
    this.turnNumber = 1;
    this.phase = 'idle'; // 'intro' | 'aim' | 'firing' | 'resolve' | 'over'
    this.turnTimer = 15;
    this.lastTickSec = 15;

    this.wind = 0;
    this.prevWind = 0;

    this.projectiles = [];
    this.shotQueue = [];
    this.shotCooldown = 0;
    this.explosions = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shake = 0;

    // Câmera
    this.camera = { x: 0, y: 0, targetX: 0, targetY: 0, free: false };
    this.dragCam = { active: false, startX: 0, startY: 0, camX: 0, camY: 0 };

    // Carregamento da força
    this.charging = false;
    this.chargePower = 0;
    this.chargeDir = 1;
    this.targetPin = null;

    // Teclas seguradas
    this.keys = { left: false, right: false, up: false, down: false };
    this.angHoldTimer = 0;
    this.aiTimer = null;

    this.bindInputEvents();
  }

  async start(cfg) {
    this.stop();
    this.config = cfg;
    this.mode = cfg.mode || 'x1';
    this.phase = 'intro';
    this.turnNumber = 1;
    this.projectiles = [];
    this.shotQueue = [];
    this.explosions = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shake = 0;
    this.targetPin = null;
    this.charging = false;
    this.chargePower = 0;

    const allMaps = getAllMaps();
    const mapDef = allMaps.find(m => m.id === cfg.mapId) || allMaps[0];
    this.mapDef = mapDef;

    const pStats = computePlayerStats();
    const keysToLoad = [
      mapDef.bgKey, mapDef.foreKey,
      GameState.avatarId,
      pStats.weapon.gameSprite, pStats.weapon.sprite,
      'proj_normal', 'proj_pow', 'ic_tomb',
      'fx_exp_normal', 'fx_exp_rare', 'fx_exp_pike', 'fx_exp_pow',
      'aura_10', 'aura_12',
      'avatar_2', 'avatar_3', 'avatar_4', 'avatar_6', 'avatar_7'
    ];
    if (cfg.expedition) {
      for (const b of cfg.expedition.bosses) keysToLoad.push(b.sprite);
    }

    const loaded = await preloadMap(keysToLoad.filter(Boolean));
    this.images = {
      ...loaded,
      bg: loaded[mapDef.bgKey],
      fore: loaded[mapDef.foreKey],
      tomb: loaded.ic_tomb
    };

    // Terreno exato (fore.map/dead.map + imagens originais) quando o mapa existe em assets/terrain; senão, imagem reduzida
    const tiles = await loadTerrain(mapDef.id);
    if (tiles && (tiles.fore || tiles.dead)) {
      const [foreImg, deadImg] = await Promise.all([
        tiles.foreUrl ? loadImage(tiles.foreUrl) : null,
        tiles.deadUrl ? loadImage(tiles.deadUrl) : null
      ]);
      this.terrain.initFromTiles(tiles.fore, tiles.dead, foreImg, deadImg);
    } else {
      this.terrain.initFromImage(this.images.fore);
    }
    this.bombs = await loadBombSet();
    this.spawnActors(cfg, pStats);

    // Vento inicial
    this.prevWind = 0;
    this.wind = this.mode === 'lab' ? 0.0 : this.rollWind();

    // UI inicial
    document.getElementById('hud-stage-name').textContent =
      cfg.expedition ? cfg.expedition.name : (this.mode === 'lab' ? 'Laboratório de Física v2.3' : mapDef.name);
    document.getElementById('lab-helper-box').classList.toggle('hidden', this.mode !== 'lab');
    document.getElementById('battle-banner-overlay').classList.add('hidden');
    document.getElementById('pow-overlay').classList.add('hidden');

    AudioSys.playBgm('bgm_battle');
    this.hud.syncStaticIcons();
    this.running = true;
    this.lastTs = performance.now();

    // Foca câmera no jogador
    const human = this.getHumanActor();
    if (human) {
      this.focusOn(human.x, human.y, true);
    }

    this.beginNextTurn();
    this.loop(performance.now());
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.aiTimer) clearTimeout(this.aiTimer);
    this.rafId = null;
    this.aiTimer = null;
    this.keys = { left: false, right: false, up: false, down: false };
    this.charging = false;
  }

  spawnActors(cfg, pStats) {
    this.actors = [];
    const pSpawn = this.terrain.findSpawnX(0.12, 0.28);
    const human = new Combatant({
      id: 'player',
      name: GameState.nick,
      team: 'blue',
      isHuman: true,
      spriteKey: GameState.avatarId,
      weaponSpriteKey: pStats.weapon.gameSprite || pStats.weapon.sprite,
      auraKey: pStats.auraKey,
      weapon: pStats.weapon,
      x: pSpawn.x, y: pSpawn.y,
      facing: 1,
      maxHp: pStats.maxHp,
      atk: pStats.atk, def: pStats.def, agi: pStats.agi, luk: pStats.luk,
      damage: pStats.damage, armor: pStats.armor,
      critChance: pStats.critChance,
      healPower: pStats.offhand.heal || 320
    });
    human.slope = this.terrain.getSlopeDeg(human.x, human.y, human.facing);
    human.clampAngle();
    this.actors.push(human);

    if (this.mode === 'lab') {
      // Alvo fixo exatamente a ~1.0 tela (1000px) ou onde couber no mapa
      const tx = Math.min(this.terrain.width - 140, human.x + 1000);
      const ty = this.terrain.findGroundY(tx, 30) || human.y;
      const dummy = new Combatant({
        id: 'lab_dummy',
        name: 'Boneco de Treino',
        team: 'red',
        isHuman: false,
        spriteKey: 'avatar_4',
        weaponSpriteKey: WEAPON_BY_ID.axe.sprite,
        weapon: WEAPON_BY_ID.axe,
        x: tx, y: ty,
        facing: -1,
        maxHp: 99999,
        atk: 10, def: 40, agi: 10, luk: 10, damage: 10, armor: 10
      });
      dummy.delay = 999999; // Nunca joga no Laboratório
      this.actors.push(dummy);
      return;
    }

    if (this.mode === 'expedition' && cfg.expedition) {
      cfg.expedition.bosses.forEach((b, idx) => {
        const sp = this.terrain.findSpawnX(0.62 + idx * 0.14, 0.76 + idx * 0.14);
        const boss = new Combatant({
          id: b.id,
          name: b.name,
          team: 'red',
          isBoss: true,
          spriteKey: b.sprite,
          frames: b.frames || 4,
          skillName: b.skill,
          x: sp.x, y: sp.y,
          facing: -1,
          maxHp: b.hp,
          atk: b.atk, def: b.def, agi: b.agi, luk: 90,
          damage: Math.round(b.atk * 1.15),
          armor: Math.round(b.def * 0.45),
          crater: b.crater,
          aiAccuracy: 0.88
        });
        boss.slope = this.terrain.getSlopeDeg(boss.x, boss.y, boss.facing);
        this.actors.push(boss);
      });
      return;
    }

    // Modo X1 ou 2v2
    const diffMap = {
      novato:   { mult: 0.78, acc: 0.74, label: 'Recruta' },
      veterano: { mult: 1.00, acc: 0.88, label: 'Veterano' },
      mestre:   { mult: 1.22, acc: 0.96, label: 'Mestre 65°' },
    };
    const dCfg = diffMap[cfg.difficulty || 'veterano'] || diffMap.veterano;

    if (this.mode === '2v2') {
      const allySpawn = this.terrain.findSpawnX(0.28, 0.40);
      const allyW = WEAPON_BY_ID.sdart;
      const ally = new Combatant({
        id: 'ally_1',
        name: 'Parceiro BR',
        team: 'blue',
        isHuman: false,
        spriteKey: 'avatar_2',
        weaponSpriteKey: allyW.sprite,
        weapon: allyW,
        x: allySpawn.x, y: allySpawn.y,
        facing: 1,
        maxHp: Math.round(pStats.maxHp * 0.92),
        atk: Math.round(pStats.atk * 0.92),
        def: Math.round(pStats.def * 0.92),
        agi: Math.round(pStats.agi * 1.05),
        luk: pStats.luk,
        damage: Math.round(pStats.damage * 0.92),
        armor: pStats.armor,
        aiAccuracy: 0.86
      });
      ally.slope = this.terrain.getSlopeDeg(ally.x, ally.y, ally.facing);
      this.actors.push(ally);
    }

    const enemyCount = this.mode === '2v2' ? 2 : 1;
    const enemyNames = ['Sniper65°', 'LendaV23'];
    const enemyAvs = ['avatar_6', 'avatar_7'];
    const enemyWeps = [WEAPON_BY_ID.pike, WEAPON_BY_ID.sbomb];

    for (let i = 0; i < enemyCount; i++) {
      const sp = this.terrain.findSpawnX(0.65 + i * 0.14, 0.78 + i * 0.14);
      const ew = enemyWeps[i % enemyWeps.length];
      const bot = new Combatant({
        id: `bot_${i}`,
        name: `${enemyNames[i]} (${dCfg.label})`,
        team: 'red',
        isHuman: false,
        spriteKey: enemyAvs[i % enemyAvs.length],
        weaponSpriteKey: ew.sprite,
        weapon: ew,
        x: sp.x, y: sp.y,
        facing: -1,
        maxHp: Math.round(pStats.maxHp * dCfg.mult),
        atk: Math.round(pStats.atk * dCfg.mult),
        def: Math.round(pStats.def * dCfg.mult),
        agi: Math.round(pStats.agi * dCfg.mult),
        luk: Math.round(pStats.luk * dCfg.mult),
        damage: Math.round(pStats.damage * dCfg.mult),
        armor: Math.round(pStats.armor * dCfg.mult),
        aiAccuracy: dCfg.acc
      });
      bot.slope = this.terrain.getSlopeDeg(bot.x, bot.y, bot.facing);
      this.actors.push(bot);
    }
  }

  rollWind() {
    // Vento clássico -5.0 a +5.0 em passos de 0.1
    const v = Math.round((Math.random() * 10 - 5) * 10) / 10;
    return Object.is(v, -0) ? 0 : v;
  }

  getActiveActor() {
    return this.actors[this.activeIdx] || null;
  }

  getHumanActor() {
    return this.actors.find(a => a.isHuman) || null;
  }

  // Escolhe o próximo combatente pelo MENOR DELAY (regra real do DDTank 2.3!)
  beginNextTurn() {
    if (this.checkVictory()) return;

    const living = this.actors.filter(a => a.alive);
    if (!living.length) return;

    living.sort((a, b) => a.delay - b.delay);
    const next = living[0];
    this.activeIdx = this.actors.indexOf(next);

    // Normaliza delays para evitar crescimento infinito
    const minD = next.delay;
    if (minD > 0) {
      for (const a of this.actors) {
        if (a.alive && a.id !== 'lab_dummy') a.delay = Math.max(0, a.delay - minD);
      }
    }

    // Atualiza vento (exceto Laboratório)
    if (this.mode !== 'lab') {
      this.prevWind = this.wind;
      this.wind = this.rollWind();
    }

    // Decrementa invisibilidade
    if (next.invisTurns > 0) next.invisTurns -= 1;

    // Reseta energia e buffs do turno
    next.energy = next.maxEnergy;
    next.turnBuffs = next.emptyBuffs();
    next.slope = this.terrain.getSlopeDeg(next.x, next.y, next.facing);
    next.clampAngle();

    this.phase = 'aim';
    this.turnTimer = this.mode === 'lab' ? 99 : 15;
    this.lastTickSec = Math.ceil(this.turnTimer);
    this.charging = false;
    this.chargePower = 0;
    this.camera.free = false;
    this.focusOn(next.x, next.y, false);

    // Se estiver congelado, perde o turno e reduz gelo!
    if (next.frozenTurns > 0) {
      next.frozenTurns -= 1;
      this.addFloatingText(next.x, next.y - 68, 'CONGELADO!', '#7dd3fc', 16);
      next.delay += this.calcBaseDelay(next);
      this.turnNumber += 1;
      this.hud.refresh(this);
      this.aiTimer = setTimeout(() => {
        if (this.running) this.beginNextTurn();
      }, 1100);
      return;
    }

    AudioSys.turn();
    this.hud.refresh(this);

    if (!next.isHuman) {
      this.scheduleAiTurn(next);
    }
  }

  calcBaseDelay(actor) {
    return Math.max(700, Math.round(1600 - actor.agi * 1.15));
  }

  scheduleAiTurn(bot) {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    this.aiTimer = setTimeout(() => {
      if (!this.running || this.phase !== 'aim' || this.getActiveActor() !== bot) return;

      const enemies = this.actors.filter(a => a.alive && a.team !== bot.team && a.invisTurns === 0);
      const pool = enemies.length ? enemies : this.actors.filter(a => a.alive && a.team !== bot.team);
      if (!pool.length) return;
      const target = pool[Math.floor(Math.random() * pool.length)];

      // IA decide usar item tático ocasionalmente
      if (bot.rage >= 100) {
        bot.turnBuffs.isPow = true;
      } else if (bot.isBoss && Math.random() < 0.45) {
        bot.turnBuffs.extraShots = 1;
        bot.turnBuffs.dmgBonus = 0.25;
        bot.turnBuffs.delayAdded += 250;
      } else if (!bot.isBoss && Math.random() < 0.35) {
        bot.turnBuffs.extraShots = 1;
        bot.turnBuffs.delayAdded += 200;
      }

      const sol = solveBallisticShot(bot, target, this.wind, this.terrain, bot.aiAccuracy);
      bot.facing = sol.facing;
      bot.slope = this.terrain.getSlopeDeg(bot.x, bot.y, bot.facing);
      bot.angle = sol.angle;
      bot.clampAngle();

      this.fireActor(bot, sol.power);
    }, 950);
  }

  // Ativar item de combate (1-8) ou ferramenta (F, Z, X, C, V, E, R) ou POW (B)
  useItem(id) {
    const a = this.getActiveActor();
    if (!a || !a.isHuman || this.phase !== 'aim' || this.charging) return;

    if (id === 'pow') {
      if (a.rage < 100) return;
      a.turnBuffs.isPow = !a.turnBuffs.isPow;
      AudioSys.click();
      this.hud.refresh(this);
      return;
    }

    const slot = [...COMBAT_SLOTS, ...TOOL_SLOTS].find(s => s.id === id);
    if (!slot) return;
    if (a.energy < slot.cost) return;

    // Ações instantâneas (Cura / Invis / Inverter Vento)
    if (id === 'heal') {
      a.energy -= slot.cost;
      a.turnBuffs.delayAdded += slot.delay;
      const amt = Math.min(a.maxHp - a.hp, a.healPower);
      a.hp = Math.min(a.maxHp, a.hp + a.healPower);
      AudioSys.heal();
      this.addFloatingText(a.x, a.y - 68, `+${amt} HP`, '#4ade80', 18);
      this.hud.refresh(this);
      return;
    }
    if (id === 'invis') {
      a.energy -= slot.cost;
      a.turnBuffs.delayAdded += slot.delay;
      a.invisTurns = 2;
      AudioSys.click();
      this.addFloatingText(a.x, a.y - 68, 'INVISÍVEL!', '#c4b5fd', 15);
      this.hud.refresh(this);
      return;
    }
    if (id === 'wind') {
      a.energy -= slot.cost;
      a.turnBuffs.delayAdded += slot.delay;
      this.prevWind = this.wind;
      this.wind = Object.is(-this.wind, -0) ? 0 : -this.wind;
      AudioSys.click();
      this.addFloatingText(a.x, a.y - 68, 'VENTO INVERTIDO!', '#38bdf8', 15);
      this.hud.refresh(this);
      return;
    }

    // Itens de disparo (evitar duplicata do mesmo modificador de tiro)
    if (['plus2', 'plus1', 'triple', 'fly', 'ice', 'homing', 'atomic'].includes(id) && a.turnBuffs.usedIds.includes(id)) {
      return;
    }

    a.energy -= slot.cost;
    a.turnBuffs.delayAdded += slot.delay;
    a.turnBuffs.usedIds.push(id);

    if (slot.shots) { a.turnBuffs.extraShots += slot.shots; a.turnBuffs.dmgMult *= slot.dmgMult; }
    if (slot.spread) { a.turnBuffs.spread = slot.spread; a.turnBuffs.dmgMult *= slot.dmgMult; }
    if (slot.dmgBonus) { a.turnBuffs.dmgBonus += slot.dmgBonus; }
    if (id === 'fly') a.turnBuffs.isFly = true;
    if (id === 'ice') a.turnBuffs.isIce = true;
    if (id === 'homing') a.turnBuffs.isHoming = true;
    if (id === 'atomic') a.turnBuffs.isAtomic = true;

    AudioSys.click();
    this.hud.refresh(this);
  }

  passTurn() {
    const a = this.getActiveActor();
    if (!a || !a.isHuman || this.phase !== 'aim' || this.charging) return;
    AudioSys.click();
    a.rage = Math.min(100, a.rage + 18);
    // Pular turno economiza 40% do delay base (estratégia clássica de delay break!)
    a.delay += Math.round(this.calcBaseDelay(a) * 0.60);
    this.addFloatingText(a.x, a.y - 66, 'PULOU (+DELAY)', '#fde047', 14);
    this.turnNumber += 1;
    this.beginNextTurn();
  }

  fireActor(actor, power) {
    if (this.phase !== 'aim') return;
    this.phase = 'firing';
    this.charging = false;

    const pwr = Math.max(4, Math.min(100, Math.round(power)));
    actor.lastPower = pwr;
    actor.lastAngle = actor.angle;
    if (actor.isHuman) {
      GameState.stats.totalShots += 1;
      saveState();
    }

    const buffs = actor.turnBuffs;
    const isPow = buffs.isPow && !buffs.isFly && !buffs.isIce;
    if (isPow) {
      actor.rage = 0;
      this.showPowCutin(actor);
    }

    // Monta a fila de disparos (ex: +2 dispara 3 salvas sequenciais; 3x dispara 3 projéteis em leque!)
    const totalVolleys = (buffs.isFly || buffs.isIce) ? 1 : (1 + buffs.extraShots);
    const spreadCount = (buffs.isFly || buffs.isIce) ? 1 : (isPow && actor.weapon.rareType === 'boomerang' ? 3 : buffs.spread);

    this.shotQueue = [];
    for (let v = 0; v < totalVolleys; v++) {
      this.shotQueue.push({
        actor,
        power: pwr,
        spreadCount,
        isPow,
        isFly: buffs.isFly,
        isIce: buffs.isIce,
        isHoming: buffs.isHoming,
        isAtomic: buffs.isAtomic,
        dmgBonus: buffs.dmgBonus,
        dmgMult: buffs.dmgMult
      });
    }

    // Soma delay do turno
    if (actor.id !== 'lab_dummy') {
      actor.delay += this.calcBaseDelay(actor) + buffs.delayAdded + (isPow ? 250 : 0);
    }

    this.shotCooldown = isPow ? 0.95 : 0.05;
    this.hud.refresh(this);
  }

  showPowCutin(actor) {
    AudioSys.pow();
    const el = document.getElementById('pow-overlay');
    const img = document.getElementById('pow-av-img');
    const txt = document.getElementById('pow-title-text');
    img.src = (window.DDT_ASSETS && window.DDT_ASSETS[actor.spriteKey]) || '';
    txt.textContent = actor.skillName.toUpperCase();
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 950);
  }

  spawnVolley(spec) {
    const a = spec.actor;
    AudioSys.shoot();

    const offsets = spec.spreadCount === 3 ? [-4, 0, 4] : [0];
    for (const dAng of offsets) {
      const ang = a.angle + dAng;
      const vel = createProjectileVelocity(ang, spec.power, a.facing);
      this.projectiles.push({
        owner: a,
        x: a.x + a.facing * 14,
        y: a.y - 26,
        vx: vel.vx,
        vy: vel.vy,
        age: 0,
        trail: [],
        color: a.weapon.projColor || '#fde047',
        trailColor: a.weapon.trailColor || '#f97316',
        fxKey: spec.isPow ? 'fx_exp_pow' : (a.weapon.fxKey || 'fx_exp_normal'),
        spin: a.weapon.rareType === 'boomerang' || a.weapon.id === 'sdart',
        isPow: spec.isPow,
        isFly: spec.isFly,
        isIce: spec.isIce,
        isHoming: spec.isHoming,
        isAtomic: spec.isAtomic,
        dmgBonus: spec.dmgBonus,
        dmgMult: spec.dmgMult,
        bombId: (spec.isFly || spec.isIce || spec.isAtomic) ? null : ballIdFor(a.weapon.id, spec.isPow),
        crater: spec.isFly ? 0 : (spec.isIce ? 18 : Math.round(a.crater * (spec.isPow ? 1.45 : 1) * (spec.isAtomic ? 1.85 : 1)))
      });
    }
  }

  detonateProjectile(p) {
    // Voar: teleporta o atirador para o ponto de impacto!
    if (p.isFly) {
      const safeX = Math.max(24, Math.min(this.terrain.width - 24, p.x));
      const safeY = Math.max(30, p.y - 8);
      p.owner.x = safeX;
      p.owner.y = safeY;
      p.owner.vy = 0;
      this.addFloatingText(safeX, safeY - 50, 'VOOU!', '#bae6fd', 15);
      AudioSys.heal();
      return;
    }

    // Cratera no terreno destrutível
    if (p.crater > 0) {
      this.terrain.carveBomb(p.x, p.y, this.bombs && p.bombId ? this.bombs.get(p.bombId) : null, p.crater);
    }

    // Efeitos visuais + som + tremor
    this.explosions.push({
      x: p.x, y: p.y,
      radius: Math.max(26, p.crater),
      fxKey: p.fxKey,
      isIce: p.isIce,
      life: 0.42, maxLife: 0.42
    });
    this.shake = Math.min(18, (p.crater / 4) * (p.isPow ? 1.5 : 1));
    if (p.isIce) AudioSys.ice();
    else AudioSys.explode(p.isPow || p.isAtomic);

    for (let i = 0; i < (p.isPow ? 28 : 14); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 240;
      this.particles.push({
        x: p.x, y: p.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 2 + Math.random() * 3.5,
        color: p.isIce ? '#bae6fd' : (i % 2 === 0 ? '#fde047' : '#9a3412'),
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85
      });
    }

    // Dano ou Congelamento em área
    const blastRadius = Math.max(46, p.crater * 1.65);
    for (const target of this.actors) {
      if (!target.alive) continue;
      const dist = Math.hypot(target.x - p.x, (target.y - target.height * 0.45) - p.y);
      if (dist > blastRadius) continue;

      if (p.isIce) {
        target.frozenTurns = 2;
        this.addFloatingText(target.x, target.y - 72, 'CONGELADO!', '#7dd3fc', 17);
        continue;
      }

      // Fórmula fiel de Dano DDTank v2.3: considera Dano, ATQ vs DEF, Armadura, Proximidade e Crítico
      const proximity = Math.max(0.45, 1 - (dist / (blastRadius * 1.25)));
      const attacker = p.owner;
      const armorIgnore = attacker.weapon.rareType === 'pike' ? 0.25 : 0;
      const effArmor = target.armor * (1 - armorIgnore);

      const base = attacker.damage * (1 + attacker.atk / 650) - effArmor * 0.65;
      const defFactor = 1 / (1 + target.def / 950);
      const isCrit = Math.random() < attacker.critChance;
      const powFactor = p.isPow ? (attacker.weapon.rareType === 'bullhead' ? 2.65 : 2.35) : 1.0;

      let finalDmg = Math.max(18, Math.round(
        Math.max(45, base) *
        defFactor *
        proximity *
        (1 + p.dmgBonus) *
        p.dmgMult *
        powFactor *
        (isCrit ? 1.55 : 1.0)
      ));

      // Dano quebra o gelo!
      if (target.frozenTurns > 0) {
        target.frozenTurns = 0;
        this.addFloatingText(target.x, target.y - 92, 'GELO QUEBRADO!', '#e0f2fe', 13);
      }

      target.hp = Math.max(0, target.hp - finalDmg);
      // Fúria cresce ao sofrer dano e ao acertar o inimigo
      target.rage = Math.min(100, target.rage + Math.round(14 + (finalDmg / target.maxHp) * 55));
      if (target !== attacker) {
        attacker.rage = Math.min(100, attacker.rage + 14);
      }

      this.addFloatingText(
        target.x + (Math.random() * 18 - 9),
        target.y - 68,
        isCrit ? `CRÍTICO! -${finalDmg}` : `-${finalDmg}`,
        isCrit ? '#fde047' : '#f87171',
        isCrit ? 22 : 17
      );

      if (target.hp <= 0) {
        target.alive = false;
        this.addFloatingText(target.x, target.y - 96, 'DERROTADO!', '#fca5a5', 18);
      }
    }
  }

  addFloatingText(x, y, text, color = '#fff', size = 16) {
    this.floatingTexts.push({ x, y, text, color, size, vy: -42, life: 1.35 });
  }

  triggerEmote(url) {
    const h = this.getHumanActor();
    if (!h || !h.alive) return;
    loadImage(url).then(img => {
      if (img) {
        h.emoteImg = img;
        h.emoteTimer = 3.2;
      }
    });
  }

  focusOn(worldX, worldY, instant = false) {
    const maxCamX = Math.max(0, this.terrain.width - 1000);
    const maxCamY = Math.max(0, this.terrain.height - 600);
    const tx = Math.max(0, Math.min(maxCamX, worldX - 500));
    const ty = Math.max(0, Math.min(maxCamY, worldY - 260));
    this.camera.targetX = tx;
    this.camera.targetY = ty;
    if (instant) {
      this.camera.x = tx;
      this.camera.y = ty;
    }
  }

  checkVictory() {
    if (this.mode === 'lab') return false;
    const blueAlive = this.actors.some(a => a.team === 'blue' && a.alive);
    const redAlive = this.actors.some(a => a.team === 'red' && a.alive);
    if (blueAlive && redAlive) return false;

    this.phase = 'over';
    const won = blueAlive && !redAlive;

    let rewardHtml = '';
    if (won) {
      AudioSys.victory();
      let rewards = { gold: 950, cupons: 120, medals: 8, xp: 180 };
      if (this.mode === 'expedition' && this.config.expedition) {
        const ex = this.config.expedition;
        rewards = { gold: ex.rewardGold, cupons: ex.rewardCupons, medals: ex.rewardMedals, xp: ex.rewardXp };
        GameState.stats.winsPve += 1;
        GameState.materials.stone4 += 1;
      } else {
        const mult = this.config.difficulty === 'mestre' ? 1.6 : (this.config.difficulty === 'novato' ? 0.7 : 1.0);
        rewards = {
          gold: Math.round(1200 * mult),
          cupons: Math.round(150 * mult),
          medals: Math.round(10 * mult),
          xp: Math.round(210 * mult)
        };
        GameState.stats.winsPvp += 1;
      }
      const leveled = grantRewards(rewards);
      rewardHtml = `
        <div style="margin:12px 0;padding:10px;background:rgba(0,0,0,0.4);border:1px solid #8a561a;border-radius:6px;font-size:13px;">
          Recompensas: <b style="color:#fde047">+${rewards.gold} Ouro</b> •
          <b style="color:#38bdf8">+${rewards.cupons} Cupons</b> •
          <b style="color:#fca5a5">+${rewards.medals} Medalhas</b> •
          <b style="color:#86efac">+${rewards.xp} XP</b>
          ${leveled ? '<div style="color:#4ade80;font-weight:900;margin-top:6px;">SUBIU DE NÍVEL! Agora Nv. ' + GameState.level + '</div>' : ''}
        </div>
      `;
    } else {
      AudioSys.defeat();
      GameState.stats.losses += 1;
      grantRewards({ gold: 220, xp: 60 });
      rewardHtml = `<div style="margin:12px 0;font-size:12.5px;color:#e5d2b3;">Consolação: +220 Ouro • +60 XP. Fortaleça sua arma no Ferreiro!</div>`;
    }

    const overlay = document.getElementById('battle-banner-overlay');
    const card = document.getElementById('battle-banner-card');
    card.innerHTML = `
      <h2 style="font-size:32px;color:${won ? '#fde047' : '#f87171'};margin-bottom:6px;">
        ${won ? 'VITÓRIA!' : 'DERROTA'}
      </h2>
      <p style="font-size:13px;color:#f5e6cc;">${this.mapDef.name} • Turnos: ${this.turnNumber}</p>
      ${rewardHtml}
      <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;">
        <button type="button" class="ddt-btn-gold" id="btn-rematch">Jogar Novamente</button>
        <button type="button" class="ddt-btn-blue" id="btn-back-plaza">Voltar à Praça</button>
      </div>
    `;
    overlay.classList.remove('hidden');

    card.querySelector('#btn-rematch').onclick = () => {
      AudioSys.click();
      this.start(this.config);
    };
    card.querySelector('#btn-back-plaza').onclick = () => {
      AudioSys.click();
      this.stop();
      this.onExit();
    };
    return true;
  }

  // Loop Principal 60 FPS
  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    this.update(dt);
    this.renderer.render(this, dt);

    this.rafId = requestAnimationFrame(t => this.loop(t));
  }

  update(dt) {
    // 1. Física de gravidade e queda dos personagens
    for (const a of this.actors) {
      if (a.emoteTimer > 0) a.emoteTimer -= dt;
      if (!a.alive) continue;

      if (!this.terrain.isSolid(a.x, a.y + 1)) {
        a.vy += 880 * dt;
        const steps = Math.max(1, Math.ceil(Math.abs(a.vy * dt) / 3));
        const dy = (a.vy * dt) / steps;
        for (let s = 0; s < steps; s++) {
          a.y += dy;
          if (this.terrain.isSolid(a.x, a.y)) {
            a.vy = 0;
            a.slope = this.terrain.getSlopeDeg(a.x, a.y, a.facing);
            a.clampAngle();
            break;
          }
        }
        // Queda no Abismo!
        if (a.y > this.terrain.height + 55) {
          a.hp = 0;
          a.alive = false;
          AudioSys.explode(false);
          this.addFloatingText(a.x, this.terrain.height - 40, 'CAIU NO ABISMO!', '#f87171', 20);
        }
      } else {
        a.vy = 0;
      }
    }

    // 2. Controles contínuos do jogador ativo (andar / ângulo / carregar força)
    const active = this.getActiveActor();
    if (this.phase === 'aim' && active && active.isHuman) {
      // Relógio do turno (exceto Laboratório)
      if (this.mode !== 'lab' && !this.charging) {
        this.turnTimer -= dt;
        const sec = Math.max(0, Math.ceil(this.turnTimer));
        if (sec !== this.lastTickSec) {
          this.lastTickSec = sec;
          if (sec <= 5 && sec > 0) AudioSys.tick();
          this.hud.updateClock(sec);
        }
        if (this.turnTimer <= 0) {
          this.passTurn();
          return;
        }
      }

      // Movimentação lateral (gasta energia proporcionalmente)
      if (!this.charging && (this.keys.left || this.keys.right)) {
        const dir = this.keys.left ? -1 : 1;
        this.moveActor(active, dir, dt);
      }

      // Ajuste contínuo de ângulo
      if (!this.charging && (this.keys.up || this.keys.down)) {
        this.angHoldTimer -= dt;
        if (this.angHoldTimer <= 0) {
          const delta = this.keys.up ? 1 : -1;
          active.angle += delta;
          active.clampAngle();
          this.angHoldTimer = 0.055;
          this.hud.updateAngle(active);
        }
      }

      // Carregamento da barra de força (0..100 suave)
      if (this.charging) {
        this.chargePower += this.chargeDir * 56 * dt;
        if (this.chargePower >= 100) {
          this.chargePower = 100;
          this.chargeDir = -1;
        } else if (this.chargePower <= 0) {
          this.chargePower = 0;
          this.chargeDir = 1;
        }
        this.hud.updatePower(this.chargePower, active);
      }
    }

    // 3. Disparo da fila de salvas (+1 / +2)
    if (this.phase === 'firing') {
      if (this.shotQueue.length > 0) {
        this.shotCooldown -= dt;
        if (this.shotCooldown <= 0) {
          const spec = this.shotQueue.shift();
          this.spawnVolley(spec);
          this.shotCooldown = 0.42;
        }
      }

      // 4. Atualização dos projéteis (passo fixo sub-stepped para colisão pixel-perfeita)
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const subSteps = 3;
        const subDt = dt / subSteps;
        let hit = false;

        for (let s = 0; s < subSteps; s++) {
          // Teleguiado: busca inimigo mais próximo após o topo da trajetória
          if (p.isHoming && p.vy > 0) {
            const target = this.actors.find(a => a.alive && a.team !== p.owner.team);
            if (target) {
              const dx = target.x - p.x;
              const dy = (target.y - 24) - p.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 320 && dist > 1) {
                p.vx += (dx / dist) * 1450 * subDt;
                p.vy += (dy / dist) * 1450 * subDt;
              }
            }
          }

          stepProjectile(p, this.wind, subDt);

          // Colisão com personagens (após 0.14s para não colidir consigo mesmo na saída)
          if (p.age > 0.14 && !p.isFly) {
            for (const a of this.actors) {
              if (!a.alive) continue;
              if (Math.hypot(p.x - a.x, p.y - (a.y - a.height * 0.45)) < (a.isBoss ? 34 : 20)) {
                hit = true;
                break;
              }
            }
          }
          if (hit) break;

          // Colisão com terreno destrutível
          if (p.age > 0.08 && this.terrain.isSolid(p.x, p.y)) {
            hit = true;
            break;
          }
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 20) p.trail.shift();

        // Câmera segue o projétil principal
        if (i === 0) {
          this.camera.free = false;
          this.focusOn(p.x, p.y, false);
        }

        // Saiu do mapa
        const outOfBounds = p.x < -300 || p.x > this.terrain.width + 300 || p.y > this.terrain.height + 160;
        if (hit) {
          this.detonateProjectile(p);
          this.projectiles.splice(i, 1);
        } else if (outOfBounds) {
          this.projectiles.splice(i, 1);
        }
      }

      // Todos os projéteis terminaram
      if (this.shotQueue.length === 0 && this.projectiles.length === 0) {
        this.phase = 'resolve';
        this.turnNumber += 1;
        this.hud.refresh(this);
        setTimeout(() => {
          if (this.running && this.phase === 'resolve') {
            this.beginNextTurn();
          }
        }, 720);
      }
    }

    // 5. Atualiza explosões, partículas, textos e tremor
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].life -= dt;
      if (this.explosions[i].life <= 0) this.explosions.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.vy += 580 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 35 * dt);

    // 6. Interpolação suave da câmera
    if (!this.camera.free) {
      this.camera.x += (this.camera.targetX - this.camera.x) * Math.min(1, dt * 8);
      this.camera.y += (this.camera.targetY - this.camera.y) * Math.min(1, dt * 8);
    }

    // 7. Atualiza painel do Laboratório em tempo real
    if (this.mode === 'lab') {
      this.updateLabHelper();
    }
  }

  moveActor(actor, dir, dt) {
    actor.facing = dir;
    if (actor.energy <= 0) {
      actor.slope = this.terrain.getSlopeDeg(actor.x, actor.y, actor.facing);
      actor.clampAngle();
      this.hud.updateAngle(actor);
      return;
    }

    const speed = 78;
    const stepX = dir * speed * dt;
    const nextX = Math.max(20, Math.min(this.terrain.width - 20, actor.x + stepX));

    // Tenta subir degraus de até 14px (igual ao DDTank original)
    let moved = false;
    for (let climb = 0; climb <= 14; climb++) {
      if (!this.terrain.isSolid(nextX, actor.y - climb - 1)) {
        actor.x = nextX;
        actor.y = actor.y - climb;
        moved = true;
        break;
      }
    }
    if (moved) {
      actor.energy = Math.max(0, actor.energy - 38 * dt);
      actor.slope = this.terrain.getSlopeDeg(actor.x, actor.y, actor.facing);
      actor.clampAngle();
      this.focusOn(actor.x, actor.y, false);
      this.hud.updateMeters(actor);
      this.hud.updateAngle(actor);
    }
  }

  updateLabHelper() {
    const p = this.actors[0];
    const d = this.actors[1];
    if (!p || !d) return;
    const dx = d.x - p.x;
    const f = computeClassicFormulas(dx, this.wind, p.facing);
    const el = document.getElementById('lab-h-body');
    if (el) {
      el.innerHTML = `
        <div>Distância: <b>${f.dist}</b> (${f.screens} tela) | Vento Rel.: <b>${f.relWind}</b></div>
        <div>Full 95 (90-d±2w): <b style="color:#fde047">${f.full95}</b></div>
        <div>Fórmula 65°: <b style="color:#86efac">${f.f65}</b></div>
        <div>Fórmula 50°: <b style="color:#93c5fd">${f.f50}</b></div>
      `;
    }
  }

  bindInputEvents() {
    // Teclado clássico do DDTank v2.3
    window.addEventListener('keydown', (e) => {
      if (!this.running) return;
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const active = this.getActiveActor();
      if (e.code === 'ArrowLeft') { e.preventDefault(); this.keys.left = true; }
      if (e.code === 'ArrowRight') { e.preventDefault(); this.keys.right = true; }
      if (e.code === 'ArrowUp') { e.preventDefault(); this.keys.up = true; }
      if (e.code === 'ArrowDown') { e.preventDefault(); this.keys.down = true; }

      if (e.code === 'Space') {
        e.preventDefault();
        if (this.phase === 'aim' && active && active.isHuman && !this.charging) {
          this.charging = true;
          this.chargePower = 0;
          this.chargeDir = 1;
          this.camera.free = false;
          this.focusOn(active.x, active.y, false);
          document.getElementById('btn-hud-fire')?.classList.add('charging');
        }
      }

      if (e.repeat) return;
      const k = e.key.toUpperCase();
      if (k >= '1' && k <= '8') {
        const slot = COMBAT_SLOTS[parseInt(k, 10) - 1];
        if (slot) this.useItem(slot.id);
      } else if (k === 'F') this.useItem('fly');
      else if (k === 'Z') this.useItem('ice');
      else if (k === 'X') this.useItem('heal');
      else if (k === 'C') {
        if (e.shiftKey) this.useItem('invis');
        else if (active) { this.camera.free = false; this.focusOn(active.x, active.y, false); }
      }
      else if (k === 'V') this.useItem('homing');
      else if (k === 'E') this.useItem('atomic');
      else if (k === 'R') this.useItem('wind');
      else if (k === 'B') this.useItem('pow');
      else if (k === 'P') this.passTurn();
      else if (k === 'T') document.getElementById('battle-emote-panel')?.classList.toggle('hidden');
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'ArrowUp') this.keys.up = false;
      if (e.code === 'ArrowDown') this.keys.down = false;
      if (e.code === 'Space' && this.charging) {
        e.preventDefault();
        document.getElementById('btn-hud-fire')?.classList.remove('charging');
        const active = this.getActiveActor();
        if (active && active.isHuman && this.phase === 'aim') {
          this.fireActor(active, this.chargePower);
        }
        this.charging = false;
      }
    });

    // Arrastar câmera no Canvas principal
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.running) return;
      this.dragCam = { active: true, startX: e.clientX, startY: e.clientY, camX: this.camera.x, camY: this.camera.y };
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.dragCam.active) return;
      const stage = document.getElementById('ddt-stage');
      const rect = stage.getBoundingClientRect();
      const scale = rect.width / 1000;
      const dx = (e.clientX - this.dragCam.startX) / scale;
      const dy = (e.clientY - this.dragCam.startY) / scale;
      this.camera.free = true;
      this.camera.x = Math.max(0, Math.min(Math.max(0, this.terrain.width - 1000), this.dragCam.camX - dx));
      this.camera.y = Math.max(0, Math.min(Math.max(0, this.terrain.height - 600), this.dragCam.camY - dy));
    });
    window.addEventListener('mouseup', () => { this.dragCam.active = false; });

    // Clicar/Arrastar no Minimapa para navegar e medir telas!
    let miniDragging = false;
    const moveCamFromMini = (e) => {
      const rect = this.miniCanvas.getBoundingClientRect();
      const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      this.camera.free = true;
      this.camera.x = Math.max(0, Math.min(Math.max(0, this.terrain.width - 1000), rx * this.terrain.width - 500));
      this.camera.y = Math.max(0, Math.min(Math.max(0, this.terrain.height - 600), ry * this.terrain.height - 300));
    };
    this.miniCanvas.addEventListener('mousedown', (e) => { miniDragging = true; moveCamFromMini(e); });
    window.addEventListener('mousemove', (e) => { if (miniDragging) moveCamFromMini(e); });
    window.addEventListener('mouseup', () => { miniDragging = false; });
  }
}
