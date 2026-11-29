#!/usr/bin/env python3
"""Etapa 2 — converte os XMLs de regras do DDTank v2.3 (Web/Request, zlib) para JSON SEM perda de campos.
Todos os atributos ficam como strings, exatamente como no XML. Não inclui os rankings Celeb* (snapshots de jogadores reais).
Uso: python3 scripts/convert_xml_data.py <Web/Request> <repo_root>"""
import os, sys, json, zlib
import xml.etree.ElementTree as ET
SRC, DST = sys.argv[1:3]
SKIP = ('Celeb', 'crossdomain', 'Tank.Request.Publish', 'TemplateAlllist - Copy')
out = os.path.join(DST, 'data', 'official'); os.makedirs(out, exist_ok=True)

def read(path):
    b = open(path, 'rb').read()
    if b.lstrip()[:1] != b'<':
        for w in (15, -15, 31):
            try: b = zlib.decompress(b, w); break
            except Exception: pass
    return b

def rec(el):
    r = dict(el.attrib)
    kids = [k for k in el if k.tag != 'Item' or len(k.attrib) == 0]
    sub = {}
    for k in el:
        if k.tag in ('Item_Condiction', 'Item_Good'):
            sub.setdefault(k.tag, []).append(dict(k.attrib))
    if sub: r.update({'_' + t: v for t, v in sub.items()})
    return r

manifest = {}
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.xml') or f.startswith(SKIP) or f.endswith('_Out.xml'): continue
    root = ET.fromstring(read(os.path.join(SRC, f)))
    items = [rec(e) for e in root.iter('Item')]
    name = f[:-4]
    json.dump({'source': f, 'root': dict(root.attrib), 'items': items}, open(os.path.join(out, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    manifest[name] = len(items)
json.dump(manifest, open(os.path.join(out, '_manifest.json'), 'w'), indent=1)
print(manifest)
