#!/usr/bin/env python3
"""Etapa 2 — config.xml e partical.xml do cliente e os .ini de drop do servidor -> JSON (todos os atributos preservados).
Uso: python3 scripts/convert_client_server_config.py <DDTank_v2.3> <repo_root>"""
import os, sys, json, re
import xml.etree.ElementTree as ET
SRC, DST = sys.argv[1:3]
out = os.path.join(DST, 'data', 'official')

def node(e):
    d = {'tag': e.tag, **e.attrib}
    kids = [node(k) for k in e]
    if kids: d['children'] = kids
    if e.text and e.text.strip(): d['text'] = e.text.strip()
    return d

def xml_file(p):
    return ET.fromstring(open(p, 'rb').read().decode('utf-8-sig').encode('utf-8'))

cfg = xml_file(os.path.join(SRC, 'Web', 'DDT', 'config.xml'))
json.dump(node(cfg), open(os.path.join(out, 'client_config.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

pt = xml_file(os.path.join(SRC, 'Web', 'DDT', 'partical.xml'))
emitters = [node(e) for e in pt.iter('emitter')]
json.dump({'emitters': emitters}, open(os.path.join(out, 'particles.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

def ini(p):
    sec, cur = [], None
    for line in open(p, 'rb').read().decode('utf-8-sig').splitlines():
        line = line.strip()
        if not line or line.startswith(';'): continue
        m = re.match(r'^\[(.+)\]$', line)
        if m: cur = {'section': m.group(1)}; sec.append(cur)
        elif '=' in line and cur is not None:
            k, v = line.split('=', 1); cur[k.strip()] = v.strip()
    return sec

drops = {}
base = os.path.join(SRC, 'Server', 'Fighting_Service', 'drops')
drops['macro_drop'] = ini(os.path.join(base, 'macro_drop.ini'))
drops['npc'] = {f[:-4]: ini(os.path.join(base, 'npc', f)) for f in sorted(os.listdir(os.path.join(base, 'npc'))) if f.endswith('.ini')}
cm = os.path.join(SRC, 'Server', 'Center_Service', 'macrodrop', 'macroDrop.ini')
if os.path.exists(cm): drops['center_macro_drop'] = ini(cm)
json.dump(drops, open(os.path.join(out, 'drops.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('emitters:', len(emitters), '| config children:', len(node(cfg).get('children', [])), '| drops npc files:', len(drops['npc']), '| macro:', len(drops['macro_drop']))
