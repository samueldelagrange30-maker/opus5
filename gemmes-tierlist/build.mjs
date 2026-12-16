// Copy of the PokéCatch gem tier list (gemmes-pokecatch-tierlist.fabledavocet7.chatgpt.site).
//   node gemmes-tierlist/build.mjs [--fetch]
// --fetch downloads the list and the site's Pokédex again into raw/ (kept as they are if the site is down),
// then the French Markdown pages are rewritten from raw/. Only the JSON is read; the site's code is never run.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const out = path.dirname(fileURLToPath(import.meta.url)); const dir = path.join(out, 'raw');
export const SITE = 'https://gemmes-pokecatch-tierlist.fabledavocet7.chatgpt.site';
export const LIST = 'f7a4d579ce59b2d2bfb597a335fb411b';
if (process.argv.includes('--fetch')) {
  for (const [file, url] of [['room.json', `/api/rooms/${LIST}?tableaux=1`], ['dex.json', '/dex.json'], ['dex-en.json', '/dex-en.json'], ['weight-data.json', '/weight-data.json']]) {
    try {
      const body = execFileSync('curl', ['-sSfL', '-m', '60', '-H', 'Accept: application/json', SITE + url], { maxBuffer: 64 << 20 }).toString();
      const json = JSON.parse(body);
      if (file === 'room.json' && !Array.isArray(json.placements)) throw new Error('no placements');
      if (file === 'dex.json' && !Array.isArray(json)) throw new Error('not a list');
      const old = fs.existsSync(path.join(dir, file)) ? fs.readFileSync(path.join(dir, file), 'utf8') : '';
      if (old === body) continue;
      fs.writeFileSync(path.join(dir, file), body);
      // the date shown in the pages only moves when the site's data does
      fs.writeFileSync(path.join(dir, 'date.txt'), new Date().toISOString().slice(0, 10) + '\n');
    } catch (e) { console.warn(`gemmes: ${file} not updated (${e.message.split('\n')[0]})`); }
  }
}
const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const room = J('room.json'), dex = J('dex.json'), en = J('dex-en.json'), data = J('weight-data.json');
const types = [[4,'poison','Poison'],[13,'electric','Électrik'],[7,'bug','Insecte'],[18,'fairy','Fée'],[9,'steel','Acier'],[14,'psychic','Psy'],[8,'ghost','Spectre'],[11,'water','Eau'],[5,'ground','Sol'],[17,'dark','Ténèbres'],[2,'fighting','Combat'],[3,'flying','Vol'],[12,'grass','Plante'],[16,'dragon','Dragon'],[10,'fire','Feu'],[15,'ice','Glace'],[1,'normal','Normal'],[6,'rock','Roche']];
const typeFr = new Map(types.map(([, k, n]) => [k, n])); const slotFr = new Map(types.map(([id,, n]) => [id, n]));
const rarities = [['legendary','Légendaire'],['mega','Méga'],['rare','Rare'],['uncommon','Peu commune'],['common','Commune']];
const acts = [['boss','Boss'],['underground','Souterrain'],['tower','Tour']];
const regions = ['Kanto','Johto','Hoenn','Sinnoh','Unys','Kalos','Alola','Galar','Paldea'];
const pokemon = dex.filter((r) => Array.isArray(r[5])).map(([id, french, slug, generation, slots, stats, finalEvolution, gemRarity, , baseId, legendary]) =>
  ({ id, name: french, en: en[id] ?? slug, generation, slots, stats, finalEvolution, gemRarity, baseId, legendary }));
const byId = new Map(pokemon.map((p) => [p.id, p]));
const maxGen = room.maximumGeneration; const pool = pokemon.filter((p) => p.generation <= maxGen);
const tps = (p) => p.slots.map((s) => slotFr.get(s)).join('/');
const src = `${SITE}/?lang=fr&liste=${LIST}&rarete=`;
const order = ['rare', 'legendary', 'mega', 'uncommon', 'common'];
const today = fs.readFileSync(path.join(dir, 'date.txt'), 'utf8').trim();
fs.mkdirSync(out, { recursive: true });
const files = [];
order.forEach((r, ri) => {
  const rn = rarities.find(([k]) => k === r)[1];
  const L = []; const o = (s = '') => L.push(s);
  o(`# Tier list des gemmes · ${rn}`); o();
  o(`Source : [${room.title}](${src}${r}) (liste en lecture seule, générations 1 à ${maxGen}). Données du ${today}.`); o();
  o('Chaque case = le Pokémon que la liste classe à ce rang pour cette gemme.'); o();
  for (const [a, an] of acts) {
    const pl = room.placements.filter((p) => p.rarity === r && p.activity === a);
    o(`## ${an}`); o();
    o(`Pondération des stats (PV, Atq, Déf, Atq. Spé., Déf. Spé., Vit) : ${room.weights[a].join(', ')}`); o();
    o('| Gemme | S | A | B | C |'); o('|---|---|---|---|---|');
    for (const [, k, n] of types) {
      const cell = (t) => { const p = pl.find((x) => x.type === k && x.tier === t); return p ? byId.get(p.id).name : ''; };
      o(`| ${n} | ${['S', 'A', 'B', 'C'].map(cell).join(' | ')} |`);
    }
    o();
  }
  const list = pool.filter((p) => p.gemRarity === r).map((p) => ({ p, tot: p.stats.reduce((x, y) => x + y, 0) })).sort((x, y) => y.tot - x.tot);
  o(`## Tous les Pokémon de rareté ${rn} (${list.length})`); o();
  o('Stats de base du site, triées par total. « Classements » = rangs que leur donne la liste ci-dessus.'); o();
  o('| # | Pokémon | Types | Région | Évol. finale | PV | Atq | Déf | Atq. Spé. | Déf. Spé. | Vit | Total | Classements |'); o('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  list.forEach(({ p, tot }, i) => {
    const notes = acts.map(([a, an]) => { const n = room.placements.filter((x) => x.id === p.id && x.rarity === r && x.activity === a).map((x) => typeFr.get(x.type) + ' ' + x.tier); return n.length ? an + ' : ' + n.join(', ') : ''; }).filter(Boolean).join(' ; ');
    o(`| ${i + 1} | ${p.name} | ${tps(p)} | ${regions[p.generation - 1]} | ${p.finalEvolution ? 'oui' : 'non'} | ${p.stats.join(' | ')} | ${tot} | ${notes} |`);
  });
  o();
  const name = `${ri + 1}-${r}.md`; fs.writeFileSync(path.join(out, name), L.join('\n')); files.push([name, rn, list.length]);
});
const md = []; const w = (s = '') => md.push(s);
w('# Tier list des gemmes PokéCatch (copie)'); w();
w(`Copie de la liste « ${room.title} » : ${src}rare`); w();
w(`Données du ${today}. ${room.placements.length} classements, Pokédex de ${pool.length} Pokémon (générations 1 à ${maxGen}).`); w();
w('Le site sert à choisir dans quels Pokémon investir ses **gemmes** et ses **opales**. Pour chaque rareté de Pokémon et chaque contenu (Boss, Souterrain, Tour), la liste place un Pokémon par rang S, A, B, C pour chacune des 18 gemmes de type.'); w();
w('## Pages'); w(); for (const [n, rn, c] of files) w(`- [${rn}](${n}) : ${c} Pokémon`); w();
w('## Données brutes (`raw/`)'); w();
w('- `room.json` : la liste (rangs et pondérations des stats).');
w('- `dex.json`, `dex-en.json` : le Pokédex du site (noms, types, stats, rareté de gemme).');
w(`- \`weight-data.json\` : table des types et attaques de ${Object.keys(data.profiles).length} Pokémon.`);
w('- Les notes sur 100 que le site affiche sont calculées en direct par le script du site à partir de ces données ; elles ne sont pas dans ces pages.');
fs.writeFileSync(path.join(out, 'README.md'), md.join('\n') + '\n');
console.log('gemmes-tierlist:', files.map(([n, , c]) => `${n} (${c})`).join(', '));
