// Builds the compact data set embedded in the add-on, from the guide's raw data
// (../../pokecatch-online-guide/raw-data) and PokeAPI's French names (./fr/*.csv).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.resolve(HERE, '../../pokecatch-online-guide/raw-data');
const SCRIPTS = path.resolve(HERE, '../../pokecatch-online-guide/scripts');
process.env.SRC ||= '/home/user/eeeeeeeedison/pokecatch-online-guide';
const R = (f) => JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8'));
// translation helpers from the guide converter (zh -> en)
const { tr } = await import(path.join(SCRIPTS, 'lib.mjs'));

// ---------- French names (PokeAPI CSV) ----------
function csv(name) {
  const lines = fs.readFileSync(path.join(HERE, 'fr', name + '.csv'), 'utf8').trim().split('\n').slice(1);
  return lines.map((l) => {
    const out = []; let cur = ''; let q = false;
    for (const c of l) {
      if (c === '"') q = !q; else if (c === ',' && !q) { out.push(cur); cur = ''; } else cur += c;
    }
    out.push(cur);
    return out;
  });
}
const frSpecies = new Map(csv('pokemon_species_names').filter((r) => r[1] === '5').map((r) => [Number(r[0]), r[2]]));
const moveRows = csv('move_names');
const moveEn = new Map(moveRows.filter((r) => r[1] === '9').map((r) => [r[0], r[2]]));
const moveFrById = new Map(moveRows.filter((r) => r[1] === '5').map((r) => [r[0], r[2]]));
const moveFr = new Map([...moveEn].map(([id, en]) => [en.toLowerCase(), moveFrById.get(id)]).filter(([, fr]) => fr));
const typeFr = { normal: 'Normal', fire: 'Feu', water: 'Eau', grass: 'Plante', electric: 'Électrik', ice: 'Glace', fighting: 'Combat', poison: 'Poison', ground: 'Sol', flying: 'Vol', psychic: 'Psy', bug: 'Insecte', rock: 'Roche', ghost: 'Spectre', dragon: 'Dragon', dark: 'Ténèbres', steel: 'Acier', fairy: 'Fée' };

// ---------- Pokémon table ----------
const index = R('pokemon-index.json');
const dexList = R('pokedex-full.json').list;
const dexById = new Map(dexList.map((p) => [p.id, p]));
const FORM_FR = {
  'Attack Forme': 'Forme Attaque', 'Defense Forme': 'Forme Défense', 'Speed Forme': 'Forme Vitesse', 'Origin Forme': 'Forme Originelle',
  'Therian Forme': 'Forme Totémique', 'Sky Forme': 'Forme Céleste', 'Pirouette Forme': 'Forme Danse', 'Douse Drive': 'Module Aqua',
  'Shock Drive': 'Module Choc', 'Burn Drive': 'Module Pyro', 'Chill Drive': 'Module Cryo', Unbound: 'Déchaîné', 'Hoopa Unbound': 'Déchaîné',
  'Zen Mode': 'Mode Transe', 'Blade Forme': 'Forme Assaut', 'Sunny Form': 'Forme Solaire', 'Rainy Form': 'Forme Eau de Pluie', 'Snowy Form': 'Forme Blizzard'
};
const frForm = (s) => s.replace(/\(([^)]+)\)/, (m, f) => FORM_FR[f] || m).replace(/ Unbound$/, ' Déchaîné');
function frName(p) {
  const base = frSpecies.get(p.num) || p.baseNameEn || p.nameEn;
  const en = p.nameEn || '';
  if (/^Mega /.test(en)) return `Méga-${base}${en.match(/ ([XY])$/)?.[0] || ''}`;
  if (/^Primal /.test(en)) return `Primo-${base}`;
  const baseEn = p.baseNameEn || '';
  if (p.id !== p.num && baseEn && en.includes(baseEn)) {
    const fr = en.replace(baseEn, base);
    return frForm(fr).replace(/^Black (.+)$/, '$1 Noir').replace(/^White (.+)$/, '$1 Blanc');
  }
  if (p.formEn && p.id !== p.num) return `${base} ${FORM_FR[p.formEn] || `(${p.formEn})`}`;
  return base;
}
const poke = {}; // id -> [fr, en, types[]]
for (const p of Object.values(index)) poke[p.id] = [frName(p), p.nameEn.replace(/Méga/g, 'Mega'), p.types];
for (const p of dexList) if (!poke[p.id]) poke[p.id] = [frName({ ...p, baseNameEn: p.nameEn }), p.nameEn, p.types];

// ---------- Challenge buckets ----------
const isMega = (id) => /^Mega |^Primal /.test(poke[id]?.[1] || '');
const isLegend = (id) => { const e = index[String(id)]; return Boolean(e?.legendary || e?.mythical); };
function candidates(bucket) {
  const out = [];
  const add = (ids, builds, c) => out.push({
    ids, b: (builds || []).map((m) => tr(m.lbl || 'R0')), win: c.winRate, ko: c.avgKo, turns: c.avgTurns,
    cost: tr(c.costSummary || c.tierLabel || ''), score: c.costScore ?? 0
  });
  for (const t of bucket.top10 || []) add(t.ids, t.monBuilds, t);
  for (const s of bucket.squads || []) for (const v of s.variants) add(s.ids, v.monBuilds, v);
  return out;
}
function pick(bucket) {
  if (!bucket?.top10?.length) return null;
  const c = candidates(bucket);
  const best = (arr, f = (a, b) => b.win - a.win || a.score - b.score) => [...arr].sort(f)[0];
  const cheap = (arr) => [...arr].sort((a, b) => a.score - b.score || b.win - a.win)[0];
  const picks = [
    ['best', best(c)],
    ['cheap80', cheap(c.filter((x) => x.win >= 80))],
    ['cheap50', cheap(c.filter((x) => x.win >= 50))],
    ['noMega', best(c.filter((x) => !x.ids.some(isMega)))],
    ['noLegend', best(c.filter((x) => !x.ids.some(isLegend)))],
    ['noMegaNoLegend', best(c.filter((x) => !x.ids.some(isLegend) && !x.ids.some(isMega)))],
    ['cheapest', cheap(c)]
  ];
  const seen = new Set();
  const teams = [];
  for (const [tag, t] of picks) {
    if (!t) continue;
    const key = t.ids.join(',') + '|' + t.b.join(',');
    if (seen.has(key)) { teams.find((x) => x.k === key).tags.push(tag); continue; }
    seen.add(key);
    teams.push({ k: key, tags: [tag], ids: t.ids, b: t.b, win: t.win, ko: +(+t.ko).toFixed(2), turns: +(+t.turns).toFixed(1), cost: t.cost });
  }
  teams.forEach((t) => delete t.k);
  // all tested variants (win >= 10%), for teams built from the player's own Pokémon:
  // sq = distinct squads, all = [squad, win, cost, ...one label per member]
  const sq = []; const sqKey = new Map(); const all = []; const seenAll = new Set();
  for (const x of [...c].sort((a, b) => b.win - a.win || a.score - b.score)) {
    if (x.win < 10) continue;
    const key = x.ids.join(',') + '|' + x.b.join(',');
    if (seenAll.has(key)) continue;
    seenAll.add(key);
    const k = x.ids.join(',');
    if (!sqKey.has(k)) { sqKey.set(k, sq.length); sq.push(x.ids); }
    all.push([sqKey.get(k), x.win, tab(COSTS, x.cost), ...x.b.map((l) => tab(LABELS, l))]);
  }
  return { sq, all, hp: bucket.bossHp ?? null, min: tr(bucket.minCostSummary || bucket.minTierLabel || ''), n: c.length, teams };
}

const LABELS = []; const COSTS = [];
const tabIdx = new Map();
function tab(arr, v) { const k = (arr === LABELS ? 'L' : 'C') + v; if (!tabIdx.has(k)) { tabIdx.set(k, arr.length); arr.push(v); } return tabIdx.get(k); }
const lc = R('legend-challenges.json');
const bosses = lc.bosses.map((b) => ({
  id: b.foeId, region: b.region, weather: b.weather, when: b.when, kind: b.kind,
  noElite: b.hasElite ? null : (b.noEliteReason?.includes('卡带') ? 'genesect' : 'deoxys'),
  d: Object.fromEntries([['0', pick(b.normal)], ...['1', '2', '3', '4', '5'].map((k) => [k, pick(b.elites?.[k])])].filter(([, v]) => v))
}));
const leagues = R('league-challenges.json').leagues.map((l) => ({
  region: l.region, battles: l.battleCount,
  members: l.members.map((m) => ({ name: tr(m.leader), type: m.type, champion: m.champion })),
  d: Object.fromEntries(['1', '2', '3', '4', '5'].map((k) => [k, pick(l.elites?.[k])]).filter(([, v]) => v))
}));
const megaRaids = R('mega-raid-challenges.json').bosses.sort((a, b) => a.rotationOrder - b.rotationOrder).map((r) => ({
  id: r.foeId, base: r.baseId, order: r.rotationOrder, zone: r.zoneEn, weather: r.weather, burst: tr(r.burstZh),
  d: Object.fromEntries(['1', '2', '3', '4', '5'].map((k) => [k, pick(r.elites?.[k])]).filter(([, v]) => v))
}));
const chapterRaids = R('chapter-mega-raids.json').bosses.map((r) => ({
  id: r.foeId, base: r.baseId, ch: r.chapterNum, zone: r.zoneEn, weather: r.weather, stone: r.stoneEn, drop: r.dropRate, shinyOnly: r.shinyOnly, trainer: r.trainerEn,
  d: Object.fromEntries(['normal', 'shiny'].map((k) => [k, pick(r.encounters?.[k])]).filter(([, v]) => v))
}));

// ---------- Progression (rank-1 team for every setup of every chapter) ----------
const ch = R('chapters.json');
const src = ch.sourceDictEn.map((s, i) => tr(s || ch.sourceDict[i] || ''));
const usedSrc = new Map();
const srcIdx = (i) => { if (!usedSrc.has(i)) usedSrc.set(i, usedSrc.size); return usedSrc.get(i); };
const regionMeta = Object.fromEntries(Object.entries(ch.regionMeta).map(([r, m]) => [r, {
  starters: m.starters.map((s) => s.id),
  fossil: m.fossil ? { ch: m.fossil.chapterNo, choices: m.fossil.choices.map((x) => ({ item: x.item, mon: x.monId })) } : null,
  second: m.secondStarter ? { ch: m.secondStarter.chapterNo, choices: m.secondStarter.choices.map((x) => x.monId ?? x.id) } : null
}]));
const chapters = ch.chapters.map((c) => ({
  no: c.chapterNo, region: c.region, name: c.nameEn, route: c.routeSummaryEn, cap: c.chapterCap, league: c.isLeague,
  ref: c.branchRef,
  pool: c.branchPool.map((b) => ({
    leader: b.leaderEn || tr(b.leaderZh || ''), type: b.leaderType,
    enemy: (b.enemyTeam || []).map((e) => [e.id, e.level]),
    weak: (b.weaknesses || []).map((w) => w.type),
    teams: (b.teams || []).slice(0, 3).map((t) => ({
      ids: t.ids, lv: t.levels, src: t.srcIdx.map(srcIdx), win: t.winRate, xp: t.totalXp, easy: !!t.isEasyObtain, tags: t.restrictedTagsEn || []
    }))
  }))
}));
const srcList = [...usedSrc.keys()].map((i) => src[i]);

// ---------- Pokédex ----------
const dex = dexList.map((p) => ({
  id: p.id, num: p.num, region: p.region, cat: p.cat, st: [p.stats.hp, p.stats.atk, p.stats.def, p.stats.spa, p.stats.spd, p.stats.spe], catch: p.catchPct,
  where: p.habitatsEn || [], evo: (p.evoTo || []).map((e) => [e.id, e.condEn || tr(e.cond || '')]),
  from: p.evoFrom ? [p.evoFrom.id, p.evoFrom.condEn || tr(p.evoFrom.cond || '')] : null,
  moves: (p.topMoves || []).map((m) => [moveFr.get((m.nameEn || '').toLowerCase()) || m.nameEn, m.type, m.power]),
  legend: p.legendInfo ? tr([p.legendInfo.place, p.legendInfo.cond].filter(Boolean).join(' · ')) : null,
  taste: p.tasteRec ? tr(p.tasteRec.main || '') : null
}));

// ---------- Daily ----------
const honey = R('honey-tree.json');
const safari = R('friend-safari.json');
const raids = R('daily-raids.json');
const daily = {
  honey: { first: honey.firstDay, days: honey.days, locations: honey.locations.map((l) => [l.chapter, l.en, l.cloak]), pool: honey.pool.map((p) => [p.id, p.percent]) },
  safari: { cycle: safari.cycle, pools: Object.fromEntries(Object.entries(safari.pools).map(([t, l]) => [t, l.map((e) => (e.conds?.length ? [e.id, e.conds] : [e.id]))])) },
  raids: Object.fromEntries(Object.keys(raids.days).sort().reverse().slice(0, 30).map((d) => [d, raids.days[d]]))
};

const data = {
  version: lc.gameVersion, generated: lc.generatedAt, typeFr, poke, bosses, leagues, megaRaids, chapterRaids,
  regionMeta, chapters, src: srcList, dex, daily, labels: LABELS, costs: COSTS,
  // mega / primal forms -> base Pokémon (they need the base Pokémon plus its Mega Stone)
  megaBase: Object.fromEntries(Object.values(index).filter((p) => /^(Mega|Primal) /.test(p.nameEn)).map((p) => [p.id, p.num]))
};
const out = path.join(HERE, '..', 'dist', 'data.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data));
const kb = (o) => (JSON.stringify(o).length / 1024).toFixed(0) + ' KB';
console.log('data.json', kb(data), { poke: kb(poke), bosses: kb(bosses), leagues: kb(leagues), megaRaids: kb(megaRaids), chapterRaids: kb(chapterRaids), chapters: kb(chapters), src: kb(srcList), dex: kb(dex), daily: kb(daily) });
