// Teste de fidelidade — Etapa 2. Uso (na raiz do repo): node tests/etapa2.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { WEAPONS, WEAPON_BY_ID } from '../js/data/catalog.js';
import { OFFICIAL_WEAPONS, OFFICIAL_BALLS } from '../js/data/official_weapons.js';

let ok = 0, fail = 0;
const check = (c, m) => { if (c) ok++; else { fail++; console.log('FALHA:', m); } };
const ref = JSON.parse(readFileSync('tests/reference2.json', 'utf8'));

// 1) cada tabela oficial tem os mesmos registros e atributos do XML original (referência gerada por leitura independente)
for (const [name, r] of Object.entries(ref)) {
  const doc = JSON.parse(readFileSync(`data/official/${name}.json`, 'utf8'));
  const recs = [];
  for (const it of doc.items) {
    recs.push('Item\x1f' + Object.entries(it).filter(([k]) => !k.startsWith('_')).map(([k, v]) => k + '=' + v).join('\x1e'));
    for (const tag of ['Item_Condiction', 'Item_Good'])
      for (const c of it['_' + tag] || []) recs.push(tag + '\x1f' + Object.entries(c).map(([k, v]) => k + '=' + v).join('\x1e'));
  }
  check(doc.items.length === r.items, `${name}: ${doc.items.length} itens, esperado ${r.items}`);
  check(recs.length === r.records, `${name}: registros ${recs.length}, esperado ${r.records}`);
  check(createHash('sha256').update(recs.join('\n')).digest('hex') === r.sha, `${name}: conteúdo difere do XML`);
}

// 2) armas do catálogo = template oficial
check(Object.keys(OFFICIAL_WEAPONS).length === 91 && Object.keys(OFFICIAL_BALLS).length === 43, 'módulo oficial: 91 armas / 43 bolas');
let linked = 0;
for (const w of WEAPONS) {
  if (w.customNoTemplate) { check(!w.templateId, `${w.id} custom sem templateId`); continue; }
  const t = OFFICIAL_WEAPONS[w.templateId];
  check(!!t, `${w.id}: template ${w.templateId} inexistente`);
  if (!t) continue;
  linked++;
  check(w.atk === +t.Attack && w.def === +t.Defence && w.agi === +t.Agility && w.luk === +t.Luck, `${w.id}: atributos`);
  check(w.minAngle === +t.Property5 && w.maxAngle === +t.Property6 && w.damage === +t.Property7, `${w.id}: ângulos/dano`);
  check(OFFICIAL_BALLS[String(w.ballId)] && OFFICIAL_BALLS[String(w.ballPowId)], `${w.id}: bolas ${w.ballId}/${w.ballPowId}`);
  check(existsSync(`assets/bombs/${w.ballId}.bomb`) && existsSync(`assets/bombs/${w.ballPowId}.bomb`), `${w.id}: .bomb`);
}
check(linked === 21, `armas ligadas: ${linked}`);
check(WEAPON_BY_ID.goldgun.damage === 185, 'goldgun usa dano oficial (185)');

// 3) extras de configuração
for (const f of ['client_config', 'particles', 'drops']) check(existsSync(`data/official/${f}.json`), `${f}.json`);
check(JSON.parse(readFileSync('data/official/particles.json', 'utf8')).emitters.length === 79, 'partical.xml: 79 emissores');
console.log(`${ok} verificações ok, ${fail} falhas`);
process.exit(fail ? 1 : 0);
