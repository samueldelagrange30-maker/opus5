// Shared helpers: load site data, translate Chinese strings with the site's own dictionaries,
// render JSON data as Markdown.
import fs from 'node:fs';
import path from 'node:path';
import { PATTERNS, EXACT } from './manual.mjs';

export const SRC = process.env.SRC || '/home/user/eeeeeeeedison/pokecatch-online-guide';
export const DATA = path.join(SRC, 'docs/.vitepress/data');
export const COMP = path.join(SRC, 'docs/.vitepress/theme/components');
const cache = {};
export const D = (f) => (cache[f] ||= JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')));

const pokedex = D('pokemon-index.json');
const full = D('pokedex-full.json').list;
const meta = D('meta.json');
const en = D('en-dict.json');
export const fullById = new Map(full.map((p) => [p.id, p]));

export function pokeName(id, fallback) {
  const e = pokedex[String(id)] || fullById.get(Number(id));
  const n = e?.nameEn || fallback || e?.nameZh || `#${id}`;
  return n.replace(/Méga/g, 'Mega');
}
export const isPoke = (id) => Number.isInteger(Number(id)) && Boolean(pokedex[String(id)] || fullById.get(Number(id)));
export const typeName = (k) => meta.types?.[k]?.en || k;
export const REGION = { all: 'All', kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: 'Unova', kalos: 'Kalos' };
export const WEATHER = { clear: 'Clear', sun: 'Sunny', rain: 'Rain', storm: 'Storm', snow: 'Snow', blizzard: 'Blizzard', sand: 'Sandstorm', fog: 'Fog', breeze: 'Breeze', gale: 'Gale', ash: 'Volcanic Ash' };

// ---------- zh -> en dictionary ----------
const dict = new Map();
const add = (zh, e) => { if (zh && e && /[㐀-鿿]/.test(zh) && !dict.has(zh)) dict.set(zh, e); };
for (const p of Object.values(pokedex)) { add(p.nameZh, p.nameEn); add(p.baseNameZh, p.baseNameEn); add(p.formZh, p.formEn); }
for (const p of full) {
  add(p.nameZh, p.nameEn);
  (p.topMoves || []).forEach((m) => add(m.nameZh, m.nameEn));
  (p.habitats || []).forEach((h, i) => add(h, p.habitatsEn?.[i]));
  add(p.formNote, p.formNoteEn);
}
for (const [k, v] of Object.entries(en.moves || {})) add(k, v);
for (const [k, v] of Object.entries(en.terms || {})) add(k, v);
for (const t of Object.values(meta.types)) { add(t.zh, t.en); add(t.zh + '系', t.en + '-type'); }
const EXTRA = {
  关都: 'Kanto', 城都: 'Johto', 丰缘: 'Hoenn', 神奥: 'Sinnoh', 合众: 'Unova', 卡洛斯: 'Kalos', 全部: 'All',
  晴朗: 'Clear', 大晴天: 'Sunny', 下雨: 'Rain', 雷暴: 'Storm', 下雪: 'Snow', 暴风雪: 'Blizzard', 沙暴: 'Sandstorm', 浓雾: 'Fog', 微风: 'Breeze', 强风: 'Gale', 火山灰: 'Volcanic Ash',
  白天: 'Day', 夜晚: 'Night', 全天: 'All day', 任意: 'Any', 无: 'None', 是: 'Yes', 否: 'No',
  辣: 'Spicy', 涩: 'Dry', 酸: 'Sour', 苦: 'Bitter', 甜: 'Sweet',
  物攻: 'Physical', 特攻: 'Special', 变化: 'Status', 物攻手: 'Physical attacker', 特攻手: 'Special attacker', 双刀偏物攻: 'Mixed (Atk)', 双刀偏特攻: 'Mixed (SpA)',
  传说: 'Legendary', 幻兽: 'Mythical', 异色: 'Shiny', 闪光: 'Shiny', 口味: 'Taste', 进阶: 'Rank', 阶: 'Rank', 宝石: 'Gem', 蛋白石: 'Opal',
  普通: 'Normal', 精英: 'Elite', 稀有: 'Rare', 罕见: 'Uncommon', 常见: 'Common', 超级进化: 'Mega Evolution', 冠军: 'Champion', 四天王: 'Elite Four',
  物防: 'Def', 特防: 'SpD', 速度: 'Spe', 攻击: 'Atk', 防御: 'Def', 生命: 'HP', 体力: 'HP', 特攻击: 'SpA',
  章节: 'Chapter', 地区: 'Region', 联盟: 'League', 道馆: 'Gym', 馆主: 'Gym Leader', 首领: 'Boss', 胜率: 'Win rate', 回合: 'turns', 平均: 'Avg',
  培育屋: 'Day Care', 孵蛋: 'Breeding', 野生: 'Wild', 赠送: 'Gift', 剧情: 'Story', 化石: 'Fossil', 每日: 'Daily', 轮换: 'rotation', 推荐: 'Recommended', 必得: 'Guaranteed',
  经验糖果: 'Exp. Candy', 神奇糖果: 'Rare Candy', 糖果: 'Candy', 金币: 'Coins', 代币: 'Tokens', 层: 'F', 次: 'times', 只: '', 个: '', 颗: ' cubes', 场: ' battles', 天: ' days',
};
Object.assign(EXTRA, {
  红莲岛实验室: 'Cinnabar Lab', 背盖化石: 'Cover Fossil', 闪耀洞窟: 'Glittering Cave', 布拉塔诺博士的研究所: "Professor Sycamore's Lab",
  颚之化石: 'Jaw Fossil', 鳍之化石: 'Sail Fossil', 香袋: 'Sachet', 泡沫奶油: 'Whipped Dream', 妙蛙花进化石: 'Venusaurite',
  喷火龙进化石X: 'Charizardite X', 喷火龙进化石Y: 'Charizardite Y', 水箭龟进化石: 'Blastoisinite', 大嘴娃进化石: 'Mawilite',
  路卡利欧进化石: 'Lucarionite', 班基拉斯进化石: 'Tyranitarite', 大道: 'Avenue', 掉落: 'drops ', '（北）': ' (North)', '（南）': ' (South)',
});
for (const [k, v] of Object.entries(EXTRA)) dict.set(k, v);
export function addTerms(obj) { for (const [k, v] of Object.entries(obj)) dict.set(k, v); rebuild(); }

let keysRe;
function rebuild() {
  const keys = [...dict.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  keysRe = new RegExp(keys.join('|'), 'g');
}
rebuild();

const PUNCT = [['，', ', '], ['。', '. '], ['：', ': '], ['；', '; '], ['（', ' ('], ['）', ')'], ['、', ' / '], ['！', '! '], ['？', '? '], ['「', '"'], ['」', '"'], ['『', '"'], ['』', '"'], ['【', '['], ['】', ']'], ['～', '~'], ['《', '"'], ['》', '"'], ['—', '—'], ['·', '·']];

export const leftovers = new Map();
export function tr(s, where = '') {
  if (typeof s !== 'string' || !/[㐀-鿿]/.test(s)) return s;
  if (dict.has(s)) return dict.get(s);
  if (EXACT[s]) return EXACT[s];
  let o = s;
  for (const [re, rep] of PATTERNS) o = o.replace(re, rep);
  if (EXACT[o]) return EXACT[o];
  o = costRules(o);
  o = o.replace(keysRe, (m) => ` ${dict.get(m)} `);
  for (const [a, b] of PUNCT) o = o.split(a).join(b);
  o = o.replace(/\s+([,.:;)\]])/g, '$1').replace(/([(\[])\s+/g, '$1').replace(/ {2,}/g, ' ').trim();
  if (/[㐀-鿿]/.test(o)) leftovers.set(s, where);
  return o;
}

function costRules(s) {
  return s
    .replace('全员裸面板 R0', 'All Bare R0').replace('裸面板 R0', 'Bare R0').replace('单味+20% R0', '1-Taste +20% R0').replace('零传说', '0-Legend')
    .replace(/全\s*[六6]\s*(?:个\s*)?(?:冒险|地区|区)\s*通池/g, 'Pool Across All 6 Regions')
    .replace(/全\s*[六6]\s*(?:个\s*)?(?:地区|区)/g, 'All 6 Regions')
    .replace(/(\d+)\s*地区/g, '$1 Regions')
    .replace(/(?:Mega\s*石|超级石)/g, 'Mega Stone')
    .replace(/(?:Mega\s*进化|超级进化)/g, 'Mega Evolution')
    .replace(/含\s*Mega/g, 'including Mega forms')
    .replace(/(\d+)\s*颗?\s*蛋白石/g, (_, c) => `${c} ${c === '1' ? 'Opal' : 'Opals'}`)
    .replace(/裸\s*R0/g, 'Bare R0')
    .replace(/闪\+满口味\s*/g, 'Shiny+Taste ')
    .replace(/闪\+(\d+)%/g, 'Shiny +$1%')
    .replace(/共\s*(\d+)\s*阶\/(\d+)\s*颗宝石\(0传说阶\)/g, '$1 Ranks / $2 Gems (0 Legendary Ranks)')
    .replace(/共\s*(\d+)\s*阶\/(\d+)\s*颗宝石\(含传说(\d+)阶\)/g, '$1 Ranks / $2 Gems (incl. $3 Legendary Ranks)')
    .replace(/共\s*(\d+)\s*阶宝石\(0传说阶\)/g, '$1 Gems (0 Leg)')
    .replace(/共\s*(\d+)\s*阶宝石\(含传说(\d+)\)/g, '$1 Gems ($2 Leg)')
    .replace(/(\d+)\s*宝石/g, '$1 Gems')
    .replace(/(\d+)\s*闪\(([^)]+)\)/g, (_, c, reqs) => `${c} Shiny (${reqs.split('/').map((r) => r.trim().replace(/^(.+?)闪图(\d+)%$/, (_, reg, p) => `${dict.get(reg) || reg} Shiny Dex ${p}%`)).join(' / ')})`)
    .replace(/(.{2,3})闪图(\d+)%/g, (_, reg, p) => `${dict.get(reg) || reg} Shiny Dex ${p}%`)
    .replace(/(\d+)\s*闪/g, '$1 Shiny')
    .replace(/(\d+)\s*口味\(共(\d+)颗\)/g, '$1 Taste ($2 cubes)')
    .replace(/(\d+)\s*口味/g, '$1 Taste')
    .replace(/(\d+)\s*天然味\(0颗\)/g, '$1 Natural Taste (0 cubes)')
    .replace(/(\d+)\s*天然味/g, '$1 Natural Taste')
    .replace(/共(\d+)颗/g, '$1 cubes')
    .replace(/满味/g, 'Taste')
    .replace(/(\d+)\s*战/g, '$1 battles')
    .replace(/第\s*(\d+)\s*章/g, 'Ch.$1')
    .replace(/(\d+)\s*号道路/g, ' Route $1')
    .replace(/(\d+)\s*号水路/g, 'Route $1 (water)')
    .replace(/闪(?=[·+ ]|$)/g, 'Shiny')
    .replace(/(\d+)\s*阶/g, 'R$1');
}

// ---------- Markdown rendering ----------
export const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
export const human = (k) => String(k).replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
const DROP = /^(sprite|spriteUrl|icon|img|image|color|bg|css|cls|avatar|hash|_.*)$/i;
const ID_KEY = /^(id|foeId|baseId|monId|pid|pokemonId|speciesId|bossId|targetId|megaId)$/;

/** Normalise an object: prefer *En fields, drop *Zh duplicates, turn id lists into names. */
export function clean(o) {
  if (Array.isArray(o)) return o.map(clean);
  if (!o || typeof o !== 'object') return o;
  const out = {};
  const keys = Object.keys(o);
  for (const k of keys) {
    if (DROP.test(k)) continue;
    const v = o[k];
    const base = k.replace(/(Zh|En|_zh|_en)$/, '');
    if (/(Zh|_zh)$/.test(k) && (keys.includes(base + 'En') || keys.includes(base + '_en'))) continue;
    if (/(Zh|_zh)$/.test(k) && keys.includes(base) && typeof o[base] === 'string' && !/[㐀-鿿]/.test(o[base])) continue;
    if (/^(ids|members|team|teamIds|monIds|pokemonIds)$/.test(k) && Array.isArray(v) && v.length && v.every((x) => typeof x === 'number' && isPoke(x))) {
      const names = o.namesZh || o.names;
      out[k === 'ids' ? 'team' : k] = v.map((id, i) => pokeName(id, names?.[i])).join(' / ');
      continue;
    }
    if (/^names?Zh$/.test(k) && (keys.includes('ids') || keys.includes('team'))) continue;
    let nk = /(En|_en)$/.test(k) ? base : k;
    if (/(Zh|_zh)$/.test(k)) nk = base;
    if (nk in out && /(En|_en)$/.test(k) === false) continue;
    if (ID_KEY.test(k) && typeof v === 'number' && isPoke(v) && !keys.some((x) => /^(name|nameEn|nameZh)$/.test(x))) {
      out[k] = `${pokeName(v)} (#${v})`;
      continue;
    }
    if (/^(type|types|typeKey)$/.test(k)) {
      out[nk] = Array.isArray(v) ? v.map((t) => (typeof t === 'string' ? typeName(t) : t)) : typeof v === 'string' ? typeName(v) : v;
      continue;
    }
    if (/^(region|regionKey)$/.test(k) && REGION[v]) { out[nk] = REGION[v]; continue; }
    if (/^weather$/.test(k) && typeof v === 'string') { out[nk] = fmtWeather(v); continue; }
    out[nk] = clean(v);
  }
  return out;
}
export function fmtWeather(w) {
  if (w === null) return 'Any Weather';
  if (!w) return 'Clear';
  if (WEATHER[w]) return WEATHER[w];
  const m = String(w).match(/^([a-z]+)(\(.*\))$/i);
  if (m && WEATHER[m[1].toLowerCase()]) return WEATHER[m[1].toLowerCase()] + m[2].replace('(动态)', ' (Dynamic)');
  return tr(String(w));
}

const isScalar = (v) => v === null || typeof v !== 'object';
export function inline(v, where) {
  if (isScalar(v)) return v === null || v === undefined ? '' : typeof v === 'number' ? String(Number(v.toFixed?.(3) ?? v)) : String(tr(String(v), where));
  if (Array.isArray(v)) return v.map((x) => inline(x, where)).join(isScalarArr(v) ? ', ' : '; ');
  return Object.entries(v).map(([k, x]) => `${human(k)}: ${inline(x, where)}`).join(' · ');
}
const isScalarArr = (a) => a.every(isScalar);

const filled = (v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length);
export function table(rows, where = '', cols) {
  if (!cols) {
    cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((c) => rows.some((r) => filled(r[c])));
    const kindKey = ['kind', 'type', 'mode', 'category'].find((k) => cols.includes(k) && rows.every((r) => typeof r[k] === 'string'));
    if (cols.length > 14 && kindKey && new Set(rows.map((r) => r[kindKey])).size > 1) {
      const groups = new Map();
      for (const r of rows) { if (!groups.has(r[kindKey])) groups.set(r[kindKey], []); groups.get(r[kindKey]).push(r); }
      return [...groups].map(([k, rs]) => `**${human(kindKey)}: ${inline(k, where)}** (${rs.length})\n\n` + table(rs, where, cols.filter((c) => rs.some((r) => filled(r[c]))))).join('\n');
    }
  }
  const head = `| ${cols.map(human).join(' | ')} |\n|${cols.map(() => '---').join('|')}|`;
  return head + '\n' + rows.map((r) => `| ${cols.map((c) => esc(inline(r[c], where))).join(' | ')} |`).join('\n') + '\n';
}

/** Generic renderer. */
export function render(v, level = 2, where = '', title) {
  const h = '#'.repeat(Math.min(level, 6));
  const out = [];
  if (title) out.push(`${h} ${tr(title, where)}\n`);
  if (isScalar(v)) { out.push(`${inline(v, where)}\n`); return out.join('\n'); }
  if (Array.isArray(v)) {
    if (!v.length) return out.join('\n') + '_(empty)_\n';
    if (isScalarArr(v)) { out.push(v.map((x) => `- ${inline(x, where)}`).join('\n') + '\n'); return out.join('\n'); }
    const objs = v.every((x) => x && typeof x === 'object' && !Array.isArray(x));
    if (objs) {
      // rows whose values are mostly flat -> table; nested big things -> sections
      const heavy = (x) => Object.values(x).some((y) => (Array.isArray(y) && y.some((z) => z && typeof z === 'object') && JSON.stringify(y).length > 400) || (y && typeof y === 'object' && !Array.isArray(y) && JSON.stringify(y).length > 400));
      if (!v.some(heavy)) { out.push(table(v, where)); return out.join('\n'); }
      v.forEach((x, i) => out.push(render(x, level + 1, where, labelOf(x) || `#${i + 1}`)));
      return out.join('\n');
    }
    v.forEach((x, i) => out.push(render(x, level + 1, where, `#${i + 1}`)));
    return out.join('\n');
  }
  const scal = Object.entries(v).filter(([, x]) => isScalar(x) || (Array.isArray(x) && isScalarArr(x) && x.length <= 30));
  const rest = Object.entries(v).filter(([, x]) => !(isScalar(x) || (Array.isArray(x) && isScalarArr(x) && x.length <= 30)));
  if (scal.length) out.push(scal.map(([k, x]) => `- **${human(k)}:** ${inline(x, where)}`).join('\n') + '\n');
  for (const [k, x] of rest) {
    const keys = Object.keys(x);
    // dict keyed by ids/names with object values -> table with key column
    if (!Array.isArray(x) && keys.length > 3 && Object.values(x).every((y) => y && typeof y === 'object' && !Array.isArray(y)) && Object.values(x).every((y) => Object.values(y).every((z) => isScalar(z) || (Array.isArray(z) && z.length < 12)))) {
      out.push(`${'#'.repeat(Math.min(level + 1, 6))} ${human(k)}\n`);
      out.push(table(keys.map((kk) => ({ key: isPoke(kk) && /^\d+$/.test(kk) ? `${pokeName(kk)} (#${kk})` : tr(kk, where), ...x[kk] })), where));
      continue;
    }
    out.push(render(x, level + 1, where, human(k)));
  }
  return out.join('\n');
}
export function labelOf(x) {
  for (const k of ['title', 'name', 'label', 'nameEn', 'key', 'region', 'chapter', 'id']) if (x[k] !== undefined && isScalar(x[k])) return `${human(k) === 'Id' ? '#' : ''}${inline(x[k])}`;
  return '';
}

// ---------- UI strings from components ----------
/** Every English string passed to t()/tf() in a component file, in source order (deduplicated). */
export function uiStrings(file) {
  const src = fs.readFileSync(path.join(COMP, file), 'utf8');
  const re = /\bt[f]?\(\s*(['`])((?:\\.|(?!\1).)*?)\1\s*,\s*(['`])((?:\\.|(?!\3).)*?)\3/gs;
  const out = [];
  const seen = new Set();
  let m;
  while ((m = re.exec(src))) {
    const s = m[4].replace(/\\'/g, "'").replace(/\s+/g, ' ').trim();
    if (!seen.has(s)) { seen.add(s); out.push(s); }
  }
  return out;
}
export function prose(file, min = 70) {
  return uiStrings(file).filter((s) => s.length >= min && !/\{\{|\$\{/.test(s));
}
