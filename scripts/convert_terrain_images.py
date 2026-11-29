#!/usr/bin/env python3
"""Converte fore.png/dead.png ORIGINAIS (Web/Resource/image/map) para WebP lossless (pixel-idêntico) ao lado dos .map.
Uso: python3 scripts/convert_terrain_images.py <Web/Resource/image/map> <repo_root>"""
import os, sys, json
from multiprocessing import Pool
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SRC, DST = sys.argv[1:3]
ti = json.load(open(os.path.join(DST, 'data', 'terrain_index.json')))

def work(job):
    k, layer, w, h = job
    p = os.path.join(SRC, k, layer + '.png')
    if not os.path.exists(p): return (k, layer, False)
    im = Image.open(p).convert('RGBA')
    if im.size != (w, h): return (k, layer, False)       # só imagens com a resolução exata do .map
    out = os.path.join(DST, 'assets', 'terrain', k, layer + '.webp')
    im.save(out, 'WEBP', lossless=True, exact=True, quality=100, method=2)
    assert np.array_equal(np.array(Image.open(out).convert('RGBA')), np.array(im)), f'{k}/{layer} difere'
    return (k, layer, True)

if __name__ == '__main__':
    jobs = [(k, l, d['w'], d['h']) for k, ls in ti.items() for l, d in ls.items()]
    with Pool(os.cpu_count() or 2) as pool:
        for k, l, ok in pool.imap_unordered(work, jobs):
            if ok: ti[k][l]['img'] = True
    json.dump(ti, open(os.path.join(DST, 'data', 'terrain_index.json'), 'w'), indent=1)
    print('imagens convertidas (verificadas pixel a pixel):', sum(1 for ls in ti.values() for d in ls.values() if d.get('img')))
