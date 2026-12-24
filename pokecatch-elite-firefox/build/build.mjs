// Builds the add-on in its three forms, from the same calculator code:
//   dist/extension/ + dist/pokecatch-elite-firefox.xpi   Firefox: calculator in its own tab, battles in a Web Worker
//   dist/orion/     + dist/pokecatch-elite-orion.zip      Orion: everything on the game page, in a panel over the game
//   dist/pokecatch-elite.user.js                          the Orion version as a single userscript (Tampermonkey…)
// Sources:
//   src/shared/               calculator (calc-core.js), battle runner (calc-handler.js), styles,
//                             placing a team in the game (game-team.js)
//   src/firefox/, src/orion/  what differs between the two add-ons; icons/ the icons
//   vendor/pokecatch-sim/     battle engine (MIT), copied unchanged (two small additions at build time: patchEngine)
//   ../autres-guides/brut/    game data from pokecatch-sim (refreshed daily by the repository's workflow)
//   ../pokecatch-addon/       French Pokémon names, sprite sheet, PokeAPI French move names
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const REPO = path.resolve(ROOT, '..');
const DIST = path.join(ROOT, 'dist');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// ---------- data shared by both versions ----------
const game = JSON.parse(fs.readFileSync(path.join(REPO, 'autres-guides/brut/pokecatch-sim_game-data.json'), 'utf8'));

// French names: Pokémon from the Safari add-on's data, moves from PokeAPI's French names
const addon = JSON.parse(fs.readFileSync(path.join(REPO, 'pokecatch-addon/dist/data.json'), 'utf8'));
const poke = {};
for (const [id, p] of Object.entries(addon.poke)) poke[id] = p[0];
const csv = (name) => fs.readFileSync(path.join(REPO, 'pokecatch-addon/build/fr', name + '.csv'), 'utf8').trim().split('\n').slice(1)
  .map((l) => l.split(','));
const rows = csv('move_names');
const enById = new Map(rows.filter((r) => r[1] === '9').map((r) => [r[0], r[2]]));
const frById = new Map(rows.filter((r) => r[1] === '5').map((r) => [r[0], r[2]]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const frByNorm = new Map([...enById].map(([id, en]) => [norm(en), frById.get(id)]).filter(([, fr]) => fr));
const TYPE_FR = addon.typeFr || {};
const MOVE_FIX = { 'vice-grip': 'Force Poigne' }; // PokeAPI spells it "Vise Grip"
const moves = {};
let missing = 0;
for (const key of Object.keys(game.moves)) {
  let fr = MOVE_FIX[key] || frByNorm.get(norm(key));
  if (!fr) {
    const m = /^(.*)-(\w+)$/.exec(key); // variants such as judgment-fairy
    const baseFr = m && frByNorm.get(norm(m[1]));
    fr = baseFr && TYPE_FR[m[2]] ? `${baseFr} (${TYPE_FR[m[2]]})` : null;
  }
  if (!fr) { missing++; fr = key.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '); }
  moves[key] = fr;
}
// where to find each Pokémon (from the guide add-on's data, in French): a few places, how a legendary is met,
// what it evolves from
const tr = (t) => (t == null ? '' : addon.fr?.[t] ?? t);
const where = {};
for (const d of addon.dex || []) {
  const w = {};
  if (d.where?.length) w.w = d.where.slice(0, 3).map(tr);
  if (d.where?.length > 3) w.more = d.where.length - 3;
  if (d.legend) w.l = tr(d.legend);
  if (d.from) w.f = [d.from[0], tr(d.from[1]).replace(/\bN\.(\d+)/, 'niveau $1')];
  if (d.catch) w.c = d.catch;
  if (Object.keys(w).length) where[d.id] = w;
}
const gameText = JSON.stringify(game);
const frText = JSON.stringify({ poke, moves, types: TYPE_FR, where });

// version and changes, read by the add-on to tell the player a newer version exists (dist/version.json)
const RAW = 'https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/claude/vigilant-hawking-5u8psv/pokecatch-elite-firefox/dist/';
const VERSION = JSON.parse(read('src/orion/manifest.json')).version;
const changes = JSON.parse(read('src/changes.json'));
if (changes[0].version !== VERSION) throw new Error(`src/changes.json starts with ${changes[0].version}, the manifests say ${VERSION}`);
const sprText = fs.readFileSync(path.join(REPO, 'pokecatch-addon/dist/sprite-sheet.json'), 'utf8');
JSON.parse(sprText);
// Small additions to the engine, in the built copy only:
// - the league battle (simulateLeagueGym), used by the Fabrique de bonbons, where the HP left after a battle carry to
//   the next one: a Pokémon may start with less HP (startHp), and the result gives the HP each one has left (hpLeft);
// - the game's rule for friends' Pokémon: one borrowed Pokémon at most in a team (validateTeam and canAdd).
// Nothing else changes; vendor/pokecatch-sim/engine.js itself stays as published.
function patchEngine(src) {
  const swap = (from, to) => {
    const n = src.split(from).length - 1;
    if (n !== 1) throw new Error(`engine patch: ${n} matches for ${JSON.stringify(from.slice(0, 60))}`);
    src = src.replace(from, to);
  };
  swap(`          hpMult: src.hpMult || 1,
          hp: mh,
          _maxHp: mh,
          _lv: lv,
          _st: st,
          _types: DEX[src.id].types,
          _dmg: compiled.dmg.filter((x) => x.lv <= lv),
          _sts: compiled.sts.filter((x) => x.lv <= lv),
          _slotIdx: idx,`, `          hpMult: src.hpMult || 1,
          hp: src.startHp != null ? Math.max(0, Math.min(mh, src.startHp)) : mh,
          _maxHp: mh,
          _lv: lv,
          _st: st,
          _types: DEX[src.id].types,
          _dmg: compiled.dmg.filter((x) => x.lv <= lv),
          _sts: compiled.sts.filter((x) => x.lv <= lv),
          _slotIdx: idx,`);
  swap(`        survivors: live.length,
        enemiesLeft,
        meter,
      };`, `        survivors: live.length,
        enemiesLeft,
        meter,
        hpLeft: allies.map((a) => Math.max(0, a.hp)),
      };`);
  // the game lets a team borrow one Pokémon from a friend at most (a Pokémon with "lent" set): the team rules
  // (validateTeam) and the team search (canAdd) count them
  swap(`      return { ok: errors.length === 0, errors, legends, megas };`,
    `      if (teamMons.filter((x) => x && x.lent).length > 1) errors.push('每支队伍最多借用 1 只好友的宝可梦');
      return { ok: errors.length === 0, errors, legends, megas };`);
  for (const k of ['elite', 'true']) {
    swap(`      function canAdd(team, item) {
        if (team.length >= teamSize) return false;
        const k = speciesKey(item.mon, ${k});`, `      function canAdd(team, item) {
        if (team.length >= teamSize) return false;
        if (item.mon.lent && team.some((t) => t.mon.lent)) return false;
        const k = speciesKey(item.mon, ${k});`);
  }
  return src;
}
const engineSrc = patchEngine(read('vendor/pokecatch-sim/engine.js'));
const handlerSrc = read('src/shared/calc-handler.js');
const coreSrc = read('src/shared/calc-core.js');
const gameTeamSrc = read('src/shared/game-team.js');
const cssText = read('src/shared/calc.css');
const licenseText = read('vendor/pokecatch-sim/LICENSE');

// ---------- helpers ----------
const fixed = new Date('2026-01-01T00:00:00Z');
function fresh(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}
function put(dir, name, content) {
  const p = path.join(dir, name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}
function copyIcons(dir) {
  fs.cpSync(path.join(ROOT, 'icons'), path.join(dir, 'icons'), { recursive: true });
}
// zip with files in a fixed order and a fixed date, so that rebuilds give the same file
function zipDir(dir, out) {
  const files = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d).sort()) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(dir, p));
    }
  };
  walk(dir);
  for (const f of files) fs.utimesSync(path.join(dir, f), fixed, fixed);
  fs.rmSync(out, { force: true });
  execFileSync('zip', ['-q', '-X', '-D', '-9', out, ...files], { cwd: dir });
  return files.length;
}
const kb = (p) => `${(fs.statSync(p).size / 1024).toFixed(0)} KB`;

// ---------- Firefox ----------
const FF = path.join(DIST, 'extension');
fresh(FF);
fs.cpSync(path.join(ROOT, 'src/firefox'), FF, { recursive: true });
copyIcons(FF);
put(FF, 'engine.js', engineSrc);
put(FF, 'calc-handler.js', handlerSrc);
put(FF, 'calc-core.js', coreSrc);
put(FF, 'game-team.js', gameTeamSrc);
put(FF, 'calc.css', cssText);
put(FF, 'LICENSE-pokecatch-sim.txt', licenseText);
put(FF, 'data/game-data.json', gameText);
put(FF, 'data/fr.json', frText);
put(FF, 'data/sprites.json', sprText);
const XPI = path.join(DIST, 'pokecatch-elite-firefox.xpi');
const nFF = zipDir(FF, XPI);

// ---------- Orion ----------
// The data are kept as text and parsed only when the calculator is first opened, so the game loads as fast as before.
const workerSrc = `${engineSrc}\n;\n${handlerSrc}\n;\n(() => {\n  const handle = self.PCECalcHandler(self.PCBossEngine);\n  self.onmessage = ({ data }) => handle(data, (out) => self.postMessage(out));\n})();\n`;
const dataJsFor = (flavor) => '// Generated by build/build.mjs: game data (pokecatch-sim), French names, sprites, styles and the battle Worker, as text.\n'
  + `globalThis.__PCE_ASSETS = {\n  game: ${JSON.stringify(gameText)},\n  fr: ${JSON.stringify(frText)},\n  spr: ${JSON.stringify(sprText)},\n`
  + `  css: ${JSON.stringify(cssText)},\n  worker: ${JSON.stringify(workerSrc)},\n  version: ${JSON.stringify(VERSION)},\n  flavor: ${JSON.stringify(flavor)},\n};\n`;
const overlaySrc = read('src/orion/overlay.js');
const OR = path.join(DIST, 'orion');
fresh(OR);
put(OR, 'manifest.json', read('src/orion/manifest.json'));
copyIcons(OR);
put(OR, 'engine.js', engineSrc);
put(OR, 'calc-handler.js', handlerSrc);
put(OR, 'calc-core.js', coreSrc);
put(OR, 'data.js', dataJsFor('orion'));
put(OR, 'game-team.js', gameTeamSrc);
put(OR, 'overlay.js', overlaySrc);
put(OR, 'LICENSE-pokecatch-sim.txt', licenseText);
const ZIP = path.join(DIST, 'pokecatch-elite-orion.zip');
const nOR = zipDir(OR, ZIP);

// ---------- userscript ----------
const manifest = JSON.parse(read('src/orion/manifest.json'));
const header = [
  '// ==UserScript==',
  `// @name         ${manifest.name}`,
  '// @namespace    pokecatch-guide',
  `// @version      ${manifest.version}`,
  "// @description  Lit ta boîte PokeCatch et trouve l'équipe avec le meilleur % de victoire contre un légendaire en Élite.",
  ...manifest.content_scripts[0].matches.map((m) => `// @match        ${m}`),
  `// @updateURL    ${RAW}pokecatch-elite.user.js`,
  `// @downloadURL  ${RAW}pokecatch-elite.user.js`,
  '// @grant        none',
  '// @run-at       document-idle',
  '// @noframes',
  '// ==/UserScript==',
  '',
  '/* Contient le moteur de combat pokecatch-sim (https://github.com/nukoahgnay/pokecatch-sim), sous licence MIT :',
  ...licenseText.trim().split('\n').map((l) => ` * ${l}`.trimEnd()),
  ' */',
  '',
].join('\n');
// "module" is hidden so that the engine always registers itself as a global
const USER = path.join(DIST, 'pokecatch-elite.user.js');
fs.writeFileSync(USER, `${header}(function () {\n  var module;\n${engineSrc}\n;\n${handlerSrc}\n;\n${coreSrc}\n;\n${dataJsFor('userscript')}\n;\n${gameTeamSrc}\n;\n${overlaySrc}\n})();\n`);

fs.writeFileSync(path.join(DIST, 'version.json'), JSON.stringify({
  version: VERSION,
  files: { orion: RAW + 'pokecatch-elite-orion.zip', firefox: RAW + 'pokecatch-elite-firefox.xpi', userscript: RAW + 'pokecatch-elite.user.js' },
  changes: changes.slice(0, 8),
}, null, 2) + '\n');

console.log(`data: game ${game.meta?.version} · ${Object.keys(poke).length} names · ${Object.keys(moves).length} moves (${missing} without French name)`);
console.log(`firefox: ${nFF} files · ${path.relative(REPO, XPI)} ${kb(XPI)}`);
console.log(`orion: ${nOR} files · ${path.relative(REPO, ZIP)} ${kb(ZIP)}`);
console.log(`userscript: ${path.relative(REPO, USER)} ${kb(USER)}`);
