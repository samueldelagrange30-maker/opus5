// Converts the pokecatch-online-guide "Elite Challenges" data into English Markdown,
// reusing the site's own translation rules (i18n.ts / domainI18n.ts / LegendaryChallengesView.vue).
import fs from 'node:fs';
import path from 'node:path';

const [, , SRC, OUT] = process.argv;
const D = (f) => JSON.parse(fs.readFileSync(path.join(SRC, 'docs/.vitepress/data', f), 'utf8'));
const legend = D('legend-challenges.json');
const league = D('league-challenges.json');
const mega = D('mega-raid-challenges.json');
const chapter = D('chapter-mega-raids.json');
const pokedex = D('pokemon-index.json');
const meta = D('meta.json');
const enDict = D('en-dict.json');
const termMap = enDict.terms || {};
const moveMap = enDict.moves || {};

// ---------- translation helpers (ported from the site) ----------
const isMega = (id) => Boolean(pokedex[String(id)]?.mega);
function pokeName(id, fallbackZh) {
  const e = pokedex[String(id)];
  const en = e?.nameEn || fallbackZh || e?.nameZh || `#${id}`;
  return isMega(id) ? en.replace(/Méga/g, 'Mega') : en;
}
const TYPE_EN = { normal: 'Normal', fire: 'Fire', water: 'Water', grass: 'Grass', electric: 'Electric', ice: 'Ice', fighting: 'Fighting', poison: 'Poison', ground: 'Ground', flying: 'Flying', psychic: 'Psychic', bug: 'Bug', rock: 'Rock', ghost: 'Ghost', dragon: 'Dragon', dark: 'Dark', steel: 'Steel', fairy: 'Fairy' };
const typeName = (k) => meta.types?.[k]?.en || TYPE_EN[k] || k;
const REGION = { kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: 'Unova', kalos: 'Kalos' };
const WEATHER = { clear: 'Clear', sun: 'Sunny', rain: 'Rain', storm: 'Storm', snow: 'Snow', blizzard: 'Blizzard', sand: 'Sandstorm', fog: 'Fog', breeze: 'Breeze', gale: 'Gale', ash: 'Volcanic Ash' };
function formatWeather(w) {
  if (w === null) return 'Any Weather';
  if (!w) return 'Clear';
  if (WEATHER[w]) return WEATHER[w];
  const m = w.match(/^([a-z]+)(\(.*\))$/i);
  if (m && WEATHER[m[1].toLowerCase()]) return WEATHER[m[1].toLowerCase()] + m[2].replace('(动态)', ' (Dynamic)');
  return w;
}
const WHEN = { 全天: 'All day', day: 'Day', 白天: 'Day', night: 'Night', 夜晚: 'Night' };
const trTerm = (zh) => termMap[zh] || zh;
const trMove = (zh) => moveMap[zh] || termMap[zh] || zh;
function trCost(s) {
  if (!s) return '-';
  return s
    .replace('全员裸面板 R0', 'All Bare R0')
    .replace('裸面板 R0', 'Bare R0')
    .replace('单味+20% R0', '1-Taste +20% R0')
    .replace('零传说', '0-Legend')
    .replace(/全\s*[六6]\s*(?:个\s*)?(?:冒险|地区|区)\s*通池/g, 'Pool Across All 6 Regions')
    .replace(/全\s*[六6]\s*(?:个\s*)?(?:地区|区)/g, 'All 6 Regions')
    .replace(/(\d+)\s*地区/g, '$1 Regions')
    .replace(/(?:Mega\s*石|超级石)/g, 'Mega Stone')
    .replace(/(?:Mega\s*进化|超级进化)/g, 'Mega Evolution')
    .replace(/含\s*Mega/g, 'including Mega forms')
    .replace(/(\d+)\s*颗?\s*蛋白石/g, (_, c) => `${c} ${c === '1' ? 'Opal' : 'Opals'}`)
    .replace(/蛋白石/g, 'Opal')
    .replace(/裸\s*R0/g, 'Bare R0')
    .replace(/闪\+满口味\s*/g, 'Shiny+Taste ')
    .replace(/闪\+(\d+)%/g, 'Shiny +$1%')
    .replace(/共\s*(\d+)\s*阶宝石\(0传说阶\)/g, '$1 Gems (0 Leg)')
    .replace(/共\s*(\d+)\s*阶宝石\(含传说(\d+)\)/g, '$1 Gems ($2 Leg)')
    // extra (not in the site): "共 12 阶/24 颗宝石(0传说阶)" style
    .replace(/共\s*(\d+)\s*阶\/(\d+)\s*颗宝石\(0传说阶\)/g, '$1 Ranks / $2 Gems (0 Legendary Ranks)')
    .replace(/共\s*(\d+)\s*阶\/(\d+)\s*颗宝石\(含传说(\d+)阶\)/g, '$1 Ranks / $2 Gems (incl. $3 Legendary Ranks)')
    .replace(/(\d+)\s*宝石/g, '$1 Gems')
    .replace(/(\d+)\s*闪\(([^)]+)\)/g, (_, count, reqs) => {
      const tr = reqs.split('/').map((r) => r.trim().replace(/^(.+?)闪图(\d+)%$/, (_, reg, pct) => `${trTerm(reg)} Shiny Dex ${pct}%`));
      return `${count} Shiny (${tr.join(' / ')})`;
    })
    .replace(/(\d+)\s*闪/g, '$1 Shiny')
    .replace(/(\d+)\s*口味\(共(\d+)颗\)/g, '$1 Taste ($2 cubes)')
    .replace(/(\d+)\s*口味/g, '$1 Taste')
    .replace(/(\d+)\s*天然味\(0颗\)/g, '$1 Natural Taste (0 cubes)')
    .replace(/(\d+)\s*天然味/g, '$1 Natural Taste')
    .replace(/共(\d+)颗/g, '$1 cubes')
    .replace(/异色/g, 'Shiny').replace(/满味/g, 'Taste').replace(/口味/g, 'Taste')
    .replace(/辣/g, 'Spicy').replace(/涩/g, 'Dry').replace(/酸/g, 'Sour').replace(/苦/g, 'Bitter').replace(/甜/g, 'Sweet')
    .replace(/闪/g, 'Shiny').replace(/味/g, 'Taste')
    .replace(/普通/g, 'Normal');
}
function trNoElite(r) {
  if (!r) return '';
  if (r.includes('代欧奇希斯') || r.includes('普通形态')) return 'Elite builds are listed under Normal Forme Deoxys (#386).';
  if (r.includes('卡带形态')) return 'Drive formes have no separate Elite mode (clear base Genesect Elite first).';
  return r;
}
const CJK = /[㐀-鿿]/;
const leftovers = new Map();
function check(s, where) {
  if (CJK.test(s)) leftovers.set(s, where);
  return s;
}

// ---------- rendering ----------
const esc = (s) => String(s).replace(/\|/g, '\\|');
const fmt = (n, d = 2) => (n === undefined || n === null || !Number.isFinite(n) ? '–' : String(Number(n.toFixed(d))));

function memberCell(ids, namesZh, builds) {
  return ids
    .map((id, i) => {
      const n = pokeName(id, namesZh?.[i]);
      const b = builds?.[i];
      if (!b) return n;
      let cap = trCost(b.lbl || 'R0');
      if (b.s === 1 && b.sreg) cap += ` [${REGION[b.sreg] || b.sreg} Shiny Dex ≥${(b.sd ?? 0) * 10}%]`;
      return `${n} (${cap})`;
    })
    .join('<br>');
}
function teamRows(rows) {
  const out = ['| # | Team (per-member build) | Win % | Avg KO | Avg turns | Cost |', '|---|---|---|---|---|---|'];
  for (const r of rows) out.push(`| ${r.rank} | ${check(esc(r.members), 'members')} | ${r.win}% | ${fmt(r.ko)} | ${fmt(r.turns, 1)} | ${check(esc(r.cost), 'cost')} |`);
  return out.join('\n');
}
function legendBadge(team) {
  if (team.legendCount === 0 || team.isZeroLegend) return '0-Legend';
  if (team.legendCount !== undefined) return `${team.legendCount} Legendary`;
  return '';
}
function bucketMd(bucket, level = '####') {
  if (!bucket || !bucket.top10?.length) return '_Team builds are not available for this tier yet._\n';
  const out = [];
  const lines = [];
  if (bucket.minCostSummary || bucket.minTierLabel) lines.push(`**Minimum first-clear build:** ${check(trCost(bucket.minCostSummary || bucket.minTierLabel), 'min')}`);
  if (bucket.bossHp) lines.push(`**Boss HP:** ${bucket.bossHp.toLocaleString('en-US')}`);
  const best = Math.max(...bucket.top10.map((t) => t.winRate), ...(bucket.squads || []).map((s) => s.maxWinRate));
  lines.push(`**Best win rate:** ${best}%`);
  out.push(lines.join(' · ') + '\n');

  if (bucket.squads?.length) {
    out.push(`${level} Squads (${bucket.squads.length}) — every tested build variant\n`);
    for (const sq of bucket.squads) {
      const names = sq.ids.map((id, i) => pokeName(id, sq.namesZh[i])).join(' / ');
      const tags = [legendBadge(sq), sq.hasZeroShiny ? 'has 0-Shiny build' : '', sq.hasZeroTaste ? 'has 0-Taste build' : '', sq.hasZeroRank ? 'has R0 build' : ''].filter(Boolean).join(', ');
      out.push(`**Squad ${sq.rank}: ${names}** — max win ${sq.maxWinRate}% · cheapest: ${check(trCost(sq.minCostSummary), 'sqmin')}${tags ? ` · _${tags}_` : ''}\n`);
      out.push(teamRows(sq.variants.map((v) => ({
        rank: v.variantIdx, members: memberCell(sq.ids, sq.namesZh, v.monBuilds), win: v.winRate, ko: v.avgKo, turns: v.avgTurns,
        cost: `${trCost(v.costSummary)}${v.tierLabel ? ` · tier ${trCost(v.tierLabel)}` : ''}`
      }))) + '\n');
    }
  }
  out.push(`${level} Top teams (${bucket.top10.length})\n`);
  out.push(teamRows(bucket.top10.map((t, i) => ({
    rank: t.rank ?? i + 1,
    members: memberCell(t.ids, t.namesZh, t.monBuilds) + (legendBadge(t) ? `<br>_${legendBadge(t)}_` : ''),
    win: t.winRate, ko: t.avgKo, turns: t.avgTurns,
    cost: `${trCost(t.costSummary || t.tierLabel)}${t.oldWinRate !== undefined && t.oldWinRate !== t.winRate ? ` · previous win ${t.oldWinRate}%` : ''}`
  }))) + '\n');
  return out.join('\n');
}

const DIFF = { 0: 'Normal', 1: 'Elite I', 2: 'Elite II', 3: 'Elite III', 4: 'Elite IV', 5: 'Elite V' };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
fs.mkdirSync(OUT, { recursive: true });
const header = (title) => `# ${title}\n\n_Source: eeeeeeeedison.github.io/pokecatch-online-guide/en/guide/legendary-challenges — data generated ${legend.generatedAt}, game version ${legend.gameVersion} (build ${legend.build}). Converted to Markdown from the site's data files; names and build labels translated with the site's own English rules._\n\n`;

const NORMAL_RULE = 'Normal builds use Lv.100 Pokémon with no Shinies, no taste boosts, and Rank 0 · All 6 regions, #1–#721 (including Mega forms).';
const ELITE_RULE = 'Elite Tiers I–V: Ranks above the current Elite tier count at 10% (ELITE.OVER = 0.1) · Elite I–V and Shiny Phase 1 cannot run offline (≤15 min freezes, >15 min kicks out; offline catch-up resumes only in Phase 2 Shiny capture after clearing Elite V).';
const ELITE_POOL = 'Elite I–V: pool across all 6 regions (#1–#721 incl. Mega), max 1 Legendary or Mythical and max 1 Mega per team; Legendary/Mythical only in non-Shiny form. Non-legendary Shinies get +2%–+20% all stats depending on their region\'s Shiny Dex completion (10 tiers, 10%–100%; Megas use the base species\' region); builds state the minimum Dex tier needed. Taste is split into 17 tiers following the Dex-recommended direction, plus a no-taste tier. Each tier lists several distinct 6-member teams (prioritising 0-Shiny, 0-Legend and ≥80% safe clears); every build was verified over 100 fixed-seed battles and needs at least 2 wins to be listed.';
const SHINY_DEX = 'Each 10% of regional Shiny Dex completion adds 2% to the Shiny bonus (+2% to +20%). Mega forms use their base species\' region. Builds show the minimum required Dex completion.';
const LEGEND = `**How to read the tables** — each member is listed as \`Pokémon (build)\`: \`Bare R0\` = Lv.100, no Shiny, no taste, Rank 0; \`R1–R5\` = rank (gems); \`Spicy +20%\` / \`Dry +20%\` etc. = taste (Spicy = Atk, Dry = SpA, Sour = Def, Bitter = SpD, Sweet = Spe); \`Shiny +X%\` = Shiny bonus from the regional Shiny Dex. "Avg KO" = average number of your Pokémon knocked out per battle. Win % is over 100 fixed-seed simulated battles. Within a squad, each row is a different build variant of the same 6 Pokémon.\n`;

// ---------- Legendary bosses ----------
const byRegion = {};
for (const b of legend.bosses) (byRegion[b.region] ||= []).push(b);
const bossIndex = [];
for (const [reg, list] of Object.entries(byRegion)) {
  const file = `bosses-${reg}.md`;
  const out = [header(`Legendary Bosses — ${REGION[reg]}`), `${LEGEND}\n> **Normal:** ${NORMAL_RULE}\n>\n> **Elite:** ${ELITE_RULE}\n>\n> ${ELITE_POOL}\n>\n> ${SHINY_DEX}\n\n## Bosses\n`];
  for (const b of list) {
    const name = pokeName(b.foeId, b.nameZh);
    out.push(`- [${name}](#${slug(name)})`);
    bossIndex.push({ name, file, reg, b });
  }
  out.push('');
  for (const b of list) {
    const name = pokeName(b.foeId, b.nameZh);
    out.push(`\n---\n\n## ${name}\n`);
    out.push(`${REGION[b.region]} · ${formatWeather(b.weather)} · ${WHEN[b.when] || b.when || ''} · ${b.kind === 'roam' ? 'Roaming legendary' : 'Zone boss'} · ID #${b.foeId}\n`);
    if (!b.hasElite && b.noEliteReason) out.push(`> ${trNoElite(b.noEliteReason)}\n`);
    out.push(`### ${DIFF[0]}\n`);
    out.push(bucketMd(b.normal));
    for (const k of ['1', '2', '3', '4', '5']) {
      const bk = b.elites?.[k];
      if (!bk) continue;
      out.push(`### ${DIFF[k]}\n`);
      out.push(bucketMd(bk));
    }
  }
  fs.writeFileSync(path.join(OUT, file), out.join('\n'));
}

// ---------- Leagues ----------
{
  const out = [header('League Elites (6 regions)'), LEGEND,
    '> **League team limits and first-clear rewards:** Up to 1 Legendary or Mythical Pokémon and 1 Mega per team · Recommended builds use non-Shiny Legendary and Mythical Pokémon · Cross-region pool #1–#721 (including Mega forms) · The team revives, heals to full, and clears status before each battle · First clears of Tiers I–IV grant a Legendary Gem of your choice. Tier V unlocks a border · Ranks above the current Elite tier count at 10% · No background/offline AFK (≤15 min freezes, >15 min kicks out).\n',
    '> All 6 regional League Elite I–V gauntlets are subject to the 15-min freeze/kick rule and cannot run in the background or offline. Each build was verified over 100 fixed-seed runs (at least 2 wins to be listed). Pool excludes Arceus, Unown and special Pikachu.\n'];
  for (const l of league.leagues) {
    out.push(`\n---\n\n## ${l.regionEn} League — ${l.battleCount} Battles\n`);
    out.push('**Opponents:** ' + l.members.map((m) => `${trTerm(m.leader)} (${typeName(m.type)}${m.champion ? ', Champion' : ''})`).join(' → ') + '\n');
    for (const k of ['1', '2', '3', '4', '5']) {
      out.push(`### ${DIFF[k]}\n`);
      out.push(bucketMd(l.elites?.[k]));
    }
  }
  fs.writeFileSync(path.join(OUT, 'leagues.md'), out.join('\n'));
}

// ---------- Legendary Mega Raids ----------
{
  const raids = [...mega.bosses].sort((a, b) => a.rotationOrder - b.rotationOrder);
  const out = [header('Legendary Mega Raids (Tuesday rotation)'), LEGEND,
    '> **Tuesday raid requirements, team limits and rewards:** Opens on Tuesdays (Paris time) after clearing the Kalos League; you must own the base Legendary/Mythical · Up to 1 Legendary or Mythical Pokémon and 1 Mega per team · Recommended teams use non-Shiny Legendary and Mythical Pokémon · Cross-region pool #1–#721 (including Mega forms; excludes the target\'s own base species and Arceus)\n>\n> The first Tier I clear grants the regular Mega or Primal form · Tiers II, IV, and V award type-specific Supreme Gems · Tier III unlocks a border · Clearing Tier V unlocks the Shiny capture battle · Ranks above the current Elite tier count at 10% · Elite Tiers I–V cannot run offline (offline catch-up resumes only in the post-V Shiny capture phase)\n'];
  for (const r of raids) {
    out.push(`\n---\n\n## ${r.nameEn}\n`);
    out.push(`Tuesday Rotation #${r.rotationOrder} / ${raids.length} · Requires ${r.baseNameEn} · Location · ${r.zoneEn} · Weather · ${formatWeather(r.weather)} · Max-Rage Move · ${trMove(r.burstZh)} · Types: ${(r.types || []).map(typeName).join(' / ')}\n`);
    for (const k of ['1', '2', '3', '4', '5']) {
      out.push(`### ${DIFF[k]}\n`);
      out.push(bucketMd(r.elites?.[k]));
    }
  }
  fs.writeFileSync(path.join(OUT, 'legendary-mega-raids.md'), out.join('\n'));
}

// ---------- Chapter Mega Raids ----------
{
  const out = [header('Chapter Mega Raids'), LEGEND,
    '> **R0 recommended: rank aura and drops.** Unlocks after the Kalos League with a 7.5% rotation chance in matching weather slots · **No Legendary or Mythical limit** · Max 1 Mega · Recommended teams use non-Shiny Legendary and Mythical Pokémon · Cross-region pool #1–#721 (including Mega forms)\n>\n> **Rank Aura (AURA = 1)** makes non-Shiny R1–R5 amplify boss HP (×Xt) and Attack (×Xt²). **Use R0 builds for best results.** Shiny Pokémon ignore the aura penalty and gain +2%–+20% from the regional Shiny Dex. The nine weather raids are 90% Normal and 10% Shiny (+10% stats). Normal bosses drop the regular Mega Stone at 3%, Shiny ones drop the Shiny Mega Stone at 3%. Ch.90 Mega Lucario is always Shiny and guarantees a Shiny Stone on the first win. Since v0.6.21, offline catch-up is supported; once the weather window ends, remaining offline time continues on your previous chapter.\n'];
  for (const r of chapter.bosses) {
    out.push(`\n---\n\n## ${r.nameEn}\n`);
    const bits = [`Ch.${r.chapterNum} ${r.regionEn} · ${r.zoneEn}${r.chapterNameEn ? ` (${r.chapterNameEn})` : ''}`,
      r.weather === null ? formatWeather(null) : `Weather · ${formatWeather(r.weather)}`,
      `Drops ${r.stoneEn} · ${r.shinyOnly ? '100% Guaranteed Shiny Stone' : `${Math.round(r.dropRate * 100)}% Drop Rate`}`,
      `Requires ${r.baseNameEn}`];
    if (r.trainerEn || r.trainerZh) bits.push(`Trainer · ${r.trainerEn ?? r.trainerZh}`);
    out.push(bits.join(' · ') + '\n');
    for (const k of ['normal', 'shiny']) {
      if (!r.encounters?.[k]) continue;
      out.push(`### ${k === 'normal' ? 'Normal encounter' : 'Shiny encounter'}\n`);
      out.push(bucketMd(r.encounters[k]));
    }
  }
  fs.writeFileSync(path.join(OUT, 'chapter-mega-raids.md'), out.join('\n'));
}

// ---------- README / index ----------
{
  const U = [
    ['johtoRoamTop5', 'Johto Beasts Sweep (Raikou / Entei / Suicune)'],
    ['allRoamTop5', 'All 8 Roamers Single-Team Sweep'],
    ['allRoamNonLegendTop3', '0-Legendary Sweep for All 8 Roamers'],
    ['universal60Top5', 'Previous 60-Boss Normal Sweep']
  ];
  const out = [header('Elite Challenges — full offline copy'),
    'Recommended teams, minimum first-clear builds, and win rates for 67 Legendary Bosses, 6 regional leagues, 8 Legendary Mega Raids and 10 Chapter Mega Raids. Includes Elite I–V builds for 60 bosses.\n',
    '## Offline rules (from the page)\n',
    '- **Chapter Mega Raids:** Since v0.6.21, battles and drops in a chapter raid continue offline after you enter, even if you switch apps, lock the screen or close the tab. Each spawn lasts ~1 weather hour. If the weather window ends while you are offline, you exit automatically and remaining offline time plays out on your previous chapter.',
    '- During Elite battles and Shiny Trials, switching apps, locking the screen or closing the tab pauses combat. Return within 15 minutes to resume. After that, you return to the regular chapter.',
    '- **Legendary Bosses:** Elite Tiers I–V and Shiny Phase 1 cannot run offline (offline catch-up resumes only after clearing Elite V and entering the Phase 2 Shiny capture loop).',
    '- **League Elites:** All 6 regional League Elite I–V gauntlets are subject to the 15-min freeze/kick rule and cannot run in the background or offline.',
    '- **Legendary Mega Raids:** Tuesday Mega Raid Elite Tiers I–V cannot run offline (offline catch-up resumes only after clearing Elite V for the Shiny capture phase).\n',
    '## Files\n',
    ...Object.keys(byRegion).map((r) => `- [Legendary Bosses — ${REGION[r]}](bosses-${r}.md) (${byRegion[r].length} bosses)`),
    `- [League Elites — 6 regions](leagues.md)`,
    `- [Legendary Mega Raids — ${mega.bosses.length} bosses](legendary-mega-raids.md)`,
    `- [Chapter Mega Raids — ${chapter.bosses.length} bosses](chapter-mega-raids.md)`,
    `- \`raw/\` — the original data files (JSON, Chinese) the page is built from\n`,
    '## Boss summary (minimum first-clear build per difficulty)\n',
    '| Boss | Region | Weather | Normal | Elite I | Elite II | Elite III | Elite IV | Elite V |',
    '|---|---|---|---|---|---|---|---|---|'];
  for (const { name, file, b } of bossIndex) {
    const cell = (bk) => (bk ? esc(check(trCost(bk.minCostSummary || bk.minTierLabel), 'sum')) + ` (best ${Math.max(...bk.top10.map((t) => t.winRate))}%)` : '—');
    out.push(`| [${name}](${file}#${slug(name)}) | ${REGION[b.region]} | ${formatWeather(b.weather)} | ${cell(b.normal)} | ${['1', '2', '3', '4', '5'].map((k) => cell(b.elites?.[k])).join(' | ')} |`);
  }
  out.push('\n## Universal teams (one team for many bosses)\n');
  for (const [k, title] of U) {
    out.push(`### ${title}\n`);
    out.push('| # | Team | Bosses | Perfect clears | Min win % | Avg win % | Avg KO | Avg turns |', '|---|---|---|---|---|---|---|---|');
    for (const u of legend.universal[k] || []) out.push(`| ${u.rank} | ${u.ids.map((id, i) => pokeName(id, u.namesZh[i])).join(' / ')} | ${u.bossCount} | ${u.perfectCount} | ${u.minWinRate}% | ${u.avgWinRate}% | ${fmt(u.avgKo, 3)} | ${fmt(u.avgTurns)} |`);
    out.push('');
  }
  fs.writeFileSync(path.join(OUT, 'README.md'), out.join('\n'));
}

fs.mkdirSync(path.join(OUT, 'raw'), { recursive: true });
for (const f of ['legend-challenges.json', 'league-challenges.json', 'mega-raid-challenges.json', 'chapter-mega-raids.json'])
  fs.copyFileSync(path.join(SRC, 'docs/.vitepress/data', f), path.join(OUT, 'raw', f));

console.log('untranslated strings:', leftovers.size);
for (const [s, w] of [...leftovers].slice(0, 40)) console.log(w, '::', s.slice(0, 200));
