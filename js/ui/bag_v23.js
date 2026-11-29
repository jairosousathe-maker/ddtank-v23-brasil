// ============================================================================
// Patch da Mochila Clássica v2.3 — Substitui renderBag em ModalManager
// ============================================================================
import {
  WEAPON_BY_ID, AVATARS, WINGS, RINGS, ARMLETS, OFFHANDS
} from '../data/catalog.js';
import {
  GameState, computePlayerStats, getWeaponPlus, saveState
} from '../data/state.js';
import { getAssetUrl } from '../core/assets.js';
import { AudioSys } from '../core/audio.js';
import { refreshPlazaHud } from './plaza.js';
import { ModalManager } from './modals.js';

ModalManager.prototype.renderBag = function renderBagClassicV23() {
  this.titleEl.textContent = 'Mochila — Equipamentos e Atributos';
  this.tabsEl.innerHTML = '';

  const s = computePlayerStats();
  const eqWing = WINGS.find(x => x.id === GameState.wingId) || WINGS[0];
  const eqRing = RINGS.find(x => x.id === GameState.ringId) || RINGS[0];
  const eqArmlet = ARMLETS.find(x => x.id === GameState.armletId) || ARMLETS[0];
  const eqOffhand = OFFHANDS.find(x => x.id === GameState.offhandId) || OFFHANDS[0];

  let itemsHtml = '';

  if (this.bagTab === 'weapons') {
    const list = GameState.ownedWeapons.map(id => WEAPON_BY_ID[id]).filter(Boolean);
    itemsHtml = `<div class="bag-slot-grid">${list.map(w => {
      const isEq = w.id === GameState.weaponId;
      const p = getWeaponPlus(w.id);
      return `
        <div class="bag-item-box ${isEq ? 'equipped' : ''} tier-${w.tier}">
          <div class="bag-item-top">
            <div class="bag-item-thumb">
              <img src="${getAssetUrl(w.sprite)}" alt="${w.name}">
              ${p > 0 ? `<span class="bag-plus-tag">+${p}</span>` : ''}
            </div>
            <div style="min-width:0;">
              <div class="bag-item-title">${w.name}</div>
              <div class="bag-item-desc">Dano ${w.damage} • ${w.minAngle}°–${w.maxAngle}°</div>
            </div>
          </div>
          <button type="button" class="${isEq ? 'ddt-btn-mini' : 'ddt-btn-gold'}" style="width:100%;padding:4px 6px;font-size:10.5px;" data-eq-weapon="${w.id}">
            ${isEq ? 'Equipada' : 'Equipar Arma'}
          </button>
        </div>
      `;
    }).join('')}</div>`;
  } else if (this.bagTab === 'avatars') {
    const list = AVATARS.filter(a => GameState.ownedAvatars.includes(a.id));
    itemsHtml = `<div class="bag-slot-grid">${list.map(a => {
      const isEq = a.id === GameState.avatarId;
      return `
        <div class="bag-item-box ${isEq ? 'equipped' : ''}">
          <div class="bag-item-top">
            <div class="bag-item-thumb"><img src="${getAssetUrl(a.id)}" alt="${a.name}"></div>
            <div style="min-width:0;">
              <div class="bag-item-title">${a.name}</div>
              <div class="bag-item-desc">DEF +${a.def} • AGI +${a.agi} • HP +${a.hp}</div>
            </div>
          </div>
          <button type="button" class="${isEq ? 'ddt-btn-mini' : 'ddt-btn-gold'}" style="width:100%;padding:4px 6px;font-size:10.5px;" data-eq-av="${a.id}">
            ${isEq ? 'Vestido' : 'Vestir Traje'}
          </button>
        </div>
      `;
    }).join('')}</div>`;
  } else if (this.bagTab === 'gears') {
    const blocks = [
      { title: 'Arma Secundária', items: OFFHANDS, owned: GameState.ownedOffhands, cur: GameState.offhandId, field: 'offhandId' },
      { title: 'Asas', items: WINGS, owned: GameState.ownedWings, cur: GameState.wingId, field: 'wingId' },
      { title: 'Anéis', items: RINGS, owned: GameState.ownedRings, cur: GameState.ringId, field: 'ringId' },
      { title: 'Pulseiras', items: ARMLETS, owned: GameState.ownedArmlets, cur: GameState.armletId, field: 'armletId' },
    ];
    itemsHtml = blocks.map(bl => `
      <div class="panel-title" style="margin-top:4px;margin-bottom:6px;font-size:11.5px;">${bl.title}</div>
      <div class="bag-slot-grid" style="margin-bottom:10px;">
        ${bl.items.filter(x => bl.owned.includes(x.id)).map(x => {
          const isEq = x.id === bl.cur;
          return `
            <div class="bag-item-box ${isEq ? 'equipped' : ''}">
              <div class="bag-item-top">
                <div class="bag-item-thumb"><img src="${getAssetUrl(x.id)}" alt="${x.name}"></div>
                <div style="min-width:0;">
                  <div class="bag-item-title">${x.name}</div>
                  <div class="bag-item-desc">${x.desc || `ATQ+${x.atk||0} DEF+${x.def||0} AGI+${x.agi||0}`}</div>
                </div>
              </div>
              <button type="button" class="${isEq ? 'ddt-btn-mini' : 'ddt-btn-gold'}" style="width:100%;padding:4px 6px;font-size:10.5px;" data-eq-gear="${bl.field}:${x.id}">
                ${isEq ? 'Equipado' : 'Equipar'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `).join('');
  } else {
    const matLabels = [
      { key: 'stone3',   name: 'Pedra Fort. Nv.3',  desc: 'Fortalecimento médio (+1 a +12)' },
      { key: 'stone4',   name: 'Pedra Fort. Nv.4',  desc: 'Fortalecimento alto (+1 a +12)' },
      { key: 'stone5',   name: 'Pedra Fort. Nv.5',  desc: 'Fortalecimento supremo (+1 a +12)' },
      { key: 'symbol',   name: 'Símbolo dos Deuses',desc: 'Protege contra queda de nível' },
      { key: 'amulet',   name: 'Amuleto +25%',      desc: 'Aumenta chance no Ferreiro' },
      { key: 'pearlAtk', name: 'Pérola Mágica',     desc: 'Encrusta bônus na arma' },
      { key: 'compAtk',  name: 'Pedra Tigre',       desc: 'Composição +10 ATQ' },
      { key: 'compDef',  name: 'Pedra Tartaruga',   desc: 'Composição +10 DEF' },
      { key: 'compAgi',  name: 'Pedra Dragão',      desc: 'Composição +10 AGI' },
      { key: 'compLuk',  name: 'Pedra Fênix',       desc: 'Composição +10 SOR' },
    ];
    itemsHtml = `<div class="bag-slot-grid">${matLabels.map(m => `
      <div class="bag-item-box">
        <div class="bag-item-top">
          <div class="bag-item-thumb">
            <b style="color:#fde047;font-size:13px;">${(GameState.materials[m.key] || 0)}x</b>
          </div>
          <div style="min-width:0;">
            <div class="bag-item-title">${m.name}</div>
            <div class="bag-item-desc">${m.desc}</div>
          </div>
        </div>
        <button type="button" class="ddt-btn-mini" style="width:100%;padding:4px 6px;" data-go-smith="1">Abrir Ferreiro</button>
      </div>
    `).join('')}</div>`;
  }

  this.bodyEl.innerHTML = `
    <div class="bag-layout">
      <div class="bag-left-panel">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <b style="color:#fde047;font-size:13px;">${GameState.nick} <span style="color:#cbd5e1;font-size:11px;">(Nv.${GameState.level})</span></b>
            <span class="fc-badge">FC ${s.fc.toLocaleString('pt-BR')}</span>
          </div>

          <div class="bag-char-stage">
            ${s.auraKey ? `<img class="pd-aura" src="${getAssetUrl(s.auraKey)}" alt="Aura">` : ''}
            <img class="pd-avatar" src="${getAssetUrl(GameState.avatarId)}" alt="Traje">
            <img class="pd-weapon" src="${getAssetUrl(s.weapon.sprite)}" alt="Arma">
          </div>

          <div class="bag-eq-slots-strip">
            <button type="button" class="bag-eq-slot" data-bag-tab="weapons" title="${s.weapon.name} +${s.plus}">
              <img src="${getAssetUrl(s.weapon.sprite)}" alt="Arma">
              <span>ARMA +${s.plus}</span>
            </button>
            <button type="button" class="bag-eq-slot" data-bag-tab="gears" title="${eqOffhand.name}">
              <img src="${getAssetUrl(eqOffhand.id)}" alt="Secundária">
              <span>SECUNDÁRIA</span>
            </button>
            <button type="button" class="bag-eq-slot" data-bag-tab="gears" title="${eqWing.name}">
              <img src="${getAssetUrl(eqWing.id)}" alt="Asa">
              <span>ASA</span>
            </button>
            <button type="button" class="bag-eq-slot" data-bag-tab="gears" title="${eqRing.name}">
              <img src="${getAssetUrl(eqRing.id)}" alt="Anel">
              <span>ANEL</span>
            </button>
            <button type="button" class="bag-eq-slot" data-bag-tab="gears" title="${eqArmlet.name}">
              <img src="${getAssetUrl(eqArmlet.id)}" alt="Pulseira">
              <span>PULSEIRA</span>
            </button>
          </div>
        </div>

        <div class="bag-stats-table">
          <div class="bag-stat-cell"><span>Ataque</span><b>${s.atk}</b></div>
          <div class="bag-stat-cell"><span>Defesa</span><b>${s.def}</b></div>
          <div class="bag-stat-cell"><span>Agilidade</span><b>${s.agi}</b></div>
          <div class="bag-stat-cell"><span>Sorte</span><b>${s.luk}</b></div>
          <div class="bag-stat-cell"><span>Dano</span><b>${s.damage}</b></div>
          <div class="bag-stat-cell"><span>Armadura</span><b>${s.armor}</b></div>
          <div class="bag-stat-cell"><span>HP Máx</span><b>${s.maxHp}</b></div>
          <div class="bag-stat-cell"><span>Crítico</span><b>${Math.round(s.critChance * 100)}%</b></div>
        </div>
      </div>

      <div class="bag-right-panel">
        <div class="bag-toolbar-row">
          <div class="bag-filter-tabs">
            <button type="button" class="bag-filter-btn ${this.bagTab === 'weapons' ? 'active' : ''}" data-bag-tab="weapons">Armas</button>
            <button type="button" class="bag-filter-btn ${this.bagTab === 'avatars' ? 'active' : ''}" data-bag-tab="avatars">Trajes</button>
            <button type="button" class="bag-filter-btn ${this.bagTab === 'gears' ? 'active' : ''}" data-bag-tab="gears">Equipamentos</button>
            <button type="button" class="bag-filter-btn ${this.bagTab === 'materials' ? 'active' : ''}" data-bag-tab="materials">Pedras e Itens</button>
          </div>
          <button type="button" class="ddt-btn-mini" id="btn-bag-to-shop">Ir ao Shopping</button>
        </div>
        <div class="bag-scroll-area">${itemsHtml}</div>
      </div>
    </div>
  `;

  this.bodyEl.querySelectorAll('[data-bag-tab]').forEach(el => {
    el.onclick = () => {
      AudioSys.click();
      this.bagTab = el.dataset.bagTab;
      this.renderBag();
    };
  });
  this.bodyEl.querySelector('#btn-bag-to-shop').onclick = () => {
    AudioSys.click();
    this.renderShop();
  };
  this.bodyEl.querySelectorAll('[data-go-smith]').forEach(el => {
    el.onclick = () => {
      AudioSys.click();
      this.renderSmith();
    };
  });
  this.bodyEl.querySelectorAll('[data-eq-weapon]').forEach(b => {
    b.onclick = () => {
      AudioSys.click();
      GameState.weaponId = b.dataset.eqWeapon;
      saveState();
      refreshPlazaHud();
      this.renderBag();
    };
  });
  this.bodyEl.querySelectorAll('[data-eq-av]').forEach(b => {
    b.onclick = () => {
      AudioSys.click();
      GameState.avatarId = b.dataset.eqAv;
      saveState();
      refreshPlazaHud();
      this.renderBag();
    };
  });
  this.bodyEl.querySelectorAll('[data-eq-gear]').forEach(b => {
    b.onclick = () => {
      AudioSys.click();
      const [field, id] = b.dataset.eqGear.split(':');
      GameState[field] = id;
      saveState();
      refreshPlazaHud();
      this.renderBag();
    };
  });
};
