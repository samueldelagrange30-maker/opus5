// Assembles the userscript and the Safari Web Extension from src/addon.js, and the files the add-on downloads:
//   dist/data.json          guide data (build-data.mjs)
//   dist/sprite-sheet.json  sprite positions + the PNG sheet as a data: URL (sprites.py)
//   dist/version.json       what the add-on checks to know whether to download again
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCRIPT_VERSION = '2.0.0';
const SCHEMA = 1; // bump with SCHEMA in src/addon.js when data.json changes shape
const RAW = 'https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/claude/vigilant-hawking-5u8psv/pokecatch-addon/dist/';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = (f) => path.join(ROOT, 'dist', f);
const hash = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

const data = fs.readFileSync(dist('data.json'), 'utf8');
const ver = JSON.parse(data).version;
const sheet = JSON.parse(fs.readFileSync(dist('sprites.json'), 'utf8'));
sheet.url = 'data:image/png;base64,' + fs.readFileSync(dist('sprites.png')).toString('base64');
const sprites = JSON.stringify(sheet);
fs.writeFileSync(dist('sprite-sheet.json'), sprites);

// "built" only moves when the content does, so an unchanged daily rebuild commits nothing
const v = { schema: SCHEMA, version: ver, data: hash(data), sprites: hash(sprites) };
let old = {};
try { old = JSON.parse(fs.readFileSync(dist('version.json'), 'utf8')); } catch {}
v.built = old.data === v.data && old.sprites === v.sprites && old.built ? old.built : new Date().toISOString();
fs.writeFileSync(dist('version.json'), JSON.stringify(v, null, 2) + '\n');

const code = fs.readFileSync(path.join(ROOT, 'src/addon.js'), 'utf8');
const header = `// ==UserScript==
// @name         PokeCatch Guide (overlay)
// @namespace    pokecatch-guide-overlay
// @version      ${SCRIPT_VERSION}
// @description  Équipes recommandées (boss légendaires, ligues, méga-raids, progression), Pokédex et infos du jour, directement dans PokeCatch Online. Données du guide communautaire, mises à jour automatiquement.
// @match        *://pokecatch-online.app/*
// @match        *://*.pokecatch-online.app/*
// @run-at       document-idle
// @noframes
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @updateURL    ${RAW}pokecatch-guide.user.js
// @downloadURL  ${RAW}pokecatch-guide.user.js
// ==/UserScript==
`;
fs.writeFileSync(dist('pokecatch-guide.user.js'), header + code);

const ext = path.join(ROOT, 'safari-extension');
fs.mkdirSync(ext, { recursive: true });
fs.writeFileSync(path.join(ext, 'content.js'), code);
fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({
  manifest_version: 3,
  name: 'PokeCatch Guide',
  version: SCRIPT_VERSION,
  description: 'Équipes recommandées, Pokédex et infos du jour dans PokeCatch Online (données du guide communautaire, mises à jour automatiquement).',
  content_scripts: [{ matches: ['*://pokecatch-online.app/*', '*://*.pokecatch-online.app/*'], js: ['content.js'], run_at: 'document_idle' }],
  host_permissions: ['https://raw.githubusercontent.com/*'],
  icons: { 48: 'icon-48.png', 128: 'icon-128.png' }
}, null, 2));
for (const f of ['dist/pokecatch-guide.user.js', 'safari-extension/content.js', 'dist/data.json', 'dist/sprite-sheet.json', 'dist/version.json']) console.log(f, (fs.statSync(path.join(ROOT, f)).size / 1024).toFixed(0), 'KB');
