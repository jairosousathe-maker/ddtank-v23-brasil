#!/usr/bin/env python3
"""Etapa 2 — gera js/data/official_weapons.js (módulo síncrono) a partir de data/official/*.json.
Contém as 91 armas oficiais (TemplateAlllist, CategoryID 7) e as 43 bolas (BallList) com TODOS os atributos.
Uso: python3 scripts/generate_official_weapons_module.py <repo_root>"""
import os, sys, json
R = sys.argv[1]
tpl = json.load(open(os.path.join(R, 'data/official/TemplateAlllist.json'), encoding='utf-8'))['items']
balls = json.load(open(os.path.join(R, 'data/official/BallList.json'), encoding='utf-8'))['items']
weapons = {t['TemplateID']: t for t in tpl if t['CategoryID'] == '7'}
src = ('// GERADO por scripts/generate_official_weapons_module.py — não editar à mão.\n'
       '// Fonte: TemplateAlllist.xml (CategoryID 7 = armas) e BallList.xml do DDTank v2.3. Atributos como strings, iguais ao XML.\n'
       'export const OFFICIAL_WEAPONS = ' + json.dumps(weapons, ensure_ascii=False, separators=(',', ':')) + ';\n'
       'export const OFFICIAL_BALLS = ' + json.dumps({b['ID']: b for b in balls}, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(R, 'js/data/official_weapons.js'), 'w', encoding='utf-8').write(src)
print('armas', len(weapons), 'bolas', len(balls), 'bytes', len(src))
