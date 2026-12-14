// Generates an English Markdown copy of every page of the PokeCatch Online guide (EN locale).
import fs from 'node:fs';
import path from 'node:path';
import { SRC, D, clean, render, table, inline, tr, esc, human, pokeName, typeName, fmtWeather, REGION, prose, leftovers, fullById } from './lib.mjs';

const OUT = process.argv[2];
const EX = (n) => JSON.parse(fs.readFileSync(new URL(`./extract/${n}.json`, import.meta.url), 'utf8'));
const SITE = 'https://eeeeeeeedison.github.io/pokecatch-online-guide/en/';
const meta = D('meta.json');

function frontmatter(rel) {
  const src = fs.readFileSync(path.join(SRC, 'docs/en', rel + '.md'), 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---/);
  const desc = fm?.[1].match(/description:\s*(.*)/)?.[1]?.replace(/^['"]|['"]$/g, '');
  const body = src.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/<script[\s\S]*?<\/script>\n?/g, '');
  return { desc, body };
}
function page(rel, title, parts, { components = [] } = {}) {
  const { desc } = frontmatter(rel);
  const out = [`# ${title}\n`, `_Source: ${SITE}${rel === 'index' ? '' : rel} — game data version ${meta.gameVersion} (build ${meta.build}). Offline Markdown copy generated from the site's data files; Chinese-only data translated with the site's own English dictionary._\n`];
  if (desc) out.push(`> ${desc}\n`);
  const notes = [...new Set(components.flatMap((c) => prose(c)))];
  if (notes.length) out.push('## Notes shown on the page\n', notes.map((s) => `- ${s.replace(/\{(\w+)\}/g, '‹$1›')}`).join('\n') + '\n');
  out.push(...parts);
  const file = path.join(OUT, (rel === 'index' ? 'home' : rel) + '.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, out.join('\n'));
  console.log(rel.padEnd(32), (fs.statSync(file).size / 1024).toFixed(0).padStart(6), 'KB');
}
const sec = (title, data, where, level = 2) => render(clean(data), level, where, title);

// ---------------- Home ----------------
{
  const raidsPath = path.join(SRC, 'docs/public/data/daily-raids.json');
  const parts = [];
  if (fs.existsSync(raidsPath)) {
    const raids = JSON.parse(fs.readFileSync(raidsPath, 'utf8'));
    const dates = Object.keys(raids.days || {}).sort().reverse();
    parts.push('## Daily Shiny Raids (archive)\n');
    const rows = dates.map((d) => {
      const day = raids.days[d];
      const r = {};
      r.date = d;
      for (const [k, v] of Object.entries(day)) r[REGION[k] || k] = typeof v === 'number' ? `${pokeName(v)} (#${v})` : inline(clean(v));
      return r;
    });
    parts.push(table(rows, 'raids'));
  }
  const fs2 = D('friend-safari.json');
  const today = Math.floor(Date.UTC(2026, 11, 14) / 86400000);
  const cyc = fs2.cycle;
  parts.push('## Friend Safari (Ch.102) — daily type rotation\n', 'The Friend Safari type follows a fixed 18-day cycle (Paris date). Next 18 days from the date of this copy:\n');
  parts.push(table(Array.from({ length: cyc.length }, (_, o) => {
    const idx = today + o;
    const date = new Date(idx * 86400000).toISOString().slice(0, 10);
    const type = cyc[((idx % cyc.length) + cyc.length) % cyc.length];
    return { date, type: typeName(type), pokemon: fs2.pools[type].length };
  })));
  parts.push('### Pokémon per Friend Safari type\n');
  parts.push(table(Object.entries(fs2.pools).map(([type, list]) => ({
    type: typeName(type),
    pokemon: list.map((e) => `${pokeName(e.id)}${e.conds?.length ? ` (${e.conds.map((c) => ({ day: 'Day', night: 'Night' })[c] || fmtWeather(c)).join(', ')})` : ''}`).join(', ')
  }))));
  const mg = D('mega-guide.json');
  parts.push(sec('Chapter Mega Raid schedule (weather slots)', mg.chapterRaids, 'mega'));
  page('index', 'PokeCatch Online Guide — Home', parts, { components: ['HomeView.vue', 'DailyShinyRaidBanner.vue', 'FriendSafariBanner.vue', 'ChapterRaidSchedule.vue'] });
}

// ---------------- Progression (chapters) ----------------
{
  const ch = D('chapters.json');
  const src = ch.sourceDictEn.map((s, i) => tr(s || ch.sourceDict[i] || '', 'src'));
  const regionFiles = {};
  const intro = [`**Ranking rule:** ${tr(ch.rankingRule)}\n`,
    '**Pool modes:** _Easy_ = regular wild encounters, gifts and shops only, no rare catches. _Full_ ("high-barrier pool on") = also includes rare catches, Linking Cord, casino and trades.\n',
    'Each chapter lists recommended teams for every setup (pool mode · starter · fossil choice). Team members are shown as `Pokémon Lv.N` with how to obtain them. ♥N = buddy priority (set the Pokémon as Buddy in that order).\n'];
  const stLabel = { new: 'New', starter: 'Starter', 'starter-evolved': 'Starter (evolved)', evo: 'Evo', kept: 'Kept' };
  for (const c of ch.chapters) {
    const rm = ch.regionMeta[c.region];
    const lines = (regionFiles[c.region] ||= []);
    lines.push(`\n---\n\n## Ch.${c.chapterNo} — ${c.nameEn} (${c.regionEn})\n`);
    lines.push(`${c.routeSummaryEn} · Level cap ${c.chapterCap}${c.isLeague ? ' · **League**' : ''}${c.isPostLeague ? ' · Post-League' : ''}${c.badgeEn ? ` · ${c.badgeEn} Badge` : ''}\n`);
    // which setups use each pool entry
    const users = {};
    for (const [k, i] of Object.entries(c.branchRef || {})) (users[i] ||= []).push(k);
    c.branchPool.forEach((b, i) => {
      const setups = (users[i] || []).map((k) => {
        const [mode, starter, fossil, second] = k.split(':');
        const fossilName = rm.fossil?.choices?.find((x) => x.item === fossil);
        const sec2 = second && rm.secondStarter?.choices?.find((x) => String(x.monId ?? x.id) === second);
        return `${mode === 'full' ? 'Full' : 'Easy'} · starter ${pokeName(+starter)}${fossil && fossil !== 'none' ? ` · ${fossilName ? pokeName(fossilName.monId) + ' fossil' : fossil}` : ''}${second ? ` · Kanto starter ${sec2 ? pokeName(sec2.monId ?? sec2.id) : pokeName(+second)}` : ''}`;
      });
      lines.push(`### Setup ${i + 1}${setups.length ? `: ${setups.join(' | ')}` : ''}\n`);
      lines.push(`- **Opponent:** ${b.leaderEn || tr(b.leaderZh || '')} (${typeName(b.leaderType)}) — ${(b.enemyTeam || []).map((e) => `${e.nameEn || pokeName(e.id)} Lv.${e.level}`).join(', ')}`);
      lines.push(`- **Weaknesses:** ${(b.weaknesses || []).map((w) => `${typeName(w.type)} (${w.weakCount} weak${w.quadCount ? `, ${w.quadCount} ×4` : ''}, avg ×${w.avgMult})`).join(', ')}`);
      lines.push(`- **Recommended level:** ${b.recommendedLevel} · **Min total EXP:** ${b.minTotalXp?.toLocaleString('en-US')} · **Legal pool:** ${b.legalPoolSize} Pokémon\n`);
      const rows = (b.teams || []).map((t) => {
        const buddy = t.bIdx != null ? ch.buddyPool[t.bIdx] : null;
        return {
          '#': t.displayRank ?? t.rank,
          team: t.ids.map((id, j) => `${pokeName(id)} Lv.${t.levels[j]}${buddy?.r?.[j] ? ` ♥${buddy.r[j]}` : ''}${t.diff?.s?.[j] ? ` [${stLabel[t.diff.s[j]] || t.diff.s[j]}]` : ''} — ${src[t.srcIdx[j]] ?? ''}`).join('<br>'),
          'win %': t.winRate, 'avg turns': t.avgTurns, 'total EXP': t.totalXp?.toLocaleString('en-US'),
          availability: t.isEasyObtain ? 'Anytime' : (t.restrictedTagsEn || []).join(', ') || '—'
        };
      });
      lines.push(table(rows, 'chapters'));
    });
  }
  const order = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos'];
  const parts = [...intro, '## Regions\n', ...order.map((r) => `- [${REGION[r]}](progression-teams/${r}.md)`), ''];
  parts.push('## Region setups and League summaries\n');
  for (const r of order) {
    const rm = ch.regionMeta[r];
    parts.push(`### ${REGION[r]}\n`);
    parts.push(`- **Starters:** ${rm.starters.map((s) => pokeName(s.id)).join(', ')}`);
    if (rm.fossil) parts.push(`- **Fossil:** Ch.${rm.fossil.chapterNo} ${tr(rm.fossil.locationZh)} — ${rm.fossil.choices.map((x) => `${tr(x.itemZh)} → ${pokeName(x.monId)} / ${pokeName(x.finalId)}`).join(' or ')}${rm.fossil.reviveChapterNo ? ` (revive at Ch.${rm.fossil.reviveChapterNo} ${tr(rm.fossil.reviveLocationZh)})` : ''}`);
    if (rm.secondStarter) parts.push(`- **Second starter:** Ch.${rm.secondStarter.chapterNo} ${tr(rm.secondStarter.locationZh)} — ${rm.secondStarter.choices.map((x) => pokeName(x.monId ?? x.id)).join(', ')}`);
    parts.push('');
    parts.push(table(Object.entries(rm.branchSummary).map(([k, v]) => ({ setup: k, ...clean(v), leagueTop1Names: (v.leagueTop1Names || []).map((n) => tr(n)).join(' / ') })), 'chapters'));
  }
  page('guide/progression-teams', 'Progression Teams (all 102 chapters)', parts, { components: ['ChapterProgressionExplorer.vue'] });
  for (const r of order) {
    const file = path.join(OUT, 'guide/progression-teams', `${r}.md`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `# Progression Teams — ${REGION[r]}\n\n[← Back](../progression-teams.md)\n\n${intro.join('\n')}\n${regionFiles[r].join('\n')}`);
    console.log(`  progression ${r}`.padEnd(32), (fs.statSync(file).size / 1024).toFixed(0).padStart(6), 'KB');
  }
}

// ---------------- Generic data pages ----------------
const snow = D('snowball.json');
page('guide/legendary-route', 'Zero-to-All Legendary Route', [sec('Rules', snow.rules, 'snow'), sec('Starters', snow.starters, 'snow'), sec('Main steps', snow.mainSteps, 'snow'), sec('Elite prerequisites', snow.elitePrereqs, 'snow'), sec('Special steps', snow.specialSteps, 'snow'), sec('Plans', snow.plans, 'snow')], { components: ['LegendaryRouteView.vue', 'SnowballRouteTracker.vue'] });

page('guide/bloc-boss', 'Pokéblock Boss', [sec('Data', D('bloc-boss.json'), 'bloc')], { components: ['BlocBossView.vue'] });

{
  const u = D('underground-full.json');
  const parts = [];
  for (const k of Object.keys(u).filter((k) => k !== 'themes')) if (typeof u[k] === 'object') parts.push(sec(human(k), u[k], 'ug'));
  parts.push('## Themes\n');
  for (const th of u.themes) parts.push(render(clean(th), 3, 'ug', tr(th.nameEn || th.labelEn || th.nameZh || th.key || '')));
  const b = D('underground-daily-batches.json');
  parts.push(sec('Daily expedition batches', b, 'ugb'), sec('Daily loadouts', D('underground-daily-loadouts.json'), 'ugl'));
  page('guide/underground', 'Underground', parts, { components: ['UndergroundGuideView.vue', 'UndergroundDailyBatches.vue'] });
}
page('guide/candy-factory', 'Candy Factory', [sec('Data', D('candy-core.json'), 'candy')], { components: ['CandyFactoryView.vue'] });
page('guide/world-boss', 'World Boss', [sec('Data', D('world-boss.json'), 'wb')], { components: ['WorldBossView.vue'] });
page('guide/farming', 'AFK Farming', [sec('Data', D('farming.json'), 'farm')], { components: ['FarmingGuideView.vue'] });
{
  const g = D('growth-route.json');
  page('guide/growth-route', 'Growth Route', Object.entries(g).filter(([, v]) => v && typeof v === 'object').map(([k, v]) => sec(human(k), v, 'growth')), { components: ['GrowthRouteView.vue'] });
}
{
  const p2 = D('priority-2d.json');
  const ma = D('marginal-axis.json');
  for (const [rel, title, sys] of [['guide/rank-priority', 'Rank Priority', 'rank'], ['guide/shiny-priority', 'Shiny Priority', 'shiny'], ['guide/taste-priority', 'Taste Priority', 'taste']]) {
    const sysData = p2.systems[sys] ?? p2.systems;
    const gs = Object.entries(ma.groups || {}).filter(([k]) => k === `start/${sys}` || (sys === 'rank' && k.startsWith('rank/')));
    page(rel, title, [sec('Model', p2.model, 'p2'), sec(`${title} — ranking`, sysData, 'p2'), ...gs.map(([k, g]) => sec(`${title} — marginal gains per Pokémon (${k === `start/${sys}` ? 'from scratch' : k.replace('rank/r', 'Rank ') + ' → next'})`, g, 'ma')), sec('Method', { method: ma.method, coverage: ma.coverage, scenarios: ma.scenarios, samplesPerPolicy: ma.samplesPerPolicy, maxima: ma.maxima, weeklyBaseline: ma.weeklyBaseline }, 'ma')], { components: ['PriorityMatrixView.vue'] });
  }
}
page('guide/shiny-rank-priority', 'Shiny & Rank Priority', [sec('Data', D('priority.json'), 'prio')], { components: ['PriorityGuideView.vue'] });
{
  const tt = D('type-tiers.json');
  const { pokemon, types, ...rest } = tt;
  page('guide/type-tier-list', 'Type Tier List', [sec('Settings', rest, 'tt'), sec('Types', types, 'tt'), sec('Pokémon', pokemon, 'tt')], { components: ['TypeTierListView.vue'] });
}
{
  const c = EX('CasinoGuideView');
  page('reference/casino', 'Game Corner (Casino)', [sec('Data', D('casino.json'), 'casino'), sec('Slot multipliers', c.MULTS, 'casino'), sec('Speed tiers', c.SPEED_MAP, 'casino')], { components: ['CasinoGuideView.vue'] });
}
{
  const m = EX('MegaGuideView');
  const mg = D('mega-guide.json');
  page('reference/mega', 'Mega Evolution', [sec('How to unlock', m.UNLOCK_STEPS, 'mega'), sec('Mode rules', m.MODE_RULES, 'mega'), sec('Overview', { counts: mg.counts, mechanics: mg.mechanics }, 'mega'), sec('Mega Stones', mg.stones, 'mega'), sec('Multi-stone routes', mg.multiStoneRoutes, 'mega'), sec('Chapter Mega Raids', mg.chapterRaids, 'mega'), sec('Legendary Mega Raids', mg.legendRaids, 'mega'), sec('Forms', mg.forms, 'mega'), sec('Collection', mg.collection, 'mega'), sec('Rank table', m.RANK_ROWS, 'mega'), sec('Legend tiers', m.LEGEND_TIERS, 'mega')], { components: ['MegaGuideView.vue'] });
}

// ---------------- Pokédex ----------------
{
  const list = D('pokedex-full.json').list;
  const cat = EX('PokedexView').CAT_LABEL_EN || {};
  const parts = ['## Summary table\n'];
  parts.push(table(list.map((p) => ({
    '#': p.num, name: p.nameEn, region: REGION[p.region] || p.region, category: cat[p.cat] || p.cat, rarity: p.rarity,
    types: (p.typesEn || p.types.map(typeName)).join(' / '), HP: p.stats?.hp, Atk: p.stats?.atk, Def: p.stats?.def, SpA: p.stats?.spa, SpD: p.stats?.spd, Spe: p.stats?.spe, BST: p.bst,
    'catch %': p.catchPct, obtain: p.catchKind
  })), 'dex'));
  parts.push('## Entries\n');
  for (const p of list) {
    parts.push(`### #${p.num} ${p.nameEn}${p.id !== p.num ? ` (id ${p.id})` : ''}\n`);
    const l = [`- **Types:** ${(p.typesEn || p.types.map(typeName)).join(' / ')} · **Region:** ${REGION[p.region] || p.region} · **Category:** ${cat[p.cat] || p.cat} · **Rarity:** ${p.rarity}`,
      `- **Stats:** HP ${p.stats.hp} / Atk ${p.stats.atk} / Def ${p.stats.def} / SpA ${p.stats.spa} / SpD ${p.stats.spd} / Spe ${p.stats.spe} (BST ${p.bst}) · Base EXP ${p.baseExp} · Capture rate ${p.captureRate} (${p.catchPct}%)`];
    if (p.evoFrom) l.push(`- **Evolves from:** ${inline(clean(p.evoFrom))}`);
    if (p.evoTo?.length) l.push(`- **Evolves to:** ${p.evoTo.map((e) => `${e.nameEn} (${e.condEn || tr(e.cond || '')})`).join(', ')}`);
    if (p.habitatsEn?.length) l.push(`- **Where to find:** ${p.habitatsEn.join('; ')}`);
    if (p.topMoves?.length) l.push(`- **Top moves:** ${p.topMoves.map((m) => `${m.nameEn} (${m.typeEn}, ${m.power}, Lv.${m.lv})`).join(', ')}`);
    if (p.formNoteEn) l.push(`- **Form note:** ${p.formNoteEn}`);
    if (p.legendInfo) l.push(`- **Legendary info:** ${inline(clean(p.legendInfo), 'dex')}`);
    const extra = Object.fromEntries(Object.entries(p).filter(([k]) => !['id', 'num', 'nameZh', 'nameEn', 'region', 'cat', 'rarity', 'types', 'typesZh', 'typesEn', 'stats', 'bst', 'baseExp', 'captureRate', 'catchPct', 'catchKind', 'evoFrom', 'evoTo', 'habitats', 'habitatsEn', 'legendInfo', 'formNote', 'formNoteEn', 'topMoves'].includes(k)));
    for (const [k, v] of Object.entries(clean(extra))) if (v !== null && v !== undefined && !(Array.isArray(v) && !v.length)) l.push(`- **${human(k)}:** ${inline(v, 'dex')}`);
    parts.push(l.join('\n') + '\n');
  }
  page('reference/pokedex', 'Pokédex', parts, { components: ['PokedexView.vue', 'PokedexGameGrid.vue', 'QuickDexModal.vue'] });
}

// ---------------- Secrets ----------------
{
  const { CATEGORIES, SECRETS, BRAILLE_MAP } = EX('SecretsGuideView');
  const parts = [];
  for (const c of CATEGORIES) {
    parts.push(`## ${c.titleEn}\n`);
    for (const s of SECRETS.filter((x) => x.category === c.key)) {
      parts.push(`### ${s.titleEn}\n`);
      const l = [`- **Region:** ${s.regionEn} · **Location:** ${s.locationEn}`];
      if (s.statusTag) l.push(`- **Status:** ${s.statusTag.labelEn}`);
      if (s.cipherText) l.push(`- **Cipher (${s.cipherTypeEn || ''}):** \`${s.cipherText}\` → ${s.cipherMeaningEn || ''}`);
      l.push(`- **Prerequisite:** ${s.prereqEn}`);
      if (s.pokemonIds?.length) l.push(`- **Pokémon:** ${s.pokemonIds.map((id) => pokeName(id)).join(', ')}`);
      parts.push(l.join('\n') + '\n', '**Method:**\n', s.methodEn.map((m, i) => `${i + 1}. ${m}`).join('\n') + '\n');
      if (s.noteEn) parts.push(`> ${s.noteEn}\n`);
      if (s.link) parts.push(`Link: [${s.linkLabelEn || s.link}](${s.link.startsWith('/') ? '..' + s.link.replace(/\?.*$/, '') + '.md' : s.link})\n`);
    }
  }
  parts.push('## Braille alphabet\n', table(BRAILLE_MAP.map((b) => ({ letter: b.ch, braille: b.br }))));
  page('reference/secrets', 'Secrets & Puzzles', parts, { components: ['SecretsGuideView.vue'] });
}

// ---------------- Honey Tree (static text + data) ----------------
{
  const h = D('honey-tree.json');
  const { body } = frontmatter('reference/honey-tree');
  const sched = h.days.map((loc, i) => {
    const L = h.locations[loc];
    return { date: new Date((h.firstDay + i) * 86400000).toISOString().slice(0, 10), location: `Ch.${L.chapter} ${L.en}`, burmy: pokeName(L.cloak) };
  });
  const pool = table(h.pool.map((p) => ({ pokemon: pokeName(p.id), 'share of Honey Tree pool': `${p.percent}%`, 'share of area encounters': `${(p.percent * h.share).toFixed(2)}%` })));
  const locs = table(h.locations.map((L, i) => ({ '#': i, chapter: L.chapter, location: L.en, 'Burmy cloak': pokeName(L.cloak) })));
  const filled = body.replace(/^# .*\n/, '').replace('<HoneyTreeSchedule />', `### Locations\n\n${locs}\n### Daily schedule (Paris date)\n\n${table(sched)}`).replace('<HoneyTreePool />', pool);
  page('reference/honey-tree', 'Honey Tree', [filled], { components: ['HoneyTreeSchedule.vue', 'HoneyTreePool.vue'] });
}

// ---------------- Static Markdown pages ----------------
for (const [rel, title] of [['reference/evolutions', 'Evolutions & Special Forms'], ['reference/legendary-obtaining', 'Legendary & Mythical Obtaining Guide']]) {
  const { body } = frontmatter(rel);
  page(rel, title, [body.replace(/^# .*\n/, '').replace(/<TableQuickFilter[^>]*\/>\n?/g, '')]);
}

fs.writeFileSync(new URL('./leftovers-pages.json', import.meta.url), JSON.stringify([...leftovers.entries()], null, 1));
console.log('leftovers', leftovers.size);
