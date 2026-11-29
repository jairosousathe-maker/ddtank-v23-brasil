#!/usr/bin/env python3
"""Lê a tabela Map do Db_Tank.bak (SQL Server, sem compressão) -> JSON.
Uso: python3 scripts/extract_map_table.py <Db_Tank.bak> <saida.json>
Registro: [status 2][fixlen 2=44][ID][W][H][...5 ints...][Weight][DragIndex][Type] [ncols 2=20][nullmap 3][nvar 2][nvar offsets uint16][dados var: Name primeiro]."""
import sys, json, struct, mmap, re
bak, out = sys.argv[1:3]
f = open(bak, 'rb'); m = mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ)
rows = {}
for mt in re.finditer(rb'\x14\x00...[\x01-\x14]\x00', m):
    p = mt.start(); nv = m[p+5]
    try:
        if struct.unpack('<H', m[p-46:p-44])[0] != 44 and struct.unpack('<H', m[p-44-2:p-44])[0] != 44:
            pass
        mid = struct.unpack('<i', m[p-40:p-36])[0]
        if not 1000 <= mid <= 2100: continue
        offs = struct.unpack('<%dH' % nv, m[p+7:p+7+2*nv])
        if any(offs[i] > offs[i+1] for i in range(nv-1)): continue
        rs = p - 44; data0 = p + 7 + 2*nv
        name = m[data0:rs+offs[0]].decode('utf-16-le')
        if not name or any(ord(c) < 32 for c in name): continue
        fw, fh = struct.unpack('<ii', m[p-36:p-28])
        wt, drag, typ = struct.unpack('<iii', m[p-12:p])
        rows.setdefault(str(mid), {'id': str(mid), 'name': name, 'type': typ, 'w': fw, 'h': fh, 'weight': wt, 'drag': drag})
    except Exception:
        pass
json.dump(rows, open(out, 'w'), ensure_ascii=False, indent=1)
print('linhas:', len(rows))
