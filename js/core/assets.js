// ============================================================================
// Gerenciador de Assets Oficiais (Integrado 100% a window.DDT_ASSETS)
// ============================================================================

const cache = new Map();

export function getAssetUrl(key) {
  if (!key) return '';
  const map = window.DDT_ASSETS || {};
  if (map[key]) return map[key];
  if (key.includes('/') || key.endsWith('.png') || key.endsWith('.jpg') || key.endsWith('.webp') || key.endsWith('.gif')) {
    return key;
  }
  return '';
}

export function loadImage(key) {
  const url = getAssetUrl(key);
  if (!url) return Promise.resolve(null);
  if (cache.has(url)) return cache.get(url);

  const p = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
  cache.set(url, p);
  return p;
}

export function getCachedImage(key) {
  const url = getAssetUrl(key);
  if (!url) return null;
  if (!cache.has(url)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    cache.set(url, Promise.resolve(img));
    img._direct = true;
    return img;
  }
  return null;
}

// Pré-carrega um conjunto de chaves e retorna mapa síncrono de HTMLImageElement
export async function preloadMap(keys) {
  const result = {};
  await Promise.all(keys.map(async k => {
    result[k] = await loadImage(k);
  }));
  return result;
}
