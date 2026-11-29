#!/usr/bin/env python3
"""Etapa 1 — extrai fore.map/dead.map/.bomb ORIGINAIS do DDTank v2.3 (bytes intactos).
Uso: python3 scripts/convert_terrain_bombs.py <DDTank_v2.3/Server> <repo_root>
Formato Tile: int32 LE largura, int32 LE altura, depois (largura//8+1)*altura bytes; bit 7-(x%8) do byte x//8 da linha y: 1 = sólido.
Canônico = Fighting_Service (servidor de batalha). Variantes do Road_Service (PvE) só quando diferem, em road/."""
import os, sys, json, struct, shutil
try:
    import libarchive
except ImportError:
    libarchive = None

SRC, DST = sys.argv[1], sys.argv[2]
FIGHT, ROAD = os.path.join(SRC, 'Fighting_Service'), os.path.join(SRC, 'Road_Service')

def header(b):
    w, h = struct.unpack('<ii', b[:8])
    assert len(b) == 8 + (w // 8 + 1) * h, 'tile inválido'
    return w, h

def from_rar(path):
    out = {}
    if libarchive is None or not os.path.exists(path):
        return out
    with libarchive.file_reader(path) as a:
        for e in a:
            if e.pathname.endswith('.map'):
                out[e.pathname] = b''.join(e.get_blocks())
    return out

# ---------- mapas ----------
canon, road = {}, {}
for svc, store in ((FIGHT, canon), (ROAD, road)):
    md = os.path.join(svc, 'map')
    for d in sorted(os.listdir(md)):
        p = os.path.join(md, d)
        if os.path.isdir(p):
            for f in os.listdir(p):
                if f.endswith('.map'):
                    store[(d, f)] = open(os.path.join(p, f), 'rb').read()
for rar in (os.path.join(FIGHT, 'map', '1078.rar'), os.path.join(FIGHT, 'map', '1115', 'map1.rar')):
    for name, data in from_rar(rar).items():
        d, f = name.split('/')
        canon.setdefault((d, f), data)          # só preenche o que não existe solto
for k, v in road.items():
    canon.setdefault(k, v)                      # mapas só do Road

tdir = os.path.join(DST, 'assets', 'terrain')
shutil.rmtree(tdir, ignore_errors=True)
index = {}
for (d, f), data in sorted(canon.items()):
    w, h = header(data)
    os.makedirs(os.path.join(tdir, d), exist_ok=True)
    open(os.path.join(tdir, d, f), 'wb').write(data)
    e = index.setdefault(d, {})
    e[f[:-4]] = {'w': w, 'h': h}
    if (d, f) in road and road[(d, f)] != data:
        rw, rh = header(road[(d, f)])
        os.makedirs(os.path.join(tdir, d, 'road'), exist_ok=True)
        open(os.path.join(tdir, d, 'road', f), 'wb').write(road[(d, f)])
        e[f[:-4]]['road'] = {'w': rw, 'h': rh}
json.dump(index, open(os.path.join(DST, 'data', 'terrain_index.json'), 'w'), indent=1)

# ---------- bombs ----------
bdir = os.path.join(DST, 'assets', 'bombs')
shutil.rmtree(bdir, ignore_errors=True); os.makedirs(bdir)
bidx = {}
for f in sorted(os.listdir(os.path.join(FIGHT, 'bomb')), key=lambda s: int(s.split('.')[0]) if s.split('.')[0].isdigit() else 0):
    if not f.endswith('.bomb'): continue
    i = f[:-5]
    fb = open(os.path.join(FIGHT, 'bomb', f), 'rb').read()
    w, h = header(fb)
    open(os.path.join(bdir, f), 'wb').write(fb)
    bidx[i] = {'w': w, 'h': h}
    rp = os.path.join(ROAD, 'bomb', f)
    if os.path.exists(rp) and open(rp, 'rb').read() != fb:
        os.makedirs(os.path.join(bdir, 'road'), exist_ok=True)
        rb = open(rp, 'rb').read(); shutil.copy(rp, os.path.join(bdir, 'road', f))
        rw, rh = header(rb); bidx[i]['road'] = {'w': rw, 'h': rh}
for f in os.listdir(os.path.join(ROAD, 'bomb')):   # bombs só do Road
    i = f[:-5]
    if f.endswith('.bomb') and i not in bidx:
        rb = open(os.path.join(ROAD, 'bomb', f), 'rb').read(); w, h = header(rb)
        open(os.path.join(bdir, f), 'wb').write(rb); bidx[i] = {'w': w, 'h': h}
json.dump(bidx, open(os.path.join(DST, 'data', 'bombs_index.json'), 'w'), indent=1)
print('mapas:', len(index), 'arquivos .map:', sum(len(v) for v in index.values()), '| bombs:', len(bidx))
