// ============================================================================
// Painéis Oficiais da Praça v2.3:
// Salão de Jogos, Expedições (Docas), Ferreiro (4 Abas Reais), Mochila/Perfil,
// Shopping, Laboratório, Missões, Leilão, Sociedade, Fontes Termais, Igreja, Fama
// ============================================================================
import {
  WEAPONS, WEAPON_BY_ID, AVATARS, WINGS, RINGS, ARMLETS, OFFHANDS,
  EXPEDITIONS, QUESTS, getAllMaps
} from '../data/catalog.js';
import {
  GameState, computePlayerStats, getWeaponPlus, grantRewards, saveState
} from '../data/state.js';
import { getAssetUrl } from '../core/assets.js';
import { AudioSys } from '../core/audio.js';
import { refreshPlazaHud, showToast } from './plaza.js';

export class ModalManager {
  constructor(onStartBattle) {
    this.onStartBattle = onStartBattle;
    this.overlay = document.getElementById('modal-overlay');
    this.titleEl = document.getElementById('modal-title');
    this.tabsEl = document.getElementById('modal-tabs');
    this.bodyEl = document.getElementById('modal-content');

    // Estado da Sala de Jogos
    this.roomState = { mode: 'x1', difficulty: 'veterano', mapId: 'arena', mapSearch: '' };
    // Estado do Ferreiro
    this.smithTab = 'str';
    this.smithStone = 'stone4';
    this.smithUseSymbol = true;
    this.smithUseAmulet = false;
    this.transferFrom = null;
    this.transferTo = null;
    // Aba do Shopping / Mochila
    this.shopTab = 'weapons';
    this.bagTab = 'weapons';

    document.getElementById('modal-close').onclick = () => this.close();
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.overlay.classList.contains('hidden')) this.close();
    });
  }

  close() {
    AudioSys.click();
    this.overlay.classList.add('hidden');
  }

  open(name) {
    AudioSys.click();
    this.overlay.classList.remove('hidden');
    this.tabsEl.innerHTML = '';

    const routes = {
      arena:      () => this.renderArena(),
      expedition: () => this.renderExpedition(),
      smith:      () => this.renderSmith(),
      bag:        () => this.renderBag(),
      profile:    () => this.renderBag(),
      shop:       () => this.renderShop(),
      lab:        () => this.renderLab(),
      quests:     () => this.renderQuests(),
      auction:    () => this.renderAuction(),
      guild:      () => this.renderGuild(),
      spa:        () => this.renderSpa(),
      church:     () => this.renderChurch(),
      fame:       () => this.renderFame(),
      guide:      () => this.renderGuide(),
    };
    (routes[name] || routes.guide)();
  }

  setTabs(tabs, activeId, onSelect) {
    this.tabsEl.innerHTML = '';
    for (const t of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `modal-tab ${t.id === activeId ? 'active' : ''}`;
      btn.textContent = t.label;
      btn.onclick = () => { AudioSys.click(); onSelect(t.id); };
      this.tabsEl.appendChild(btn);
    }
  }

  // ==========================================================================
  // 1. SALÃO DE JOGOS (room_bg.jpg + 120+ Mapas Oficiais)
  // ==========================================================================
  renderArena() {
    this.titleEl.textContent = 'Salão de Jogos — Combate Clássico v2.3';
    const allMaps = getAllMaps();
    const filter = this.roomState.mapSearch.trim().toLowerCase();
    const filtered = filter
      ? allMaps.filter(m => m.name.toLowerCase().includes(filter) || m.id.includes(filter))
      : allMaps;
    const selMap = allMaps.find(m => m.id === this.roomState.mapId) || allMaps[0];
    const stats = computePlayerStats();

    this.bodyEl.innerHTML = `
      <div class="room-stage">
        <div style="display:grid;grid-template-columns:1fr 270px;gap:12px;">
          <div class="panel-box">
            <div class="panel-title">Configuração da Sala (${allMaps.length} Mapas Oficiais Disponíveis)</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
              <label style="font-size:11px;font-weight:800;">Modo:
                <select id="rm-mode" style="background:#140903;color:#fde047;border:1px solid #8a561a;padding:4px 8px;border-radius:4px;">
                  <option value="x1" ${this.roomState.mode === 'x1' ? 'selected' : ''}>X1 Individual (1 vs 1)</option>
                  <option value="2v2" ${this.roomState.mode === '2v2' ? 'selected' : ''}>Combate em Equipe (2 vs 2)</option>
                </select>
              </label>
              <label style="font-size:11px;font-weight:800;">Nível da IA:
                <select id="rm-diff" style="background:#140903;color:#fde047;border:1px solid #8a561a;padding:4px 8px;border-radius:4px;">
                  <option value="novato" ${this.roomState.difficulty === 'novato' ? 'selected' : ''}>Recruta (Fácil)</option>
                  <option value="veterano" ${this.roomState.difficulty === 'veterano' ? 'selected' : ''}>Veterano (Balanceado)</option>
                  <option value="mestre" ${this.roomState.difficulty === 'mestre' ? 'selected' : ''}>Mestre 65° (Difícil • +60% Recompensa)</option>
                </select>
              </label>
              <input id="rm-search" type="text" value="${this.roomState.mapSearch}" placeholder="Buscar mapa (ex: 1088, Ponte...)"
                style="margin-left:auto;background:#140903;color:#fff;border:1px solid #8a561a;padding:4px 8px;border-radius:4px;font-size:11px;width:180px;">
            </div>
            <div class="map-grid" id="rm-map-grid">
              ${filtered.slice(0, 48).map(m => `
                <div class="map-tile ${m.id === selMap.id ? 'selected' : ''}" data-map="${m.id}">
                  <img src="${getAssetUrl(m.bgKey)}" loading="lazy" alt="${m.name}">
                  <span>${m.name}</span>
                </div>
              `).join('')}
            </div>
            ${filtered.length > 48 ? `<div style="font-size:10px;color:#d6bfa0;margin-top:4px;">Mostrando 48 de ${filtered.length} mapas — use a busca para filtrar qualquer mapa pelo número (1001 a 2001).</div>` : ''}
          </div>

          <div class="panel-box" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="panel-title">Pronto para Combate</div>
              <div style="text-align:center;margin-bottom:8px;">
                <img src="${getAssetUrl(selMap.bgKey)}" style="width:100%;height:94px;object-fit:cover;border-radius:5px;border:1.5px solid #c58a24;">
                <div style="font-size:12px;font-weight:900;color:#fde047;margin-top:4px;">${selMap.name}</div>
              </div>
              <div style="font-size:11px;line-height:1.55;color:#e5d2b3;">
                <div>Jogador: <b style="color:#fff">${GameState.nick}</b> (FC ${stats.fc})</div>
                <div>Arma: <b style="color:#fde047">${stats.weapon.name} +${stats.plus}</b></div>
                <div>Vitórias X1: <b>${GameState.stats.winsPvp}</b> • Derrotas: <b>${GameState.stats.losses}</b></div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
              <button type="button" class="ddt-btn-gold lg" id="btn-start-arena">INICIAR PARTIDA</button>
              <button type="button" class="ddt-btn-blue" id="btn-rand-map">Sortear Mapa Aleatório</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.bodyEl.querySelector('#rm-mode').onchange = (e) => { this.roomState.mode = e.target.value; };
    this.bodyEl.querySelector('#rm-diff').onchange = (e) => { this.roomState.difficulty = e.target.value; };
    this.bodyEl.querySelector('#rm-search').oninput = (e) => {
      this.roomState.mapSearch = e.target.value;
      this.renderArena();
    };
    this.bodyEl.querySelectorAll('.map-tile').forEach(el => {
      el.onclick = () => {
        AudioSys.click();
        this.roomState.mapId = el.dataset.map;
        this.renderArena();
      };
    });
    this.bodyEl.querySelector('#btn-rand-map').onclick = () => {
      AudioSys.click();
      const pick = allMaps[Math.floor(Math.random() * allMaps.length)];
      this.roomState.mapId = pick.id;
      this.renderArena();
    };
    this.bodyEl.querySelector('#btn-start-arena').onclick = () => {
      this.close();
      this.onStartBattle({
        mode: this.roomState.mode,
        difficulty: this.roomState.difficulty,
        mapId: this.roomState.mapId
      });
    };
  }

  // ==========================================================================
  // 2. EXPEDIÇÃO / DOCAS (7 Bosses Animados Oficiais)
  // ==========================================================================
  renderExpedition() {
    this.titleEl.textContent = 'Expedição (Docas) — Instâncias PvE Clássicas';
    this.bodyEl.innerHTML = `
      <div style="height:100%;display:flex;flex-direction:column;gap:10px;">
        <div style="display:flex;align-items:center;gap:14px;background:rgba(16,8,3,0.8);border:1.5px solid #8a561a;border-radius:8px;padding:10px 14px;">
          <img src="${getAssetUrl('room_boss_banner')}" style="height:54px;object-fit:contain;">
          <div>
            <div style="font-size:14px;font-weight:900;color:#fde047;">Enfrente os 7 Chefes Oficiais do DDTank v2.3</div>
            <div style="font-size:11.5px;color:#e5d2b3;">Vitórias em Expedições garantem Pedras de Fortalecimento, Cupons, Medalhas e XP acelerado.</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;">
          ${EXPEDITIONS.map(ex => `
            <div class="panel-box" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <b style="color:#fde047;font-size:13.5px;">${ex.name}</b>
                  <span style="background:#7c2d12;border:1px solid #eab308;padding:1px 7px;border-radius:10px;font-size:10px;font-weight:900;">${ex.difficulty}</span>
                </div>
                <div style="display:flex;gap:8px;margin:8px 0;">
                  ${ex.bosses.map(b => `
                    <div style="flex:1;background:#140903;border:1px solid #6b3f15;border-radius:6px;padding:6px;text-align:center;">
                      <div style="font-size:11px;font-weight:900;color:#fca5a5;">${b.name}</div>
                      <div style="font-size:10px;color:#d6bfa0;">HP ${b.hp} • ${b.skill}</div>
                    </div>
                  `).join('')}
                </div>
                <div style="font-size:10.5px;color:#86efac;">Recompensa: ${ex.rewardGold} Ouro • ${ex.rewardCupons} Cupons • ${ex.rewardMedals} Medalhas</div>
                <div style="font-size:10px;color:#cbd5e1;margin-top:2px;">Drops: ${ex.dropHint}</div>
              </div>
              <button type="button" class="ddt-btn-gold" style="margin-top:10px;" data-exp="${ex.id}">ENTRAR NA EXPEDIÇÃO</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    this.bodyEl.querySelectorAll('[data-exp]').forEach(btn => {
      btn.onclick = () => {
        const exp = EXPEDITIONS.find(e => e.id === btn.dataset.exp);
        if (!exp) return;
        this.close();
        this.onStartBattle({ mode: 'expedition', mapId: exp.mapId, expedition: exp });
      };
    });
  }

  // ==========================================================================
  // 3. FERREIRO CLÁSSICO (4 Abas Reais com store_panel_*.jpg)
  // ==========================================================================
  renderSmith() {
    this.titleEl.textContent = 'Ferreiro Oficial — Fortalecer, Compor, Encrustar e Transferir';
    this.setTabs([
      { id: 'str',   label: 'Fortalecer (+1 a +12)' },
      { id: 'comp',  label: 'Composição' },
      { id: 'embed', label: 'Encrustar Pérolas' },
      { id: 'trans', label: 'Transferência' },
    ], this.smithTab, (id) => { this.smithTab = id; this.renderSmith(); });

    const bgMap = {
      str: getAssetUrl('store_panel_str'),
      comp: getAssetUrl('store_panel_comp'),
      embed: getAssetUrl('store_panel_embed'),
      trans: getAssetUrl('store_panel_trans'),
    };
    const stats = computePlayerStats();
    const w = stats.weapon;
    const plus = stats.plus;

    if (this.smithTab === 'str') {
      const stoneRates = { stone3: 24, stone4: 48, stone5: 76 };
      const baseRate = Math.max(8, (stoneRates[this.smithStone] || 40) - plus * 4);
      const finalRate = Math.min(100, baseRate + (this.smithUseAmulet && GameState.materials.amulet > 0 ? 25 : 0));

      this.bodyEl.innerHTML = `
        <div class="smith-stage" style="background-image:linear-gradient(rgba(16,8,3,0.72),rgba(16,8,3,0.88)),url('${bgMap.str}');">
          <div class="panel-box" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="panel-title">Arma Equipada na Bigorna</div>
              <div class="paperdoll-preview" style="height:150px;">
                ${stats.auraKey ? `<img class="pd-aura" src="${getAssetUrl(stats.auraKey)}">` : ''}
                <img src="${getAssetUrl(w.showSprite || w.sprite)}" style="position:relative;z-index:2;max-height:110px;object-fit:contain;">
              </div>
              <div style="text-align:center;margin-top:8px;">
                <div style="font-size:14px;font-weight:900;color:#fde047;">${w.name} <span style="color:#4ade80;">+${plus}</span></div>
                <div style="font-size:11px;color:#e5d2b3;">Dano Atual: <b>${stats.damage}</b> → Próximo (+${Math.min(12, plus + 1)}): <b style="color:#86efac">${Math.round(w.damage * Math.pow(1.10, Math.min(12, plus + 1)))}</b></div>
                <div style="font-size:10px;color:#cbd5e1;margin-top:4px;">+10 libera Aura Dourada • +12 libera Aura Lendária em batalha!</div>
              </div>
            </div>
            <div style="font-size:11px;text-align:center;padding:6px;background:rgba(0,0,0,0.45);border-radius:5px;">
              Taxa de Sucesso: <b style="color:#fde047;font-size:15px;">${plus >= 12 ? 'MÁXIMO' : finalRate + '%'}</b> • Custo: <b>500 Ouro</b>
            </div>
          </div>

          <div class="panel-box" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="panel-title">Pedras e Amuletos</div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">
                ${[
                  { id: 'stone3', label: 'Pedra Nv.3', qty: GameState.materials.stone3, rate: 'Base Média' },
                  { id: 'stone4', label: 'Pedra Nv.4', qty: GameState.materials.stone4, rate: 'Base Alta' },
                  { id: 'stone5', label: 'Pedra Nv.5', qty: GameState.materials.stone5, rate: 'Base Suprema' },
                ].map(st => `
                  <button type="button" class="item-card ${this.smithStone === st.id ? 'equipped' : ''}" data-stone="${st.id}" style="cursor:pointer;text-align:left;color:inherit;">
                    <b style="color:#fde047;font-size:12px;">${st.label}</b>
                    <span style="font-size:10.5px;color:#86efac;">Em estoque: ${st.qty}</span>
                    <span style="font-size:9.5px;color:#cbd5e1;">${st.rate}</span>
                  </button>
                `).join('')}
              </div>

              <div style="display:flex;flex-direction:column;gap:8px;font-size:12px;">
                <label style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,0.4);padding:8px;border-radius:6px;cursor:pointer;">
                  <input type="checkbox" id="chk-symbol" ${this.smithUseSymbol ? 'checked' : ''}>
                  <span>Usar <b>Símbolo dos Deuses</b> (Evita cair de nível ao falhar) — Estoque: <b style="color:#fde047">${GameState.materials.symbol}</b></span>
                </label>
                <label style="display:flex;align-items:center;gap:8px;background:rgba(0,0,0,0.4);padding:8px;border-radius:6px;cursor:pointer;">
                  <input type="checkbox" id="chk-amulet" ${this.smithUseAmulet ? 'checked' : ''}>
                  <span>Usar <b>Amuleto da Sorte (+25%)</b> — Estoque: <b style="color:#38bdf8">${GameState.materials.amulet}</b></span>
                </label>
              </div>
            </div>

            <div style="display:flex;gap:8px;">
              <button type="button" class="ddt-btn-gold lg" id="btn-do-strengthen" ${plus >= 12 ? 'disabled' : ''}>
                ${plus >= 12 ? 'FORTALECIMENTO MÁXIMO (+12)' : `FORTALECER PARA +${plus + 1}`}
              </button>
            </div>
          </div>
        </div>
      `;

      this.bodyEl.querySelectorAll('[data-stone]').forEach(el => {
        el.onclick = () => { AudioSys.click(); this.smithStone = el.dataset.stone; this.renderSmith(); };
      });
      this.bodyEl.querySelector('#chk-symbol').onchange = (e) => { this.smithUseSymbol = e.target.checked; };
      this.bodyEl.querySelector('#chk-amulet').onchange = (e) => { this.smithUseAmulet = e.target.checked; this.renderSmith(); };
      this.bodyEl.querySelector('#btn-do-strengthen').onclick = () => {
        if (plus >= 12) return;
        if (GameState.gold < 500) return showToast('Ouro insuficiente (500 necessários).', 'err');
        if (GameState.materials[this.smithStone] <= 0) return showToast('Você não tem essa Pedra! Compre no Shopping.', 'err');

        GameState.gold -= 500;
        GameState.materials[this.smithStone] -= 1;
        const usedSym = this.smithUseSymbol && GameState.materials.symbol > 0;
        if (usedSym) GameState.materials.symbol -= 1;
        if (this.smithUseAmulet && GameState.materials.amulet > 0) GameState.materials.amulet -= 1;

        if (Math.random() * 100 <= finalRate) {
          GameState.weaponPlus[w.id] = plus + 1;
          GameState.stats.maxPlus = Math.max(GameState.stats.maxPlus, plus + 1);
          AudioSys.forgeOk();
          showToast(`SUCESSO! ${w.name} fortalecida para +${plus + 1}!`, 'ok');
        } else {
          AudioSys.forgeFail();
          if (!usedSym && plus >= 5) {
            GameState.weaponPlus[w.id] = plus - 1;
            showToast(`Falhou! Sem Símbolo dos Deuses, a arma caiu para +${plus - 1}.`, 'err');
          } else {
            showToast('Falhou no fortalecimento (nível protegido).', 'err');
          }
        }
        saveState();
        refreshPlazaHud();
        this.renderSmith();
      };
      return;
    }

    if (this.smithTab === 'comp') {
      const comp = GameState.weaponCompose[w.id] || { atk: 0, def: 0, agi: 0, luk: 0 };
      this.bodyEl.innerHTML = `
        <div class="smith-stage" style="background-image:linear-gradient(rgba(16,8,3,0.75),rgba(16,8,3,0.9)),url('${bgMap.comp}');">
          <div class="panel-box">
            <div class="panel-title">Composição Atual — ${w.name}</div>
            <div class="stat-grid">
              <div class="stat-pill"><span>ATQ (Tigre)</span><b>+${comp.atk} / 50</b></div>
              <div class="stat-pill"><span>DEF (Tartaruga)</span><b>+${comp.def} / 50</b></div>
              <div class="stat-pill"><span>AGI (Dragão)</span><b>+${comp.agi} / 50</b></div>
              <div class="stat-pill"><span>SOR (Fênix)</span><b>+${comp.luk} / 50</b></div>
            </div>
            <p style="font-size:11px;color:#d6bfa0;margin-top:12px;">Cada Pedra de Composição Nv.4 tenta elevar o atributo em +10 (até +50 por atributo na arma).</p>
          </div>
          <div class="panel-box">
            <div class="panel-title">Aplicar Pedras de Composição (Custo: 350 Ouro)</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              ${[
                { key: 'atk', mat: 'compAtk', label: 'Pedra Tigre (+10 ATQ)' },
                { key: 'def', mat: 'compDef', label: 'Pedra Tartaruga (+10 DEF)' },
                { key: 'agi', mat: 'compAgi', label: 'Pedra Dragão (+10 AGI)' },
                { key: 'luk', mat: 'compLuk', label: 'Pedra Fênix (+10 SOR)' },
              ].map(c => `
                <div class="item-card">
                  <b style="color:#fde047;font-size:12px;">${c.label}</b>
                  <span style="font-size:11px;">Estoque: <b>${GameState.materials[c.mat]}</b></span>
                  <button type="button" class="ddt-btn-gold" data-comp="${c.key}" data-mat="${c.mat}">Compor</button>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      this.bodyEl.querySelectorAll('[data-comp]').forEach(btn => {
        btn.onclick = () => {
          const k = btn.dataset.comp, m = btn.dataset.mat;
          if (!GameState.weaponCompose[w.id]) GameState.weaponCompose[w.id] = { atk: 0, def: 0, agi: 0, luk: 0 };
          if (GameState.weaponCompose[w.id][k] >= 50) return showToast('Atributo já está no máximo (+50).');
          if (GameState.materials[m] <= 0 || GameState.gold < 350) return showToast('Falta pedra ou Ouro (350).', 'err');
          GameState.gold -= 350;
          GameState.materials[m] -= 1;
          if (Math.random() < 0.72) {
            GameState.weaponCompose[w.id][k] = Math.min(50, GameState.weaponCompose[w.id][k] + 10);
            AudioSys.forgeOk();
            showToast(`Composição bem-sucedida! +10 ${k.toUpperCase()}`, 'ok');
          } else {
            AudioSys.forgeFail();
            showToast('A composição falhou.', 'err');
          }
          saveState(); refreshPlazaHud(); this.renderSmith();
        };
      });
      return;
    }

    if (this.smithTab === 'embed') {
      const pearls = GameState.weaponPearls[w.id] || [];
      this.bodyEl.innerHTML = `
        <div class="smith-stage" style="background-image:linear-gradient(rgba(16,8,3,0.75),rgba(16,8,3,0.9)),url('${bgMap.embed}');">
          <div class="panel-box">
            <div class="panel-title">Slots de Pérolas (${pearls.length} / 3)</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${[0, 1, 2].map(i => `
                <div class="stat-pill"><span>Slot #${i + 1}</span><b>${pearls[i] || 'Vazio'}</b></div>
              `).join('')}
            </div>
          </div>
          <div class="panel-box">
            <div class="panel-title">Encrustar Pérola Mágica (Estoque: ${GameState.materials.pearlAtk})</div>
            <p style="font-size:11.5px;color:#e5d2b3;margin-bottom:12px;">Escolha o efeito da Pérola para encrustar em <b>${w.name}</b> (máximo 3 slots):</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="ddt-btn-gold" data-pearl="Dano +18">Encrustar Pérola de Dano (+18 Dano)</button>
              <button type="button" class="ddt-btn-blue" data-pearl="Crítico +6%">Encrustar Pérola de Crítico (+6% Crítico)</button>
              <button type="button" class="ddt-btn-mini" data-pearl="Armadura +16" style="padding:8px;">Encrustar Pérola de Armadura (+16 Armadura)</button>
            </div>
          </div>
        </div>
      `;
      this.bodyEl.querySelectorAll('[data-pearl]').forEach(btn => {
        btn.onclick = () => {
          const list = GameState.weaponPearls[w.id] || [];
          if (list.length >= 3) return showToast('Todos os 3 slots já estão preenchidos.');
          if (GameState.materials.pearlAtk <= 0) return showToast('Sem Pérolas em estoque. Compre no Shopping.', 'err');
          GameState.materials.pearlAtk -= 1;
          list.push(btn.dataset.pearl);
          GameState.weaponPearls[w.id] = list;
          AudioSys.forgeOk();
          showToast(`Pérola ${btn.dataset.pearl} encrustada!`, 'ok');
          saveState(); refreshPlazaHud(); this.renderSmith();
        };
      });
      return;
    }

    // Transferência
    const owned = GameState.ownedWeapons.map(id => WEAPON_BY_ID[id]).filter(Boolean);
    this.transferFrom = this.transferFrom || owned[0]?.id;
    this.transferTo = this.transferTo || owned[owned.length - 1]?.id;
    this.bodyEl.innerHTML = `
      <div class="smith-stage" style="background-image:linear-gradient(rgba(16,8,3,0.75),rgba(16,8,3,0.9)),url('${bgMap.trans}');">
        <div class="panel-box">
          <div class="panel-title">Transferência de Fortalecimento</div>
          <p style="font-size:11.5px;color:#e5d2b3;line-height:1.5;">Troca 100% do nível (+N) e composições entre duas armas do seu inventário sem risco de perda.</p>
          <p style="font-size:11px;color:#fde047;margin-top:8px;">Custo oficial: 1.000 Ouro</p>
        </div>
        <div class="panel-box" style="display:flex;flex-direction:column;gap:12px;">
          <label style="font-size:12px;">Arma Origem:
            <select id="tr-from" style="width:100%;margin-top:4px;background:#140903;color:#fde047;border:1px solid #8a561a;padding:7px;border-radius:5px;">
              ${owned.map(x => `<option value="${x.id}" ${x.id === this.transferFrom ? 'selected' : ''}>${x.name} (+${getWeaponPlus(x.id)})</option>`).join('')}
            </select>
          </label>
          <label style="font-size:12px;">Arma Destino:
            <select id="tr-to" style="width:100%;margin-top:4px;background:#140903;color:#fde047;border:1px solid #8a561a;padding:7px;border-radius:5px;">
              ${owned.map(x => `<option value="${x.id}" ${x.id === this.transferTo ? 'selected' : ''}>${x.name} (+${getWeaponPlus(x.id)})</option>`).join('')}
            </select>
          </label>
          <button type="button" class="ddt-btn-gold lg" id="btn-do-transfer">TRANSFERIR AGORA (1.000 Ouro)</button>
        </div>
      </div>
    `;
    this.bodyEl.querySelector('#tr-from').onchange = (e) => { this.transferFrom = e.target.value; };
    this.bodyEl.querySelector('#tr-to').onchange = (e) => { this.transferTo = e.target.value; };
    this.bodyEl.querySelector('#btn-do-transfer').onclick = () => {
      if (this.transferFrom === this.transferTo) return showToast('Escolha duas armas diferentes.', 'err');
      if (GameState.gold < 1000) return showToast('Ouro insuficiente (1.000 necessários).', 'err');
      GameState.gold -= 1000;
      const pA = getWeaponPlus(this.transferFrom);
      const pB = getWeaponPlus(this.transferTo);
      GameState.weaponPlus[this.transferFrom] = pB;
      GameState.weaponPlus[this.transferTo] = pA;
      const cA = GameState.weaponCompose[this.transferFrom] || null;
      const cB = GameState.weaponCompose[this.transferTo] || null;
      GameState.weaponCompose[this.transferFrom] = cB;
      GameState.weaponCompose[this.transferTo] = cA;
      AudioSys.forgeOk();
      showToast('Transferência concluída com sucesso!', 'ok');
      saveState(); refreshPlazaHud(); this.renderSmith();
    };
  }

  // ==========================================================================
  // 4. MOCHILA & PERFIL (Paperdoll + Atributos + Equipamentos)
  // ==========================================================================
  renderBag() {
    this.titleEl.textContent = 'Mochila e Perfil do Personagem';
    this.setTabs([
      { id: 'weapons', label: 'Armas' },
      { id: 'avatars', label: 'Trajes' },
      { id: 'gears',   label: 'Asas, Anéis e Secundária' },
    ], this.bagTab, (id) => { this.bagTab = id; this.renderBag(); });

    const s = computePlayerStats();
    let rightHtml = '';

    if (this.bagTab === 'weapons') {
      const list = GameState.ownedWeapons.map(id => WEAPON_BY_ID[id]).filter(Boolean);
      rightHtml = `<div class="item-grid">${list.map(w => `
        <div class="item-card ${w.id === GameState.weaponId ? 'equipped' : ''} tier-${w.tier}">
          <div class="item-card-top">
            <div class="item-card-icon"><img src="${getAssetUrl(w.sprite)}" alt="${w.name}"></div>
            <div>
              <div class="item-card-name">${w.name} +${getWeaponPlus(w.id)}</div>
              <div class="item-card-meta">Dano ${w.damage} • ${w.minAngle}°–${w.maxAngle}°</div>
            </div>
          </div>
          <button type="button" class="${w.id === GameState.weaponId ? 'ddt-btn-mini' : 'ddt-btn-gold'}" data-eq-weapon="${w.id}">
            ${w.id === GameState.weaponId ? 'Equipada' : 'Equipar'}
          </button>
        </div>
      `).join('')}</div>`;
    } else if (this.bagTab === 'avatars') {
      const list = AVATARS.filter(a => GameState.ownedAvatars.includes(a.id));
      rightHtml = `<div class="item-grid">${list.map(a => `
        <div class="item-card ${a.id === GameState.avatarId ? 'equipped' : ''}">
          <div class="item-card-top">
            <div class="item-card-icon"><img src="${getAssetUrl(a.id)}" alt="${a.name}"></div>
            <div>
              <div class="item-card-name">${a.name}</div>
              <div class="item-card-meta">DEF +${a.def} • AGI +${a.agi} • HP +${a.hp}</div>
            </div>
          </div>
          <button type="button" class="${a.id === GameState.avatarId ? 'ddt-btn-mini' : 'ddt-btn-gold'}" data-eq-av="${a.id}">
            ${a.id === GameState.avatarId ? 'Equipado' : 'Vestir'}
          </button>
        </div>
      `).join('')}</div>`;
    } else {
      const renderGroup = (title, items, ownedIds, curId, attr) => `
        <div class="panel-title" style="margin-top:6px;">${title}</div>
        <div class="item-grid" style="margin-bottom:10px;">
          ${items.filter(x => ownedIds.includes(x.id)).map(x => `
            <div class="item-card ${x.id === curId ? 'equipped' : ''}">
              <div class="item-card-top">
                <div class="item-card-icon"><img src="${getAssetUrl(x.id)}" alt="${x.name}"></div>
                <div>
                  <div class="item-card-name">${x.name}</div>
                  <div class="item-card-meta">${x.desc || `ATQ+${x.atk||0} DEF+${x.def||0} AGI+${x.agi||0}`}</div>
                </div>
              </div>
              <button type="button" class="${x.id === curId ? 'ddt-btn-mini' : 'ddt-btn-gold'}" data-eq-gear="${attr}:${x.id}">
                ${x.id === curId ? 'Equipado' : 'Equipar'}
              </button>
            </div>
          `).join('')}
        </div>
      `;
      rightHtml =
        renderGroup('Arma Secundária', OFFHANDS, GameState.ownedOffhands, GameState.offhandId, 'offhandId') +
        renderGroup('Asas', WINGS, GameState.ownedWings, GameState.wingId, 'wingId') +
        renderGroup('Anéis', RINGS, GameState.ownedRings, GameState.ringId, 'ringId') +
        renderGroup('Pulseiras', ARMLETS, GameState.ownedArmlets, GameState.armletId, 'armletId');
    }

    this.bodyEl.innerHTML = `
      <div class="two-col">
        <div class="panel-box">
          <div class="panel-title">${GameState.nick} • Nv.${GameState.level} • FC ${s.fc.toLocaleString('pt-BR')}</div>
          <div class="paperdoll-preview">
            ${s.auraKey ? `<img class="pd-aura" src="${getAssetUrl(s.auraKey)}">` : ''}
            <img class="pd-avatar" src="${getAssetUrl(GameState.avatarId)}" alt="Personagem">
            <img class="pd-weapon" src="${getAssetUrl(s.weapon.sprite)}" alt="Arma">
          </div>
          <div class="stat-grid">
            <div class="stat-pill"><span>Ataque</span><b>${s.atk}</b></div>
            <div class="stat-pill"><span>Defesa</span><b>${s.def}</b></div>
            <div class="stat-pill"><span>Agilidade</span><b>${s.agi}</b></div>
            <div class="stat-pill"><span>Sorte</span><b>${s.luk}</b></div>
            <div class="stat-pill"><span>Dano</span><b>${s.damage}</b></div>
            <div class="stat-pill"><span>Armadura</span><b>${s.armor}</b></div>
            <div class="stat-pill"><span>HP Máx</span><b>${s.maxHp}</b></div>
            <div class="stat-pill"><span>Crítico</span><b>${Math.round(s.critChance * 100)}%</b></div>
          </div>
        </div>
        <div class="panel-box" style="overflow-y:auto;">${rightHtml}</div>
      </div>
    `;

    this.bodyEl.querySelectorAll('[data-eq-weapon]').forEach(b => {
      b.onclick = () => { AudioSys.click(); GameState.weaponId = b.dataset.eqWeapon; saveState(); refreshPlazaHud(); this.renderBag(); };
    });
    this.bodyEl.querySelectorAll('[data-eq-av]').forEach(b => {
      b.onclick = () => { AudioSys.click(); GameState.avatarId = b.dataset.eqAv; saveState(); refreshPlazaHud(); this.renderBag(); };
    });
    this.bodyEl.querySelectorAll('[data-eq-gear]').forEach(b => {
      b.onclick = () => {
        AudioSys.click();
        const [field, id] = b.dataset.eqGear.split(':');
        GameState[field] = id;
        saveState(); refreshPlazaHud(); this.renderBag();
      };
    });
  }

  // ==========================================================================
  // 5. SHOPPING OFICIAL (24 Armas, Trajes, Acessórios e Pedras do Ferreiro)
  // ==========================================================================
  renderShop() {
    this.titleEl.textContent = 'Shopping Oficial DDTank v2.3';
    this.setTabs([
      { id: 'weapons',   label: 'Armas (24)' },
      { id: 'materials', label: 'Pedras e Ferreiro' },
      { id: 'cosmetics', label: 'Trajes e Acessórios' },
    ], this.shopTab, (id) => { this.shopTab = id; this.renderShop(); });

    if (this.shopTab === 'weapons') {
      this.bodyEl.innerHTML = `<div class="item-grid">${WEAPONS.map(w => {
        const owned = GameState.ownedWeapons.includes(w.id);
        return `
          <div class="item-card tier-${w.tier}">
            <div class="item-card-top">
              <div class="item-card-icon"><img src="${getAssetUrl(w.sprite)}" alt="${w.name}"></div>
              <div>
                <div class="item-card-name">${w.name}</div>
                <div class="item-card-meta">Dano ${w.damage} • ${w.minAngle}°–${w.maxAngle}°<br>ATQ ${w.atk} DEF ${w.def}</div>
              </div>
            </div>
            <div style="font-size:10px;color:#cbd5e1;">${w.desc}</div>
            <button type="button" class="${owned ? 'ddt-btn-mini' : 'ddt-btn-gold'}" data-buy-w="${w.id}" ${owned ? 'disabled' : ''}>
              ${owned ? 'Já Possui' : `Comprar (${w.price} ${w.currency === 'cupons' ? 'Cupons' : 'Ouro'})`}
            </button>
          </div>
        `;
      }).join('')}</div>`;
      this.bodyEl.querySelectorAll('[data-buy-w]').forEach(b => {
        b.onclick = () => {
          const w = WEAPON_BY_ID[b.dataset.buyW];
          if (!w || GameState.ownedWeapons.includes(w.id)) return;
          if (GameState[w.currency] < w.price) return showToast('Saldo insuficiente!', 'err');
          GameState[w.currency] -= w.price;
          GameState.ownedWeapons.push(w.id);
          GameState.weaponId = w.id;
          AudioSys.forgeOk();
          showToast(`${w.name} comprada e equipada!`, 'ok');
          saveState(); refreshPlazaHud(); this.renderShop();
        };
      });
      return;
    }

    if (this.shopTab === 'materials') {
      const packs = [
        { id: 'stone3',  name: 'Pedra Fortalecimento Nv.3 (x3)', qty: 3, price: 900,  curr: 'gold',   desc: 'Fortalece armas com chance média.' },
        { id: 'stone4',  name: 'Pedra Fortalecimento Nv.4 (x3)', qty: 3, price: 240,  curr: 'cupons', desc: 'Alta chance de fortalecimento.' },
        { id: 'stone5',  name: 'Pedra Fortalecimento Nv.5 (x2)', qty: 2, price: 420,  curr: 'cupons', desc: 'Máxima chance para +9 até +12.' },
        { id: 'symbol',  name: 'Símbolo dos Deuses (x2)',        qty: 2, price: 300,  curr: 'cupons', desc: 'Impede queda de nível ao falhar.' },
        { id: 'amulet',  name: 'Amuleto da Sorte +25% (x2)',     qty: 2, price: 260,  curr: 'cupons', desc: 'Soma +25% de taxa no Ferreiro.' },
        { id: 'pearlAtk',name: 'Pérola Mágica Nv.4 (x1)',        qty: 1, price: 320,  curr: 'cupons', desc: 'Encrusta Dano/Crítico/Armadura.' },
        { id: 'compAtk', name: 'Pedra Tigre — ATQ (x3)',         qty: 3, price: 1100, curr: 'gold',   desc: 'Composição +10 ATQ na arma.' },
        { id: 'compAgi', name: 'Pedra Dragão — AGI (x3)',        qty: 3, price: 1100, curr: 'gold',   desc: 'Composição +10 AGI na arma.' },
      ];
      this.bodyEl.innerHTML = `<div class="item-grid">${packs.map(p => `
        <div class="item-card">
          <div class="item-card-name">${p.name}</div>
          <div class="item-card-meta">${p.desc}</div>
          <div style="font-size:10.5px;color:#86efac;">Você possui: ${GameState.materials[p.id] || 0}</div>
          <button type="button" class="ddt-btn-gold" data-buy-mat="${p.id}" data-qty="${p.qty}" data-price="${p.price}" data-curr="${p.curr}">
            Comprar (${p.price} ${p.curr === 'cupons' ? 'Cupons' : 'Ouro'})
          </button>
        </div>
      `).join('')}</div>`;
      this.bodyEl.querySelectorAll('[data-buy-mat]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.buyMat, qty = +b.dataset.qty, price = +b.dataset.price, curr = b.dataset.curr;
          if (GameState[curr] < price) return showToast('Saldo insuficiente!', 'err');
          GameState[curr] -= price;
          GameState.materials[id] = (GameState.materials[id] || 0) + qty;
          AudioSys.forgeOk();
          showToast(`Comprado (+${qty})!`, 'ok');
          saveState(); refreshPlazaHud(); this.renderShop();
        };
      });
      return;
    }

    // Cosméticos e acessórios
    const blocks = [
      { title: 'Trajes Oficiais', items: AVATARS, ownedKey: 'ownedAvatars', eqKey: 'avatarId' },
      { title: 'Asas',            items: WINGS,   ownedKey: 'ownedWings',   eqKey: 'wingId' },
      { title: 'Anéis',           items: RINGS,   ownedKey: 'ownedRings',   eqKey: 'ringId' },
      { title: 'Pulseiras',       items: ARMLETS, ownedKey: 'ownedArmlets', eqKey: 'armletId' },
      { title: 'Secundárias',     items: OFFHANDS,ownedKey: 'ownedOffhands',eqKey: 'offhandId' },
    ];
    this.bodyEl.innerHTML = blocks.map(bl => `
      <div class="panel-title" style="margin-top:8px;">${bl.title}</div>
      <div class="item-grid" style="margin-bottom:10px;">
        ${bl.items.filter(x => x.price > 0).map(x => {
          const owned = GameState[bl.ownedKey].includes(x.id);
          return `
            <div class="item-card">
              <div class="item-card-top">
                <div class="item-card-icon"><img src="${getAssetUrl(x.id)}" alt="${x.name}"></div>
                <div>
                  <div class="item-card-name">${x.name}</div>
                  <div class="item-card-meta">${x.desc || `ATQ+${x.atk||0} DEF+${x.def||0} AGI+${x.agi||0}`}</div>
                </div>
              </div>
              <button type="button" class="${owned ? 'ddt-btn-mini' : 'ddt-btn-gold'}"
                data-buy-cos="${bl.ownedKey}:${bl.eqKey}:${x.id}:${x.price}:${x.currency}" ${owned ? 'disabled' : ''}>
                ${owned ? 'Já Possui' : `${x.price} ${x.currency === 'cupons' ? 'Cupons' : 'Ouro'}`}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `).join('');

    this.bodyEl.querySelectorAll('[data-buy-cos]').forEach(b => {
      b.onclick = () => {
        const [ownedKey, eqKey, id, priceStr, curr] = b.dataset.buyCos.split(':');
        const price = +priceStr;
        if (GameState[curr] < price) return showToast('Saldo insuficiente!', 'err');
        GameState[curr] -= price;
        GameState[ownedKey].push(id);
        GameState[eqKey] = id;
        AudioSys.forgeOk();
        showToast('Item comprado e equipado!', 'ok');
        saveState(); refreshPlazaHud(); this.renderShop();
      };
    });
  }

  // ==========================================================================
  // 6. LABORATÓRIO DE FÍSICA v2.3 (Treino ao vivo com régua de telas!)
  // ==========================================================================
  renderLab() {
    this.titleEl.textContent = 'Laboratório de Treino — Calibração Oficial v2.3';
    this.bodyEl.innerHTML = `
      <div class="panel-box" style="max-width:680px;margin:12px auto;">
        <div class="panel-title">Teste as Fórmulas Clássicas do DDTank v2.3 ao Vivo</div>
        <p style="font-size:12.5px;line-height:1.6;color:#f5e6cc;margin-bottom:12px;">
          No Laboratório você entra em um mapa aberto com a <b>Régua de Telas (100px = 1 distância, 1000px = 1 tela)</b> desenhada diretamente no cenário e um boneco posicionado a 1 tela de distância.
        </p>
        <div class="stat-grid" style="margin-bottom:16px;">
          <div class="stat-pill"><span>Fórmula Full 95 (Vento 0)</span><b>Ângulo = 90 - dist @ Força 95</b></div>
          <div class="stat-pill"><span>Ajuste de Vento (Full / 65°)</span><b>± 2 × Vento no Ângulo</b></div>
          <div class="stat-pill"><span>Fórmula 65° (1 Tela)</span><b>65° @ Força 61</b></div>
          <div class="stat-pill"><span>Fórmula 50° (1 Tela)</span><b>50° @ Força 53</b></div>
        </div>
        <button type="button" class="ddt-btn-gold lg" id="btn-enter-lab">ENTRAR NO CAMPO DE TREINO</button>
      </div>
    `;
    this.bodyEl.querySelector('#btn-enter-lab').onclick = () => {
      this.close();
      this.onStartBattle({ mode: 'lab', mapId: 'classic' });
    };
  }

  // ==========================================================================
  // 7. MISSÕES & PRÉDIOS SECUNDÁRIOS DA PRAÇA
  // ==========================================================================
  renderQuests() {
    this.titleEl.textContent = 'Missões Clássicas';
    this.bodyEl.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;">${QUESTS.map(q => {
      const cur = GameState.stats[q.stat] || 0;
      const done = cur >= q.goal;
      const claimed = GameState.claimedQuests.includes(q.id);
      return `
        <div class="panel-box" style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <b style="color:#fde047;font-size:13px;">${q.title}</b>
            <div style="font-size:11px;color:#d6bfa0;">Progresso: ${Math.min(cur, q.goal)} / ${q.goal} • Recompensa: ${q.gold} Ouro, ${q.cupons} Cupons, ${q.xp} XP</div>
          </div>
          <button type="button" class="${claimed ? 'ddt-btn-mini' : (done ? 'ddt-btn-gold' : 'ddt-btn-mini')}" data-claim="${q.id}" ${!done || claimed ? 'disabled' : ''}>
            ${claimed ? 'Resgatada' : (done ? 'Resgatar' : 'Em andamento')}
          </button>
        </div>
      `;
    }).join('')}</div>`;
    this.bodyEl.querySelectorAll('[data-claim]').forEach(b => {
      b.onclick = () => {
        const q = QUESTS.find(x => x.id === b.dataset.claim);
        if (!q || GameState.claimedQuests.includes(q.id)) return;
        GameState.claimedQuests.push(q.id);
        grantRewards({ gold: q.gold, cupons: q.cupons, xp: q.xp });
        AudioSys.forgeOk();
        showToast(`Missão concluída! +${q.gold} Ouro e +${q.cupons} Cupons`, 'ok');
        refreshPlazaHud(); this.renderQuests();
      };
    });
  }

  renderAuction() {
    this.titleEl.textContent = 'Leilão do Servidor';
    const deals = [
      { id: 'bullhead', name: 'Verdadeira Cabeça de Boi (Arremate)', price: 2800, curr: 'cupons', type: 'weapon' },
      { id: 'stone5',   name: 'Lote 5x Pedra Fortalecimento Nv.5',   price: 680,  curr: 'cupons', type: 'mat', qty: 5 },
      { id: 'symbol',   name: 'Lote 4x Símbolo dos Deuses',          price: 480,  curr: 'cupons', type: 'mat', qty: 4 },
    ];
    this.bodyEl.innerHTML = `<div class="item-grid">${deals.map((d, i) => `
      <div class="item-card">
        <div class="item-card-name">${d.name}</div>
        <div class="item-card-meta">Oferta especial do leilão clássico v2.3</div>
        <button type="button" class="ddt-btn-gold" data-auc="${i}">Arrematar (${d.price} Cupons)</button>
      </div>
    `).join('')}</div>`;
    this.bodyEl.querySelectorAll('[data-auc]').forEach(b => {
      b.onclick = () => {
        const d = deals[+b.dataset.auc];
        if (GameState.cupons < d.price) return showToast('Cupons insuficientes.', 'err');
        GameState.cupons -= d.price;
        if (d.type === 'weapon') {
          if (!GameState.ownedWeapons.includes(d.id)) GameState.ownedWeapons.push(d.id);
        } else {
          GameState.materials[d.id] = (GameState.materials[d.id] || 0) + d.qty;
        }
        AudioSys.forgeOk();
        showToast(`Arrematado: ${d.name}!`, 'ok');
        saveState(); refreshPlazaHud();
      };
    });
  }

  renderGuild() {
    this.titleEl.textContent = 'Sociedade';
    this.bodyEl.innerHTML = `
      <div class="panel-box" style="max-width:560px;margin:20px auto;text-align:center;">
        <div class="panel-title">Sociedade Atual: ${GameState.guildName}</div>
        <p style="font-size:12px;color:#e5d2b3;margin-bottom:14px;">Bônus de Ferreiro da Sociedade ativo (+5% moral). Contribua com Medalhas para fortalecer sua conta.</p>
        <button type="button" class="ddt-btn-gold" id="btn-guild-donate">Doar 10 Medalhas → Receber 1.200 Ouro e 150 XP</button>
      </div>
    `;
    this.bodyEl.querySelector('#btn-guild-donate').onclick = () => {
      if (GameState.medals < 10) return showToast('Você precisa de 10 Medalhas.', 'err');
      GameState.medals -= 10;
      grantRewards({ gold: 1200, xp: 150 });
      AudioSys.forgeOk();
      showToast('Contribuição registrada na Sociedade!', 'ok');
      refreshPlazaHud();
    };
  }

  renderSpa() {
    this.titleEl.textContent = 'Fontes Termais';
    this.bodyEl.innerHTML = `
      <div class="panel-box" style="max-width:540px;margin:20px auto;text-align:center;">
        <div class="panel-title">Relaxamento nas Fontes Termais</div>
        <p style="font-size:12px;color:#e5d2b3;margin-bottom:14px;">Descanse nas águas quentes para ganhar experiência extra fora de combate.</p>
        <button type="button" class="ddt-btn-gold" id="btn-spa-relax">Relaxar nas Fontes (+140 XP)</button>
      </div>
    `;
    this.bodyEl.querySelector('#btn-spa-relax').onclick = () => {
      grantRewards({ xp: 140 });
      AudioSys.heal();
      showToast('Você ganhou +140 XP nas Fontes Termais!', 'ok');
      refreshPlazaHud();
    };
  }

  renderChurch() {
    this.titleEl.textContent = 'Igreja Clássica';
    this.bodyEl.innerHTML = `
      <div class="panel-box" style="max-width:540px;margin:12px auto;text-align:center;">
        <div class="panel-title">Cerimônia na Igreja</div>
        <div style="display:flex;justify-content:center;gap:20px;margin:10px 0;">
          <img src="${getAssetUrl('church_wedding_m')}" style="height:110px;object-fit:contain;">
          <img src="${getAssetUrl('church_wedding_f')}" style="height:110px;object-fit:contain;">
        </div>
        <p style="font-size:12px;color:#e5d2b3;">Status Civil: <b style="color:#fde047">${GameState.marriedTo || 'Solteiro(a)'}</b></p>
        <button type="button" class="ddt-btn-gold" style="margin-top:10px;" id="btn-marry">Receber Bênção (+1 Anel Romântico se disponível / +100 Ouro)</button>
      </div>
    `;
    this.bodyEl.querySelector('#btn-marry').onclick = () => {
      grantRewards({ gold: 100 });
      AudioSys.heal();
      showToast('Bênção da Igreja recebida (+100 Ouro)!', 'ok');
      refreshPlazaHud();
    };
  }

  renderFame() {
    this.titleEl.textContent = 'Hall da Fama — Servidor 01 Brasil';
    const s = computePlayerStats();
    const board = [
      { nick: GameState.nick, fc: s.fc, lvl: GameState.level, wins: GameState.stats.winsPvp + GameState.stats.winsPve, me: true },
      { nick: 'Sniper65_BR',  fc: 9420, lvl: 28, wins: 142 },
      { nick: 'ReiDoBumera',  fc: 8150, lvl: 24, wins: 98 },
      { nick: 'LancaAntiga',  fc: 6400, lvl: 19, wins: 67 },
      { nick: 'MestreDelay',  fc: 4920, lvl: 14, wins: 41 },
    ].sort((a, b) => b.fc - a.fc);

    this.bodyEl.innerHTML = `
      <div class="panel-box">
        <div class="panel-title">Ranking de Força de Combate (FC)</div>
        ${board.map((r, i) => `
          <div class="stat-pill" style="margin-bottom:6px;${r.me ? 'border-color:#4ade80;background:rgba(20,83,45,0.45);' : ''}">
            <span><b>#${i + 1}</b> ${r.nick} (Nv.${r.lvl})</span>
            <span>Vitórias: ${r.wins} • <b>FC ${r.fc.toLocaleString('pt-BR')}</b></span>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderGuide() {
    this.titleEl.textContent = 'Guia Oficial de Fórmulas e Controles — DDTank v2.3';
    this.bodyEl.innerHTML = `
      <div class="two-col">
        <div class="panel-box">
          <div class="panel-title">Controles Oficiais em Batalha</div>
          <div style="font-size:11.5px;line-height:1.8;color:#f5e6cc;">
            <div><b>← / →</b> — Mover personagem e inclinar no terreno</div>
            <div><b>↑ / ↓</b> — Ajustar ângulo (soma inclinação do chão)</div>
            <div><b>ESPAÇO</b> — Segurar para carregar força (0–100) e soltar para atirar</div>
            <div><b>1 a 8</b> — Itens de combate (+2, +1, 3x, 50% a 10%)</div>
            <div><b>F</b> — Voar (Avião de Papel) • <b>Z</b> — Gelo</div>
            <div><b>X</b> — Anjo (Cura) • <b>V</b> — Teleguiado • <b>E</b> — Atômica</div>
            <div><b>B</b> — Ativar Especial POW (com 100% de Fúria)</div>
            <div><b>P</b> — Pular turno (economiza 40% de Delay) • <b>T</b> — Emotes</div>
            <div><b>Arrastar Mapa / Minimapa</b> — Mover câmera e medir telas</div>
          </div>
        </div>
        <div class="panel-box">
          <div class="panel-title">Fórmulas Calibradas do Motor v2.3</div>
          <div style="font-size:11.5px;line-height:1.7;color:#f5e6cc;">
            <p style="margin-bottom:8px;">A caixa branca do <b>Minimapa</b> mede exatamente <b>1 Tela = 10 Distâncias (1000 px)</b>.</p>
            <div class="stat-pill" style="margin-bottom:6px;"><span>Full 95 (1.0 Tela, Vento 0)</span><b>80° @ Força 95</b></div>
            <div class="stat-pill" style="margin-bottom:6px;"><span>Full 95 (0.5 Tela, Vento 0)</span><b>85° @ Força 95</b></div>
            <div class="stat-pill" style="margin-bottom:6px;"><span>Full 95 (1.5 Tela, Vento 0)</span><b>75° @ Força 95</b></div>
            <div class="stat-pill" style="margin-bottom:6px;"><span>Regra do Vento</span><b>Ângulo ± (2 × Vento)</b></div>
            <div class="stat-pill" style="margin-bottom:6px;"><span>Fórmula 65° (1.0 Tela)</span><b>65° @ Força 61</b></div>
            <div class="stat-pill"><span>Fórmula 50° (1.0 Tela)</span><b>50° @ Força 53</b></div>
          </div>
        </div>
      </div>
    `;
  }
}
