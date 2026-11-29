// ============================================================================
// Controlador do HUD de Batalha Clássico v2.3
// ============================================================================
import { COMBAT_SLOTS, TOOL_SLOTS } from '../data/catalog.js';
import { getAssetUrl } from '../core/assets.js';
import { AudioSys } from '../core/audio.js';

export class BattleHudController {
  constructor() {
    this.engine = null;
    this.initialized = false;
  }

  attachEngine(engine) {
    this.engine = engine;
    if (!this.initialized) {
      this.buildSlots();
      this.buildEmotePicker();
      this.bindButtons();
      this.initialized = true;
    }
  }

  syncStaticIcons() {
    const powIco = document.getElementById('hud-pow-icon');
    if (powIco) powIco.src = getAssetUrl('ic_pow');
  }

  buildSlots() {
    const combatEl = document.getElementById('hud-combat-slots');
    const toolEl = document.getElementById('hud-tool-slots');
    combatEl.innerHTML = '';
    toolEl.innerHTML = '';

    for (const s of COMBAT_SLOTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-slot';
      btn.dataset.item = s.id;
      btn.title = s.desc;
      btn.innerHTML = `
        <img src="${getAssetUrl(s.icon)}" alt="${s.label}">
        <span class="slot-key">${s.key}</span>
        <span class="slot-cost">${s.cost}</span>
      `;
      btn.onclick = () => this.engine && this.engine.useItem(s.id);
      combatEl.appendChild(btn);
    }

    for (const s of TOOL_SLOTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-slot';
      btn.dataset.item = s.id;
      btn.title = s.desc;
      btn.innerHTML = `
        <img src="${getAssetUrl(s.icon)}" alt="${s.label}">
        <span class="slot-key">${s.key}</span>
        <span class="slot-cost">${s.cost}</span>
      `;
      btn.onclick = () => this.engine && this.engine.useItem(s.id);
      toolEl.appendChild(btn);
    }
  }

  buildEmotePicker() {
    const grid = document.getElementById('battle-emote-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const list = (window.DDT_ORIGINAL_INDEX && window.DDT_ORIGINAL_INDEX.smallface) || [];
    for (const url of list) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<img src="${url}" loading="lazy" alt="Emote">`;
      btn.onclick = () => {
        AudioSys.click();
        this.engine && this.engine.triggerEmote(url);
        document.getElementById('battle-emote-panel').classList.add('hidden');
      };
      grid.appendChild(btn);
    }
  }

  bindButtons() {
    const holdKey = (btnId, keyName) => {
      const el = document.getElementById(btnId);
      if (!el) return;
      const start = (e) => { e.preventDefault(); if (this.engine) this.engine.keys[keyName] = true; };
      const stop = () => { if (this.engine) this.engine.keys[keyName] = false; };
      el.addEventListener('mousedown', start);
      el.addEventListener('touchstart', start, { passive: false });
      window.addEventListener('mouseup', stop);
      window.addEventListener('touchend', stop);
    };
    holdKey('btn-move-l', 'left');
    holdKey('btn-move-r', 'right');
    holdKey('btn-ang-up', 'up');
    holdKey('btn-ang-dn', 'down');

    // Botão ATIRAR (segurar e soltar com mouse ou toque)
    const fireBtn = document.getElementById('btn-hud-fire');
    const startCharge = (e) => {
      e.preventDefault();
      if (!this.engine || this.engine.phase !== 'aim') return;
      const a = this.engine.getActiveActor();
      if (!a || !a.isHuman || this.engine.charging) return;
      this.engine.charging = true;
      this.engine.chargePower = 0;
      this.engine.chargeDir = 1;
      fireBtn.classList.add('charging');
    };
    const endCharge = () => {
      if (!this.engine || !this.engine.charging) return;
      fireBtn.classList.remove('charging');
      const a = this.engine.getActiveActor();
      if (a && a.isHuman && this.engine.phase === 'aim') {
        this.engine.fireActor(a, this.engine.chargePower);
      }
      this.engine.charging = false;
    };
    fireBtn.addEventListener('mousedown', startCharge);
    fireBtn.addEventListener('touchstart', startCharge, { passive: false });
    window.addEventListener('mouseup', endCharge);
    window.addEventListener('touchend', endCharge);

    // Clique na Régua de Força para marcar pino de alvo (igual ao DDTank real!)
    const ruler = document.getElementById('power-ruler');
    ruler.addEventListener('click', (e) => {
      if (!this.engine) return;
      const rect = ruler.getBoundingClientRect();
      const pct = Math.max(1, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      this.engine.targetPin = pct;
      const pinEl = document.getElementById('hud-pin-mark');
      pinEl.style.left = `${pct}%`;
      pinEl.style.display = 'block';
      document.getElementById('hud-pin-num').textContent = `${pct}`;
      AudioSys.click();
    });

    // Botões superiores / POW / Emotes / Laboratório
    document.getElementById('btn-hud-pow').onclick = () => this.engine && this.engine.useItem('pow');
    document.getElementById('btn-hud-emotes').onclick = () => {
      AudioSys.click();
      document.getElementById('battle-emote-panel').classList.toggle('hidden');
    };
    document.getElementById('btn-close-emotes').onclick = () => {
      document.getElementById('battle-emote-panel').classList.add('hidden');
    };
    document.getElementById('btn-center-cam').onclick = () => {
      if (!this.engine) return;
      const a = this.engine.getActiveActor();
      if (a) { this.engine.camera.free = false; this.engine.focusOn(a.x, a.y, false); }
    };
    document.getElementById('btn-battle-pass').onclick = () => this.engine && this.engine.passTurn();
    document.getElementById('btn-battle-exit').onclick = () => {
      if (!this.engine) return;
      AudioSys.click();
      this.engine.stop();
      this.engine.onExit();
    };

    // Controles do Laboratório
    document.getElementById('btn-lab-wind0').onclick = () => {
      if (!this.engine) return;
      this.engine.prevWind = this.engine.wind;
      this.engine.wind = 0.0;
      this.refresh(this.engine);
    };
    document.getElementById('btn-lab-windrand').onclick = () => {
      if (!this.engine) return;
      this.engine.prevWind = this.engine.wind;
      this.engine.wind = this.engine.rollWind();
      this.refresh(this.engine);
    };
    document.getElementById('btn-lab-reset').onclick = () => {
      if (!this.engine) return;
      this.engine.start(this.engine.config);
    };
  }

  refresh(battle) {
    const active = battle.getActiveActor();
    const human = battle.getHumanActor() || active;

    // Banner de Turno
    const whoEl = document.getElementById('hud-turn-who');
    if (active) {
      whoEl.textContent = active.isHuman ? 'SUA VEZ' : `VEZ DE ${active.name.toUpperCase()}`;
      whoEl.style.color = active.team === 'blue' ? '#86efac' : '#fca5a5';
    }
    this.updateClock(Math.ceil(battle.turnTimer));

    // Vento
    const w = battle.wind;
    const dirEl = document.getElementById('hud-wind-dir');
    const valEl = document.getElementById('hud-wind-val');
    const prevEl = document.getElementById('hud-wind-prev');
    dirEl.innerHTML = w > 0.05 ? '&rarr;' : (w < -0.05 ? '&larr;' : '&bull;');
    dirEl.style.color = w > 0.05 ? '#38bdf8' : (w < -0.05 ? '#fb923c' : '#94a3b8');
    valEl.textContent = Math.abs(w).toFixed(1);
    prevEl.textContent = `Ant: ${battle.prevWind > 0 ? '+' : ''}${battle.prevWind.toFixed(1)}`;

    // Lista de Delay (ordenada pelo menor delay!)
    const rowsEl = document.getElementById('delay-rows');
    const sorted = [...battle.actors]
      .filter(a => a.id !== 'lab_dummy')
      .sort((a, b) => (a.alive === b.alive ? a.delay - b.delay : (a.alive ? -1 : 1)));
    rowsEl.innerHTML = sorted.map(a => `
      <div class="delay-row ${a.team === 'red' ? 'enemy' : ''} ${a === active ? 'active-turn' : ''} ${!a.alive ? 'dead' : ''}">
        <span class="delay-name">${a.name}</span>
        <span class="delay-val">${a.alive ? a.delay : 'KO'}</span>
      </div>
    `).join('');

    if (human) {
      this.updateAngle(human);
      this.updateMeters(human);
      this.updatePower(battle.charging ? battle.chargePower : 0, human);
      this.updateSlotsState(battle, active, human);
    }
  }

  updateClock(sec) {
    const el = document.getElementById('hud-clock');
    if (!el) return;
    el.textContent = sec > 50 ? '∞' : `${sec}`;
    el.classList.toggle('urgent', sec <= 5 && sec > 0);
  }

  updateAngle(actor) {
    document.getElementById('hud-angle-val').textContent = `${actor.angle}°`;
    document.getElementById('hud-angle-range').textContent =
      `${actor.getEffectiveMinAngle()}°–${actor.getEffectiveMaxAngle()}°`;
  }

  updateMeters(actor) {
    const ePct = Math.max(0, Math.min(100, (actor.energy / actor.maxEnergy) * 100));
    const rPct = Math.max(0, Math.min(100, actor.rage));
    document.getElementById('hud-energy-fill').style.width = `${ePct}%`;
    document.getElementById('hud-energy-val').textContent = `${Math.round(actor.energy)} / ${actor.maxEnergy}`;
    document.getElementById('hud-rage-fill').style.width = `${rPct}%`;
    document.getElementById('hud-rage-val').textContent = `${Math.round(actor.rage)} / 100`;

    // POW Button
    const powBtn = document.getElementById('btn-hud-pow');
    document.getElementById('hud-pow-pct').textContent = `${Math.round(actor.rage)}%`;
    powBtn.classList.toggle('ready', actor.rage >= 100);
    powBtn.classList.toggle('armed', !!actor.turnBuffs.isPow);

    // Buffs ativos neste turno
    const b = actor.turnBuffs;
    const tags = [];
    if (b.isPow) tags.push('POW');
    if (b.isFly) tags.push('VOAR');
    if (b.isIce) tags.push('GELO');
    if (b.isHoming) tags.push('GUIA');
    if (b.isAtomic) tags.push('ATÔMICA');
    if (b.extraShots > 0) tags.push(`+${b.extraShots}`);
    if (b.spread > 1) tags.push('3x');
    if (b.dmgBonus > 0) tags.push(`+${Math.round(b.dmgBonus * 100)}%`);
    document.getElementById('hud-active-buffs').innerHTML =
      tags.map(t => `<span class="buff-tag">${t}</span>`).join('');
  }

  updatePower(power, actor) {
    const p = Math.round(power);
    document.getElementById('hud-power-fill').style.width = `${p}%`;
    document.getElementById('hud-power-num').textContent = `${p}`;
    const lastEl = document.getElementById('hud-last-mark');
    if (actor && actor.lastPower !== null) {
      lastEl.style.left = `${actor.lastPower}%`;
      lastEl.style.display = 'block';
      document.getElementById('hud-last-num').textContent = `${actor.lastPower}`;
    } else {
      lastEl.style.display = 'none';
      document.getElementById('hud-last-num').textContent = '—';
    }
  }

  updateSlotsState(battle, active, human) {
    const myTurn = battle.phase === 'aim' && active === human;
    const allSlots = [...COMBAT_SLOTS, ...TOOL_SLOTS];
    document.querySelectorAll('.item-slot').forEach(btn => {
      const id = btn.dataset.item;
      const def = allSlots.find(s => s.id === id);
      const used = human.turnBuffs.usedIds.includes(id);
      btn.classList.toggle('selected', used);
      btn.disabled = !myTurn || !def || human.energy < def.cost;
    });
  }
}
