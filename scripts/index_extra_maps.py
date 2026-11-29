#!/usr/bin/env python3
"""
Indexador de mapas extras do DDTank v2.3 (image2.rar -> assets/maps/).
Uso: descompacte image2.rar/map/ em assets/maps_extra/ e execute:
  python3 scripts/index_extra_maps.py
"""
import os, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTRA = os.path.join(ROOT, 'assets', 'maps_extra')
MANIFEST = os.path.join(ROOT, 'js', 'assets_manifest.js')

if not os.path.isdir(EXTRA):
    print(f"Crie a pasta {EXTRA} com as subpastas de mapas (ex: 1114/back.jpg e 1114/dead.png) e rode novamente.")
    raise SystemExit(0)

raw = open(MANIFEST, encoding='utf-8').read()
data = json.loads(raw[raw.find('{'):raw.rfind('}')+1])
added = 0
for mid in sorted(os.listdir(EXTRA)):
    mdir = os.path.join(EXTRA, mid)
    if not os.path.isdir(mdir): continue
    back = os.path.join(mdir, 'back.jpg')
    fore = os.path.join(mdir, 'fore.png') if os.path.exists(os.path.join(mdir, 'fore.png')) else os.path.join(mdir, 'dead.png')
    if os.path.exists(back) and os.path.exists(fore):
        data[f'map_{mid}'] = f'assets/maps_extra/{mid}/back.jpg'
        data[f'fore_{mid}'] = f'assets/maps_extra/{mid}/{os.path.basename(fore)}'
        added += 1

with open(MANIFEST, 'w', encoding='utf-8') as f:
    f.write('// Manifesto oficial de ativos externos do DDTank v2.3 Brasil\n')
    f.write('window.DDT_ASSETS = ' + json.dumps(data, indent=2, ensure_ascii=False) + ';\n')
print(f"Indexados {added} mapas extras em js/assets_manifest.js!")
