// Calculator: reads the game's save, shows the box with its stats in the chosen Elite tier, and asks the battle
// engine (pokecatch-sim, MIT) for the teams with the best win rate. Shared by both versions of the add-on:
//   - Firefox: a separate tab (calc.html, calc-page.js), battles in a Web Worker;
//   - Orion / userscript: a full-screen panel over the game (overlay.js), battles in the page between short pauses.
// PCECalc.start(env) with env = {
//   root           element or shadow root to draw into
//   mode           'page' | 'overlay'
//   loadAssets()   -> { bundled: game data, FR: French names, SPR: sprite sheet }
//   readSave()     -> { raw, at } or null
//   storeSave(raw) keeps a pasted save (optional)
//   onSaveChange(cb) calls cb(raw) when a fresher save arrives (optional)
//   readLend()     -> the Pokémon lent by friends as last read in the game (JSON text, see PCELend in game-team.js)
//   onLendChange(cb) calls cb(text) when that list changes (optional)
//   createRunner(DATA) -> object with postMessage(msg) and onmessage / onerror, answering like calc-handler.js
//   onClose()      closes the panel (overlay only)
//   applyTeam(job) puts a team into the game (optional; see game-team.js) and returns a message for the player, if any
// }
'use strict';
globalThis.PCECalc = { start };

function template(mode) {
  const overlay = mode === 'overlay';
  return `<div class="pce${overlay ? ' overlay' : ''}">
  <header class="pce-h">
    <h1>🧮 <span class="long">Calculateur </span>Élite</h1>
    <span id="save-pill" class="pill">Chargement…</span>
    <span id="data-pill" class="pill muted"></span>
    <span class="sp"></span>
    ${overlay ? '<button type="button" id="reread" class="hb" title="Relire ma boîte dans le jeu">🔄</button><button type="button" id="close" class="hb" title="Fermer">✕</button>' : ''}
  </header>
  <div class="pce-main">
    <div id="upd" class="card upd" hidden></div>
    <p id="loading" class="card">Chargement des données du jeu…</p>

    <section id="nosave" class="card warn" hidden>
      <h2>Il me faut ta sauvegarde</h2>
      ${overlay
        ? `<p>Je ne trouve pas encore ta sauvegarde sur cette page. Lance ta partie, attends quelques secondes, puis touche <b>🔄</b> en haut.</p>`
        : `<ol><li>Ouvre le jeu (<b>pokecatch-online.app</b>) dans ce navigateur et lance ta partie.</li>
          <li>Clique sur le bouton <b>🧮</b> en bas à gauche de la page du jeu.</li></ol>
          <p>Ta boîte arrive ici toute seule, et elle se met à jour pendant que tu joues.</p>`}
      <p class="small muted">Ta sauvegarde reste dans ton navigateur : rien n'est envoyé sur Internet.</p>
      <details>
        <summary>Autre solution : coller la sauvegarde à la main</summary>
        <p class="small">Sur un ordinateur, sur la page du jeu : touche <kbd>F12</kbd>, onglet <b>Console</b>, tape
          <code>copy(localStorage.getItem('gachamon-save-v1'))</code> puis <kbd>Entrée</kbd>. Colle ensuite le résultat ici :</p>
        <textarea id="paste" rows="4" placeholder="Colle ta sauvegarde ici"></textarea>
        <button id="paste-go" type="button">Utiliser cette sauvegarde</button>
        <p id="paste-err" class="err" hidden></p>
      </details>
    </section>

    <div id="app" hidden>
      <section class="card">
        <h2>1. Choisis le légendaire</h2>
        <div class="row">
          <input id="boss-q" type="search" placeholder="Chercher un légendaire…" autocomplete="off">
          <label class="check"><input type="checkbox" id="only-unl"> Seulement ceux que j'ai débloqués en Élite</label>
        </div>
        <div id="regions" class="seg"></div>
        <div id="bosses" class="boss-grid"></div>
      </section>

      <section class="card">
        <h2>2. Difficulté et options</h2>
        <div id="tiers" class="seg"></div>
        <div id="boss-info" class="info"></div>
        <div class="row">
          <label>Niveaux :
            <select id="lv-mode">
              <option value="real">réels (comme dans ta boîte)</option>
              <option value="rank100">rangs 1 et plus comptés niveau 100</option>
              <option value="all100">tous niveau 100 (pour savoir qui monter)</option>
            </select>
          </label>
          <label class="check"><input type="checkbox" id="away"> Inclure les Pokémon en pension et au Souterrain</label>
        </div>
        <div id="lend" class="lend"></div>
      </section>

      <section class="card">
        <h2>3. Meilleures équipes avec ta boîte</h2>
        <button id="go" class="big" type="button">⚡ Calculer les meilleures équipes</button>
        <div class="row">
          <button id="go-tiers" type="button">📊 Toutes les Élites de ce légendaire</button>
          <button id="go-all" type="button">🌍 Tous mes légendaires d’un coup</button>
        </div>
        <div id="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="results"></div>
      </section>

      <section class="card">
        <h2>4. L’équipe idéale et les Pokémon à aller chercher</h2>
        <p class="small muted" id="dr-intro"></p>
        <div class="row dr-opts">
          <label>Rang de chaque Pokémon : <select id="dr-rank"></select></label>
          <label>Chromatique : <select id="dr-shiny">
            <option value="0.2">oui, bonus max (+20 %)</option>
            <option value="0.1">oui, +10 %</option>
            <option value="0">non</option>
          </select></label>
        </div>
        <button id="go-dream" type="button">🌟 Trouver l’équipe idéale</button>
        <div id="dr-progress" class="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="dr-stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="dr-out"></div>
        <h3 class="sub">🎯 Les Pokémon à aller chercher</h3>
        <p class="small muted" id="ms-intro"></p>
        <div class="row dr-opts">
          <button id="go-miss" type="button">🎯 Quels Pokémon aller chercher</button>
          <label>Rang supposé : <select id="ms-rank"></select></label>
        </div>
        <div id="ms-progress" class="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="ms-stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="ms-out"></div>
      </section>

      <section class="card">
        <h2>5. Qui monter en priorité</h2>
        <p class="small muted" id="up-intro"></p>
        <button id="go-up" type="button">🚀 Trouver qui monter en priorité</button>
        <div class="row lad-pick">
          <label>Ou un Pokémon précis : <select id="lad-sel"></select></label>
          <button id="go-lad" type="button">📈 Rang par rang</button>
        </div>
        <div id="up-progress" class="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="up-stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="up-out"></div>
        <div id="lad-out"></div>
      </section>

      <section class="card">
        <h2>6. Fabrique de bonbons et boss des Pokéblocs</h2>
        <p class="small muted">Deux modes à part, calculés séparément avec toute ta boîte. Leurs règles d’équipe : pas de limite de légendaires,
          1 Méga au plus, et le même Pokémon deux fois seulement si l’un est chromatique et pas l’autre.</p>
        <h3 class="sub">🍬 Fabrique de bonbons</h3>
        <p class="small muted" id="cr-intro"></p>
        <div class="row dr-opts">
          <label>Type du jour : <select id="cr-type"></select></label>
          <button id="go-cr" type="button">🍬 Meilleure équipe pour la Fabrique</button>
        </div>
        <div id="cr-progress" class="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="cr-stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="cr-out"></div>
        <h3 class="sub">🧁 Boss des Pokéblocs</h3>
        <p class="small muted" id="bl-intro"></p>
        <div class="row dr-opts">
          <label>Boss du jour : <select id="bl-boss"></select></label>
          <label>Goût du jour : <select id="bl-taste"></select></label>
          <button id="go-bl" type="button">🧁 Meilleure équipe contre le boss</button>
        </div>
        <div id="bl-progress" class="progress" hidden>
          <div class="bar"><i></i></div>
          <span class="ptxt"></span>
          <button id="bl-stop" class="ghost" type="button">Arrêter</button>
        </div>
        <div id="bl-out"></div>
      </section>

      <section class="card" id="wb">
        <h2>7. Arceus (world boss)</h2>
        <h3 class="sub">🛡️ Attaque du bouclier</h3>
        <p class="small muted" id="wb-intro"></p>
        <div class="row dr-opts"><label>Bonus du jour : <select id="wb-boost"><option value="1">aucun</option><option value="1.5">× 1,5</option><option value="2">× 2</option></select></label></div>
        <div id="wb-out"></div>
        <h3 class="sub">🎯 Capture d’Arceus</h3>
        <p class="small muted" id="wb-cap-intro"></p>
        <div class="row"><button id="go-wb" type="button">🎯 Meilleure équipe pour capturer Arceus</button></div>
      </section>

      <section class="card">
        <h2>8. Pokédex chromatique</h2>
        <div id="sd-out"></div>
      </section>

      <section class="card">
        <h2>9. Tester ta propre équipe</h2>
        <div id="custom" class="slots"></div>
        <div class="row">
          <button id="load-team" type="button">Charger mon équipe du jeu</button>
          <button id="clear-team" class="ghost" type="button">Vider</button>
          <button id="sim" type="button">▶️ Simuler 1 000 combats</button>
          <button id="apply-custom" type="button" class="game" hidden>🎮 Mettre dans le jeu</button>
        </div>
        <div id="sim-out"></div>
      </section>

      <section class="card">
        <h2>10. Ma boîte <span id="box-count" class="muted"></span></h2>
        <p class="small muted" id="box-note"></p>
        <div class="row">
          <input id="box-q" type="search" placeholder="Chercher dans ma boîte…" autocomplete="off">
          <div id="box-f" class="seg"></div>
        </div>
        <div class="table-wrap">
          <table id="box">
            <thead></thead>
            <tbody></tbody>
          </table>
        </div>
      </section>
    </div>

    <footer id="foot" class="small muted"></footer>
  </div>
  <div id="toast" hidden></div>
</div>`;
}

async function start(env) {
  const root = env.root;
  const Engine = globalThis.PCBossEngine;
  root.innerHTML = template(env.mode);
  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pc = (x, d = 1) => `${num(x * 100, d)} %`;
  const wrClass = (w) => (w >= 0.8 ? 'hi' : w >= 0.25 ? 'mid' : 'lo');
  // runs fn on every change of a text field, even if the game page swallows input events
  const onType = (input, fn) => {
    let lastVal = input.value;
    const check = () => { if (input.value !== lastVal) { lastVal = input.value; fn(input.value); } };
    for (const ev of ['input', 'keyup', 'change', 'compositionend', 'search']) input.addEventListener(ev, check);
    let t = null;
    input.addEventListener('focus', () => { clearInterval(t); t = setInterval(() => (input.isConnected ? check() : clearInterval(t)), 250); });
    input.addEventListener('blur', () => { check(); clearInterval(t); });
  };

  try {
    const TIER_FR = ['Normal', 'Élite I', 'Élite II', 'Élite III', 'Élite IV', 'Élite V', 'Élite ✦ chromatique'];
    const REGION_FR = { kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: 'Unys', kalos: 'Kalos' };
    const WEATHER_FR = { rain: '🌧️ Pluie', storm: '⛈️ Orage', sun: '☀️ Grand soleil', sand: '🏜️ Tempête de sable', snow: '❄️ Neige', ash: '🌋 Cendres', fog: '🌫️ Brouillard', blizzard: '🌨️ Blizzard', breeze: '🍃 Brise', gale: '🌪️ Bourrasque' };
    const TIME_FR = { night: '🌙 Nuit', day: '🌞 Jour' };
    const MOON_FR = { full: '🌕 Pleine lune', new: '🌑 Nouvelle lune' };
    const STAT_FR = { hp: 'PV', atk: 'Atq', def: 'Déf', spa: 'Atq Spé', spd: 'Déf Spé', spe: 'Vit' };
    const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

    // ---------- settings kept between visits ----------
    const PREF_KEY = 'pce-prefs';
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); } catch { saved = {}; }
    const pref = Object.assign({ boss: '150:150', tier: 5, lv: 'real', away: true, onlyUnl: true, region: 'all', bossQ: '', boxQ: '', boxF: 'all', sort: 'score', dir: -1, custom: [], drRank: 5, drShiny: '0.2', msRank: 0, crType: null, blBoss: null, blTaste: null, lend: true, lendHide: [], lendAdd: [], wbBoost: 1 }, saved);
    const savePref = () => { try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch { /* private mode */ } };

    // ---------- data: bundled with the add-on, replaced by a newer copy from GitHub when there is one ----------
    async function getJSON(url, ms) {
      const ctl = new AbortController();
      const t = ms ? setTimeout(() => ctl.abort(), ms) : null;
      try {
        const r = await fetch(url, { signal: ctl.signal, cache: 'no-cache' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } finally { clearTimeout(t); }
    }
    const { bundled, FR, SPR } = await env.loadAssets();
    let DATA = bundled;
    let dataFrom = 'intégrées à l’addon';
    let engine = Engine.createEngine(bundled);
    try {
      const remote = await getJSON('https://raw.githubusercontent.com/nukoahgnay/pokecatch-sim/main/src/game-data.json', 6000);
      if (remote?.pokedex && remote.bosses?.length && remote.config && (remote.meta?.syncedAt || '') > (bundled.meta?.syncedAt || '')) {
        engine = Engine.createEngine(remote); // throws if the new data no longer fits the engine: we keep the bundled copy
        DATA = remote;
        dataFrom = 'mises à jour depuis GitHub';
      }
    } catch { /* offline, blocked or incompatible: bundled data */ }
    const DEX = DATA.pokedex;
    const C = DATA.config;

    // ---------- names and sprites ----------
    const nameOf = (id) => {
      if (FR.poke[id]) return FR.poke[id];
      const base = DEX[id]?.base;
      if (base && FR.poke[base]) return `${FR.poke[base]} (forme)`;
      return `#${id}`;
    };
    const moveFr = (k) => FR.moves[k] || k;
    const spr = (id, size = 32) => {
      const p = SPR && (SPR.pos[id] || SPR.pos[DEX[id]?.base]);
      if (!p) return `<span class="sb" style="width:${size}px;height:${size}px"></span>`;
      const [x, y, w, h] = p;
      const k = size / Math.max(w, h, 44);
      const f = (n) => (n * k).toFixed(1) + 'px';
      return `<span class="sb" style="width:${size}px;height:${size}px"><i class="spr" style="width:${f(w)};height:${f(h)};background-position:-${f(x)} -${f(y)};background-size:${f(SPR.w)} ${f(SPR.h)}"></i></span>`;
    };
    // the sprite sheet is set once in a style rule instead of in every sprite
    if (SPR) {
      const st = document.createElement('style');
      st.textContent = `.spr{background-image:url("${SPR.url}")}`;
      root.querySelector('.pce').appendChild(st);
    }
    const isLegend = (m) => !!DEX[m.id]?.legend;
    const isMega = (m) => engine.isMegaMon(m);
    const tasteFr = (t) => {
      if (!t || !t.h) return '—';
      const ups = Object.entries(t.up || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
        .map(([s, v]) => `+${STAT_FR[s]} ${Math.round(engine.tasteEff(v) * 100)} %`);
      return `${ups.join(' ') || '+0'} / −${STAT_FR[t.h]} ${Math.round((DATA.tastes?.dis0 ?? 0.2) * 100)} %`;
    };

    // ---------- the runners that play the battles ----------
    // One runner for everything; the sweeps ("all tiers", "all my legendaries") also use 1 or 2 more, made when first
    // needed, when the battles run in a Worker (on the page, several at once would not be faster).
    let seq = 0;
    const inflight = new Map(); // id of a calculation → its channel, to stop it
    function channel(r) {
      const ch = { r, pending: new Map(), progressCb: new Map(), dead: false };
      r.onmessage = ({ data: m }) => {
        if (m.type === 'progress') { ch.progressCb.get(m.id)?.(m); return; }
        const p = ch.pending.get(m.id);
        if (!p) return;
        ch.pending.delete(m.id);
        ch.progressCb.delete(m.id);
        inflight.delete(m.id);
        if (m.type === 'error') p.reject(new Error(m.error)); else p.resolve(m);
      };
      r.onerror = (e) => {
        ch.dead = true;
        for (const [id, p] of ch.pending) { inflight.delete(id); p.reject(new Error(e.message || 'erreur du calcul')); }
        ch.pending.clear();
      };
      ch.call = (msg, onProgress) => {
        const id = ++seq;
        const promise = new Promise((resolve, reject) => ch.pending.set(id, { resolve, reject }));
        if (onProgress) ch.progressCb.set(id, onProgress);
        inflight.set(id, ch);
        r.postMessage({ ...msg, id });
        promise.id = id;
        return promise;
      };
      return ch;
    }
    const main = channel(env.createRunner(DATA));
    const runner = main.r;
    const call = main.call;
    // stops every calculation in progress
    const cancelAll = () => { for (const [id, ch] of inflight) ch.r.postMessage({ type: 'cancel', target: id }); };
    const HC = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
    // runners for a sweep; "pce-par" in the page's storage forces a number (1 to 4), to compare or if a phone struggles
    const PAR = (() => { try { const v = +localStorage.getItem('pce-par'); if (v >= 1 && v <= 4) return Math.floor(v); } catch { /* storage blocked */ } return HC >= 6 ? 3 : HC >= 2 ? 2 : 1; })();
    const helpers = [];
    async function lanes(n) {
      const want = Math.min(n, PAR) - 1;
      if (runner.kind === 'page' || want <= 0) return [main];
      while (helpers.length < want) {
        let ch;
        try {
          ch = channel(env.createRunner(DATA));
          await Promise.race([ch.call({ type: 'init', data: DATA }), new Promise((_, no) => setTimeout(() => no(new Error('trop lent')), 20000))]);
        } catch { break; }
        if (ch.r.kind === 'page') break; // no Worker for this one: not faster
        if (SAVE) ch.r.postMessage({ type: 'save', raw: SAVE.raw || null });
        helpers.push(ch);
      }
      return [main, ...helpers.filter((h) => !h.dead).slice(0, want)];
    }
    await call({ type: 'init', data: DATA });

    // ---------- what the calculator tells the page around it (the 🧮 button, the tab's title) ----------
    const activity = (state) => { try { if (env.onActivity) env.onActivity(state); } catch { /* nothing to show */ } };

    // ---------- results kept between visits: IndexedDB of this page (never the game's own storage) ----------
    const store = (() => {
      let dbp = null;
      const open = () => (dbp ||= new Promise((res, rej) => {
        if (typeof indexedDB === 'undefined') { rej(new Error('no IndexedDB')); return; }
        const rq = indexedDB.open('pce-calculateur', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => rej(rq.error);
      }));
      const run = async (mode, fn) => {
        const db = await open();
        return new Promise((res, rej) => {
          const t = db.transaction('kv', mode);
          const rq = fn(t.objectStore('kv'));
          t.oncomplete = () => res(rq.result);
          t.onerror = () => rej(t.error);
          t.onabort = () => rej(t.error);
        });
      };
      return {
        get: (k) => run('readonly', (st) => st.get(k)).catch(() => null),
        set: (k, v) => run('readwrite', (st) => st.put(v, k)).catch(() => null),
      };
    })();
    const KEEP_KEY = 'results-v1';
    let keepTimer = null;
    // called after each calculation: everything on screen is written a moment later
    function keep() {
      clearTimeout(keepTimer);
      keepTimer = setTimeout(() => {
        const lastOf = (map, n) => [...map.entries()].slice(-n);
        let data;
        try {
          data = JSON.parse(JSON.stringify({
            v: 1, data: DATA.meta?.version || '', at: Date.now(),
            last, sweep: sweep && sweep.done ? sweep : null,
            up: lastOf(upRes, 20), lad: lastOf(ladRes, 20), ladTeams: lastOf(ladTeams, 10), dr: lastOf(drRes, 20), ms: lastOf(msRes, 20), cr: lastOf(crRes, 20), bl: lastOf(blRes, 20),
          }));
        } catch { return; }
        store.set(KEEP_KEY, data);
      }, 400);
    }
    async function restore() {
      const k = await store.get(KEEP_KEY);
      if (!k || k.v !== 1 || k.data !== (DATA.meta?.version || '')) return;
      for (const [map, list] of [[upRes, k.up], [ladRes, k.lad], [ladTeams, k.ladTeams], [drRes, k.dr], [msRes, k.ms], [crRes, k.cr], [blRes, k.bl]]) {
        for (const [key, val] of list || []) if (!map.has(key)) map.set(key, val);
      }
      if (!last && k.last) last = k.last;
      if (!sweep && k.sweep) sweep = k.sweep;
    }
    const agoTxt = (at) => {
      const min = Math.round((Date.now() - at) / 60000);
      return min < 1 ? 'à l’instant' : min < 60 ? `il y a ${min} min` : min < 48 * 60 ? `il y a ${Math.round(min / 60)} h` : `il y a ${Math.round(min / 1440)} jours`;
    };
    // a result computed with another box (or other settings) than the one on screen
    const staleOf = (r) => !!r && (r.fp !== boxFp || r.lv !== pref.lv || r.away !== pref.away || (r.lend || 'off') !== lendFp());
    const stamp = () => ({ fp: boxFp, lv: pref.lv, away: pref.away, lend: lendFp(), at: Date.now() });

    // ---------- the save ----------
    let SAVE = null;
    let BOX = [];
    let TEAM = new Set();
    let savedAt = 0;
    // what the results depend on: the box (each Pokémon as it is), the shiny Pokédex bonuses and the game data.
    // Results stay valid while it does not change, whenever the save was written.
    let boxFp = '';
    function fingerprint() {
      let h = 2166136261;
      const add = (str) => { for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } };
      for (const m of BOX) add(`${m.uid}|${m.id}|${m.level}|${m.rank}|${m.shiny ? 1 : 0}|${m._source}|${JSON.stringify(m.taste || 0)}|${(m.ban || []).join(',')};`);
      for (const r of Object.keys(REGION_FR)) add(`${r}:${engine.shinyDexInfo(r).bonus};`);
      add(DATA.meta?.version || '');
      return `${(h >>> 0).toString(36)}.${BOX.length}`;
    }
    let saveError = '';
    let currentRaw = null; // the save text in use, to skip reloading an unchanged save
    function loadSave(raw, at) {
      const u = Engine.unpackSave(raw);
      if (!u.mons.length) throw new Error('Aucun Pokémon trouvé dans cette sauvegarde.');
      SAVE = u;
      savedAt = at || Date.now();
      engine.setShinyDexSave(u.raw || null);
      runner.postMessage({ type: 'save', raw: u.raw || null });
      for (const h of helpers) h.r.postMessage({ type: 'save', raw: u.raw || null });
      BOX = u.mons.filter((m) => DEX[m.id]);
      TEAM = new Set((u.team || []).filter(Boolean));
      boxFp = fingerprint();
      currentRaw = raw;
    }
    const frError = (e) => (e instanceof SyntaxError || /[^\u0000-\u024f\s]/.test(e.message) ? 'ce texte n’est pas une sauvegarde complète du jeu.' : e.message);
    // true: a new save was loaded · 'same': unchanged since the last read · false: no readable save
    async function readSave() {
      const s = await env.readSave();
      if (!s || !s.raw) return false;
      if (s.raw === currentRaw) return 'same';
      try { loadSave(s.raw, s.at); saveError = ''; return true; } catch (e) { saveError = frError(e); return false; }
    }
    await readSave();
    async function readLend() {
      if (!env.readLend) return false;
      const before = lendFp();
      setLend(await env.readLend());
      return lendFp() !== before;
    }

    // level rule chosen by the player; "rank100" and "all100" are what-ifs
    function prep(m) {
      if (m.lent) return m; // a friend's Pokémon stays as it is
      const lv = m.level ?? 100;
      if (lv < 100 && (pref.lv === 'all100' || (pref.lv === 'rank100' && engine.rankOf(m) > 0))) return { ...m, level: 100, _origLevel: lv };
      return m;
    }
    const poolMons = () => BOX.filter((m) => pref.away || m._source === 'pc').map(prep);
    const byUid = (uid) => BOX.find((m) => m.uid === uid);

    // ---------- Pokémon lent by friends ----------
    // Read in the game's "Prêtés par tes amis" tab (PCELend), or added here by hand. The game's rules: one borrowed
    // Pokémon per team; never a legendary; the League of the region where it is used must be won, and the one of its
    // own region; once it has brought a friendship point (a win), it is taken until the next day.
    let LEND = { at: 0, list: [] };
    function setLend(text) {
      try {
        const v = typeof text === 'string' ? JSON.parse(text) : text;
        LEND = v && v.v === 1 && Array.isArray(v.list) ? { at: v.at || 0, list: v.list.filter((x) => x && DEX[x.id]) } : { at: 0, list: [] };
      } catch { LEND = { at: 0, list: [] }; }
    }
    const parisDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const lendAll = () => [...LEND.list.filter((x) => !pref.lendHide.includes(x.uid)), ...pref.lendAdd.filter((x) => DEX[x.id])];
    const lentMon = (x) => ({ uid: x.uid, id: x.id, level: Math.max(1, Math.min(100, x.level || 100)), rank: Math.max(0, Math.min(5, x.rank || 0)), shiny: !!x.shiny,
      lent: { from: x.friend || '', name: x.name || 'un ami' }, _source: 'lent' });
    const leagueWon = (r) => {
      if (!r || !SAVE) return true;
      const lg = (DATA.leagues || []).find((l) => l.region === r);
      return !lg || engine.isLeagueEliteUnlocked(lg, SAVE);
    };
    const regFr = (r) => REGION_FR[r] || r;
    const deWho = (n) => (!n ? 'd’un ami' : /^[aeiouyâàéèêîïôûAEIOUYÂÀÉÈÊÎÏÔÛ]/.test(n) ? `d’${n}` : `de ${n}`);
    // why a borrowed Pokémon cannot be used now (null: it can)
    function lentWhy(x) {
      if (DEX[x.id]?.legend) return 'les légendaires ne se prêtent pas';
      if (x.lock === 'today' && x.day === parisDay()) return 'déjà emprunté aujourd’hui : de retour demain';
      const r = shinyRegion(x.id);
      if (!leagueWon(r) || (x.lock === 'region' && x.day === parisDay())) return `il faut d’abord gagner la Ligue de ${regFr(r)}`;
      return null;
    }
    // can a friend's Pokémon be borrowed against this boss (the League of its region won)?
    const lendHere = (b) => !b || (!b.wb && leagueWon(b.region));
    const lentFor = (b) => (pref.lend && lendHere(b) ? lendAll().filter((x) => !lentWhy(x)).map(lentMon) : []);
    const poolFor = (b) => [...poolMons(), ...lentFor(b)];
    const lentByUid = (uid) => { const x = lendAll().find((y) => y.uid === uid); return x ? lentMon(x) : null; };
    const anyUid = (uid) => byUid(uid) || lentByUid(uid);
    // what the search results depend on, beyond the box: the friends' Pokémon that can be borrowed today
    function lendFp() {
      const all = pref.lend ? lendAll() : [];
      if (!all.length) return 'off';
      let h = 2166136261;
      for (const x of all) {
        const str = `${x.uid}|${x.id}|${x.level}|${x.rank}|${x.shiny ? 1 : 0}|${lentWhy(x) ? 0 : 1};`;
        for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      }
      // "2.": the teams found with friends' Pokémon before 1.9.1 (a worse search) are shown as to compute again
      return '2.' + (h >>> 0).toString(36);
    }

    // ---------- bosses ----------
    // the legendaries with an Élite, and Arceus, the world boss: no Élite, but a capture fight in Normal (section 7)
    const BOSSES = DATA.bosses.filter((b) => !b.noElite || b.wb);
    const groupOf = (b) => (b.mega ? 'mega' : b.region);
    const GROUPS = [['all', 'Tous'], ...Object.entries(REGION_FR).filter(([k]) => BOSSES.some((b) => groupOf(b) === k)), ['mega', 'Raids Méga du mardi']];
    const currentBoss = () => BOSSES.find((b) => b.key === pref.boss) || BOSSES.find((b) => b.key === '150:150') || BOSSES[0];
    const unlocked = (b) => !SAVE || (b.wb ? leagueWon('sinnoh') : engine.isBossEliteUnlocked(b, SAVE));
    const doneTier = (b) => (b.wb ? 0 : +(SAVE?.elite?.[b.zoneId]?.t || 0));
    const tiersOf = (b) => (b.wb ? [0] : [0, 1, 2, 3, 4, 5, ...(b.chromaKnobs && C.ELITE?.CHROMA?.ON ? [6] : [])]);
    const zoneLv = (b, tier) => (tier ? C.MAX_LEVEL : b.level);

    function renderBosses() {
      $('#regions').innerHTML = GROUPS.map(([k, l]) => `<button type="button" data-k="${k}" class="${pref.region === k ? 'on' : ''}">${esc(l)}</button>`).join('');
      const q = pref.bossQ.trim().toLowerCase();
      const list = BOSSES.filter((b) => (pref.region === 'all' || groupOf(b) === pref.region)
        && (!pref.onlyUnl || !SAVE || unlocked(b) || b.key === pref.boss)
        && (!q || nameOf(b.foeId).toLowerCase().includes(q)));
      $('#bosses').innerHTML = list.map((b) => {
        const t = doneTier(b);
        const bits = [b.mega ? 'Raid Méga' : b.wb ? 'World boss' : REGION_FR[b.region], WEATHER_FR[b.weather], TIME_FR[b.when], MOON_FR[b.moon]].filter(Boolean).join(' · ');
        const status = b.wb ? (unlocked(b) ? 'capture après la chute du bouclier' : '🔒 gagne la Ligue de Sinnoh')
          : !unlocked(b) ? '🔒 pas débloqué en Élite' : t ? `✓ ${TIER_FR[Math.min(t, 6)]} réussie` : 'pas encore battu en Élite';
        return `<button type="button" class="boss${b.key === pref.boss ? ' on' : ''}${unlocked(b) ? '' : ' locked'}" data-key="${esc(b.key)}">${spr(b.foeId, 40)}
          <span><b>${esc(nameOf(b.foeId))}</b><span class="small muted">${esc(bits)}<br>${esc(status)}</span></span></button>`;
      }).join('') || '<p class="muted">Aucun légendaire ne correspond.</p>';
    }

    function renderTiers() {
      const b = currentBoss();
      if (!tiersOf(b).includes(pref.tier)) pref.tier = tiersOf(b).includes(5) ? 5 : tiersOf(b)[0];
      $('#tiers').innerHTML = tiersOf(b).map((t) => `<button type="button" data-t="${t}" class="${t === pref.tier ? 'on' : ''}">${TIER_FR[t]}</button>`).join('');
      const envTxt = [WEATHER_FR[b.weather], TIME_FR[b.when], MOON_FR[b.moon]].filter(Boolean).join(' · ') || 'pas de météo particulière';
      const t = doneTier(b);
      if (b.wb) {
        $('#boss-info').innerHTML = `${spr(b.foeId, 28)} <b>${esc(nameOf(b.foeId))}</b> · world boss · ${esc(REGION_FR[b.region])}
          <div class="small muted">Le combat de capture, après la chute du bouclier : mode normal, niveau 100, sans Pokémon prêté. Chaque victoire lance une Ball (1 % de chance). L’aura d’Arceus grandit avec le niveau et le rang de ton équipe (sauf pour les chromatiques). Pour les attaques du bouclier, voir la section 7.</div>`;
        return;
      }
      $('#boss-info').innerHTML = `${spr(b.foeId, 28)} <b>${esc(nameOf(b.foeId))}</b> · ${esc(b.mega ? 'Raid Méga du mardi' : REGION_FR[b.region])} · ${esc(envTxt)}
        · ${unlocked(b) ? (t ? `déjà réussi jusqu’en <b>${TIER_FR[Math.min(t, 6)]}</b>` : 'pas encore battu en Élite') : '🔒 pas encore débloqué en Élite'}
        <div class="small muted">${pref.tier ? `Règles de l’Élite : 1 légendaire ou fabuleux et 1 Méga au maximum, pas deux fois la même espèce. Les rangs au-dessus de ${TIER_FR[Math.min(pref.tier, 5)]} ne comptent que pour 1/10.` : 'Mode normal : l’aura du boss grandit avec le niveau et le rang de ton équipe (sauf pour les chromatiques).'}</div>`;
    }

    // ---------- box table ----------
    let scores = new Map();
    let scoreFor = '';
    let scoreBest = 1;
    async function refreshScores() {
      if (!BOX.length) return;
      const key = `${pref.boss}|${pref.tier}|${pref.lv}|${boxFp}`;
      if (key === scoreFor) return;
      scoreFor = key;
      try {
        const r = await call({ type: 'score', pool: BOX.map(prep), boss: currentBoss().key, tier: pref.tier });
        if (scoreFor !== key) return;
        scores = new Map(r.out.map(([uid, s, surv, mv]) => [uid, { s, surv, mv }]));
        scoreBest = Math.max(1e-9, ...r.out.map((x) => x[1]));
        renderBox();
        renderLadSel();
      } catch (e) { toast('Erreur du calcul : ' + e.message); }
    }

    const BOX_F = [['all', 'Tous'], ['core', 'Non légendaires'], ['leg', 'Légendaires'], ['mega', 'Méga'], ['shiny', 'Chromatiques'], ['team', 'Mon équipe']];
    const COLS = [
      ['name', 'Pokémon', 'l'], ['score', 'Contre ce boss', 'l'], ['rank', 'Rang'], ['level', 'Niv.'], ['taste', 'Goût', 'l'],
      ...STATS.map((s) => [s, STAT_FR[s]]), ['total', 'Total'],
    ];
    function rowsOfBox() {
      const b = currentBoss();
      const tier = pref.tier;
      const q = pref.boxQ.trim().toLowerCase();
      const rows = [];
      for (const raw of BOX) {
        const m = prep(raw);
        if (pref.boxF === 'core' && (isLegend(m) || isMega(m))) continue;
        if (pref.boxF === 'leg' && !isLegend(m)) continue;
        if (pref.boxF === 'mega' && !isMega(m)) continue;
        if (pref.boxF === 'shiny' && !m.shiny) continue;
        if (pref.boxF === 'team' && !TEAM.has(m.uid)) continue;
        const nm = nameOf(m.id);
        if (q && !nm.toLowerCase().includes(q)) continue;
        const st = engine.statsOf(m, zoneLv(b, tier), tier);
        const sc = scores.get(m.uid);
        rows.push({ m, nm, st, total: STATS.reduce((a, s) => a + st[s], 0), rank: engine.rankOf(m), eff: engine.effectiveRank(m, tier), sc: sc ? sc.s / scoreBest * 100 : -1, mv: sc?.mv });
      }
      const k = pref.sort, dir = pref.dir;
      const val = (r) => (k === 'name' ? r.nm : k === 'rank' ? r.rank : k === 'level' ? r.m.level : k === 'taste' ? (r.m.taste?.n || 0) : k === 'total' ? r.total : k === 'score' ? r.sc : r.st[k]);
      rows.sort((a, b) => {
        const x = val(a), y = val(b);
        return (typeof x === 'string' ? x.localeCompare(y, 'fr') : x - y) * dir || a.nm.localeCompare(b.nm, 'fr');
      });
      return rows;
    }
    const whereTag = (m) => (m._source === 'pension' ? '<span class="tag">🏠 pension</span>' : m._source === 'under' ? '<span class="tag">⛏️ Souterrain</span>'
      : m.lent ? `<span class="tag lent">🤝 prêté par ${esc(m.lent.name || 'un ami')}</span>` : '') + (TEAM.has(m.uid) ? '<span class="tag">⚔️ équipe</span>' : '');
    const kindTag = (m) => (isMega(m) ? '<span class="tag mega">Méga</span>' : '') + (isLegend(m) ? '<span class="tag leg">Légendaire</span>' : '');
    const rankTxt = (rank, eff) => (eff < rank ? `R${rank} <span class="small muted">(compte ${num(eff, 1)})</span>` : `R${rank}`);

    function renderBox() {
      const tier = pref.tier;
      $('#box-count').textContent = `(${BOX.length} Pokémon)`;
      $('#box-note').textContent = `Statistiques en ${TIER_FR[tier]} contre ${nameOf(currentBoss().foeId)} : rang (compté à 1/10 au-dessus du niveau d’Élite), bonus chromatique, goût et niveau inclus. « Contre ce boss » : force de chaque Pokémon seul contre ce boss, 100 = le meilleur de ta boîte.`;
      $('#box-f').innerHTML = BOX_F.map(([k, l]) => `<button type="button" data-k="${k}" class="${pref.boxF === k ? 'on' : ''}">${l}</button>`).join('');
      $('#box thead').innerHTML = `<tr><th></th>${COLS.map(([k, l, a]) => `<th data-k="${k}" class="${a || ''}${pref.sort === k ? ' on' : ''}">${l}${pref.sort === k ? (pref.dir < 0 ? ' ▼' : ' ▲') : ''}</th>`).join('')}</tr>`;
      const rows = rowsOfBox();
      const inCustom = new Set(pref.custom);
      $('#box tbody').innerHTML = rows.map((r) => {
        const m = r.m;
        const lv = m._origLevel != null ? `${m.level} <span class="small muted">(${m._origLevel})</span>` : m.level;
        const sc = r.sc < 0 ? '<span class="muted">…</span>' : `<span class="score"><i style="width:${Math.max(2, r.sc * 0.6).toFixed(0)}px"></i>${num(r.sc, 0)}</span>${r.mv ? ` <span class="small muted">${esc(moveFr(r.mv))}</span>` : ''}`;
        return `<tr class="${TEAM.has(m.uid) ? 'inteam' : ''}"><td><button type="button" class="add" data-add="${esc(m.uid)}" title="Ajouter à « Tester ta propre équipe »" ${inCustom.has(m.uid) ? 'disabled' : ''}>＋</button></td>
          <td class="l nm"><div class="nmw">${spr(m.id, 30)}<span>${esc(r.nm)}${m.shiny ? ' <span class="shiny" title="Chromatique : +' + Math.round(engine.shinyBonusOf(m) * 100) + ' % de stats">★</span>' : ''}${kindTag(m)}${whereTag(m)}</span></div></td>
          <td class="l">${sc}</td><td>${rankTxt(r.rank, r.eff)}</td><td>${lv}</td><td class="l small taste">${esc(tasteFr(m.taste))}</td>
          ${STATS.map((s) => `<td>${r.st[s]}</td>`).join('')}<td><b>${r.total}</b></td></tr>`;
      }).join('') || `<tr><td colspan="${COLS.length + 1}" class="l muted">Aucun Pokémon ne correspond.</td></tr>`;
    }

    // ---------- best teams ----------
    let last = null; // detailed result shown: { boss, tier, results, ms, quick }
    let running = null; // id of the search being computed, to cancel it
    let busy = false;
    // every Elite tier of one legendary, or the next tier of every legendary, computed in a row:
    // { kind: 'tiers' | 'bosses', boss, rows: [{ boss, tier, status, results, ms }], cleared, done, stopped }
    let sweep = null;
    const QUICK = { fastRuns: 24, midRuns: 80, verifyRuns: 200, topK: 1 }; // lighter search for "all legendaries"
    const stageText = (p, runs = 600) => (p < 12 ? 'Analyse de ta boîte…' : p <= 62 ? 'Essais de remplacements dans les équipes…' : p < 74 ? 'Nouvelle vérification des 12 meilleures équipes…' : `Recherche fine et vérification finale (${runs} combats par équipe)…`);
    const bestTxt = (m) => (m.best != null ? ` Meilleure équipe pour l’instant : ${num(m.best)} %.` : '');
    const bossByKey = (k) => BOSSES.find((x) => x.key === k);

    // the game only takes Pokémon from the PC
    function awayNote(mons) {
      const away = mons.map((m) => byUid(m.uid) || m).filter((m) => m._source === 'pension' || m._source === 'under');
      if (!away.length) return '';
      const one = (m) => `<b>${esc(nameOf(m.id))}</b> ${m._source === 'pension' ? 'est en pension' : 'est au Souterrain'}`;
      const many = away.length > 1;
      return `<div class="tip">⚠️ ${away.map(one).join(', ')} : ${many ? 'reprends-les' : 'reprends-le'} d’abord dans le jeu, sinon ${many ? 'ils ne seront pas placés' : 'il ne sera pas placé'}. Pour ne chercher que dans le PC, décoche « Inclure les Pokémon en pension et au Souterrain » plus haut.</div>`;
    }

    function teamCard(r, i) {
      const s = r.stats;
      const total = s.perMon.reduce((a, p) => a + p.avgDealt + p.avgDot, 0) || 1;
      const line = s.winRate > 0
        ? `victoire en ${num(s.avgWinTurns, 1)} tours en moyenne, ${num(s.avgSurvivors, 1)} Pokémon encore debout`
        : `défaite : le boss garde en moyenne ${pc(s.avgLossBossHpPct, 0)} de ses PV`;
      const mems = r.mons.map((m, j) => {
        const pm = s.perMon[j] || { avgDealt: 0, avgDot: 0, koRate: 0 };
        const rank = engine.rankOf(m), eff = engine.effectiveRank(m, last.tier);
        return `<div class="mem" data-uid="${esc(m.uid)}">${spr(m.id, 44)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}${kindTag(m)}
          <div class="small">${rankTxt(rank, eff)} · Niv. ${m.level}${m._origLevel != null ? ` (vraiment ${m._origLevel})` : ''} ${whereTag(m)}</div>
          <div class="small muted">${pc((pm.avgDealt + pm.avgDot) / total, 0)} des dégâts · mis K.O. ${pc(pm.koRate, 0)} du temps</div></div></div>`;
      }).join('');
      const lentIn = r.mons.find((m) => m.lent);
      const own = last.ownBest != null ? ` Sans emprunt, ta meilleure équipe fait ${pc(last.ownBest)}.` : '';
      const lendTip = lentIn ? `<div class="tip">🤝 <b>${esc(nameOf(lentIn.id))}</b> est prêté par ${esc(lentIn.lent.name || 'un ami')}.${own} Dans le jeu, il est pris jusqu’au lendemain dès qu’il te fait gagner (point d’amitié) : garde-le pour le combat le plus dur de ta journée.</div>` : '';
      const tips = lendTip + (r.banTips || []).map((t) => `<div class="tip">💡 Dans le jeu, désactive l’attaque <b>${esc(moveFr(t.moveKey))}</b> de ${esc(nameOf(t.id))} : ${pc(t.afterWr)} de victoire (${t.deltaWr >= 0 ? '+' : ''}${num(t.deltaWr * 100, 1)} points).</div>`).join('');
      return `<div class="team" data-i="${i}"><div class="team-h"><b>Équipe ${i + 1}</b><span class="wr ${wrClass(s.winRate)}">${pc(s.winRate)}</span>
        <span class="small muted">de victoire (± ${num(s.margin95 * 100, 1)}) · ${line}</span></div>
        <div class="mems">${mems}</div>${tips}
        ${env.applyTeam ? awayNote(r.mons) : ''}
        <div class="row">${env.applyTeam ? `<button type="button" class="game" data-apply="${i}">🎮 Mettre cette équipe dans le jeu</button>` : ''}
        <button type="button" data-use="${i}">Copier dans « Tester ta propre équipe »</button>
        <button type="button" class="ghost" data-verify="${i}">Revérifier sur 3 000 combats</button><span class="small muted" data-vout="${i}"></span></div></div>`;
    }

    // the summary of a sweep is shown while it matches what is on screen
    const sweepShown = () => (sweep && (sweep.kind === 'bosses' || sweep.boss === pref.boss) ? sweep : null);
    const winOf = (row) => (row.status === 'done' && row.results?.length ? row.results[0].stats.winRate : -1);
    // the detailed result for the chosen legendary and tier, if a sweep already computed it
    function fromSweep() {
      const sw = sweepShown();
      const row = sw && sw.rows.find((r) => r.boss === pref.boss && r.tier === pref.tier && r.status === 'done');
      return row ? { boss: row.boss, tier: row.tier, results: row.results, ms: row.ms, quick: sw.kind === 'bosses', fp: sw.fp, lv: sw.lv, away: sw.away, lend: sw.lend, at: sw.at } : null;
    }

    function sweepHtml(sw) {
      const order = { done: 0, run: 1, wait: 2, error: 3 };
      const rows = sw.rows.slice().sort((a, b) => (sw.kind === 'bosses' ? order[a.status] - order[b.status] || winOf(b) - winOf(a) : a.tier - b.tier));
      const tr = (r) => {
        const b = bossByKey(r.boss);
        const t = r.results?.[0];
        const who = sw.kind === 'tiers'
          ? `<b>${TIER_FR[r.tier]}</b>${doneTier(b) >= r.tier ? ' <span class="ok" title="déjà réussie">✓</span>' : ''}`
          : `<div class="nmw">${spr(b.foeId, 30)}<span><b>${esc(nameOf(b.foeId))}</b><br><span class="small muted">${TIER_FR[r.tier]}${b.mega ? ' · le mardi' : ''}</span></span></div>`;
        const wr = r.status === 'done'
          ? (t ? `<span class="wr ${wrClass(t.stats.winRate)}">${pc(t.stats.winRate, 0)}</span>` : '<span class="small muted">aucune équipe possible</span>')
          : r.status === 'run' ? '<span class="small muted">calcul…</span>'
            : r.status === 'error' ? `<span class="err small" title="${esc(r.error || '')}">erreur</span>` : '<span class="small muted">en attente</span>';
        const on = last && last.boss === r.boss && last.tier === r.tier ? ' class="on"' : '';
        return `<tr${on}${t ? ` data-sw="${esc(r.boss)}|${r.tier}"` : ''}><td class="l">${who}</td><td class="l"><span class="team-s">${t ? t.mons.map((m) => spr(m.id, 24)).join('') : ''}</span></td>
          <td>${wr}</td><td>${t ? '<button type="button">Voir</button>' : ''}</td></tr>`;
      };
      const done = sw.rows.filter((r) => r.status === 'done');
      const advice = [];
      if (sw.kind === 'tiers') {
        const b = bossByKey(sw.boss);
        const next = doneTier(b) + 1;
        const nextRow = sw.rows.find((r) => r.tier === next && r.status === 'done' && r.results?.length);
        if (nextRow) advice.push(`👉 Prochaine Élite à battre : <b>${TIER_FR[next]}</b>, ${pc(nextRow.results[0].stats.winRate)} de victoire avec la meilleure équipe.`);
        else if (next > 5 && doneTier(b) >= 5) advice.push('✓ Tu as déjà réussi toutes les Élites de ce légendaire.');
        const good = done.filter((r) => winOf(r) >= 0.5).sort((x, y) => y.tier - x.tier)[0];
        if (good) advice.push(`La plus haute Élite où tu gagnes au moins une fois sur deux : <b>${TIER_FR[good.tier]}</b> (${pc(winOf(good))}).`);
        else if (sw.done && done.length) advice.push('Aucune Élite à 50 % de victoire ou plus avec ta boîte pour l’instant.');
      } else {
        const best = done.filter((r) => r.results?.length).sort((x, y) => winOf(y) - winOf(x))[0];
        if (best) advice.push(`👉 Meilleur choix : <b>${esc(nameOf(bossByKey(best.boss).foeId))}</b> en <b>${TIER_FR[best.tier]}</b>, ${pc(winOf(best))} de victoire.`);
        const ok = done.filter((r) => winOf(r) >= 0.5).length;
        if (sw.done) advice.push(`${ok} légendaire${ok > 1 ? 's' : ''} sur ${done.length} à 50 % de victoire ou plus à leur prochaine Élite.`);
      }
      const head = sw.kind === 'tiers'
        ? `Toutes les Élites contre ${esc(nameOf(bossByKey(sw.boss).foeId))}`
        : 'Tous tes légendaires, à la prochaine Élite à battre';
      const notes = [];
      if (sw.kind === 'bosses') {
        notes.push('Calcul rapide : une équipe par légendaire, vérifiée sur 200 combats (± 7 points). Touche « Voir », puis « ⚡ Calculer les meilleures équipes » pour un résultat précis.');
        if (sw.cleared) notes.push(sw.cleared > 1 ? `${sw.cleared} légendaires déjà réussis jusqu’en Élite V ne sont pas dans la liste.` : 'Un légendaire déjà réussi jusqu’en Élite V n’est pas dans la liste.');
      } else {
        notes.push('Chaque Élite : les 3 meilleures équipes, vérifiées sur 600 combats. Touche « Voir » pour les détails.');
      }
      if (sw.stopped) notes.push(`Calcul arrêté : ${done.length} sur ${sw.rows.length} calculés.`);
      if (sw.done && staleOf(sw)) notes.unshift(`⚠️ Calculé ${sw.at ? agoTxt(sw.at) : 'plus tôt'} avec ta boîte d’avant : relance pour mettre à jour.`);
      return `<div class="sweep"><h3>${head}</h3>${advice.map((a) => `<div class="advice">${a}</div>`).join('')}
        <div class="table-wrap"><table><thead><tr><th class="l">${sw.kind === 'tiers' ? 'Élite' : 'Légendaire'}</th><th class="l">Meilleure équipe</th><th>Victoire</th><th></th></tr></thead>
        <tbody>${rows.map(tr).join('')}</tbody></table></div><p class="small muted">${notes.join(' ')}</p></div>`;
    }

    function renderResults() {
      if (SAVE) renderShiny();
      const out = $('#results');
      const sw = sweepShown();
      let html = sw ? sweepHtml(sw) : '';
      if (!last) {
        if (!sw) html += `<p class="small muted">Le calcul essaie des centaines d’équipes tirées de ta boîte et simule chaque combat avec le moteur du jeu, en respectant les règles de l’Élite. Compte entre 10 secondes et une minute${env.mode === 'overlay' ? ', un peu plus sur téléphone' : ''}${runner.kind === 'page' ? ' (le jeu peut ralentir pendant le calcul)' : ''}.
          « Toutes les Élites » calcule les Élites I à V du légendaire choisi ; « Tous mes légendaires » calcule la prochaine Élite à battre de chaque légendaire débloqué, et peut prendre plusieurs minutes.</p>`;
        out.innerHTML = html;
        return;
      }
      const b = bossByKey(last.boss);
      if (sw) html += `<h3 class="details-h">Détails : ${esc(nameOf(b.foeId))} en ${TIER_FR[last.tier]}</h3>`;
      if (staleOf(last)) html += `<p class="tip">⚠️ Calculé ${last.at ? agoTxt(last.at) : 'plus tôt'} avec ta boîte d’avant : tes Pokémon (ou ceux que tes amis te prêtent) ont changé depuis. Relance le calcul pour le mettre à jour.</p>`;
      if (!last.results.length) {
        out.innerHTML = html + '<p class="err">Aucune équipe possible avec ta boîte pour ce boss (règles de l’Élite).</p>';
        return;
      }
      const how = last.quick
        ? 'calcul rapide : la meilleure équipe, vérifiée sur 200 combats. Touche « ⚡ Calculer les meilleures équipes » pour 3 équipes vérifiées sur 600 combats.'
        : 'les 3 meilleures équipes trouvées, chacune vérifiée sur 600 combats.';
      const noLend = last.ownBest != null && !last.results.some((r) => r.mons.some((m) => m.lent))
        ? '<p class="small muted">🤝 Aucun Pokémon prêté par tes amis ne fait mieux que ta boîte contre ce boss : ces équipes n’en prennent pas.</p>' : '';
      out.innerHTML = `${html}<p class="small muted">Contre <b>${esc(nameOf(b.foeId))}</b> en <b>${TIER_FR[last.tier]}</b> · calculé en ${num(last.ms / 1000, 1)} s · ${how}</p>${noLend}${last.results.map(teamCard).join('')}`;
    }

    const GO_BTNS = ['#go', '#go-tiers', '#go-all', '#go-up', '#go-lad', '#go-dream', '#go-miss', '#go-cr', '#go-bl', '#go-wb'];
    function setBusy(on) {
      busy = on;
      if (!on) activity({ busy: false });
      for (const id of GO_BTNS) $(id).disabled = on;
      $('#progress').hidden = !on;
      if (on) progress(2, 'Préparation…');
    }
    function progress(pct, text) {
      $('#progress .bar i').style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      $('#progress .ptxt').textContent = text;
      activity({ busy: true, pct, text });
    }
    // one search; null if it was stopped
    async function runOne(bossKey, tier, opts, onProgress) {
      const t0 = performance.now();
      const p = call({ type: 'search', pool: poolFor(bossByKey(bossKey)), boss: bossKey, tier, opts }, onProgress);
      running = p.id;
      try {
        const r = await p;
        return r.results ? { results: r.results, ms: performance.now() - t0, ownBest: r.ownBest ?? null } : null;
      } finally {
        running = null;
      }
    }

    async function search() {
      if (!BOX.length || busy) return;
      const b = currentBoss();
      const tier = pref.tier;
      setBusy(true);
      try {
        const r = await runOne(b.key, tier, null, (m) => progress(m.pct, stageText(m.pct) + bestTxt(m)));
        if (r) {
          last = { boss: b.key, tier, ...r, ...stamp() };
          keep();
          // keep the summary of a sweep in step with this more precise result
          const row = sweepShown()?.rows.find((x) => x.boss === b.key && x.tier === tier);
          if (row && sweep.kind === 'tiers') Object.assign(row, r, { status: 'done' });
          renderResults();
        }
      } catch (e) {
        $('#results').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        setBusy(false);
      }
    }

    // ---------- which Pokémon to level up or rank up first ----------
    // one list per legendary, Élite and settings, for the save it was computed with: { tier, lv, res, ms }
    const upRes = new Map();
    const upKey = () => `${pref.boss}|${pref.tier}|${pref.lv}|${pref.away}|${boxFp}`;
    const upShown = () => upRes.get(upKey()) || null;
    function setUpBusy(on) {
      busy = on;
      if (!on) activity({ busy: false });
      for (const id of GO_BTNS) $(id).disabled = on;
      $('#up-progress').hidden = !on;
      if (on) upProgress(1, 'Préparation…');
    }
    function upProgress(pct, text) {
      $('#up-progress .bar i').style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      $('#up-progress .ptxt').textContent = text;
      activity({ busy: true, pct, text });
    }
    async function runUpgrades() {
      if (!BOX.length || busy) return;
      const b = currentBoss();
      const tier = pref.tier;
      // the best team on screen, if it is for this boss and still in the box; else the calculation looks for it first
      const top = last && last.boss === b.key && last.tier === tier && last.results && last.results[0];
      const team = top && top.mons.every((m) => byUid(m.uid)) ? top.mons : null;
      setUpBusy(true);
      const t0 = performance.now();
      const p = call({ type: 'upgrades', pool: poolMons(), boss: b.key, tier, cap: zoneLv(b, tier), rankMax: C.RANK_MAX, team },
        (m) => upProgress(m.pct, m.text || ''));
      running = p.id;
      try {
        const r = await p;
        if (r.result) {
          upRes.set(`${b.key}|${tier}|${pref.lv}|${pref.away}|${boxFp}`, { tier, lv: pref.lv, res: r.result, ms: performance.now() - t0 });
          keep();
          renderUps();
          $('#up-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          toast('Calcul arrêté.');
        }
      } catch (e) {
        $('#up-out').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        running = null;
        setUpBusy(false);
      }
    }
    function renderUps() {
      const b = currentBoss();
      const tier = pref.tier;
      const cap = zoneLv(b, tier);
      $('#up-intro').innerHTML = `Contre <b>${esc(nameOf(b.foeId))}</b> en <b>${TIER_FR[tier]}</b> : quel Pokémon rapporte le plus de % de victoire
        si tu le montes <b>au niveau ${cap}</b> (avec des bonbons) ou <b>d’un rang</b>. Chaque amélioration est essayée sur ta meilleure équipe,
        et sur les Pokémon de ta boîte qui pourraient y entrer. « 📈 Rang par rang » détaille un Pokémon de son rang actuel au rang ${C.RANK_MAX},
        en cherchant à chaque étape la meilleure équipe. Toujours 1 légendaire et 1 Méga au plus par équipe.`;
      const u = upShown();
      $('#up-out').innerHTML = u ? upsHtml(u) : '';
      renderLadSel();
      const l = ladShown();
      $('#lad-out').innerHTML = l ? ladHtml(l) : '';
    }
    function upsHtml(u) {
      const r = u.res;
      const lose = r.base.winRate < 0.02; // no wins yet: what counts is the boss's HP left
      // a clear gain: at least 0.5 point, and more than twice its error margin (from the battle pairs)
      const clear = (g) => (g.dWin >= 0.005 && g.dWin > 2 * g.seWin) || (lose && g.dHp >= 0.005 && g.dHp > 2 * g.seHp);
      const noteworthy = clear;
      const good = r.list.filter(noteworthy).slice(0, 8);
      const nameAt = (uid) => { const m = byUid(uid) || r.team.find((t) => t.uid === uid); return m ? nameOf(m.id) : '?'; };
      const head = `<p class="small">Équipe de départ <span class="up-base">${r.team.map((m) => spr(m.id, 30)).join('')}</span>
        ${lose ? `: le boss garde ${pc(r.base.hpLeft, 0)} de ses PV en moyenne` : `: ${pc(r.base.winRate)} de victoire`} sur ${num(r.runs, 0)} combats.
        ${lose ? 'Comme tu ne gagnes pas encore, le classement se fait sur les PV que garde le boss.' : ''}</p>`;
      const row = (x, i) => {
        const m = byUid(x.uid) || { id: x.id };
        const what = x.kind === 'level' ? `Niveau ${x.from} → ${x.to}` : `Rang ${x.from} → ${x.to}`;
        const why = x.kind === 'level' ? 'avec des bonbons' : (u.tier && x.from >= Math.min(u.tier, 5) ? `ne compte que pour 1/10 en ${TIER_FR[u.tier]}` : '');
        const where = (x.inTeam ? '<span class="tag">⚔️ dans l’équipe</span>' : `<span class="tag">entre à la place de ${esc(nameAt(x.replaces))}</span>`)
          + (m._source ? whereTag(m) : '');
        const already = x.plainGain && clear(x.plainGain)
          ? `<div class="small">💡 Même sans l’améliorer, il fait déjà mieux que ${esc(nameAt(x.replaces))} : ${lose
            ? `le boss garde ${num(x.plainGain.dHp * 100, 1)} % de PV en moins` : `+${num(x.plainGain.dWin * 100, 1)} pt${x.plainGain.dWin >= 0.02 ? 's' : ''} de victoire`}.</div>`
          : '';
        const gain = lose
          ? `−${num(x.dHp * 100, 1)} % PV<small>± ${num(1.96 * x.seHp * 100, 1)} · le boss garde ${pc(x.before.hpLeft, 0)} → ${pc(x.after.hpLeft, 0)}${x.after.winRate > 0 ? ` · ${pc(x.after.winRate)} de victoire` : ''}</small>`
          : `+${num(x.dWin * 100, 1)} pt${x.dWin >= 0.02 ? 's' : ''}<small>± ${num(1.96 * x.seWin * 100, 1)} · ${pc(x.before.winRate)} → ${pc(x.after.winRate)}</small>`;
        return `<div class="up"><span class="n">${i + 1}</span>${spr(m.id, 40)}<div class="w"><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''} ${where}
          <div><b>${what}</b>${why ? ` <span class="small muted">· ${esc(why)}</span>` : ''}</div>${already}
          <button type="button" class="ghost lad-b" data-lad="${esc(x.uid)}">📈 Rang par rang</button></div><div class="g">${gain}</div></div>`;
      };
      const notes = [
        `Chaque gain est mesuré sur ${num(r.runs, 0)} combats rejoués avec les mêmes tirages qu’avant l’amélioration ; « ± » est sa marge d’erreur. Seuls les gains nets sont listés.`,
        u.tier ? `En ${TIER_FR[u.tier]}, un rang au-dessus de ${Math.min(u.tier, 5)} ne compte que pour 1/10 : au-delà, monter le rang rapporte peu.` : '',
        u.lv === 'all100' ? 'Réglage « tous niveau 100 » : les gains de niveau ne sont pas comptés. Choisis « réels » pour les voir.' : '',
        'Après chaque amélioration, refais le calcul : l’ordre peut changer.',
      ].filter(Boolean);
      const body = good.length
        ? `<div class="ups">${good.map(row).join('')}</div>`
        : `<p>Monter un seul Pokémon ne change presque rien contre ce boss (aucun gain net sur ${r.tried} essais) : ${lose
          ? 'il te faut des Pokémon plus forts, ou essaie une Élite plus basse.' : 'ta meilleure équipe est déjà presque au maximum de ce qu’elle peut faire.'}</p>`;
      return `${head}${body}<p class="small muted">${notes.map(esc).join('<br>')} · calculé en ${num(u.ms / 1000, 1)} s.</p>`;
    }

    // ---------- the best team possible, among every Pokémon of the game ----------
    const drRes = new Map(); // boss|tier|rank|shiny → { tier, res, ms }
    const drKey = () => `${pref.boss}|${pref.tier}|${pref.drRank}|${pref.drShiny}`;
    function setDrBusy(on) {
      busy = on;
      if (!on) activity({ busy: false });
      for (const id of GO_BTNS) $(id).disabled = on;
      $('#dr-progress').hidden = !on;
      if (on) drProgress(1, 'Préparation…');
    }
    function drProgress(pct, text) {
      $('#dr-progress .bar i').style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      $('#dr-progress .ptxt').textContent = text;
      activity({ busy: true, pct, text });
    }
    async function runDream() {
      if (busy) return;
      const b = currentBoss();
      const key = drKey();
      setDrBusy(true);
      $('#dr-out').innerHTML = '';
      const t0 = performance.now();
      const p = call({ type: 'dream', boss: b.key, tier: pref.tier, rank: +pref.drRank, shiny: +pref.drShiny }, (m) => drProgress(m.pct, m.text || ''));
      running = p.id;
      try {
        const r = await p;
        if (r.result) {
          drRes.set(key, { tier: pref.tier, res: r.result, ms: performance.now() - t0 });
          keep();
          renderDream();
          $('#dr-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          toast('Calcul arrêté.');
        }
      } catch (e) {
        $('#dr-out').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        running = null;
        setDrBusy(false);
      }
    }
    function renderDream() {
      const b = currentBoss();
      const tier = pref.tier;
      $('#dr-rank').innerHTML = Array.from({ length: C.RANK_MAX + 1 }, (_, r) => C.RANK_MAX - r)
        .map((r) => `<option value="${r}"${r === +pref.drRank ? ' selected' : ''}>R${r}</option>`).join('');
      $('#dr-shiny').value = String(pref.drShiny);
      const over = tier && +pref.drRank > Math.min(tier, 5)
        ? ` En ${TIER_FR[tier]}, les rangs au-dessus de ${Math.min(tier, 5)} ne comptent que pour 1/10.` : '';
      $('#dr-intro').innerHTML = `Contre <b>${esc(nameOf(b.foeId))}</b> en <b>${TIER_FR[tier]}</b> : la meilleure équipe possible parmi
        les ${Object.keys(DEX).length} Pokémon du jeu (Méga compris), <b>sans regarder ta boîte</b>. Chaque Pokémon est au niveau 100,
        au rang choisi, chromatique si tu le veux, avec le meilleur goût pour ce boss. 1 légendaire et 1 Méga au plus.${over}`;
      const d = drRes.get(drKey());
      $('#dr-out').innerHTML = d ? dreamHtml(d) : '';
      $('#ms-rank').innerHTML = Array.from({ length: C.RANK_MAX + 1 }, (_, r) => r)
        .map((r) => `<option value="${r}"${r === +pref.msRank ? ' selected' : ''}>R${r}${r === 0 ? ' (tout juste attrapé)' : ''}</option>`).join('');
      $('#ms-intro').innerHTML = `Les Pokémon qui <b>ne sont pas dans ta boîte</b> et qui feraient le plus monter ton % contre ${esc(nameOf(b.foeId))}
        en ${TIER_FR[tier]}, et le meilleur duo. Chacun est essayé dans ta meilleure équipe comme s’il venait d’être attrapé puis monté
        au niveau ${zoneLv(b, tier)}, au rang choisi, sans goût et pas chromatique ; avec où le trouver.`;
      const u = msShown();
      $('#ms-out').innerHTML = u ? missHtml(u) : '';
    }
    // the copies of this Pokémon in the box, the strongest first
    const ownedOf = (id) => BOX.filter((m) => m.id === id).sort((a, c) => engine.rankOf(c) - engine.rankOf(a) || c.level - a.level || (c.shiny ? 1 : 0) - (a.shiny ? 1 : 0));
    function tasteName(t) {
      if (!t || !t.h) return '';
      const up = Object.entries(t.up || {}).filter(([, v]) => v > 0).sort((a, c) => c[1] - a[1])[0];
      return up ? DATA.tastes?.natures?.[up[0]]?.[t.h] || '' : '';
    }
    function dreamHtml(d) {
      const r = d.res;
      const tier = d.tier;
      const b = currentBoss();
      const card = (t, i) => {
        const v = t.view;
        const total = t.perMon.reduce((a, p) => a + p.dealt, 0) || 1;
        const line = v.winRate > 0
          ? `en ${num(v.turns, 1)} tours en moyenne, ${num(v.survivors, 1)} Pokémon encore debout quand tu gagnes`
          : `le boss garde en moyenne ${pc(v.hpLeft, 0)} de ses PV`;
        let have = 0;
        const mems = t.mons.map((m, j) => {
          const pm = t.perMon[j] || { dealt: 0, ko: 0 };
          const own = ownedOf(m.id);
          if (own.length) have++;
          const o = own[0];
          const ownTxt = o
            ? `<span class="tag own">✅ dans ta boîte : R${engine.rankOf(o)} · Niv. ${o.level}${o.shiny ? ' ★' : ''}${o._source === 'pension' ? ' · pension' : o._source === 'under' ? ' · Souterrain' : ''}</span>`
            : '<span class="tag miss">pas dans ta boîte</span>';
          const tn = tasteName(m.taste);
          return `<div class="mem">${spr(m.id, 44)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}${kindTag(m)} ${ownTxt}
            <div class="small">${rankTxt(engine.rankOf(m), engine.effectiveRank(m, tier))} · Niv. ${m.level} · Goût : ${tn ? `<b>${esc(tn)}</b> ` : ''}(${tasteFr(m.taste)})</div>
            <div class="small muted">${t.moves[j] ? `Attaque : ${esc(moveFr(t.moves[j]))} · ` : ''}${pc(pm.dealt / total, 0)} des dégâts · ${pm.ko < 0.005 ? 'jamais mis K.O.' : `mis K.O. ${pc(pm.ko, 0)} du temps`}</div></div></div>`;
        }).join('');
        return `<div class="team dream"><div class="team-h"><b>${i ? `Autre très bonne équipe ${i}` : '🌟 L’équipe idéale'}</b>
          <span class="wr ${wrClass(v.winRate)}">${pc(v.winRate)}</span>
          <span class="small muted">de victoire sur ${num(r.runs, 0)} combats · ${line}</span></div>
          <div class="mems">${mems}</div>
          <p class="small ${have === t.mons.length ? 'ok' : 'muted'}">${have === t.mons.length ? '✅ Tu as les 6 dans ta boîte.' : `Tu en as ${have} sur ${t.mons.length} dans ta boîte.`}</p></div>`;
      };
      const notes = [];
      const mine = last && last.boss === b.key && last.tier === tier && last.results && last.results[0];
      if (mine) notes.push(`Ta meilleure équipe avec ta boîte (section 3) : <b>${pc(mine.stats.winRate)}</b> de victoire.`);
      notes.push(`Rang ${r.rank}, niveau 100, ${r.shiny ? `chromatique (+${Math.round(r.shiny * 100)} % de stats)` : 'pas chromatique'}.
        Les goûts de l’équipe idéale sont réglés en combat ; ceux des autres équipes par une estimation rapide.
        Pour un goût : un Pokébloc arc-en-ciel tire au hasard le goût détesté (refais-le jusqu’à avoir le bon), puis les Pokéblocs de couleur montent le goût aimé :
        +20 % sur une stat, ou +10 % sur deux.`);
      notes.push(`Calculé en ${num(d.ms / 1000, 1)} s.`);
      return `${r.teams.map(card).join('')}<p class="small muted">${notes.join(' ')}</p>`;
    }

    // ---------- a newer version of the add-on ----------
    // dist/version.json on GitHub says which version is the latest and what changed; read at most twice a day.
    // The add-on cannot install itself: the notice gives the file to download (the userscript managers update by themselves).
    const UPDATE_URL = 'https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/claude/vigilant-hawking-5u8psv/pokecatch-elite-firefox/dist/version.json';
    const newer = (a, b) => {
      const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
      for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
      return false;
    };
    async function checkUpdate() {
      if (!env.version) return;
      let st = {};
      try { st = JSON.parse(localStorage.getItem('pce-update') || '{}') || {}; } catch { /* storage blocked */ }
      let info = st.info;
      if (!info || Date.now() - (st.at || 0) > 12 * 3600e3) {
        info = await getJSON(UPDATE_URL, 8000).catch(() => null) || info;
        try { localStorage.setItem('pce-update', JSON.stringify({ ...st, at: Date.now(), info })); } catch { /* storage blocked */ }
      }
      if (!info || !info.version || !newer(info.version, env.version) || st.later === info.version) return;
      const files = info.files || {};
      const flavor = env.flavor || 'orion';
      const link = flavor === 'firefox' ? files.firefox : flavor === 'userscript' ? files.userscript : files.orion;
      const what = flavor === 'firefox' ? 'Télécharger pour Firefox (.xpi)' : flavor === 'userscript' ? 'Mettre à jour le script' : 'Télécharger pour Orion (.zip)';
      const how = flavor === 'userscript'
        ? 'Ton gestionnaire de scripts l’installe en général tout seul ; sinon, touche le bouton.'
        : flavor === 'firefox' ? 'Télécharge le fichier puis ouvre-le avec Firefox.'
          : 'Télécharge le fichier, puis dans Orion : réglages des extensions, retire l’ancienne version et installe le nouveau fichier.';
      const notes = (info.changes || []).filter((c) => newer(c.version, env.version)).flatMap((c) => c.notes || []).slice(0, 8);
      const box = $('#upd');
      box.innerHTML = `<b>🆕 Nouvelle version ${esc(info.version)} disponible</b> <span class="small muted">(tu as la ${esc(env.version)})</span>
        ${notes.length ? `<ul class="small">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        <p class="small muted">${how}</p>
        <div class="row">${link && /^https:\/\/raw\.githubusercontent\.com\//.test(link) ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${what}</a>` : ''}
        <button type="button" class="ghost" id="upd-later">Plus tard</button></div>`;
      box.hidden = false;
      $('#upd-later').addEventListener('click', () => {
        box.hidden = true;
        try { localStorage.setItem('pce-update', JSON.stringify({ ...st, at: Date.now(), info, later: info.version })); } catch { /* storage blocked */ }
      });
    }

    // ---------- the Pokémon to go and get ----------
    const msRes = new Map(); // boss|tier|lv|away|box|rank → { tier, res, ms }
    const msKey = () => `${pref.boss}|${pref.tier}|${pref.lv}|${pref.away}|${boxFp}|${pref.msRank}`;
    const msShown = () => msRes.get(msKey()) || null;
    function setMsBusy(on) {
      busy = on;
      if (!on) activity({ busy: false });
      for (const id of GO_BTNS) $(id).disabled = on;
      $('#ms-progress').hidden = !on;
      if (on) msProgress(1, 'Préparation…');
    }
    function msProgress(pct, text) {
      $('#ms-progress .bar i').style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      $('#ms-progress .ptxt').textContent = text;
      activity({ busy: true, pct, text });
    }
    async function runMissing() {
      if (!BOX.length || busy) return;
      const b = currentBoss();
      const tier = pref.tier;
      const top = last && last.boss === b.key && last.tier === tier && !staleOf(last) && last.results && last.results[0];
      const team = top && top.mons.every((m) => byUid(m.uid)) ? top.mons : null;
      const key = msKey();
      setMsBusy(true);
      $('#ms-out').innerHTML = '';
      const t0 = performance.now();
      const p = call({ type: 'missing', pool: poolMons(), boss: b.key, tier, cap: zoneLv(b, tier), rank: +pref.msRank, team }, (m) => msProgress(m.pct, m.text || ''));
      try {
        const r = await p;
        if (r.result) {
          msRes.set(key, { tier, res: r.result, ms: performance.now() - t0 });
          keep();
          renderDream();
          $('#ms-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          toast('Calcul arrêté.');
        }
      } catch (e) {
        $('#ms-out').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        setMsBusy(false);
      }
    }
    // where to find a Pokémon (from the guide's data): a few places, how a legendary is met, what it evolves from
    function whereOf(id) {
      const w = FR.where?.[id] || {};
      const out = [];
      if (w.l) out.push(`Légendaire : ${w.l}`);
      for (const x of w.w || []) out.push(x);
      if (w.more) out.push(`et ${w.more} autre${w.more > 1 ? 's' : ''} endroit${w.more > 1 ? 's' : ''}`);
      if (w.f) out.push(`Évolue de ${nameOf(w.f[0])} (${w.f[1]})`);
      if (!out.length && DEX[id]?.base && DEX[id].base !== id && FR.where?.[DEX[id].base]) return whereOf(DEX[id].base).map((x) => `${nameOf(DEX[id].base)} : ${x}`);
      return out;
    }
    const whereHtml = (id, n = 4) => {
      const w = whereOf(id);
      const cut = (x) => (x.length > 150 ? `<li title="${esc(x)}">${esc(x.slice(0, 147).replace(/\s+\S*$/, ''))}…</li>` : `<li>${esc(x)}</li>`);
      return w.length ? `<ul class="where">${w.slice(0, n).map(cut).join('')}</ul>` : '<div class="small muted">Lieu inconnu dans le guide (événement ?).</div>';
    };
    function missHtml(u) {
      const r = u.res;
      const lose = r.base.winRate < 0.02;
      const memb = (uid) => byUid(uid);
      const gainTxt = (x) => (lose
        ? `−${num(x.dHp * 100, 1)} % PV<small>± ${num(1.96 * x.seHp * 100, 1)} · le boss garde ${pc(r.base.hpLeft, 0)} → ${pc(x.after.hpLeft, 0)}</small>`
        : `${x.dWin >= 0 ? '+' : '−'}${num(Math.abs(x.dWin) * 100, 1)} pts<small>± ${num(1.96 * x.seWin * 100, 1)} · ${pc(r.base.winRate)} → ${pc(x.after.winRate)}</small>`);
      const clear = (x) => (lose ? x.dHp >= 0.005 && x.dHp > 2 * x.seHp : x.dWin >= 0.005 && x.dWin > 2 * x.seWin);
      const list = r.list.filter(clear);
      const head = `<p class="small">Ta meilleure équipe : <b>${lose ? `le boss garde ${pc(r.base.hpLeft, 0)} de ses PV` : `${pc(r.base.winRate)} de victoire`}</b>
        sur ${num(r.runs, 0)} combats. ${r.lacking} Pokémon ne sont pas dans ta boîte ; les ${r.tried} plus prometteurs ont été essayés.</p>`;
      let pairHtml = '';
      if (r.pair && clear(r.pair)) {
        const out = r.team.filter((uid) => !r.pair.team.some((y) => y.uid === uid)).map(memb).filter(Boolean);
        pairHtml = `<div class="advice">🎯 Le meilleur duo : ${r.pair.ids.map((id) => `${spr(id, 28)}<b>${esc(nameOf(id))}</b>`).join(' + ')}
          ${out.length ? `à la place de ${out.map((m) => esc(nameOf(m.id))).join(' et ')}` : ''} :
          <b>${lose ? `le boss garde ${pc(r.base.hpLeft, 0)} → ${pc(r.pair.after.hpLeft, 0)} de PV` : `${pc(r.base.winRate)} → ${pc(r.pair.after.winRate)}`}</b>
          (${lose ? `−${num(r.pair.dHp * 100, 1)} % PV` : `+${num(r.pair.dWin * 100, 1)} pts`}).</div>`;
      }
      const rows = list.slice(0, 8).map((x, i) => {
        const out = memb(x.replaces);
        const mon = { id: x.id };
        return `<div class="up ms"><span class="n">${i + 1}</span>${spr(x.id, 40)}<div class="w"><b>${esc(nameOf(x.id))}</b>${kindTag(mon)}
          ${out ? `<span class="small muted"> · à la place de ${esc(nameOf(out.id))}</span>` : ''}${whereHtml(x.id, 3)}</div>
          <div class="g">${gainTxt(x)}</div></div>`;
      }).join('');
      const none = list.length ? '' : `<p class="small muted">Aucun Pokémon qui te manque ne ferait monter nettement ton % avec ces réglages${pref.msRank ? '' : ' (essaie un rang supposé plus haut)'}.</p>`;
      const notes = `<p class="small muted">« ± » est la marge d’erreur sur ${num(r.runs, 0)} combats rejoués avec les mêmes tirages ; seuls les gains nets sont listés.
        Le gain compte ton équipe telle qu’elle est, avec le nouveau à la meilleure place : en refaisant le calcul ⚡ après l’avoir attrapé, l’équipe peut encore s’améliorer.
        Calculé en ${num(u.ms / 1000, 1)} s.</p>`;
      return `${head}${pairHtml}<div class="ups">${rows}</div>${none}${notes}`;
    }

    // ---------- Fabrique de bonbons and boss des Pokéblocs ----------
    const TASTE_FR = { atk: 'Attaque', def: 'Défense', spa: 'Atq. Spé.', spd: 'Déf. Spé.', spe: 'Vitesse' };
    const BLOC_COLOR = { atk: 'rouges', def: 'jaunes', spa: 'bleus', spd: 'verts', spe: 'roses' };
    const ITEM_FR = { 'exp-candy-xl': 'Bonbons Exp. XL', 'exp-candy-big': 'Bonbons Exp. Big', 'rare-candy': 'Super Bonbons' };
    const CR_TYPES = Object.keys(DATA.candyRun?.pools || {});
    const BL = DATA.blocBoss || null;
    const MULTI = BL?.MULTI?.TASTE || 'all';
    const typeFr = (t) => FR.types?.[t] || t;
    const roman = (r) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.floor(r) - 1] + (r % 1 ? '+' : '');
    const stepName = (st) => (st.r ? `Rang ${roman(st.r)}` : `Niv. ${st.lv}`);
    const crRes = new Map(); // type|lv|away|box → { res, ms, at }
    const blRes = new Map(); // boss|taste|lv|away|box → { res, ms, at }
    const lastCandy = () => SAVE?.raw?.candy?.last || null;
    const lastBloc = () => SAVE?.raw?.bloc?.last || null;
    const crType = () => (CR_TYPES.includes(pref.crType) ? pref.crType : CR_TYPES.includes(lastCandy()?.type) ? lastCandy().type : CR_TYPES[0]);
    const blBoss = () => (BL?.BOSSES.includes(+pref.blBoss) ? +pref.blBoss : BL?.BOSSES.includes(+lastBloc()?.boss) ? +lastBloc().boss : BL?.BOSSES[0]);
    const blTaste = () => {
      const ok = [...Object.keys(TASTE_FR), MULTI];
      return ok.includes(pref.blTaste) ? pref.blTaste : ok.includes(lastBloc()?.taste) ? lastBloc().taste : 'atk';
    };
    const crKey = () => `${crType()}|${pref.lv}|${pref.away}|${boxFp}`;
    const blKey = () => `${blBoss()}|${blTaste()}|${pref.lv}|${pref.away}|${boxFp}`;
    // the team set for the mode in the game (its own team screen)
    const evTeam = (key) => (SAVE?.eventTeams?.[key] || []).filter((uid) => byUid(uid));
    // with linked regions, the game keeps the linked side's Pokémon out of both modes
    const evPool = () => {
      const to = SAVE?.raw?.link?.to;
      return poolMons().filter((m) => !to || (m.reg || 'kanto') !== to);
    };
    const dayFr = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d.split('-').reverse().join('/') : '');
    function setEvBusy(which, on) {
      busy = on;
      if (!on) activity({ busy: false });
      for (const id of GO_BTNS) $(id).disabled = on;
      $(`#${which}-progress`).hidden = !on;
      if (on) evProgress(which, 1, 'Préparation…');
    }
    function evProgress(which, pct, text) {
      $(`#${which}-progress .bar i`).style.width = Math.max(2, Math.min(100, pct)).toFixed(1) + '%';
      $(`#${which}-progress .ptxt`).textContent = text;
      activity({ busy: true, pct, text });
    }
    async function runEvent(which) {
      if (!BOX.length || busy || (which === 'bl' && !BL) || (which === 'cr' && !CR_TYPES.length)) return;
      const key = which === 'cr' ? crKey() : blKey();
      const msg = which === 'cr'
        ? { type: 'candy', pool: evPool(), ctype: crType(), team: evTeam('candy') }
        : { type: 'bloc', pool: evPool(), boss: blBoss(), taste: blTaste(), team: evTeam('bloc') };
      setEvBusy(which, true);
      $(`#${which}-out`).innerHTML = '';
      const t0 = performance.now();
      try {
        const r = await call(msg, (p) => evProgress(which, p.pct, p.text || ''));
        if (r.result) {
          (which === 'cr' ? crRes : blRes).set(key, { res: r.result, ms: performance.now() - t0, at: Date.now() });
          keep();
          renderEvents();
          $(`#${which}-out`).scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          toast('Calcul arrêté.');
        }
      } catch (e) {
        $(`#${which}-out`).innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        setEvBusy(which, false);
      }
    }
    const evChip = (m, extra = '') => `<div class="mem" data-uid="${esc(m.uid)}">${spr(m.id, 40)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}${kindTag(m)}
      <div class="small">R${engine.rankOf(m)} · Niv. ${Math.min(100, m.level)} ${whereTag(m)}</div>${extra}</div></div>`;
    // the 🎮 button of a team: placed in the mode's own team window, in the game
    const evPut = (which, i, mons) => (env.applyTeam
      ? `${awayNote(mons)}<div class="row"><button type="button" class="game" data-evput="${which}|${i}">🎮 Mettre cette équipe dans le jeu</button></div>`
      : '');
    async function putEvent(which, i) {
      const u = which === 'cr' ? crRes.get(crKey()) : blRes.get(blKey());
      const t = u?.res.teams[i];
      if (!t) return;
      const mons = t.uids.map(byUid).filter(Boolean);
      const job = {
        kind: which === 'cr' ? 'candy' : 'bloc',
        size: which === 'cr' ? 6 : 10,
        boss: which === 'cr' ? 'Fabrique de Bonbons' : 'Boss des Pokéblocs',
        tier: '',
        mons: mons.map((m) => ({ uid: m.uid, id: m.id, num: DEX[m.id]?.num ?? m.id, name: nameOf(m.id), where: m._source || 'pc' })),
      };
      try {
        const msg = await env.applyTeam(job);
        if (msg) toast(msg);
      } catch (e) {
        toast('Impossible d’envoyer l’équipe au jeu : ' + e.message);
      }
    }
    function crHtml(u) {
      const r = u.res;
      const few = (list) => (list.length > 8 ? list.filter((_, i) => i % Math.ceil(list.length / 8) === 0) : list);
      const teamHtml = (t, title, mineToo, i) => {
        const ms = t.uids.map(byUid).filter(Boolean);
        const marks = few(t.marks).map(([f, p]) => `${f} : <b>${pc(p, 0)}</b>`).join(' · ');
        const got = Object.entries(t.got).filter(([, v]) => v >= 0.5).map(([k, v]) => `${num(v, 0)} ${ITEM_FR[k] || k}`).join(', ');
        return `<div class="team ev${mineToo ? ' mine' : ''}"><div class="team-h"><b>${title}</b><span class="wr ev">étage ${num(t.floor, 1)}</span>
          <span class="small muted">en moyenne</span></div>
          <div class="mems">${ms.map((m) => evChip(m)).join('')}</div>
          <p class="small">${marks ? `Chances de passer l’étage ${marks}` : `La course s’arrête presque toujours vers l’étage ${Math.round(t.floor)}.`}</p>
          ${got ? `<p class="small">Gagné en moyenne par course : ${got}.</p>` : ''}${mineToo ? '' : evPut('cr', i, ms)}</div>`;
      };
      const teams = r.teams.map((t, i) => teamHtml(t, i ? `Autre bonne équipe ${i}` : '🍬 Équipe conseillée', false, i)).join('');
      const mine = r.mine
        ? teamHtml(r.mine, 'Ton équipe de la Fabrique dans le jeu', true)
        : '<p class="small muted">Tu n’as pas encore d’équipe pour la Fabrique dans le jeu.</p>';
      const gain = r.mine ? r.teams[0].floor - r.mine.floor : 0;
      const head = r.mine && gain >= 0.5
        ? `<div class="advice">👉 Avec l’équipe conseillée : <b>étage ${num(r.teams[0].floor, 1)}</b> en moyenne, contre ${num(r.mine.floor, 1)} avec ton équipe actuelle (+${num(gain, 1)} étages).</div>`
        : r.mine ? '<div class="advice">👍 Ton équipe actuelle de la Fabrique est déjà parmi les meilleures possibles.</div>' : '';
      return `${head}${teams}${mine}
        <p class="small muted">Adversaires : 6 Pokémon de type ${esc(typeFr(r.ctype))} tirés parmi les ${r.pool} possibles (les mêmes pour chaque équipe comparée) ;
        niveau 80 au 1er étage puis 100 dès l’étage 56, rang 1 à 5 de l’étage 60 à 80, puis +4 % de stats à chaque étage.
        Tous les 5 étages, les bonbons sont donnés et toute l’équipe est soignée ; entre deux, les PV restent d’un combat à l’autre.
        ${num(r.runs, 0)} courses par équipe (${num(r.fights, 0)} combats simulés en tout, ${num(u.ms / 1000, 1)} s).
        Dans le jeu, environ 3 combats sur 10 se jouent à 2 contre 2 : ils sont simulés ici en 1 contre 1.
        ${env.applyTeam ? 'Le bouton 🎮 ouvre l’onglet Raids, puis la Fabrique de Bonbons, et y place l’équipe (pas pendant une course).' : 'Pour mettre l’équipe dans le jeu : Raids → Fabrique de Bonbons → Équipe.'}</p>`;
    }
    function blHtml(u) {
      const r = u.res;
      const loot = (hit) => {
        let g = 0, rb = 0;
        hit.forEach((p, i) => {
          for (let j = 1; j <= i; j++) { g += p * r.steps[j].g; rb += p * r.steps[j].rb; }
        });
        return { g, rb };
      };
      const color = r.multi ? 'de toutes les couleurs' : BLOC_COLOR[r.taste] || '';
      const teamHtml = (t, title, mineToo, i) => {
        const total = t.per.reduce((a, x) => a + x.dealt, 0) || 1;
        const chips = t.per.map((x) => {
          const m = byUid(x.uid);
          return m ? evChip(m, `<div class="small muted">${esc(moveFr(x.move))} · ${pc(x.dealt / total, 0)} des dégâts</div>`) : '';
        }).join('');
        const most = t.stepsHit.indexOf(Math.max(...t.stepsHit));
        const dist = t.stepsHit.map((p, i) => [i, p]).filter(([, p]) => p >= 0.01).map(([i, p]) => `${stepName(r.steps[i])} : <b>${pc(p, 0)}</b>`).join(' · ');
        const { g, rb } = loot(t.stepsHit);
        return `<div class="team ev${mineToo ? ' mine' : ''}"><div class="team-h"><b>${title}</b><span class="wr ev">${esc(stepName(r.steps[most]))}</span>
          <span class="small muted">palier atteint le plus souvent</span></div>
          <div class="mems">${chips}</div>
          <p class="small">Palier atteint : ${dist}.</p>
          <p class="small">Gagné en moyenne : <b>${num(g, 1)} Pokéblocs ${esc(color)}</b>${rb ? ` et ${num(rb, 1)} Pokéblocs arc-en-ciel` : ''}.</p>
          ${mineToo ? '' : evPut('bl', i, t.per.map((x) => byUid(x.uid)).filter(Boolean))}</div>`;
      };
      const teams = r.teams.map((t, i) => teamHtml(t, i ? `Autre bonne équipe ${i}` : '🧁 Équipe conseillée', false, i)).join('');
      const mine = r.mine
        ? teamHtml(r.mine, 'Ton équipe des Pokéblocs dans le jeu', true)
        : '<p class="small muted">Tu n’as pas encore d’équipe pour le boss des Pokéblocs dans le jeu.</p>';
      const better = r.mine && r.teams[0].v - r.mine.v >= 0.05;
      const head = r.mine
        ? `<div class="advice">${better ? `👉 L’équipe conseillée amène le boss plus loin : ${esc(stepName(r.steps[Math.floor(r.teams[0].v)]))} au lieu de ${esc(stepName(r.steps[Math.floor(r.mine.v)]))} avec ton équipe actuelle.` : '👍 Ton équipe actuelle est déjà parmi les meilleures possibles contre ce boss.'}</div>`
        : '';
      return `${head}${teams}${mine}
        <p class="small muted">Le calcul reprend celui du jeu : 150 secondes ; chaque Pokémon frappe environ toutes les 1,1 s avec son attaque la plus forte
        contre le boss (celle affichée), plus une attaque spéciale (×3) toutes les 12 s ; le boss frappe toutes les 5 s un Pokémon au hasard, ou tous à la fois
        (dégâts ÷ 2) avec ${esc(['earthquake', 'heat-wave', 'hyper-voice', 'water-spout'].map(moveFr).join(', '))}. Chaque barre de PV vidée fait passer le boss
        au palier suivant. ${num(r.runs, 0)} combats par équipe (${num(u.ms / 1000, 1)} s). Dans le jeu, le résultat d’une équipe est fixé pour la journée.
        ${env.applyTeam ? 'Le bouton 🎮 ouvre l’onglet Raids, puis le boss des Pokéblocs, et y place l’équipe (seulement avant de l’affronter : ensuite, le jeu la bloque jusqu’au prochain boss).' : 'Pour mettre l’équipe dans le jeu : Raids → Boss des Pokéblocs → Équipe.'}</p>`;
    }
    function renderEvents() {
      if (!SAVE) return;
      const types = [...CR_TYPES].sort((a, c) => typeFr(a).localeCompare(typeFr(c), 'fr'));
      $('#cr-type').innerHTML = types.map((t) => `<option value="${t}"${t === crType() ? ' selected' : ''}>${esc(typeFr(t))}</option>`).join('');
      const lc = lastCandy(), best = SAVE.raw?.candy?.best;
      $('#cr-intro').innerHTML = `Chaque jour, la Fabrique t’oppose étage par étage à des dresseurs d’un seul type, le « type du jour ».
        Choisis-le : le calculateur cherche dans ta boîte les 6 Pokémon qui montent le plus haut, en simulant des courses entières.
        ${lc?.type ? `Dernière course : type ${esc(typeFr(lc.type))}${dayFr(lc.day) ? ` le ${dayFr(lc.day)}` : ''}, étage ${lc.floor ?? '?'}.` : ''}
        ${best ? `Ton record : étage ${best}.` : ''}`;
      const u = crRes.get(crKey());
      $('#cr-out').innerHTML = u ? crHtml(u) : '';
      $('#go-cr').disabled = busy || !CR_TYPES.length;
      if (!BL) { $('#bl-intro').textContent = 'Le boss des Pokéblocs n’est pas dans les données du jeu.'; $('#go-bl').disabled = true; return; }
      $('#bl-boss').innerHTML = [...BL.BOSSES].sort((a, c) => nameOf(a).localeCompare(nameOf(c), 'fr'))
        .map((id) => `<option value="${id}"${id === blBoss() ? ' selected' : ''}>${esc(nameOf(id))}</option>`).join('');
      $('#bl-taste').innerHTML = [...Object.entries(TASTE_FR).map(([k, v]) => [k, `${v} (Pokéblocs ${BLOC_COLOR[k]})`]), [MULTI, 'Tous (le week-end)']]
        .map(([k, v]) => `<option value="${k}"${k === blTaste() ? ' selected' : ''}>${esc(v)}</option>`).join('');
      const lb = lastBloc(), bb = SAVE.raw?.bloc?.best;
      $('#bl-intro').innerHTML = `Chaque jour, un boss et un goût : 150 secondes pour faire le plus de dégâts avec 10 Pokémon. Chaque barre de PV vidée
        fait monter le boss d’un palier et rapporte des Pokéblocs de la couleur du goût. Choisis le boss et le goût du jour.
        ${lb?.boss ? `Dernier boss : ${esc(nameOf(+lb.boss))}, ${esc(lb.taste === MULTI ? 'tous les goûts' : TASTE_FR[lb.taste] || lb.taste)}${dayFr(lb.day) ? ` le ${dayFr(lb.day)}` : ''}.` : ''}
        ${bb >= 0 && BL.STEPS[bb] ? `Ton record : ${esc(stepName(BL.STEPS[bb]))}.` : ''}`;
      const v = blRes.get(blKey());
      $('#bl-out').innerHTML = v ? blHtml(v) : '';
    }

    // ---------- shiny Pokédex ----------
    let sdOpen = null; // the region whose missing shinies are listed
    const FORMS_OF = {};
    for (const d of Object.values(DEX)) if (d.base && d.base !== d.id) (FORMS_OF[d.base] ||= []).push(d.id);
    const shinyRegion = (id) => { const d = DEX[id]; return d?.mega && d.base && DEX[d.base] ? DEX[d.base].region : d?.region; };
    function renderShiny() {
      const out = $('#sd-out');
      if (!SAVE) { out.innerHTML = ''; return; }
      const dex = SAVE.raw?.dex || null;
      const has = (id) => !!(dex && (dex[id]?.shiny || (FORMS_OF[id] || []).some((f) => dex[f]?.shiny)));
      const top = last && !staleOf(last) && last.results?.[0] ? new Set(last.results[0].mons.map((m) => m.uid)) : new Set();
      const rows = (DATA.regions || []).filter((r) => r.key && r.shinyDexIds?.length).map((r) => {
        const info = engine.shinyDexInfo(r.key);
        const mine = BOX.filter((m) => m.shiny && shinyRegion(m.id) === r.key);
        const inTeam = mine.filter((m) => top.has(m.uid)).length;
        return { r, info, mine, inTeam, missing: r.shinyDexIds.filter((id) => !has(id)) };
      });
      const pct = (x) => `${Math.round(x * 100)} %`;
      const best = rows.filter((x) => x.info.step < x.info.steps && x.mine.length)
        .map((x) => ({ x, v: (x.mine.length + 3 * x.inTeam) / Math.max(1, x.info.need) })).sort((a, c) => c.v - a.v)[0];
      const advice = best
        ? `👉 Le plus rentable : <b>${esc(REGION_FR[best.x.r.key] || best.x.r.key)}</b> — encore <b>${best.x.info.need}</b> chromatique${best.x.info.need > 1 ? 's' : ''}
          pour +${pct(best.x.info.per)} de stats sur tes ${best.x.mine.length} chromatique${best.x.mine.length > 1 ? 's' : ''} de cette région${best.x.inTeam ? ` (dont ${best.x.inTeam} dans ta meilleure équipe)` : ''}.`
        : '';
      const cards = rows.map((x) => {
        const done = x.info.step >= x.info.steps;
        const open = sdOpen === x.r.key;
        return `<div class="sdr${open ? ' on' : ''}"><div class="sdh"><b>${esc(REGION_FR[x.r.key] || x.r.key)}</b>
            <span class="sdbar"><i style="width:${(100 * x.info.n / x.info.all).toFixed(1)}%"></i></span><span class="small">${x.info.n} / ${x.info.all}</span>
            <b class="sdb">+${pct(x.info.bonus)}</b></div>
          <div class="small">${done ? '✓ complet : bonus maximum' : `Encore <b>${x.info.need}</b> pour passer à +${pct(x.info.bonus + x.info.per)}`}</div>
          <div class="small muted">${x.mine.length ? `${x.mine.length} chromatique${x.mine.length > 1 ? 's' : ''} de cette région dans ta boîte${x.inTeam ? `, dont ${x.inTeam} dans ta meilleure équipe` : ''}` : 'Aucun chromatique de cette région dans ta boîte'}</div>
          ${x.missing.length ? `<button type="button" class="ghost" data-sd="${x.r.key}">${open ? 'Masquer la liste' : `Voir les ${x.missing.length} qui manquent`}</button>` : ''}</div>`;
      }).join('');
      const opened = rows.find((x) => x.r.key === sdOpen);
      const list = opened
        ? `<h3 class="sub">${esc(REGION_FR[opened.r.key] || opened.r.key)} : les ${opened.missing.length} chromatiques qui manquent <span class="small muted">(les plus faciles à attraper d’abord)</span></h3>
          <div class="sdmiss">${[...opened.missing].sort((a, c) => (FR.where?.[c]?.c || 0) - (FR.where?.[a]?.c || 0) || a - c)
            .map((id) => `<div class="sdm">${spr(id, 32)}<div><b>${esc(nameOf(id))}</b>${whereHtml(id, 2)}</div></div>`).join('')}</div>`
        : '';
      out.innerHTML = `<p class="small muted">Chaque tranche de 10 % du Pokédex chromatique d’une région donne <b>+${pct(rows[0]?.info.per || 0.02)} de stats</b>
        à tous tes Pokémon chromatiques de cette région (Méga compris), jusqu’à +${pct((rows[0]?.info.per || 0.02) * (rows[0]?.info.steps || 10))} quand il est complet.
        Une forme compte pour son espèce.${dex ? '' : ' <b>Ta sauvegarde ne dit pas quels chromatiques tu as attrapés.</b>'}</p>
        ${advice ? `<div class="advice">${advice}</div>` : ''}
        <div class="sdgrid">${cards}</div>${list}`;
    }

    // ---------- one Pokémon, rank by rank ----------
    const ladRes = new Map(); // context|uid → { res, ms }
    const ladTeams = new Map(); // context → the teams (lists of uids) found so far, shared by the next calculations
    let ladUid = null; // the Pokémon chosen in the list
    const ladCtx = () => `${pref.boss}|${pref.tier}|${pref.lv}|${pref.away}|${boxFp}`;
    const ladShown = () => (ladUid ? ladRes.get(`${ladCtx()}|${ladUid}`) || null : null);
    function renderLadSel() {
      const pool = poolMons();
      const sc = (m) => scores?.get(m.uid)?.s ?? -1;
      const list = [...pool].sort((a, b) => sc(b) - sc(a) || nameOf(a.id).localeCompare(nameOf(b.id), 'fr'));
      const keep = ladUid && list.some((m) => m.uid === ladUid) ? ladUid : list[0]?.uid;
      $('#lad-sel').innerHTML = list.map((m) => `<option value="${esc(m.uid)}"${m.uid === keep ? ' selected' : ''}>${esc(nameOf(m.id))}${m.shiny ? ' ★' : ''} · R${engine.rankOf(m)} · Niv. ${m.level}${m._source === 'pension' ? ' · pension' : m._source === 'under' ? ' · Souterrain' : ''}</option>`).join('');
    }
    async function runLadder(uid) {
      if (!BOX.length || busy || !uid) return;
      ladUid = uid;
      const sel = $('#lad-sel');
      if ([...sel.options].some((o) => o.value === uid)) sel.value = uid;
      const done = ladShown();
      if (done) { renderUps(); $('#lad-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      const b = currentBoss();
      const tier = pref.tier;
      const top = last && last.boss === b.key && last.tier === tier && last.results && last.results[0];
      const team = top && top.mons.every((m) => byUid(m.uid)) ? top.mons : null;
      const ctx = ladCtx();
      setUpBusy(true);
      $('#lad-out').innerHTML = '';
      const t0 = performance.now();
      const p = call({ type: 'ladder', pool: poolMons(), boss: b.key, tier, cap: zoneLv(b, tier), rankMax: C.RANK_MAX, team, uid, extra: ladTeams.get(ctx) || [] },
        (m) => upProgress(m.pct, m.text || ''));
      running = p.id;
      try {
        const r = await p;
        if (r.result) {
          ladRes.set(`${ctx}|${uid}`, { tier, given: !!team, res: r.result, ms: performance.now() - t0 });
          ladTeams.set(ctx, r.result.shapes.slice(0, 60));
          keep();
          renderUps();
          $('#lad-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          toast('Calcul arrêté.');
        }
      } catch (e) {
        $('#lad-out').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
      } finally {
        running = null;
        setUpBusy(false);
      }
    }
    function ladHtml(l) {
      const r = l.res;
      const tier = l.tier;
      const b = currentBoss();
      const zl = zoneLv(b, tier);
      const steps = r.steps;
      const now = steps[0];
      if (!now) return '<p class="err">Aucune équipe possible avec ce Pokémon.</p>';
      const X = byUid(r.uid) || now.mon;
      const lose = steps.every((x) => x.view.winRate < 0.02);
      const pts = (d) => `${d >= 0 ? '+' : '−'}${num(Math.abs(d) * 100, 1)} pt${Math.abs(d) >= 0.02 ? 's' : ''}`;
      const hpTxt = (d) => `${d >= 0 ? '−' : '+'}${num(Math.abs(d) * 100, 1)} % PV du boss`;
      const flat = (g) => Math.abs(lose ? g.dHp : g.dWin) < 0.0005 && (lose ? g.seHp : g.seWin) < 0.0005;
      const gainOf = (g) => (flat(g) ? 'aucun changement' : lose ? hpTxt(g.dHp) : pts(g.dWin));
      const marginOf = (g) => (flat(g) ? '' : `± ${num(1.96 * (lose ? g.seHp : g.seWin) * 100, 1)}`);
      const clear = (g) => (lose ? g.dHp >= 0.005 && g.dHp > 2 * g.seHp : g.dWin >= 0.005 && g.dWin > 2 * g.seWin);
      const better0 = (a, c) => a.winRate - c.winRate > 0.0005 || (a.winRate === c.winRate && c.hpLeft - a.hpLeft > 0.0005);
      const statLine = (mon) => { const st = engine.statsOf(mon, zl, tier); return STATS.map((k) => `${STAT_FR[k]} ${st[k]}`).join(' · '); };
      const total = (mon) => { const st = engine.statsOf(mon, zl, tier); return STATS.reduce((a, k) => a + st[k], 0); };
      const effTxt = (st, prev) => {
        const d = total(st.mon) / total(prev.mon) - 1;
        const eff = engine.effectiveRank(st.mon, tier);
        const tenth = st.key === 'rank' && tier && st.rank > Math.min(tier, 5);
        return `${d >= 0 ? '+' : '−'}${num(Math.abs(d) * 100, 1)} % de stats${tenth ? ` · ce rang ne compte que pour 1/10 en ${TIER_FR[tier]} (rang effectif ${num(eff, 1)})` : ''}`;
      };
      const teamHtml = (t) => `<span class="lad-team">${t.map((m) => `<span class="${m.uid === r.uid ? 'me' : ''}" title="${esc(nameOf(m.id))}">${spr(m.id, 26)}</span>`).join('')}</span>`;
      const byIdx = (key) => steps.filter((x) => x.key === key);
      const row = (st) => {
        const prev = steps.find((x) => x.label === st.prevLabel) || now;
        const main = lose ? `<span class="wr lo">${pc(st.view.hpLeft, 0)}</span><small>de PV au boss</small>` : `<span class="wr ${wrClass(st.view.winRate)}">${pc(st.view.winRate)}</span><small>de victoire</small>`;
        const gains = st.key === 'now' ? '' : `<small>${st.vsPrev ? `${clear(st.vsPrev) ? '<b>' : ''}${gainOf(st.vsPrev)}${clear(st.vsPrev) ? '</b>' : ''} ${marginOf(st.vsPrev)} vs ${esc(prev.label.toLowerCase())}` : ''}${st.vsNow && st.prevLabel !== now.label ? `<br>${gainOf(st.vsNow)} depuis aujourd’hui` : ''}</small>`;
        const teamTxt = st.withX ? teamHtml(st.team)
          : `<span class="small muted">Il n’entre pas dans la meilleure équipe${st.forced ? ` (avec lui forcé : ${lose ? `boss à ${pc(st.forced.hpLeft, 0)} de PV` : `${pc(st.forced.winRate)} de victoire`})` : ''}.</span>${teamHtml(st.team)}`;
        return `<div class="step${st.withX ? '' : ' off'}${st.key === 'now' ? ' now' : ''}">
          <div class="s1"><b>${esc(st.label)}</b> <span class="small muted">R${st.rank} · Niv. ${st.level}</span>
            ${st.key === 'now' ? '' : `<div class="small">${effTxt(st, prev)}</div>`}
            <div class="small muted">${statLine(st.mon)}</div></div>
          <div class="s2">${teamTxt}</div>
          <div class="s3">${main}${gains}</div></div>`;
      };
      // the advice
      const adv = [];
      const nexts = steps.filter((x) => x.key !== 'now' && x.vsPrev);
      const bestStep = [...nexts].sort((a, b2) => (lose ? b2.vsPrev.dHp - a.vsPrev.dHp : b2.vsPrev.dWin - a.vsPrev.dWin))[0];
      const top = now.view.winRate >= 0.995 && steps.every((x) => x.view.winRate >= 0.995);
      if (top) adv.push('Tu gagnes déjà presque à coup sûr contre ce boss : l’améliorer ne change rien ici. Essaie une Élite plus haute.');
      if (!top && bestStep && clear(bestStep.vsPrev) && (lose ? bestStep.vsPrev.dHp : bestStep.vsPrev.dWin) >= 0.01) adv.push(`👉 L’étape qui rapporte le plus : <b>${esc(bestStep.label)}</b> (${gainOf(bestStep.vsPrev)} par rapport à ${esc(bestStep.prevLabel.toLowerCase())}).`);
      const lastRank = byIdx('rank').slice(-1)[0];
      if (!top && lastRank && lastRank.vsNow) adv.push(`Du rang ${now.rank} au rang ${lastRank.rank} : ${gainOf(lastRank.vsNow)} (${lose ? `boss à ${pc(now.view.hpLeft, 0)} → ${pc(lastRank.view.hpLeft, 0)} de PV` : `${pc(now.view.winRate)} → ${pc(lastRank.view.winRate)}`}).`);
      const lastLv = byIdx('level').slice(-1)[0];
      if (!top && lastLv && lastLv.vsNow) adv.push(`Du niveau ${now.level} au niveau ${lastLv.level} : ${gainOf(lastLv.vsNow)}.`);
      const mx = byIdx('max')[0];
      if (!top && mx && mx.vsNow) adv.push(`Tout au max (niveau ${mx.level}, rang ${mx.rank}) : ${gainOf(mx.vsNow)} (${lose ? `boss à ${pc(mx.view.hpLeft, 0)} de PV` : `${pc(mx.view.winRate)} de victoire`}).`);
      if (tier && now.rank >= Math.min(tier, 5) && byIdx('rank').length) adv.push(`En ${TIER_FR[tier]}, ses rangs au-dessus de ${Math.min(tier, 5)} ne comptent que pour 1/10 : chaque rang ne lui ajoute qu’environ 1,4 % de stats.`);
      else if (tier && byIdx('rank').some((x) => x.rank > Math.min(tier, 5))) adv.push(`En ${TIER_FR[tier]}, ses rangs au-dessus de ${Math.min(tier, 5)} ne comptent que pour 1/10 : les premiers rangs rapportent bien plus que les derniers.`);
      if (!steps.some((x) => x.withX)) adv.push('Même amélioré, il n’entre pas dans ta meilleure équipe contre ce boss : mieux vaut améliorer un autre Pokémon.');
      if (steps.every((x) => x.key === 'now')) adv.push('Il est déjà au rang et au niveau maximum.');
      const st0 = r.start;
      if (l.given && st0 && now.team.map((m) => m.uid).join() !== st0.uids.join() && better0(now.view, st0.view)) {
        adv.push(`ℹ️ Sur ces ${num(r.runs, 0)} combats, l’équipe d’« Aujourd’hui » fait un peu mieux que la 1re des meilleures équipes plus haut
          (${lose ? `boss à ${pc(now.view.hpLeft, 0)} de PV contre ${pc(st0.view.hpLeft, 0)}` : `${pc(now.view.winRate)} contre ${pc(st0.view.winRate)}`}). Les gains ci-dessous partent de cette équipe-là.`);
      }
      const sec = (title, list) => (list.length ? `<h4>${title}</h4>${list.map(row).join('')}` : '');
      return `<div class="lad"><h3>📈 ${spr(X.id, 40)} ${esc(nameOf(X.id))}${X.shiny ? ' <span class="shiny">★</span>' : ''} ${kindTag(X)}${whereTag(X)}</h3>
        <p class="small muted">Contre ${esc(nameOf(b.foeId))} en ${TIER_FR[tier]}. À chaque étape, la meilleure équipe est recherchée avec lui amélioré
          (1 légendaire et 1 Méga au plus) parmi ${r.teams} équipes trouvées pendant le calcul, puis rejouée sur ${num(r.runs, 0)} combats
          avec les mêmes tirages ; « ± » est la marge d’erreur. Les gains en gras sont nets ; les autres peuvent venir du hasard.</p>
        ${adv.length ? `<div class="advice">${adv.join('<br>')}</div>` : ''}
        ${row(now)}
        ${sec(`Rangs (au niveau ${now.level})`, byIdx('rank'))}
        ${sec(`Niveau (au rang ${now.rank}, avec des bonbons)`, byIdx('level'))}
        ${sec('Tout au max', byIdx('max'))}
        <p class="small muted">Calculé en ${num(l.ms / 1000, 1)} s.</p></div>`;
    }

    async function runSweep(kind) {
      if (!BOX.length || busy) return;
      let rows;
      let cleared = 0;
      if (kind === 'tiers') {
        const b = currentBoss();
        rows = tiersOf(b).filter((t) => t >= 1).map((t) => ({ boss: b.key, tier: t, status: 'wait' }));
        if (!rows.length) { toast(`${nameOf(b.foeId)} n’a pas d’Élite : touche « ⚡ Calculer les meilleures équipes ».`); return; }
      } else {
        rows = [];
        for (const b of BOSSES) {
          if (b.wb || !unlocked(b)) continue;
          if (doneTier(b) >= 5) { cleared++; continue; }
          rows.push({ boss: b.key, tier: doneTier(b) + 1, status: 'wait' });
        }
        if (!rows.length) {
          toast(cleared ? 'Tu as déjà réussi toutes tes Élites jusqu’en Élite V.' : 'Aucun légendaire débloqué en Élite dans ta sauvegarde.');
          return;
        }
      }
      const token = { kind, boss: pref.boss, rows, cleared, done: false, stopped: false, ...stamp() };
      sweep = token;
      last = null;
      setBusy(true);
      renderResults();
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      const n = rows.length;
      const t0 = performance.now();
      let doneN = 0;
      // several rows at once when there are several runners; each takes the next row when it is free
      const chans = await lanes(n);
      const frac = new Map();
      const eta = () => {
        if (!doneN) return '';
        const min = Math.round(((performance.now() - t0) / doneN) * (n - doneN) / 60000);
        return min >= 1 ? ` · encore environ ${min} min` : ' · moins d’une minute restante';
      };
      const show = (m) => {
        const part = rows.reduce((a, r) => a + (r.status === 'run' ? frac.get(r) || 0 : 0), 0);
        const runningRows = rows.filter((r) => r.status === 'run');
        const what = runningRows.map((r) => (kind === 'tiers' ? TIER_FR[r.tier] : `${nameOf(bossByKey(r.boss).foeId)} ${TIER_FR[r.tier]}`)).join(', ');
        const par = chans.length > 1 ? ` · ${chans.length} calculs en même temps` : '';
        progress(((doneN + part) / n) * 100, `${what} (${doneN + runningRows.length}/${n})${par}${eta()}.${chans.length === 1 && m ? bestTxt(m) : ''}`);
      };
      let next = 0;
      const lane = async (ch) => {
        while (next < rows.length && sweep === token && !token.stopped) {
          const row = rows[next++];
          row.status = 'run';
          if (sweep === token) renderResults();
          const t1 = performance.now();
          try {
            const p = ch.call({ type: 'search', pool: poolFor(bossByKey(row.boss)), boss: row.boss, tier: row.tier, opts: kind === 'bosses' ? QUICK : null }, (m) => { frac.set(row, m.pct / 100); show(m); });
            const r = await p;
            if (!r.results) { row.status = 'wait'; token.stopped = true; break; }
            Object.assign(row, { results: r.results, ms: performance.now() - t1, status: 'done' });
          } catch (e) {
            row.status = 'error';
            row.error = e.message;
          }
          doneN++;
          show(null);
          if (sweep === token) renderResults();
        }
      };
      try {
        await Promise.all(chans.map(lane));
      } finally {
        token.done = true;
        for (const r of rows) if (r.status === 'run') r.status = 'wait';
        setBusy(false);
        if (sweep === token) {
          last = fromSweep();
          renderResults();
          if (!token.stopped) toast(kind === 'tiers' ? 'Toutes les Élites sont calculées.' : 'Tous tes légendaires sont calculés.');
          keep();
        }
      }
    }

    // ---------- custom team ----------
    const ERR_FR = [
      ['借用', 'Un seul Pokémon prêté par un ami par équipe.'],
      ['超级与基础', 'Le même Pokémon ne peut pas être là en Méga et en forme normale.'],
      ['超级宝可梦', '1 seul Pokémon Méga par équipe.'],
      ['传说', '1 seul légendaire ou fabuleux par équipe en Élite.'],
      ['重复', 'Pas deux fois la même espèce.'],
      ['不可同队', 'Deux de ces Pokémon ne peuvent pas être dans la même équipe.'],
      ['为空', 'L’équipe est vide.'],
      ['最多', '6 Pokémon au maximum.'],
    ];
    const errFr = (e) => (ERR_FR.find(([k]) => e.includes(k)) || [null, e])[1];
    const TEAM_SIZE = C.TEAM_SIZE || 6;
    const customMons = () => pref.custom.map(anyUid).filter(Boolean).map(prep);

    function renderCustom() {
      pref.custom = pref.custom.filter((u) => anyUid(u)).slice(0, TEAM_SIZE);
      const mons = customMons();
      const slots = [];
      for (let i = 0; i < TEAM_SIZE; i++) {
        const m = mons[i];
        slots.push(m
          ? `<div class="slot full">${spr(m.id, 40)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}<div class="small muted">R${engine.rankOf(m)} · Niv. ${m.level}</div></div><button type="button" class="x" data-rm="${esc(m.uid)}" title="Retirer">✕</button></div>`
          : '<div class="slot small muted">Vide : utilise le bouton ＋ dans « Ma boîte »</div>');
      }
      $('#custom').innerHTML = slots.join('');
      const v = engine.validateTeam(mons, pref.tier);
      $('#sim').disabled = !mons.length || !v.ok;
      $('#apply-custom').hidden = !env.applyTeam;
      $('#apply-custom').disabled = !mons.length || !v.ok;
      $('#sim-out').innerHTML = mons.length && !v.ok ? `<p class="err">${[...new Set(v.errors.map(errFr))].map(esc).join('<br>')}</p>` : '';
    }

    // ---------- into the game ----------
    function jobOf(mons, bossKey, tier) {
      const b = bossByKey(bossKey);
      return {
        ...(b.wb ? { kind: 'wb' } : {}), // Arceus: its capture team is on the world boss page (Raids tab)
        zoneId: b.zoneId,
        region: b.region,
        mega: !!b.mega,
        boss: nameOf(b.foeId),
        tier: TIER_FR[tier],
        tierNum: tier,
        mons: mons.map((m) => (m.lent || lentByUid(m.uid)
          ? { uid: m.uid, id: m.id, num: DEX[m.id]?.num ?? m.id, name: nameOf(m.id), where: 'lent', level: m.level, rank: engine.rankOf(m), shiny: !!m.shiny }
          : { uid: m.uid, id: m.id, num: DEX[m.id]?.num ?? m.id, name: nameOf(m.id), where: (byUid(m.uid) || m)._source || 'pc' })),
      };
    }
    async function applyTeam(mons, bossKey, tier) {
      try {
        const msg = await env.applyTeam(jobOf(mons, bossKey, tier));
        if (msg) toast(msg);
      } catch (e) {
        toast('Impossible d’envoyer l’équipe au jeu : ' + e.message);
      }
    }

    const simulate = (mons, runs, seed) => call({ type: 'simulate', team: mons, boss: currentBoss().key, tier: pref.tier, runs, seed });
    const simLine = (s) => `<span class="wr ${wrClass(s.winRate)}">${pc(s.winRate)}</span> de victoire sur ${num(s.runs, 0)} combats (± ${num(s.margin95 * 100, 1)})
      · ${s.winRate > 0 ? `victoire en ${num(s.avgWinTurns, 1)} tours en moyenne` : `le boss garde ${pc(s.avgLossBossHpPct, 0)} de ses PV`}`;

    // ---------- drawing ----------
    function renderSave() {
      const pill = $('#save-pill');
      if (SAVE) {
        const when = new Date(savedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
        pill.innerHTML = `${esc(SAVE.trainer?.name || 'Ta sauvegarde')} · ${BOX.length} Pokémon<span class="when"> · lue le ${esc(when)}</span>`;
        pill.className = 'pill ok';
      } else {
        pill.textContent = saveError ? `Sauvegarde illisible : ${saveError}` : 'Pas encore de sauvegarde';
        pill.className = 'pill bad';
      }
      $('#nosave').hidden = !!SAVE;
      $('#app').hidden = !SAVE;
    }
    // ---------- Arceus, the world boss ----------
    // The shield, as the game's code computes it (WorldBoss): each day 3 attacks of 1 to 6 Pokémon of the PC, each
    // Pokémon once a day. No battle: each Pokémon deals its power × the attack's duration. Power = its higher Attack or
    // Sp. Attack at its level, × 1.15 per rank, + 10 % if shiny (no type, move, taste or shiny Pokédex bonus); duration =
    // 60 s × √(power of the team / 1300), from 20 to 80 s; then ± 10 % of luck and the boost of the day. The game fills the
    // attack team with the strongest by itself: this shows the damage, and what to raise to deal more.
    const WB = { TEAM: 6, PER_DAY: 3, DAYS: 3, RUN_S: 60, REF: 1300, EXP: 0.5, MIN_S: 20, MAX_S: 80, DPS: 1, SPREAD: 0.1 };
    const WB_BOSS = BOSSES.find((b) => b.wb) || null;
    function wbPower(m) {
      const st = DEX[m.id]?.stats;
      if (!st) return 0;
      const mult = (m.shiny ? 1 + (C.SHINY_STAT_BONUS ?? 0.1) : 1) * (C.RANK_STAT ?? 1.15) ** engine.rankOf(m);
      const f = (b) => Math.floor((Math.floor((2 * b * m.level) / 100) + 5) * mult);
      return Math.max(f(st.atk), f(st.spa));
    }
    const wbDur = (sum) => (sum ? Math.min(WB.MAX_S, Math.max(WB.MIN_S, WB.RUN_S * (sum / WB.REF) ** WB.EXP)) : 0);
    // the game's rules for a team: one Méga, the same Pokémon twice only if one is shiny, Reshiram / Zekrom apart from Kyurem
    const beingOf = (m) => (isMega(m) ? 'mega' : DEX[m.id]?.single || (m.shiny ? 'shiny:' : 'mon:') + m.id);
    const apart = (a, b) => (C.TEAM_APART || []).some(([x, ys]) => (a.id === x && ys.includes(b.id)) || (b.id === x && ys.includes(a.id)));
    // the day's attacks: each time the 6 strongest that have not attacked yet (what the game picks). With the damage
    // growing faster than the power of the team, putting the strongest together is also what deals the most in a day.
    function wbPlan(list) {
      const used = new Set();
      const attacks = [];
      for (let k = 0; k < WB.PER_DAY; k++) {
        const team = [];
        const keys = new Set();
        for (const x of list) {
          if (team.length >= WB.TEAM) break;
          const key = beingOf(x.m);
          if (used.has(x.m.uid) || keys.has(key) || team.some((y) => apart(x.m, y.m))) continue;
          keys.add(key);
          team.push(x);
        }
        if (!team.length) break;
        for (const x of team) used.add(x.m.uid);
        const sum = team.reduce((a, x) => a + x.p, 0);
        const dur = wbDur(sum);
        attacks.push({ team, sum, dur, dmg: team.reduce((a, x) => a + Math.round(x.p * WB.DPS * dur), 0) });
      }
      return { attacks, day: attacks.reduce((a, t) => a + t.dmg, 0) };
    }
    // the rank or level up that adds the most damage in a day
    function wbUps(list, base) {
      const pool = list.slice(0, 150);
      const ups = [];
      for (const x of list.slice(0, 60)) {
        const r = engine.rankOf(x.m);
        const tries = [];
        if (r < C.RANK_MAX) tries.push({ kind: 'rank', from: r, to: r + 1, m: { ...x.m, rank: r + 1 } });
        if (x.m.level < C.MAX_LEVEL) tries.push({ kind: 'level', from: x.m.level, to: C.MAX_LEVEL, m: { ...x.m, level: C.MAX_LEVEL } });
        for (const t of tries) {
          const y = { m: t.m, p: wbPower(t.m) };
          const gain = wbPlan(pool.map((z) => (z === x ? y : z)).sort((a, b) => b.p - a.p)).day - base;
          if (gain > 0) ups.push({ ...t, x, gain });
        }
      }
      return ups.sort((a, b) => b.gain - a.gain).slice(0, 6);
    }
    function renderWB() {
      const out = $('#wb-out');
      $('#wb').hidden = !WB_BOSS;
      if (!WB_BOSS) return;
      $('#wb-boost').value = String(pref.wbBoost || 1);
      $('#wb-intro').innerHTML = `Chaque jour du bouclier (3 jours), 3 attaques de 6 Pokémon du PC ; un Pokémon n’attaque qu’une fois par jour. Il n’y a pas de combat : chaque Pokémon fait <b>sa puissance × la durée de l’attaque</b>. Sa puissance, c’est la plus haute de son Attaque et de son Attaque Spé., avec son niveau, son rang (× 1,15 par rang) et + 10 % s’il est chromatique. Les types, les attaques et les goûts ne comptent pas. La durée va de 20 à 80 s et grandit avec la puissance de toute l’équipe : mettre les plus forts ensemble rapporte le plus. Le jeu remplit déjà l’équipe tout seul avec les plus forts ; ici tu vois les dégâts et qui monter.`;
      $('#wb-cap-intro').innerHTML = `Quand le bouclier tombe, Arceus peut être capturé pendant 24 h. Là, c’est un vrai combat : niveau 100, mode normal, sans Pokémon prêté. Chaque victoire lance une Ball avec <b>1 % de chance</b> : il faut en moyenne 100 victoires (69 pour une chance sur deux, 230 pour 9 chances sur 10). La meilleure équipe gagne à coup sûr, puis le plus vite possible : plus les combats sont courts, plus tu lances de Balls. Le combat continue tout seul hors du jeu, jusqu’à 8 h. Le bouton choisit Arceus en haut et lance le calcul ; pendant la capture, « 🎮 » met l’équipe toute seule dans la page du world boss (onglet Raids).`;
      if (!SAVE) { out.innerHTML = ''; return; }
      if (!unlocked(WB_BOSS)) { out.innerHTML = '<p class="tip">🔒 Gagne la Ligue de Sinnoh pour participer au world boss.</p>'; return; }
      const boost = +pref.wbBoost || 1;
      const list = BOX.filter((m) => (m._source || 'pc') === 'pc').map((m) => ({ m, p: wbPower(m) })).filter((x) => x.p > 0).sort((a, b) => b.p - a.p);
      if (!list.length) { out.innerHTML = '<p class="muted">Aucun Pokémon dans ton PC.</p>'; return; }
      const plan = wbPlan(list);
      const ups = wbUps(list, plan.day);
      const n0 = (v) => num(Math.round(v), 0);
      const mem = (x, dur) => `<div class="mem" data-uid="${esc(x.m.uid)}">${spr(x.m.id, 40)}<div><b>${esc(nameOf(x.m.id))}</b>${x.m.shiny ? ' <span class="shiny">★</span>' : ''}${kindTag(x.m)}
        <div class="small">R${engine.rankOf(x.m)} · Niv. ${x.m.level}</div><div class="small muted">puissance ${n0(x.p)} · ${n0(x.p * dur * boost)} dégâts</div></div></div>`;
      const card = (a, i) => `<div class="team wb"><div class="team-h"><b>Attaque ${i + 1}</b><span class="wr wbd">${n0(a.dmg * boost)}</span>
        <span class="small muted">dégâts (± 10 %) · ${num(a.dur, 1)} s · puissance ${n0(a.sum)}</span></div><div class="mems">${a.team.map((x) => mem(x, a.dur)).join('')}</div></div>`;
      const upTxt = (u) => `<li>${spr(u.x.m.id, 28)} <b>${esc(nameOf(u.x.m.id))}</b>${u.x.m.shiny ? ' <span class="shiny">★</span>' : ''} :
        ${u.kind === 'rank' ? `rang ${u.from} → ${u.to}` : `niveau ${u.from} → ${u.to}`} · <b>+${n0(u.gain * boost)}</b> dégâts par jour (+${num((u.gain / plan.day) * 100, 1)} %)</li>`;
      const away = BOX.filter((m) => m._source === 'pension' || m._source === 'under').map((m) => ({ m, p: wbPower(m) })).sort((a, b) => b.p - a.p)[0];
      const awayTip = away && plan.attacks.length && away.p > Math.min(...plan.attacks[0].team.map((x) => x.p))
        ? `<p class="tip">💡 ${esc(nameOf(away.m.id))} (${away.m._source === 'pension' ? 'en pension' : 'au Souterrain'}) serait dans ta première attaque : seuls les Pokémon du PC peuvent attaquer.</p>` : '';
      out.innerHTML = `<div class="advice">Par jour : <b>${n0(plan.day * boost)}</b> dégâts en ${plan.attacks.length} attaque${plan.attacks.length > 1 ? 's' : ''}${boost > 1 ? ` (bonus × ${num(boost, boost % 1 ? 1 : 0)} compris)` : ''} · sur les 3 jours du bouclier : environ <b>${n0(plan.day * WB.DAYS * boost)}</b>.</div>
        ${awayTip}${plan.attacks.map(card).join('')}
        ${ups.length ? `<h4>📈 Pour taper plus fort</h4><ul class="wb-ups">${ups.map(upTxt).join('')}</ul>
        <p class="small muted">Gain sur les 3 attaques d’une journée, l’équipe de chaque attaque refaite avec le Pokémon amélioré.</p>` : ''}`;
    }

    // the "Prêtés par tes amis" block of the options
    let lendNames = null;
    function renderLend() {
      const b = currentBoss();
      const all = lendAll();
      const chip = (x) => {
        const why = lentWhy(x);
        return `<span class="lchip${why ? ' off' : ''}"${why ? ` title="${esc(why)}"` : ''}>${spr(x.id, 28)}<span><b>${esc(nameOf(x.id))}</b>${x.shiny ? ' <span class="shiny">★</span>' : ''}
          <span class="small">Niv. ${x.level} · R${x.rank || 0}</span><br><span class="small muted">${x.manual ? 'ajouté à la main' : esc(deWho(x.name))}${why ? ` · ${esc(why)}` : ''}</span></span>
          <button type="button" class="x" data-lend-rm="${esc(x.uid)}" title="Ne plus le compter">✕</button></span>`;
      };
      const seen = LEND.at ? `Vus dans le jeu ${agoTxt(LEND.at)}.` : '';
      const how = `Pour que l’addon les connaisse : dans le jeu, ouvre l’équipe d’un légendaire, puis l’onglet « Prêtés par tes amis ». La liste est lue toute seule${env.mode === 'overlay' ? ' (rouvre ensuite ce panneau)' : ''}. Refais-le quand un ami change ses prêts.`;
      const here = !lendHere(b) ? `<p class="tip">Contre ${esc(nameOf(b.foeId))}, pas d’emprunt possible : ${b.wb ? 'le jeu ne le permet pas contre le world boss' : `il faut d’abord gagner la Ligue de ${esc(regFr(b.region))}`}.</p>` : '';
      $('#lend').innerHTML = `<label class="check"><input type="checkbox" id="lend-on"${pref.lend ? ' checked' : ''}> 🤝 Emprunter un Pokémon prêté par mes amis (un seul par équipe, comme dans le jeu)</label>
        ${pref.lend ? `${all.length ? `<div class="lend-list">${all.map(chip).join('')}</div>` : '<p class="small muted">Aucun Pokémon prêté connu pour l’instant.</p>'}
        ${here}<p class="small muted">${seen} ${how} Leur goût ne s’affiche pas dans le jeu : ils sont comptés sans bonus de goût.</p>
        <details class="lend-add"><summary>Ajouter à la main un Pokémon prêté</summary>
          <div class="row"><input id="lend-name" list="lend-names" placeholder="Espèce (ex. Carchacrok)" autocomplete="off">
          <label>Niv. <input id="lend-lv" type="number" min="1" max="100" value="100"></label>
          <label>Rang <select id="lend-rk">${[0, 1, 2, 3, 4, 5].map((r) => `<option value="${r}">${r}</option>`).join('')}</select></label>
          <label class="check"><input type="checkbox" id="lend-sh"> ★ chromatique</label>
          <button type="button" id="lend-add">Ajouter</button></div><datalist id="lend-names"></datalist></details>` : ''}`;
    }
    function lendNameList() {
      if (!lendNames) {
        lendNames = new Map();
        for (const id of Object.keys(DEX).map(Number).sort((a, c) => a - c)) {
          if (DEX[id].legend) continue;
          const n = nameOf(id);
          if (n && !lendNames.has(n.toLowerCase())) lendNames.set(n.toLowerCase(), id);
        }
      }
      return lendNames;
    }
    function lendChanged() {
      savePref();
      renderLend();
      renderResults();
      renderCustom();
    }

    function renderAll() {
      renderSave();
      if (!SAVE) return;
      renderBosses();
      renderTiers();
      renderLend();
      renderResults();
      renderUps();
      renderDream();
      renderEvents();
      renderWB();
      renderShiny();
      renderCustom();
      renderBox();
      refreshScores();
    }
    function changed() {
      savePref();
      last = fromSweep();
      renderAll();
    }
    let toastT = null;
    function toast(text) {
      const t = $('#toast');
      t.textContent = text;
      t.hidden = false;
      clearTimeout(toastT);
      toastT = setTimeout(() => { t.hidden = true; }, 3500);
    }

    $('#loading').hidden = true;
    $('#data-pill').textContent = `Données du jeu ${DATA.meta?.version || ''} (${dataFrom})`;
    $('#foot').innerHTML = `Calculs faits par le moteur de combat open source <a href="https://github.com/nukoahgnay/pokecatch-sim" target="_blank" rel="noopener">pokecatch-sim</a> (licence MIT), qui reproduit les combats du jeu.
      Données du jeu ${esc(DATA.meta?.version || '')}. ${runner.kind === 'page' ? 'Les calculs se font sur la page du jeu. ' : runner.kind === 'worker' ? 'Les calculs se font en arrière-plan. ' : ''}Ta sauvegarde reste dans ton navigateur. Addon non officiel, sans lien avec les auteurs du jeu.`;
    $('#boss-q').value = pref.bossQ;
    $('#box-q').value = pref.boxQ;
    $('#only-unl').checked = pref.onlyUnl;
    $('#away').checked = pref.away;
    $('#lv-mode').value = pref.lv;

    // ---------- events ----------
    $('#regions').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; pref.region = b.dataset.k; savePref(); renderBosses(); });
    $('#bosses').addEventListener('click', (e) => {
      const b = e.target.closest('[data-key]');
      if (!b || b.dataset.key === pref.boss) return;
      pref.boss = b.dataset.key;
      const t = doneTier(currentBoss());
      if (t >= 1 && t < 5) pref.tier = t + 1; // next tier to beat
      changed();
    });
    onType($('#boss-q'), (v) => { pref.bossQ = v; savePref(); renderBosses(); });
    $('#only-unl').addEventListener('change', (e) => { pref.onlyUnl = e.target.checked; savePref(); renderBosses(); });
    $('#tiers').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; pref.tier = +b.dataset.t; changed(); });
    // the box used for the calculation changes: earlier results no longer apply
    $('#lv-mode').addEventListener('change', (e) => { pref.lv = e.target.value; sweep = null; changed(); });
    $('#wb-boost').addEventListener('change', (e) => { pref.wbBoost = +e.target.value || 1; savePref(); renderWB(); });
    $('#go-wb').addEventListener('click', () => {
      if (!WB_BOSS || busy) return;
      pref.boss = WB_BOSS.key;
      pref.tier = 0;
      changed();
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      search();
    });
    $('#lend').addEventListener('change', (e) => {
      if (e.target.id === 'lend-on') { pref.lend = e.target.checked; lendChanged(); }
    });
    $('#lend').addEventListener('toggle', (e) => {
      const dl = $('#lend-names');
      if (e.target.open && dl && !dl.children.length) dl.innerHTML = [...lendNameList().keys()].map((n) => `<option value="${esc(nameOf(lendNameList().get(n)))}">`).join('');
    }, true);
    $('#lend').addEventListener('click', (e) => {
      const rm = e.target.closest('[data-lend-rm]');
      if (rm) {
        const uid = rm.dataset.lendRm;
        if (pref.lendAdd.some((x) => x.uid === uid)) pref.lendAdd = pref.lendAdd.filter((x) => x.uid !== uid);
        else pref.lendHide = [...new Set([...pref.lendHide, uid])].slice(-60);
        lendChanged();
        return;
      }
      if (e.target.id === 'lend-add') {
        const id = lendNameList().get(($('#lend-name').value || '').trim().toLowerCase());
        if (!id) { toast('Espèce inconnue (ou légendaire : les légendaires ne se prêtent pas).'); return; }
        const lv = Math.max(1, Math.min(100, Math.round(+$('#lend-lv').value || 100)));
        pref.lendAdd = [...pref.lendAdd, { uid: 'm:' + Date.now().toString(36), id, level: lv, rank: +$('#lend-rk').value || 0, shiny: $('#lend-sh').checked, manual: true }].slice(-20);
        lendChanged();
        toast(`${nameOf(id)} ajouté aux Pokémon prêtés.`);
      }
    });
    $('#away').addEventListener('change', (e) => { pref.away = e.target.checked; savePref(); sweep = null; last = null; renderResults(); renderUps(); });
    $('#go').addEventListener('click', search);
    $('#go-tiers').addEventListener('click', () => runSweep('tiers'));
    $('#go-all').addEventListener('click', () => runSweep('bosses'));
    $('#go-up').addEventListener('click', runUpgrades);
    $('#go-dream').addEventListener('click', runDream);
    $('#go-miss').addEventListener('click', runMissing);
    $('#go-cr').addEventListener('click', () => runEvent('cr'));
    $('#go-bl').addEventListener('click', () => runEvent('bl'));
    $('#cr-stop').addEventListener('click', cancelAll);
    for (const id of ['#cr-out', '#bl-out']) {
      $(id).addEventListener('click', (e) => {
        const b = e.target.closest('[data-evput]');
        if (!b) return;
        const [which, i] = b.dataset.evput.split('|');
        putEvent(which, +i);
      });
    }
    $('#bl-stop').addEventListener('click', cancelAll);
    for (const [sel, key] of [['#cr-type', 'crType'], ['#bl-boss', 'blBoss'], ['#bl-taste', 'blTaste']]) {
      $(sel).addEventListener('change', (e) => { pref[key] = e.target.value; savePref(); renderEvents(); });
    }
    $('#ms-stop').addEventListener('click', cancelAll);
    $('#ms-rank').addEventListener('change', (e) => { pref.msRank = +e.target.value; savePref(); renderDream(); });
    $('#sd-out').addEventListener('click', (e) => {
      const d = e.target.closest('[data-sd]');
      if (!d) return;
      sdOpen = sdOpen === d.dataset.sd ? null : d.dataset.sd;
      renderShiny();
      if (sdOpen) $('#sd-out h3.sub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#dr-stop').addEventListener('click', cancelAll);
    $('#dr-rank').addEventListener('change', (e) => { pref.drRank = +e.target.value; savePref(); renderDream(); });
    $('#dr-shiny').addEventListener('change', (e) => { pref.drShiny = e.target.value; savePref(); renderDream(); });
    $('#go-lad').addEventListener('click', () => runLadder($('#lad-sel').value));
    $('#up-out').addEventListener('click', (e) => { const l = e.target.closest('[data-lad]'); if (l) runLadder(l.dataset.lad); });
    $('#up-stop').addEventListener('click', cancelAll);
    $('#stop').addEventListener('click', () => {
      if (sweep && !sweep.done) sweep.stopped = true;
      cancelAll();
    });
    $('#results').addEventListener('click', async (e) => {
      const open = e.target.closest('[data-sw]');
      if (open) {
        const [bossKey, t] = open.dataset.sw.split('|');
        pref.boss = bossKey;
        pref.tier = +t;
        savePref();
        last = fromSweep();
        renderAll();
        $('#results .details-h')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const put = e.target.closest('[data-apply]');
      if (put) {
        applyTeam(last.results[+put.dataset.apply].mons, last.boss, last.tier);
        return;
      }
      const use = e.target.closest('[data-use]');
      if (use) {
        pref.custom = last.results[+use.dataset.use].mons.map((m) => m.uid);
        savePref(); renderCustom(); renderBox();
        $('#custom').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const ver = e.target.closest('[data-verify]');
      if (ver) {
        const i = +ver.dataset.verify;
        const out = $(`[data-vout="${i}"]`);
        ver.disabled = true;
        out.textContent = 'Simulation de 3 000 combats…';
        try { const r = await simulate(last.results[i].mons, 3000, 515151 + i); out.innerHTML = simLine(r.stats); } catch (err) { out.textContent = 'Erreur : ' + err.message; }
        ver.disabled = false;
      }
    });
    $('#custom').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (!b) return; pref.custom = pref.custom.filter((u) => u !== b.dataset.rm); savePref(); renderCustom(); renderBox(); });
    $('#load-team').addEventListener('click', () => {
      const uids = (SAVE?.team || []).filter((u) => byUid(u));
      if (!uids.length) { toast('Je ne trouve pas ton équipe dans la sauvegarde.'); return; }
      pref.custom = uids.slice(0, TEAM_SIZE); savePref(); renderCustom(); renderBox();
    });
    $('#clear-team').addEventListener('click', () => { pref.custom = []; savePref(); renderCustom(); renderBox(); $('#sim-out').innerHTML = ''; });
    $('#apply-custom').addEventListener('click', () => applyTeam(customMons(), currentBoss().key, pref.tier));
    $('#sim').addEventListener('click', async () => {
      const mons = customMons();
      $('#sim').disabled = true;
      $('#sim-out').textContent = 'Simulation de 1 000 combats…';
      try {
        const r = await simulate(mons, 1000);
        const s = r.stats;
        const total = s.perMon.reduce((a, p) => a + p.avgDealt + p.avgDot, 0) || 1;
        $('#sim-out').innerHTML = `<p>${simLine(s)} contre ${esc(nameOf(currentBoss().foeId))} en ${TIER_FR[pref.tier]}.</p>
          <p class="small muted">${mons.map((m, j) => `${esc(nameOf(m.id))} : ${pc(((s.perMon[j]?.avgDealt || 0) + (s.perMon[j]?.avgDot || 0)) / total, 0)} des dégâts`).join(' · ')}</p>`;
      } catch (err) { $('#sim-out').innerHTML = `<p class="err">Erreur : ${esc(err.message)}</p>`; }
      $('#sim').disabled = false;
    });
    onType($('#box-q'), (v) => { pref.boxQ = v; savePref(); renderBox(); });
    $('#box-f').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; pref.boxF = b.dataset.k; savePref(); renderBox(); });
    $('#box thead').addEventListener('click', (e) => {
      const th = e.target.closest('th[data-k]');
      if (!th) return;
      if (pref.sort === th.dataset.k) pref.dir = -pref.dir; else { pref.sort = th.dataset.k; pref.dir = th.dataset.k === 'name' || th.dataset.k === 'taste' ? 1 : -1; }
      savePref(); renderBox();
    });
    $('#box tbody').addEventListener('click', (e) => {
      const b = e.target.closest('[data-add]');
      if (!b) return;
      if (pref.custom.length >= TEAM_SIZE) { toast('L’équipe a déjà 6 Pokémon : retires-en un d’abord.'); return; }
      pref.custom.push(b.dataset.add); savePref(); renderCustom(); renderBox();
    });
    $('#paste-go').addEventListener('click', async () => {
      const raw = $('#paste').value.trim();
      const err = $('#paste-err');
      try {
        loadSave(raw, Date.now());
        saveError = '';
        err.hidden = true;
        if (env.storeSave) await env.storeSave(raw, savedAt);
        renderAll();
      } catch (e) {
        err.textContent = 'Sauvegarde illisible : ' + frError(e);
        err.hidden = false;
      }
    });
    if (env.mode === 'overlay') {
      $('#close').addEventListener('click', () => env.onClose && env.onClose());
      $('#reread').addEventListener('click', async () => {
        const r = await readSave();
        if (r === true) { renderAll(); toast('Boîte relue depuis le jeu.'); }
        else if (r === 'same') toast('Ta boîte n’a pas changé depuis la dernière lecture.');
        else { if (!SAVE) renderSave(); toast(saveError ? `Sauvegarde illisible : ${saveError}` : 'Sauvegarde introuvable : lance ta partie puis réessaie.'); }
      });
    }
    // a fresher save arrives from the game page
    if (env.onSaveChange) {
      env.onSaveChange((raw) => {
        if (!raw || raw === currentRaw) return;
        try {
          loadSave(raw, Date.now());
          saveError = '';
          renderAll();
          toast('Ta boîte a été mise à jour depuis le jeu.');
        } catch { /* keep the previous save */ }
      });
    }

    if (env.onLendChange) {
      env.onLendChange((text) => {
        setLend(text);
        if (SAVE) { renderLend(); renderResults(); }
      });
    }

    await readLend();
    await restore();
    renderAll();
    checkUpdate();
    return {
      // the overlay re-reads the save each time it is opened
      async refresh() {
        const r = await readSave();
        const l = await readLend();
        if (r === true || (l && SAVE)) renderAll(); else if (!r && !SAVE) renderSave();
      },
    };
  } catch (e) {
    const p = $('#loading');
    p.hidden = false;
    p.className = 'card warn';
    p.textContent = 'Le calculateur n’a pas pu démarrer : ' + ((e && e.message) || e);
    return null;
  }
}
