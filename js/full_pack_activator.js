/* =========================================================================
   DDTank v2.3 Brasil — Ativador do Acervo Completo (assets/full_pack/)
   Ativa automaticamente:
   1. Todos os 100+ mapas oficiais convertidos (busca + grade rolavel na Sala)
   2. Todas as 91 armas oficiais de data/weapons_91.json no Shopping & Mochila
   3. Todos os 61 Emotes GIF animados de assets/full_pack/smallface/0..60.gif
   4. Galeria de trajes/camadas de assets/full_pack/equip/ na Mochila
   5. Salao da Igreja aprimorado com arte real de assets/full_pack/church/
   ========================================================================= */
(function activateFullPack() {
  const readyCheck = setInterval(() => {
    if (typeof ASSETS === 'undefined' || typeof WEAPONS === 'undefined' || typeof WEAPON_BY_ID === 'undefined') return;
    clearInterval(readyCheck);

    // 1. Register ALL 61 official animated smallface GIFs (0.gif .. 60.gif)
    for (let i = 0; i <= 60; i++) {
      const k = 'emote_' + i;
      if (!ASSETS[k]) ASSETS[k] = `assets/full_pack/smallface/${i}.gif`;
    }

    // 2. Register ALL maps present in ASSETS into ARENA_MAPS immediately
    if (Array.isArray(ARENA_MAPS)) {
      const known = new Set(ARENA_MAPS.map(m => String(m.mapId)));
      Object.keys(ASSETS).forEach(k => {
        if (k.startsWith('map_')) {
          const mid = k.slice(4);
          if (!known.has(mid) && ASSETS['fore_' + mid]) {
            ARENA_MAPS.push({ id: mid, name: `Mapa Oficial #${mid}`, mapId: mid });
            known.add(mid);
          }
        }
      });
    }

    // 3. Load all 91 official weapons from data/weapons_91.json and register into WEAPONS / WEAPON_BY_ID
    fetch('data/weapons_91.json')
      .then(r => r.ok ? r.json() : [])
      .then(list => {
        if (!Array.isArray(list)) return;
        const existingNames = new Set(WEAPONS.map(w => w.name.toLowerCase()));
        let addedW = 0;
        list.forEach(w => {
          const wid = 'xml_' + w.templateId;
          if (WEAPON_BY_ID[wid] || existingNames.has((w.name || '').toLowerCase())) return;
          const sprKey = 'w_xml_' + w.templateId;
          // Resolve real icon from assets/full_pack/arm/<pic>/1/icon.png with graceful fallback
          if (w.pic) ASSETS[sprKey] = `assets/full_pack/arm/${w.pic}/1/icon.png`;
          const tier = w.quality >= 4 ? 'rara' : w.quality === 3 ? 'super' : w.quality === 2 ? 'vip' : 'comum';
          const obj = {
            id: wid,
            name: w.name || `Arma #${w.templateId}`,
            tier,
            sprite: w.pic ? sprKey : 'w_gun',
            damage: Math.max(80, w.damage || 160),
            atk: w.atk || 25,
            def: w.def || 25,
            agi: w.agi || 25,
            luk: w.luk || 25,
            minAngle: Math.max(10, Math.min(60, w.minAngle || 20)),
            maxAngle: Math.max(45, Math.min(80, w.maxAngle || 65)),
            crater: tier === 'rara' ? 42 : 34,
            price: tier === 'rara' ? 1800 : tier === 'super' ? 1100 : 1800,
            currency: tier === 'comum' ? 'gold' : 'cupons',
            projColor: tier === 'rara' ? '#fde047' : '#38bdf8',
            trailColor: tier === 'rara' ? '#fb923c' : '#93c5fd',
            desc: `Oficial TemplateAlllist.xml (#${w.templateId}) • Ângulo ${w.minAngle || 20}°–${w.maxAngle || 65}°.`
          };
          WEAPONS.push(obj);
          WEAPON_BY_ID[wid] = obj;
          addedW++;
        });
        console.log(`[FullPack] +${addedW} armas oficiais de TemplateAlllist.xml ativadas! Total: ${WEAPONS.length} armas, ${ARENA_MAPS.length} mapas, 61 emotes GIF.`);
      })
      .catch(() => {});

    // 4. Enhance Map names from data/maps_108.json
    fetch('data/maps_108.json')
      .then(r => r.ok ? r.json() : [])
      .then(mList => {
        const byId = Object.fromEntries(mList.map(m => [String(m.id), m.name]));
        ARENA_MAPS.forEach(m => {
          if (byId[String(m.mapId)] && m.name.startsWith('Mapa Oficial #')) {
            m.name = `${byId[String(m.mapId)]} (${m.mapId})`;
          }
        });
      })
      .catch(() => {});

    // 5. Upgrade Emote Picker to show ALL 61 official smallface GIFs in a scrollable grid
    const origObserver = new MutationObserver(() => {
      const pk = document.getElementById('emote-picker');
      if (pk && pk.dataset.built === '1' && !pk.dataset.all61) {
        pk.dataset.all61 = '1';
        pk.style.maxHeight = '220px';
        pk.style.overflowY = 'auto';
        const allKeys = [];
        for (let i = 0; i <= 60; i++) {
          if (ASSETS['emote_' + i]) allKeys.push('emote_' + i);
        }
        pk.innerHTML = allKeys.map(k => `<button data-emk="${k}" title="${k}"><img src="${ASSETS[k]}" loading="lazy" alt="${k}" onerror="this.parentElement.style.display='none'"></button>`).join('');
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
          if (typeof SFX !== 'undefined') SFX.click();
        }));
      }

      // Make Room Map selector smoothly scrollable when 100+ maps are loaded!
      const mapBtns = document.querySelectorAll('#modal-body [data-map]');
      if (mapBtns.length > 16) {
        const grid = mapBtns[0].parentElement;
        if (grid && !grid.dataset.scrollFixed) {
          grid.dataset.scrollFixed = '1';
          grid.style.maxHeight = '148px';
          grid.style.overflowY = 'auto';
          grid.style.paddingRight = '4px';
          // Add instant search box above the map list
          const search = document.createElement('input');
          search.type = 'text';
          search.placeholder = `🔍 Filtrar ${mapBtns.length} mapas oficiais (ex: 1114, 1088, Ponte)...`;
          search.style.cssText = 'width:100%;padding:5px 8px;margin-bottom:6px;border-radius:7px;background:#140a04;color:#fde047;border:1px solid #b45309;font-size:11.5px;';
          search.addEventListener('input', () => {
            const q = search.value.trim().toLowerCase();
            grid.querySelectorAll('[data-map]').forEach(btn => {
              btn.style.display = (!q || btn.textContent.toLowerCase().includes(q) || btn.dataset.map.includes(q)) ? '' : 'none';
            });
          });
          grid.parentElement.insertBefore(search, grid);
        }
      }

      // Graceful image fallback for any XML weapon whose pic path uses /icon.png instead of /1/icon.png
      document.querySelectorAll('#modal-body img.item-icon').forEach(img => {
        if (!img.dataset.fbBound) {
          img.dataset.fbBound = '1';
          img.addEventListener('error', () => {
            if (img.src.includes('/1/icon.png')) {
              img.src = img.src.replace('/1/icon.png', '/icon.png');
            } else if (!img.src.includes('w_gun')) {
              img.src = ASSETS['w_gun'] || '';
            }
          });
        }
      });
    });
    origObserver.observe(document.body, { childList: true, subtree: true });
  }, 150);
})();
