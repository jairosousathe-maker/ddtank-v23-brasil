/* ==========================================================================
   DDTANK v2.3 BRASIL — REPLICA TOTAL DAS TELAS COM ASSETS 100% ORIGINAIS
   - Sincroniza window.DDT_ORIGINAL_INDEX (gerado pelo manifest reescrito)
   - Nuvens animadas oficiais (hall.swf) na Praca Principal
   - Seletor dos 61 Emotes GIF reais (smallface/0..60.gif) direto no chat
   - Fundos de mandala oficiais (store.swf) por aba no Ferreiro
   - Fundo speedline oficial (room.swf) no POW Cut-In
   - Barra de batalha oficial (game.swf) no HUD de combate
   ========================================================================== */
(function initReplicaScreensV23() {
  function syncOriginalIndex() {
    const idx = window.DDT_ORIGINAL_INDEX;
    if (!idx) return;
    // Sync modular avatar catalog dynamically from real files on disk
    if (window.DDT_AVATAR && idx.equip) {
      if (idx.equip.m && Object.keys(idx.equip.m).length) window.DDT_AVATAR.EQUIP_CATALOG.m = idx.equip.m;
      if (idx.equip.f && Object.keys(idx.equip.f).length) window.DDT_AVATAR.EQUIP_CATALOG.f = idx.equip.f;
    }
    // Register all real maps from assets/full_pack/maps/
    if (Array.isArray(idx.maps) && typeof window.registerExtraMaps === 'function') {
      window.registerExtraMaps(idx.maps.map(id => ({ id, name: 'Arena Oficial' })));
    }
  }

  // 1. Praca Principal: Nuvens oficiais em movimento + fundo oficial de hall.swf
  function enhancePlazaVisuals() {
    const plaza = document.getElementById('plaza-screen') || document.querySelector('.plaza-scene');
    if (!plaza || document.getElementById('ddt-plaza-clouds')) return;
    const A = window.DDT_ASSETS || {};
    if (A.plaza_bg) {
      const bgImg = plaza.querySelector('.plaza-bg-img, img.plaza-bg');
      if (bgImg) bgImg.src = A.plaza_bg;
      else plaza.style.backgroundImage = `url("${A.plaza_bg}")`;
    }
    if (A.plaza_clouds) {
      const clouds = document.createElement('div');
      clouds.id = 'ddt-plaza-clouds';
      clouds.className = 'ddt-plaza-clouds';
      clouds.style.backgroundImage = `url("${A.plaza_clouds}")`;
      plaza.prepend(clouds);
    }
  }

  // 2. Chat Oficial: Seletor dos 61 Emotes GIF animados (smallface/*.gif)
  function injectEmotePicker() {
    const chatRow = document.querySelector('.chat-input-row');
    if (!chatRow || document.getElementById('btn-ddt-emotes')) return;

    const btn = document.createElement('button');
    btn.id = 'btn-ddt-emotes';
    btn.type = 'button';
    btn.className = 'ddt-emote-toggle';
    btn.title = 'Emotes Oficiais DDTank v2.3 (61 GIFs)';
    btn.innerHTML = '😊';

    const popover = document.createElement('div');
    popover.id = 'ddt-emote-popover';
    popover.className = 'ddt-emote-popover';
    popover.style.display = 'none';

    const list = (window.DDT_ORIGINAL_INDEX && window.DDT_ORIGINAL_INDEX.smallface && window.DDT_ORIGINAL_INDEX.smallface.length)
      ? window.DDT_ORIGINAL_INDEX.smallface
      : Array.from({ length: 48 }, (_, i) => `assets/full_pack/smallface/${i + 1}.gif`);

    popover.innerHTML = `<div class="emote-pop-hdr"><span>😊 Emotes Oficiais (${list.length})</span><button type="button" id="close-emote-pop">✕</button></div>
      <div class="emote-pop-grid">${list.map((url, i) => `<button type="button" class="emote-cell" data-eurl="${url}" title="Emote #${i + 1}"><img src="${url}" loading="lazy" alt="e${i}"></button>`).join('')}</div>`;

    chatRow.style.position = 'relative';
    chatRow.insertBefore(btn, chatRow.firstChild);
    chatRow.appendChild(popover);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      popover.style.display = popover.style.display === 'none' ? 'block' : 'none';
    });
    popover.querySelector('#close-emote-pop')?.addEventListener('click', () => { popover.style.display = 'none'; });
    popover.querySelectorAll('.emote-cell').forEach(el => {
      el.addEventListener('click', () => {
        const url = el.dataset.eurl;
        const log = document.getElementById('chat-log');
        if (log) {
          const line = document.createElement('div');
          line.className = 'chat-line';
          line.innerHTML = `<span class="chat-me">[Você]</span> <img src="${url}" class="chat-emote-gif" alt="emote">`;
          log.appendChild(line);
          log.scrollTop = log.scrollHeight;
        }
        popover.style.display = 'none';
      });
    });
  }

  // 3. Ferreiro: Troca fundo real de store.swf (mandala marrom/ambar/verde/azul) conforme a aba
  function watchModalThemes() {
    const body = document.getElementById('modal-body');
    const tabs = document.getElementById('modal-tabs');
    const win = document.querySelector('.modal-window');
    if (!body || !win) return;

    const applyStoreBackdrop = () => {
      const title = (document.getElementById('modal-title')?.textContent || '').toLowerCase();
      const A = window.DDT_ASSETS || {};
      if (title.includes('ferreiro')) {
        win.classList.add('is-store-modal');
        const activeTab = (tabs?.querySelector('.active')?.textContent || '').toLowerCase();
        let bg = A.store_panel_str || 'assets/ui_v23/store_panel_str.jpg';
        if (activeTab.includes('encrustar')) bg = A.store_panel_embed || 'assets/ui_v23/store_panel_embed.jpg';
        else if (activeTab.includes('composi')) bg = A.store_panel_comp || 'assets/ui_v23/store_panel_comp.jpg';
        else if (activeTab.includes('transfer')) bg = A.store_panel_trans || 'assets/ui_v23/store_panel_trans.jpg';
        body.style.backgroundImage = `linear-gradient(rgba(20,10,4,0.22), rgba(20,10,4,0.34)), url("${bg}")`;
        body.style.backgroundSize = 'cover';
        body.style.backgroundPosition = 'center';
      } else {
        win.classList.remove('is-store-modal');
        body.style.backgroundImage = '';
      }
    };

    const obs = new MutationObserver(applyStoreBackdrop);
    obs.observe(body, { childList: true });
    if (tabs) obs.observe(tabs, { childList: true, subtree: true, attributes: true });
  }

  // 4. POW Cut-In + Battle HUD Texture (game.swf & room.swf)
  function enhanceBattleTextures() {
    const A = window.DDT_ASSETS || {};
    const hud = document.querySelector('.battle-hud, #battle-hud');
    if (hud && (A.battle_hud_bar || true)) {
      hud.style.backgroundImage = `url("${A.battle_hud_bar || 'assets/ui_v23/battle_hud_bar.png'}")`;
      hud.style.backgroundSize = '100% 100%';
    }
    const pow = document.getElementById('pow-cutin');
    if (pow) {
      pow.style.backgroundImage = `url("${A.pow_bg || 'assets/ui_v23/pow_bg.jpg'}")`;
      pow.style.backgroundSize = 'cover';
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    syncOriginalIndex();
    enhancePlazaVisuals();
    injectEmotePicker();
    watchModalThemes();
    enhanceBattleTextures();
  });
})();
