// Carregador dinamico dos bancos oficiais convertidos dos XMLs (1.399 itens, 91 armas, 108 mapas, 92 missoes, 66 NPCs)
window.DDT_CATALOG = { loaded: false, weapons91: [], maps108: [], quests92: [], npcs66: [], events5: [] };
(async function loadOfficialCatalogs() {
  try {
    const [wRes, mRes, qRes, nRes, eRes] = await Promise.all([
      fetch('data/weapons_91.json').then(r => r.ok ? r.json() : []),
      fetch('data/maps_108.json').then(r => r.ok ? r.json() : []),
      fetch('data/quests_92.json').then(r => r.ok ? r.json() : []),
      fetch('data/npcs_66.json').then(r => r.ok ? r.json() : []),
      fetch('data/events_5.json').then(r => r.ok ? r.json() : [])
    ]);
    window.DDT_CATALOG = { loaded: true, weapons91: wRes, maps108: mRes, quests92: qRes, npcs66: nRes, events5: eRes };
    // Auto-register any extra maps present in window.DDT_ASSETS (after running import_all_8466.py)
    if (window.DDT_ASSETS && Array.isArray(mRes) && typeof window.registerExtraMaps === 'function') {
      window.registerExtraMaps(mRes);
    }
    console.log('[DDTank v2.3] Catalogos XML->JSON carregados:', wRes.length, 'armas,', mRes.length, 'mapas,', qRes.length, 'missoes,', nRes.length, 'NPCs.');
  } catch (err) {
    console.warn('[DDTank v2.3] Catalogos JSON extras indisponiveis no modo offline:', err);
  }
})();
