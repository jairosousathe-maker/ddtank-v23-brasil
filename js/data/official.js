// ============================================================================
// Dados oficiais do DDTank v2.3 (data/official/*.json, gerados dos XMLs originais sem perda de campos)
// Todos os atributos são strings, como no XML. Carregamento sob demanda e em cache.
// ============================================================================
const cache = new Map();

export function loadOfficial(name) {
  if (!cache.has(name)) {
    cache.set(name, fetch('data/official/' + name + '.json').then(r => (r.ok ? r.json() : null)).catch(() => null));
  }
  return cache.get(name);
}

async function table(name, keyField) {
  const doc = await loadOfficial(name);
  const map = new Map();
  if (doc) for (const it of doc.items) map.set(it[keyField], it);
  return map;
}

export const loadTemplates = () => table('TemplateAlllist', 'TemplateID');
export const loadBalls = () => table('BallList', 'ID');
export const loadMaps = () => table('LoadMapsItems', 'ID');
export const loadNpcs = () => table('NPCInfoList', 'ID');
export const loadQuests = () => table('QuestList', 'ID');
export const loadShop = () => table('ShopItemList', 'ID');
