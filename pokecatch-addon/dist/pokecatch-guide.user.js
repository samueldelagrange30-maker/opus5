// ==UserScript==
// @name         PokeCatch Guide (overlay)
// @namespace    pokecatch-guide-overlay
// @version      2.2.0
// @description  Équipes recommandées (boss légendaires, ligues, méga-raids, progression), Pokédex et infos du jour, directement dans PokeCatch Online. Données du guide communautaire, mises à jour automatiquement.
// @match        *://pokecatch-online.app/*
// @match        *://*.pokecatch-online.app/*
// @run-at       document-idle
// @noframes
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/claude/vigilant-hawking-5u8psv/pokecatch-addon/dist/pokecatch-guide.user.js
// @downloadURL  https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/claude/vigilant-hawking-5u8psv/pokecatch-addon/dist/pokecatch-guide.user.js
// ==/UserScript==
/* PokeCatch Guide — in-game overlay. The guide data is downloaded from GitHub, kept on the device and refreshed automatically. */
(function () {
  'use strict';
  if (window.__pcgLoaded) return;
  let DATA = null; // guide data (dist/data.json)
  let SPR = null; // sprite sheet (dist/sprite-sheet.json: positions + PNG as a data: URL)
  let ui = null; // the mounted overlay, to redraw it when new data arrives

  // ---------- helpers ----------
  const mem = {};
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { mem[k] = v; } } };
  const S = { get: (k, d) => { try { return JSON.parse(store.get('pcg-' + k)) ?? d; } catch { return d; } }, set: (k, v) => store.set('pcg-' + k, JSON.stringify(v)) };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let lang = S.get('lang', 'fr');
  const name = (id) => { const p = DATA.poke[id]; return p ? (lang === 'fr' ? p[0] : p[1]) : `#${id}`; };
  const types = (id) => DATA.poke[id]?.[2] || [];
  const typeLabel = (t) => (lang === 'fr' ? DATA.typeFr[t] : t ? t[0].toUpperCase() + t.slice(1) : '') || t;
  const regionLabel = (r) => ({ kanto: 'Kanto', johto: 'Johto', hoenn: 'Hoenn', sinnoh: 'Sinnoh', unova: lang === 'fr' ? 'Unys' : 'Unova', kalos: 'Kalos' })[r] || r;
  const WEATHER = { clear: ['Clair', 'Clear'], sun: ['Grand soleil', 'Sunny'], rain: ['Pluie', 'Rain'], storm: ['Orage', 'Storm'], snow: ['Neige', 'Snow'], blizzard: ['Blizzard', 'Blizzard'], sand: ['Tempête de sable', 'Sandstorm'], fog: ['Brouillard', 'Fog'], breeze: ['Brise', 'Breeze'], gale: ['Vent fort', 'Gale'], ash: ['Cendres volcaniques', 'Volcanic Ash'] };
  function weather(w) {
    if (w === null || w === undefined) return lang === 'fr' ? 'Toute météo' : 'Any weather';
    const m = String(w).match(/^([a-z]+)(\(.*\))?$/i);
    const base = WEATHER[m?.[1]] ? WEATHER[m[1]][lang === 'fr' ? 0 : 1] : w;
    return base + (m?.[2] ? (lang === 'fr' ? ' (dynamique)' : ' (dynamic)') : '');
  }
  const WHEN = { 全天: ['Toute la journée', 'All day'], day: ['Jour', 'Day'], 白天: ['Jour', 'Day'], night: ['Nuit', 'Night'], 夜晚: ['Nuit', 'Night'] };
  const T = (fr, en) => (lang === 'fr' ? fr : en);
  // guide texts (places, leaders, conditions…) are English in the data, with their French version in DATA.fr
  const L = (s) => (s == null ? '' : lang === 'fr' ? DATA.fr?.[s] ?? s : s);
  // build / cost labels (English in data) -> French
  function cost(s) {
    if (lang !== 'fr' || !s) return s || '';
    return s.replace(/All Bare R0/g, 'Tous bruts R0').replace(/Bare R0/g, 'Brut R0')
      .replace(/(\d+) Ranks \/ (\d+) Gems \(0 Legendary Ranks\)/g, '$1 rangs / $2 gemmes (0 rang légendaire)')
      .replace(/(\d+) Ranks \/ (\d+) Gems \(incl\. (\d+) Legendary Ranks\)/g, '$1 rangs / $2 gemmes (dont $3 rangs légendaires)')
      .replace(/(\d+) Gems/g, '$1 gemmes').replace(/(\d+) Shiny/g, '$1 chromatique(s)').replace(/Shiny Dex/g, 'Pokédex chromatique')
      .replace(/(\d+) Natural Taste \(0 cubes\)/g, '$1 goût(s) naturel(s)').replace(/(\d+) Taste \((\d+) cubes\)/g, '$1 goût(s) ($2 cubes)').replace(/(\d+) Taste/g, '$1 goût(s)')
      .replace(/Shiny \+/g, 'Chroma +').replace(/\bShiny\b/g, 'Chromatique').replace(/\bMega\b/g, 'Méga')
      .replace(/Spicy/g, 'Épicé').replace(/Dry/g, 'Sec').replace(/Sweet/g, 'Sucré').replace(/Bitter/g, 'Amer').replace(/Sour/g, 'Acide')
      .replace(/Special/g, 'Spécial').replace(/Physical/g, 'Physique');
  }
  const TAGS = { best: ['Meilleure', 'Best'], cheap80: ['Moins chère ≥ 80 %', 'Cheapest ≥ 80%'], cheap50: ['Moins chère ≥ 50 %', 'Cheapest ≥ 50%'], noMega: ['Sans Méga', 'No Mega'], noLegend: ['Sans légendaire', 'No legendary'], noMegaNoLegend: ['Sans Méga ni légendaire', 'No Mega, no legendary'], cheapest: ['Coût minimal', 'Lowest cost'] };
  const DIFFS = { 0: ['Normal', 'Normal'], 1: ['Élite I', 'Elite I'], 2: ['Élite II', 'Elite II'], 3: ['Élite III', 'Elite III'], 4: ['Élite IV', 'Elite IV'], 5: ['Élite V', 'Elite V'], normal: ['Rencontre normale', 'Normal encounter'], shiny: ['Rencontre chromatique', 'Shiny encounter'] };
  const diffLabel = (k) => DIFFS[k][lang === 'fr' ? 0 : 1];
  const winClass = (w) => (w >= 80 ? 'hi' : w >= 25 ? 'mid' : 'lo');
  // Pokémon sprite from the embedded sheet, fitted in a size×size box (tiny sprites are not blown up)
  const spr = (id, size = 32) => {
    const p = SPR && SPR.pos[id];
    if (!p) return '';
    const [x, y, w, h] = p;
    const k = size / Math.max(w, h, 44);
    const f = (n) => (n * k).toFixed(1) + 'px';
    return `<span class="sb" style="width:${size}px;height:${size}px"><i class="spr" style="width:${f(w)};height:${f(h)};background-position:-${f(x)} -${f(y)};background-size:${f(SPR.w)} ${f(SPR.h)}"></i></span>`;
  };
  // runs fn on every change of a text field, even if the page swallows input events
  const onType = (input, fn) => {
    let last = input.value;
    const check = () => { if (input.value !== last) { last = input.value; fn(); } };
    for (const ev of ['input', 'keyup', 'change', 'compositionend', 'search']) input.addEventListener(ev, check);
    let t = null;
    input.addEventListener('focus', () => { clearInterval(t); t = setInterval(() => (input.isConnected ? check() : clearInterval(t)), 250); });
    input.addEventListener('blur', () => { check(); clearInterval(t); });
  };
  const typePills = (ts) => ts.map((t) => `<span class="type t-${t}">${esc(typeLabel(t))}</span>`).join('');
  const parisDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const dayIndex = (iso) => Math.round(Date.parse(iso + 'T00:00:00Z') / 86400000);

  // ---------- boss detection (reads the names the game shows on screen) ----------
  const nn = (s) => norm(s).replace(/[-–·'’.,:!?()]/g, ' ').replace(/\s+/g, ' ').trim();
  let NAMES = null;
  function names() {
    if (NAMES) return NAMES;
    const seen = new Set();
    NAMES = [];
    const add = (kind, id) => { for (const n of [DATA.poke[id]?.[0], DATA.poke[id]?.[1]]) { const k = n && nn(n); if (!k || k.length < 3 || seen.has(k)) continue; seen.add(k); NAMES.push([k, kind, id, new RegExp(`(^| )${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( |$)`)]); } };
    DATA.megaRaids.forEach((m) => add('mega', m.id));
    DATA.chapterRaids.forEach((m) => add('mega', m.id));
    DATA.bosses.forEach((b) => add('boss', b.id));
    NAMES.sort((a, b) => b[0].length - a[0].length);
    return NAMES;
  }
  const ANCHOR = /zone legendaire|legendary zone|\braid\b|mega raid|\bboss\b/;
  // visible text of an element, one piece per text node (inline tags glued together still split)
  function visibleText(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const parts = []; let n; let len = 0;
    while ((n = w.nextNode()) && len < 700) {
      const t = n.nodeValue.trim();
      if (!t || !n.parentElement || !n.parentElement.getClientRects().length) continue;
      parts.push(t); len += t.length + 1;
    }
    return nn(parts.join(' '));
  }
  function scanGame() {
    if (!document.body) return null;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const anchors = new Set();
    let n; let seen = 0;
    while ((n = w.nextNode()) && seen++ < 6000 && anchors.size < 12) {
      const t = n.nodeValue;
      if (!t || t.length > 140 || t.trim().length < 3) continue;
      if (ANCHOR.test(nn(t)) && n.parentElement) anchors.add(n.parentElement);
    }
    // the smallest block around a "Zone légendaire" / "Raid" label that names a boss wins
    for (const a of anchors) {
      let el = a;
      for (let d = 0; el && el !== document.body && d < 5; d++, el = el.parentElement) {
        const txt = visibleText(el);
        if (txt.length > 600) break;
        for (const [, kind, id, re] of names()) if (re.test(txt)) return { kind, id };
      }
    }
    return null;
  }

  // ---------- type chart (Gen 6, attacker -> defender multipliers other than ×1) ----------
  const CHART = {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon: { dragon: 2, steel: 0.5, fairy: 0 },
    dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
    fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
  };
  const ALL_TYPES = Object.keys(CHART);
  // gem tier list: rarities, contents, and the gem order used by the community site
  const GEM_RARS = [['legendary', 'Légendaire', 'Legendary'], ['mega', 'Méga', 'Mega'], ['rare', 'Rare', 'Rare'], ['uncommon', 'Peu commune', 'Uncommon'], ['common', 'Commune', 'Common']];
  const GEM_ACTS = [['boss', 'Boss', 'Boss'], ['underground', 'Souterrain', 'Underground'], ['tower', 'Tour', 'Tower']];
  const GEM_TYPES = ['poison', 'electric', 'bug', 'fairy', 'steel', 'psychic', 'ghost', 'water', 'ground', 'dark', 'fighting', 'flying', 'grass', 'dragon', 'fire', 'ice', 'normal', 'rock'];
  // Rank 5 advice (build/rank5.mjs): gem rarities, Underground zones, views and sorts
  const R5_RAR = [['Commune', 'Common'], ['Peu commune', 'Uncommon'], ['Rare', 'Rare'], ['Légendaire', 'Legendary'], ['Suprême', 'Supreme']];
  const R5_ZONE = { flooded: ['Inondée', 'Flooded'], volcanic: ['Volcanique', 'Volcanic'], crystal: ['Cristal', 'Crystal'], dark: ['Obscure', 'Dark'], ancient: ['Antique', 'Ancient'], galleries: ['Galeries', 'Galleries'] };
  const R5_VIEWS = [['conseil', 'Conseillés', 'Advised'], ['core', 'Non légendaires', 'Non-legendary'], ['mega', 'Méga', 'Mega'], ['legend', 'Légendaires', 'Legendary'], ['all', 'Tous', 'All']];
  const R5_SORTS = [[10, 'Priorité', 'Priority'], [4, 'Global', 'Overall'], [5, 'Boss', 'Bosses'], [6, 'Souterrain', 'Underground'], [7, 'Tour', 'Tower']];
  const eff = (atk, defTypes) => defTypes.reduce((m, d) => m * (CHART[atk][d] ?? 1), 1);
  // weaknesses / resistances of a Pokémon with types `ts`, and which types shrug off its own (STAB) attacks
  function weakBlock(ts) {
    if (!ts?.length) return '';
    const by = {};
    for (const a of ALL_TYPES) { const m = eff(a, ts); if (m !== 1) (by[m] ||= []).push(a); }
    const rows = [[4, '×4'], [2, '×2'], [0.5, '×½'], [0.25, '×¼'], [0, '×0']].filter(([m]) => by[m]);
    const best = by[4] || by[2] || [];
    const walls = ALL_TYPES.filter((d) => ts.every((a) => (CHART[a][d] ?? 1) <= 0.5));
    return `<div class="wk">
      <div class="wk-title">${T('Dégâts reçus selon le type de l’attaque', 'Damage taken by attack type')}</div>
      ${rows.map(([m, l]) => `<div class="wk-row"><span class="wk-m wk-${String(m).replace('.', '')}">${l}</span><span>${typePills(by[m])}</span></div>`).join('')}
      ${best.length ? `<p class="small"><b>${T('Meilleurs types pour l’attaquer', 'Best types to attack it')} :</b> ${typePills(best)}</p>` : ''}
      ${walls.length ? `<p class="small"><b>${T('Types qui résistent à ses attaques', 'Types that resist its attacks')} (${ts.map(typeLabel).join(' / ')}) :</b> ${typePills(walls)}</p>` : ''}
    </div>`;
  }

  // ---------- UI ----------
  function mount() {
    const host = document.createElement('div');
    host.id = 'pcg-host';
    host.style.cssText = 'position:fixed;z-index:2147483646;inset:auto 0 0 auto;';
    document.documentElement.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><style class="sprcss">${sprCss()}</style>
      <button class="fab" part="fab" title="PokeCatch Guide">📘</button>
      <section class="panel" hidden>
        <div class="grab"><span></span></div>
        <header>
          <strong>PokeCatch Guide</strong>
          <span class="ver">v${DATA.version}</span>
          <button class="lang"></button>
          <button class="gear" title="Réglages">⚙️</button>
          <button class="side" title="Changer de côté">⇆</button>
          <button class="close" title="Fermer">✕</button>
        </header>
        <div class="top"><input class="gsearch" type="search" autocomplete="off" autocorrect="off" spellcheck="false"></div>
        <nav></nav>
        <div class="body"></div>
      </section>`;
    const $ = (s) => root.querySelector(s);
    const panel = $('.panel');
    const body = $('.body');
    const nav = $('nav');
    const fab = $('.fab');
    const gsearch = $('.gsearch');
    const narrow = () => window.innerWidth < 600;

    // ----- layout: floating / half screen / full screen, side, text size -----
    let side = S.get('side', 'right');
    const view = () => S.get('view', narrow() ? 'half' : 'float');
    const ZOOMS = [0.85, 0.92, 1, 1.1, 1.2, 1.35, 1.5];
    function applyLayout() {
      root.host.style.left = side === 'left' ? '0' : 'auto';
      root.host.style.right = side === 'right' ? '0' : 'auto';
      panel.dataset.side = side; fab.dataset.side = side;
      panel.dataset.view = view();
      $('.side').hidden = view() !== 'float';
      panel.style.setProperty('--z', S.get('zoom', 1));
    }
    applyLayout();

    let open = S.get('open', false);
    const setOpen = (v) => {
      open = v; panel.hidden = !v; fab.hidden = v; S.set('open', v);
      panel.style.transform = '';
      if (!v) return;
      if (jumpPending && detected && S.get('auto', true)) { jumpPending = false; jumpTo(detected); } else render();
    };

    // the button sits on the screen edge; drag it up/down so it never hides game controls
    const placeFab = () => { const r = S.get('fabTop', 0.72); fab.style.top = `calc(${(r * 100).toFixed(2)}% - 22px)`; };
    placeFab();
    let drag = null;
    fab.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, moved: false }; fab.setPointerCapture(e.pointerId); });
    fab.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
      if (drag.moved) { const r = Math.min(0.94, Math.max(0.06, e.clientY / window.innerHeight)); S.set('fabTop', r); placeFab(); }
    });
    fab.addEventListener('pointerup', () => { const d = drag; drag = null; if (d && !d.moved) setOpen(true); });
    fab.addEventListener('pointercancel', () => { drag = null; });

    // swipe the panel down (from its handle or title bar) to close it
    let swipe = null;
    const swipeStart = (e) => { if (e.target.closest('button')) return; swipe = { y: e.clientY, dy: 0 }; e.currentTarget.setPointerCapture(e.pointerId); panel.style.transition = 'none'; };
    const swipeMove = (e) => { if (!swipe) return; swipe.dy = Math.max(0, e.clientY - swipe.y); panel.style.transform = swipe.dy ? `translateY(${swipe.dy}px)` : ''; };
    const swipeEnd = () => { if (!swipe) return; const { dy } = swipe; swipe = null; panel.style.transition = ''; if (dy > 90) setOpen(false); else panel.style.transform = ''; };
    for (const el of [$('.grab'), $('header')]) {
      el.addEventListener('pointerdown', swipeStart); el.addEventListener('pointermove', swipeMove);
      el.addEventListener('pointerup', swipeEnd); el.addEventListener('pointercancel', swipeEnd);
    }

    $('.close').onclick = () => setOpen(false);
    $('.side').onclick = () => { side = side === 'right' ? 'left' : 'right'; S.set('side', side); applyLayout(); };
    $('.lang').onclick = () => { lang = lang === 'fr' ? 'en' : 'fr'; S.set('lang', lang); render(); };
    $('.gear').onclick = () => { tab = tab === 'settings' ? S.get('lastTab', 'boss') : 'settings'; clearSearch(); render(); };
    // stop the game from reacting to keys typed in the panel
    for (const ev of ['keydown', 'keyup', 'keypress', 'wheel']) panel.addEventListener(ev, (e) => e.stopPropagation());

    const TABS = [['fav', '⭐', 'Favoris', 'Favourites'], ['boss', '🐉', 'Boss', 'Bosses'], ['league', '🏆', 'Ligues', 'Leagues'], ['mega', '💎', 'Méga-raids', 'Mega raids'], ['gems', '💠', 'Gemmes', 'Gems'], ['rank', '🏅', 'Rang 5', 'Rank 5'], ['prog', '🗺️', 'Progression', 'Progression'], ['dex', '📖', 'Pokédex', 'Pokédex'], ['today', '📅', "Aujourd'hui", 'Today']];
    let tab = S.get('tab', 'boss');
    if (tab === 'my') tab = 'boss';
    const st = S.get('state', {});
    const save = () => S.set('state', st);
    const go = (t) => { tab = t; if (t !== 'settings') S.set('tab', t); S.set('lastTab', t); };

    function render() {
      $('.lang').textContent = lang === 'fr' ? 'FR' : 'EN';
      gsearch.placeholder = T('🔎 Boss, raid, Pokémon, chapitre…', '🔎 Boss, raid, Pokémon, chapter…');
      nav.innerHTML = TABS.map(([k, i, fr, en]) => `<button data-tab="${k}" class="${k === tab && !gsearch.value.trim() ? 'on' : ''}">${i} ${T(fr, en)}</button>`).join('');
      nav.querySelectorAll('button').forEach((b) => (b.onclick = () => { go(b.dataset.tab); clearSearch(); render(); }));
      if (gsearch.value.trim()) renderSearch();
      else ({ fav: renderFav, boss: renderBoss, league: renderLeague, mega: renderMega, gems: renderGems, rank: renderRank, prog: renderProg, dex: renderDex, today: renderToday, settings: renderSettings })[tab]();
      body.prepend(detectBanner());
    }

    // ----- favourites -----
    // items: bosses, raids, leagues, chapters, Pokémon; teams: a saved copy of a team card plus where it came from
    const fav = S.get('fav', { items: [], teams: [] });
    const saveFav = () => S.set('fav', fav);
    const itemKey = (x) => `${x.t}:${x.id ?? x.r ?? x.no}`;
    const isFav = (x) => fav.items.some((y) => itemKey(y) === itemKey(x));
    const teamKey = (t) => `${t.title}|${t.ids.join(',')}|${t.b.join(',')}`;
    const starBtn = (x) => `<button class="star ${isFav(x) ? 'on' : ''}" data-fav='${esc(JSON.stringify(x))}' title="${T('Favori', 'Favourite')}">${isFav(x) ? '★' : '☆'}</button>`;
    function openItem(x) {
      clearSearch();
      if (x.t === 'boss') { go('boss'); st.bossId = x.id; st.bossList = false; if (x.d) st.bossDiff = x.d; }
      if (x.t === 'mega') { go('mega'); st.megaId = x.id; if (x.d) st.megaDiff = x.d; }
      if (x.t === 'league') { go('league'); st.league = x.r; if (x.d) st.leagueDiff = x.d; }
      if (x.t === 'ch') { go('prog'); st.chapter = x.no; }
      if (x.t === 'dex') { go('dex'); st.dexId = x.id; }
      if (x.t === 'rank') { go('rank'); if (x.v) st.r5v = x.v; st.r5hl = x.id || null; }
      if (x.t === 'gem') { go('gems'); if (x.r) st.gemR = x.r; if (x.a) st.gemA = x.a; st.gemT = x.type || null; }
      save(); render(); body.scrollTop = 0;
    }
    const itemLabel = (x) => (x.t === 'league' ? `🏆 ${T('Ligue', 'League')} ${regionLabel(x.r)}` : x.t === 'ch' ? `🗺️ Ch.${x.no} ${L(DATA.chapters.find((c) => c.no === x.no)?.name)}` : name(x.id));
    const itemSprite = (x) => (x.t === 'league' || x.t === 'ch' ? '' : spr(x.id, 24));
    body.addEventListener('click', (e) => {
      const f = e.target.closest('[data-fav]');
      if (f) {
        const x = JSON.parse(f.dataset.fav);
        const i = fav.items.findIndex((y) => itemKey(y) === itemKey(x));
        if (i >= 0) fav.items.splice(i, 1); else fav.items.push(x);
        saveFav(); f.classList.toggle('on', i < 0); f.textContent = i < 0 ? '★' : '☆';
        if (tab === 'fav') render();
        return;
      }
      const ft = e.target.closest('[data-favteam]');
      if (ft) {
        const t = shown[+ft.dataset.favteam];
        const rec = { title: shownCtx.title, go: shownCtx.go, ids: t.ids, b: t.b, win: t.win, tags: t.tags };
        const i = fav.teams.findIndex((y) => teamKey(y) === teamKey(rec));
        if (i >= 0) fav.teams.splice(i, 1); else fav.teams.push(rec);
        saveFav(); ft.classList.toggle('on', i < 0); ft.textContent = i < 0 ? '★' : '☆';
        return;
      }
      const o = e.target.closest('[data-open]');
      if (o) openItem(JSON.parse(o.dataset.open));
    });
    function renderFav() {
      if (!fav.items.length && !fav.teams.length) {
        body.innerHTML = `<p class="note">${T('Aucun favori pour l’instant. Touche ☆ à côté d’un boss, d’un raid, d’une ligue, d’un chapitre, d’un Pokémon ou d’une équipe pour l’épingler ici.', 'No favourites yet. Tap ☆ next to a boss, raid, league, chapter, Pokémon or team to pin it here.')}</p>`;
        return;
      }
      body.innerHTML = `${fav.items.length ? `<h4>${T('Épinglés', 'Pinned')}</h4><div class="chips">${fav.items.map((x, i) => `<span class="pin"><button class="chip" data-open='${esc(JSON.stringify(x))}'>${itemSprite(x)}${esc(itemLabel(x))}</button><button class="unpin" data-i="${i}" title="${T('Retirer', 'Remove')}">✕</button></span>`).join('')}</div>` : ''}
        ${fav.teams.length ? `<h4>${T('Équipes', 'Teams')}</h4>${fav.teams.map((t, i) => `<article class="team">
          <div class="tags"><b>${esc(t.title)}</b><span class="win ${winClass(t.win)}">${t.win}%</span></div>
          <ol>${t.ids.map((id, j) => `<li>${spr(id, 36)}<div><span class="mon">${esc(name(id))}</span> <span class="build">${esc(cost(t.b[j] || ''))}</span></div></li>`).join('')}</ol>
          <button class="copy" data-open='${esc(JSON.stringify(t.go))}'>${T('Ouvrir', 'Open')}</button> <button class="copy unteam" data-i="${i}">${T('Retirer', 'Remove')}</button>
        </article>`).join('')}` : ''}`;
      body.querySelectorAll('.unpin').forEach((b) => (b.onclick = () => { fav.items.splice(+b.dataset.i, 1); saveFav(); render(); }));
      body.querySelectorAll('.unteam').forEach((b) => (b.onclick = () => { fav.teams.splice(+b.dataset.i, 1); saveFav(); render(); }));
    }

    // ----- one search bar for everything -----
    const clearSearch = () => { gsearch.value = ''; st.q = ''; save(); };
    gsearch.value = st.q || '';
    onType(gsearch, () => { st.q = gsearch.value; save(); render(); });
    gsearch.addEventListener('search', () => { st.q = gsearch.value; save(); render(); });
    function renderSearch() {
      const raw = gsearch.value.trim();
      const q = norm(raw);
      const num = (raw.match(/^(?:ch\.?\s*)?#?(\d{1,3})$/i) || [])[1];
      const hit = (id) => norm(`${DATA.poke[id]?.[0]} ${DATA.poke[id]?.[1]}`).includes(q);
      const bosses = q.length < 2 ? [] : DATA.bosses.filter((b) => hit(b.id));
      const raids = q.length < 2 ? [] : [...DATA.megaRaids, ...DATA.chapterRaids].filter((m) => hit(m.id) || hit(m.base));
      const leagues = q.length < 2 ? [] : DATA.leagues.filter((l) => norm(`${regionLabel(l.region)} ${l.region} ${T('ligue', 'league')} ${l.members.map((m) => m.name + ' ' + L(m.name)).join(' ')}`).includes(q));
      const chapters = DATA.chapters.filter((c) => (num && c.no === +num) || (q.length >= 3 && norm(`${c.name} ${L(c.name)} ${c.route} ${L(c.route)} ${c.pool.map((b) => b.leader + ' ' + L(b.leader)).join(' ')}`).includes(q))).slice(0, 8);
      const gemTypes = !DATA.gems || q.length < 3 ? [] : GEM_TYPES.filter((t) => norm(`${typeLabel(t)} ${t} ${T('gemme', 'gem')}`).includes(q) || norm(T('gemmes', 'gems')).startsWith(q));
      const mons = DATA.dex.filter((p) => (num && p.num === +num) || (q.length >= 2 && hit(p.id))).slice(0, 10);
      const grp = (title, items) => (items.length ? `<h4>${title}</h4><div class="chips">${items.join('')}</div>` : '');
      const btn = (x, inner) => `<button class="chip" data-open='${esc(JSON.stringify(x))}'>${inner}</button>`;
      const html = grp(`🐉 ${T('Boss', 'Bosses')}`, bosses.map((b) => btn({ t: 'boss', id: b.id }, `${spr(b.id, 24)}${esc(name(b.id))}`)))
        + grp(`💎 ${T('Méga-raids', 'Mega raids')}`, raids.map((m) => btn({ t: 'mega', id: m.id }, `${spr(m.id, 24)}${m.ch ? `Ch.${m.ch} ` : ''}${esc(name(m.id))}`)))
        + grp(`🏆 ${T('Ligues', 'Leagues')}`, leagues.map((l) => btn({ t: 'league', r: l.region }, esc(regionLabel(l.region)))))
        + grp(`🗺️ ${T('Chapitres', 'Chapters')}`, chapters.map((c) => btn({ t: 'ch', no: c.no }, `Ch.${c.no} ${esc(L(c.name))}`)))
        + grp(`💠 ${T('Gemmes', 'Gems')}`, gemTypes.map((t) => btn({ t: 'gem', type: t }, `<span class="type t-${t}">${esc(typeLabel(t))}</span>`)))
        + grp(`📖 Pokémon`, mons.map((p) => btn({ t: 'dex', id: p.id }, `${spr(p.id, 24)}#${p.num} ${esc(name(p.id))}`)));
      body.innerHTML = html || `<p class="muted">${q.length < 2 && !num ? T('Tape au moins 2 lettres, ou un numéro (Pokédex ou chapitre).', 'Type at least 2 letters, or a number (Pokédex or chapter).') : T('Aucun résultat.', 'No result.')}</p>`;
    }

    // ----- detection: button shows the boss, panel jumps to it -----
    let detected = null; let misses = 0; let jumpPending = false;
    const detKey = (d) => (d ? d.kind + d.id : '');
    const showing = (d) => d && ((d.kind === 'boss' && tab === 'boss' && st.bossId === d.id) || (d.kind === 'mega' && tab === 'mega' && st.megaId === d.id));
    function jumpTo(d) { openItem({ t: d.kind === 'boss' ? 'boss' : 'mega', id: d.id }); }
    function detectBanner() {
      const el = document.createElement('div');
      el.className = 'nobanner';
      if (!detected || showing(detected) || gsearch.value.trim()) return el;
      el.className = 'banner';
      el.innerHTML = `📍 ${T('En jeu', 'In game')} : ${spr(detected.id, 28)}<b>${esc(name(detected.id))}</b> <button>${T('Voir les équipes', 'Show teams')}</button>`;
      el.querySelector('button').onclick = () => jumpTo(detected);
      return el;
    }
    function paintFab() {
      fab.innerHTML = detected ? `${spr(detected.id, 34)}<span class="dot"></span>` : '📘';
      fab.title = detected ? `PokeCatch Guide — ${name(detected.id)}` : 'PokeCatch Guide';
    }
    function tick() {
      if (document.hidden || !S.get('auto', true)) return;
      let d = null;
      try { d = scanGame(); } catch { d = null; }
      if (!d && detected && ++misses < 3) return; // keep it through short screen changes
      misses = 0;
      if (detKey(d) === detKey(detected)) return;
      detected = d;
      if (d) S.set('lastDetect', { ...d, at: Date.now() });
      paintFab();
      if (d) jumpPending = true;
      const old = open && body.querySelector(':scope > .banner, :scope > .nobanner');
      if (old) old.replaceWith(detectBanner());
    }
    setInterval(tick, 2000);
    setTimeout(tick, 600);

    // ----- team cards -----
    let shown = []; let shownCtx = null;
    function teamCards(bucket, ctx) {
      if (!bucket) return `<p class="muted">${T('Pas de données pour ce niveau.', 'No data for this tier.')}</p>`;
      shown = bucket.teams; shownCtx = ctx;
      const favd = new Set(fav.teams.map(teamKey));
      const head = `<div class="kpis">${bucket.hp ? `<span>${T('PV du boss', 'Boss HP')} <b>${bucket.hp.toLocaleString(lang)}</b></span>` : ''}<span>${T('Premier passage minimum', 'Min first clear')} <b>${esc(cost(bucket.min))}</b></span><span class="muted">${bucket.n} ${T('builds testés', 'builds tested')}</span></div>`;
      return head + shown.map((t, i) => {
        const on = favd.has(teamKey({ title: ctx.title, ids: t.ids, b: t.b }));
        return `<article class="team">
          <div class="tags">${t.tags.map((g) => `<span class="tag tag-${g}">${esc(TAGS[g][lang === 'fr' ? 0 : 1])}</span>`).join('')}
            <span class="win ${winClass(t.win)}">${t.win}%</span></div>
          <ol>${t.ids.map((id, j) => `<li>${spr(id, 36)}<div><span class="mon">${esc(name(id))}</span> <span class="build">${esc(cost(t.b[j] || ''))}</span></div></li>`).join('')}</ol>
          <div class="meta">${T('K.O. moyens', 'Avg KO')} ${t.ko} · ${T('tours', 'turns')} ${t.turns} · ${esc(cost(t.cost))}</div>
          <button class="copy" data-i="${i}">${T('Copier', 'Copy')}</button>
          <button class="star small ${on ? 'on' : ''}" data-favteam="${i}" title="${T('Épingler cette équipe', 'Pin this team')}">${on ? '★' : '☆'}</button>
        </article>`;
      }).join('') + `<p class="muted small">${T('Taux de victoire sur 100 combats simulés (graine fixe). Rangs au-delà du palier Élite comptent à 10 %.', 'Win rate over 100 fixed-seed simulated battles. Ranks above the Elite tier count at 10%.')}</p>`;
    }
    function wireCopy() {
      body.querySelectorAll('.copy[data-i]').forEach((b) => (b.onclick = async () => {
        const t = shown[+b.dataset.i];
        const text = `${shownCtx.title} — ${t.win}% : ` + t.ids.map((id, j) => `${name(id)} (${cost(t.b[j] || '')})`).join(' / ');
        try { await navigator.clipboard.writeText(text); b.textContent = T('Copié ✓', 'Copied ✓'); } catch { b.textContent = T('Copie impossible', 'Copy failed'); }
      }));
    }
    function diffBar(keys, cur, onPick) {
      const bar = document.createElement('div');
      bar.className = 'diffs';
      bar.innerHTML = keys.map((k) => `<button data-k="${k}" class="${k === cur ? 'on' : ''}">${diffLabel(k)}</button>`).join('');
      bar.querySelectorAll('button').forEach((b) => (b.onclick = () => onPick(b.dataset.k)));
      return bar;
    }
    // folded "weaknesses" section, remembered open/closed
    const wkFold = (ts) => `<details class="wkd" ${st.wkOpen ? 'open' : ''}><summary>🛡️ ${T('Faiblesses et résistances', 'Weaknesses and resistances')}</summary>${weakBlock(ts)}</details>`;
    const wireFold = () => body.querySelectorAll('.wkd').forEach((d) => d.addEventListener('toggle', () => { st.wkOpen = d.open; save(); }));

    // ----- Boss tab -----
    function renderBoss() {
      const sel = DATA.bosses.find((b) => b.id === st.bossId) || null;
      const by = {};
      DATA.bosses.forEach((b) => (by[b.region] ||= []).push(b));
      const showList = !sel || st.bossList;
      body.innerHTML = `<div class="list ${showList ? '' : 'collapsed'}">${Object.entries(by).map(([r, bs]) => `<div class="group"><h4>${esc(regionLabel(r))}</h4>${bs.map((b) => `<button data-id="${b.id}" class="chip ${b.id === st.bossId ? 'on' : ''}">${spr(b.id, 24)}${esc(name(b.id))}</button>`).join('')}</div>`).join('')}</div><div class="detail"></div>`;
      body.querySelectorAll('.list .chip').forEach((c) => (c.onclick = () => { st.bossId = +c.dataset.id; st.bossList = false; save(); renderBoss(); body.scrollTop = 0; }));
      if (!sel) return;
      const keys = Object.keys(sel.d);
      const k = keys.includes(st.bossDiff) ? st.bossDiff : keys.includes('3') ? '3' : keys[0];
      const when = WHEN[sel.when] ? WHEN[sel.when][lang === 'fr' ? 0 : 1] : '';
      const det = body.querySelector('.detail');
      det.innerHTML = `<h3 class="hero">${spr(sel.id, 64)}<span>${esc(name(sel.id))} ${typePills(types(sel.id))}</span>${starBtn({ t: 'boss', id: sel.id })}</h3>
        <p class="muted">${esc(regionLabel(sel.region))} · ${esc(weather(sel.weather))}${when ? ' · ' + esc(when) : ''} · ${sel.kind === 'roam' ? T('Légendaire errant', 'Roaming') : T('Boss de zone', 'Zone boss')}
        · <a href="#" class="showlist">${showList ? T('Masquer la liste', 'Hide list') : T('Changer de boss', 'Change boss')}</a></p>
        ${sel.noElite ? `<p class="note">${sel.noElite === 'deoxys' ? T("Les builds Élite sont listés sous Deoxys forme Normale (#386).", 'Elite builds are listed under Normal Forme Deoxys (#386).') : T("Les formes à module n'ont pas de mode Élite propre (battre d'abord Genesect de base en Élite).", 'Drive formes have no separate Elite mode (clear base Genesect Elite first).')}</p>` : ''}
        ${wkFold(types(sel.id))}`;
      det.append(diffBar(keys, k, (nk) => { st.bossDiff = nk; save(); renderBoss(); }));
      const cards = document.createElement('div');
      cards.innerHTML = teamCards(sel.d[k], { title: `${name(sel.id)} ${diffLabel(k)}`, go: { t: 'boss', id: sel.id, d: k } });
      det.append(cards);
      wireCopy(); wireFold();
      det.querySelector('.showlist').onclick = (e) => { e.preventDefault(); st.bossList = !showList; save(); renderBoss(); };
    }

    // ----- League tab -----
    function renderLeague() {
      const r = st.league || 'kanto';
      const l = DATA.leagues.find((x) => x.region === r);
      body.innerHTML = `<div class="diffs">${DATA.leagues.map((x) => `<button data-r="${x.region}" class="${x.region === r ? 'on' : ''}">${esc(regionLabel(x.region))}</button>`).join('')}</div>
        <h3>🏆 ${T('Ligue', 'League')} ${esc(regionLabel(r))} ${starBtn({ t: 'league', r })}</h3>
        <p class="muted">${l.battles} ${T('combats', 'battles')} : ${l.members.map((m) => `${esc(L(m.name))} (${esc(typeLabel(m.type))}${m.champion ? T(', Maître', ', Champion') : ''})`).join(' → ')}</p>
        <p class="note small">${T("1 légendaire/fabuleux et 1 Méga max par équipe · l'équipe est soignée avant chaque combat · pas de jeu en arrière-plan (gel ≤ 15 min, expulsion au-delà).", 'Max 1 legendary/mythical and 1 Mega per team · team healed before each battle · no background play (≤15 min freeze, kicked after).')}</p>`;
      body.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { st.league = b.dataset.r; save(); renderLeague(); }));
      const keys = Object.keys(l.d);
      const k = keys.includes(st.leagueDiff) ? st.leagueDiff : keys[0];
      body.append(diffBar(keys, k, (nk) => { st.leagueDiff = nk; save(); renderLeague(); }));
      const c = document.createElement('div');
      c.innerHTML = teamCards(l.d[k], { title: `${T('Ligue', 'League')} ${regionLabel(r)} ${diffLabel(k)}`, go: { t: 'league', r, d: k } });
      body.append(c);
      wireCopy();
    }

    // ----- Mega raids tab -----
    function renderMega() {
      const all = [...DATA.megaRaids.map((m) => ({ ...m, kind: 'legend' })), ...DATA.chapterRaids.map((m) => ({ ...m, kind: 'chapter' }))];
      const id = st.megaId || all[0].id;
      const m = all.find((x) => x.id === id) || all[0];
      body.innerHTML = `<h4>${T('Méga-raids légendaires (rotation du mardi)', 'Legendary Mega Raids (Tuesday rotation)')}</h4>
        <div class="chips">${DATA.megaRaids.map((x) => `<button data-id="${x.id}" class="chip ${x.id === m.id ? 'on' : ''}">${spr(x.id, 24)}#${x.order} ${esc(name(x.id))}</button>`).join('')}</div>
        <h4>${T('Méga-raids de chapitre', 'Chapter Mega Raids')}</h4>
        <div class="chips">${DATA.chapterRaids.map((x) => `<button data-id="${x.id}" class="chip ${x.id === m.id ? 'on' : ''}">${spr(x.id, 24)}Ch.${x.ch} ${esc(name(x.id))}</button>`).join('')}</div>
        <h3 class="hero">${spr(m.id, 64)}<span>${esc(name(m.id))} ${typePills(types(m.id))}</span>${starBtn({ t: 'mega', id: m.id })}</h3>
        <p class="muted">${m.kind === 'legend'
          ? `${T('Requiert', 'Requires')} ${esc(name(m.base))} · ${esc(L(m.zone))} · ${esc(weather(m.weather))} · ${T('Attaque de rage', 'Max-rage move')} : ${esc(L(m.burst))}`
          : `Ch.${m.ch} · ${esc(L(m.zone))} · ${esc(weather(m.weather))} · ${T('Lâche', 'Drops')} ${esc(L(m.stone))} (${m.shinyOnly ? T('100 % chromatique', '100% shiny') : Math.round(m.drop * 100) + ' %'})${m.trainer ? ' · ' + esc(L(m.trainer)) : ''} · ${T('Requiert', 'Requires')} ${esc(name(m.base))}`}</p>
        ${m.kind === 'chapter' ? `<p class="note small">${T('Aura de rang : les rangs R1–R5 non chromatiques augmentent les PV et l’attaque du boss. Utilisez des équipes R0 ; les chromatiques ignorent la pénalité.', 'Rank aura: non-shiny R1–R5 boost the boss HP and Attack. Use R0 teams; shinies ignore the penalty.')}</p>` : ''}
        ${wkFold(types(m.id))}`;
      body.querySelectorAll('.chips .chip').forEach((c) => (c.onclick = () => { st.megaId = +c.dataset.id; save(); renderMega(); }));
      const keys = Object.keys(m.d);
      const k = keys.includes(st.megaDiff) ? st.megaDiff : keys[0];
      body.append(diffBar(keys, k, (nk) => { st.megaDiff = nk; save(); renderMega(); }));
      const c = document.createElement('div');
      c.innerHTML = teamCards(m.d[k], { title: `${name(m.id)} ${diffLabel(k)}`, go: { t: 'mega', id: m.id, d: k } });
      body.append(c);
      wireCopy(); wireFold();
    }

    // ----- Gems tab: community tier list of which Pokémon to spend gems and opals on -----
    function renderGems() {
      const g = DATA.gems;
      if (!g) { body.innerHTML = `<p class="note">${T('La tier list des gemmes n’est pas encore dans les données. Touche ⚙️ puis « Vérifier maintenant ».', 'The gem tier list is not in the data yet. Tap ⚙️ then “Check now”.')}</p>`; return; }
      const r = g.list[st.gemR] ? st.gemR : 'rare';
      const a = GEM_ACTS.some(([k]) => k === st.gemA) ? st.gemA : 'boss';
      const board = g.list[r]?.[a] || {};
      const w = g.weights?.[a] || [];
      const cell = (id) => (id ? `<button class="gm" data-open='${esc(JSON.stringify({ t: 'dex', id }))}'>${spr(id, 34)}<span>${esc(name(id))}</span></button>` : '<span class="muted">—</span>');
      body.innerHTML = `<p class="small muted">${T('Dans quels Pokémon investir tes gemmes et tes opales : pour chaque gemme de type, le meilleur Pokémon (S) puis les suivants (A, B, C).', 'Which Pokémon to spend your gems and opals on: for each type gem, the best Pokémon (S) then the next ones (A, B, C).')}</p>
        <div class="diffs gr">${GEM_RARS.map(([k, fr, en]) => `<button data-k="${k}" class="${k === r ? 'on' : ''}">${T(fr, en)}</button>`).join('')}</div>
        <div class="diffs ga">${GEM_ACTS.map(([k, fr, en]) => `<button data-k="${k}" class="${k === a ? 'on' : ''}">${T(fr, en)}</button>`).join('')}</div>
        <table class="gems"><thead><tr><th>${T('Gemme', 'Gem')}</th>${'SABC'.split('').map((t) => `<th class="tier t${t}">${t}</th>`).join('')}</tr></thead>
        <tbody>${GEM_TYPES.map((t) => `<tr data-t="${t}" class="${t === st.gemT ? 'hl' : ''}"><th><span class="type t-${t}">${esc(typeLabel(t))}</span></th>${[0, 1, 2, 3].map((i) => `<td>${cell(board[t]?.[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p class="small muted">${T('Stats prises en compte', 'Stats counted')} : ${[T('PV', 'HP'), T('Atq', 'Atk'), T('Déf', 'Def'), T('Atq.Spé', 'SpA'), T('Déf.Spé', 'SpD'), T('Vit', 'Spe')].map((l, i) => `${l} ×${w[i] ?? '?'}`).join(' · ')}<br>
          ${T('Tier list collaborative', 'Community tier list')} « ${T('Tier list des gemmes', 'Gem tier list')} » ${T('du', 'of')} ${esc(g.date)} · <a href="${esc(g.url + (r === 'legendary' ? '' : '&rarete=' + r))}" target="_blank" rel="noopener">${T('voir le site', 'open the site')}</a></p>`;
      body.querySelectorAll('.gr button').forEach((b) => (b.onclick = () => { st.gemR = b.dataset.k; st.gemT = null; save(); renderGems(); }));
      body.querySelectorAll('.ga button').forEach((b) => (b.onclick = () => { st.gemA = b.dataset.k; save(); renderGems(); }));
      const hl = st.gemT && body.querySelector(`tr[data-t="${st.gemT}"]`);
      if (hl) setTimeout(() => hl.scrollIntoView({ block: 'center' }), 0);
    }
    // where a Pokémon sits in the gem tier list (Pokédex card)
    function gemBlock(id) {
      const g = DATA.gems;
      if (!g) return '';
      const r = g.rar[id];
      const ranks = [];
      for (const [rk, acts] of Object.entries(g.list)) for (const [a, fr, en] of GEM_ACTS) {
        const hits = GEM_TYPES.flatMap((t) => (acts[a]?.[t] || []).map((x, i) => (x === id ? `<span class="type t-${t}">${esc(typeLabel(t))}</span> <b class="tier t${'SABC'[i]}">${'SABC'[i]}</b>` : null)).filter(Boolean));
        if (hits.length) ranks.push([rk, a, `${T(fr, en)} : ${hits.join(' ')}`]);
      }
      if (!r && !ranks.length) return '';
      const rl = GEM_RARS.find(([k]) => k === (r || ranks[0][0]));
      return `<p><b>💠 ${T('Gemmes', 'Gems')} :</b> ${T('rareté', 'rarity')} ${esc(T(rl[1], rl[2]))}${ranks.length ? '' : ` · ${T('pas classé dans la tier list', 'not ranked in the tier list')}`}</p>
        ${ranks.length ? `<ul class="where">${ranks.map(([rk, a, h]) => `<li><button class="lnk" data-open='${esc(JSON.stringify({ t: 'gem', r: rk, a }))}'>${h}</button></li>`).join('')}</ul>` : ''}`;
    }

    // ----- Rank 5 tab: our own evaluation (level 100, Rank 5, recommended taste) against bosses, Underground and Tower -----
    const r5row = (x, i, k) => {
      const [id, base, tier, flags, tot, b, u, tw, zone, top, prio, mv] = x;
      const z = R5_ZONE[DATA.rank.themes[zone]] || ['?', '?'];
      return `<li class="r5${id === st.r5hl ? ' hl' : ''}" data-id="${id}"><span class="r5n">${i + 1}</span>
        <button class="r5p" data-open='${esc(JSON.stringify({ t: 'dex', id }))}'>${spr(id, 38)}</button>
        <div class="r5b"><div><button class="lnk" data-open='${esc(JSON.stringify({ t: 'dex', id }))}'>${esc(name(id))}</button></div>
          <div class="small">💠 15 ${T('gemmes', 'gems')} ${typePills(types(id))} <b>${esc(T(...R5_RAR[tier]))}</b>${flags & 2 && base !== id ? ` · ${T('monte', 'rank up')} ${esc(name(base))} ${T('puis méga-évolue', 'then Mega Evolve')}` : ''}</div>
          <div class="small muted">${[[10, T('Priorité', 'Priority'), prio], [4, T('Global', 'Overall'), tot], [5, 'Boss', b], [6, T('Souterrain', 'Underground'), `${u} (${esc(T(...z))})`], [7, T('Tour', 'Tower'), tw]].map(([c, l, val]) => (c === k ? `<b class="r5s">${l} ${val}</b>` : `${l} ${val}`)).join(' · ')} · ${T('top 10 contre', 'top 10 against')} ${top} boss</div>
          ${mv.length ? `<div class="small muted">⚔️ ${mv.map((m) => esc(T(m[0], m[1]))).join(', ')}</div>` : ''}</div></li>`;
    };
    function renderRank() {
      const R = DATA.rank;
      if (!R) { body.innerHTML = `<p class="note">${T('Les conseils de rang 5 ne sont pas encore dans les données. Touche ⚙️ puis « Vérifier maintenant ».', 'The Rank 5 advice is not in the data yet. Tap ⚙️ then “Check now”.')}</p>`; return; }
      const v = R5_VIEWS.some(([k]) => k === st.r5v) ? st.r5v : 'conseil';
      const k = R5_SORTS.some(([c]) => c === st.r5k) ? st.r5k : 10;
      const core = R.rows.filter((x) => !(x[3] & 3)), megas = R.rows.filter((x) => x[3] & 2 && x[2] < 4), legends = R.rows.filter((x) => x[3] === 1);
      const by = (list, c) => [...list].sort((a, b) => b[c] - a[c]);
      // the highlighted Pokémon (opened from its Pokédex card) is added after the list when it ranks lower
      const list = (rows, c, n) => {
        const all = by(rows, c), h = all.findIndex((x) => x[0] === st.r5hl);
        return `<ol class="r5l">${all.slice(0, n).map((x, i) => r5row(x, i, c)).join('')}${h >= n ? `<li class="r5 muted">…</li>${r5row(all[h], h, c)}` : ''}</ol>`;
      };
      let main;
      if (v === 'conseil') {
        main = `<h3>1. ${T('Le cœur de l’équipe', 'The team core')}</h3>
          <p class="small muted">${T('Ni légendaire ni Méga : au moins 4 places par équipe. C’est ici que le rang 5 rapporte le plus.', 'Neither legendary nor Mega: at least 4 slots per team. This is where Rank 5 pays off most.')}</p>${list(core, 10, 10)}
          <h3>2. ${T('Une Méga (1 par équipe)', 'One Mega (1 per team)')}</h3>
          <p class="small muted">${T('Monte la forme de base avec des gemmes normales : elle garde son rang en méga-évoluant.', 'Rank up the base form with regular gems: it keeps its rank when it Mega Evolves.')}</p>${list(megas, 10, 4)}
          <h3>3. ${T('Un légendaire (1 par équipe)', 'One legendary (1 per team)')}</h3>
          <p class="small muted">${T('Gemmes légendaires : 1 000 éclats chacune, pas de fusion, surtout gagnées en Élite.', 'Legendary gems: 1,000 shards each, no fusion, mostly won in Elite.')} ${T('Les Méga et Primo légendaires (gemmes suprêmes, très rares) sont dans la vue « Méga ».', 'Legendary Megas and Primal forms (Supreme gems, very rare) are in the “Mega” view.')}</p>${list(legends, 10, 5)}`;
      } else {
        const rows = v === 'core' ? core : v === 'mega' ? R.rows.filter((x) => x[3] & 2) : v === 'legend' ? legends : R.rows;
        main = `<div class="diffs r5k">${R5_SORTS.map(([c, fr, en]) => `<button data-k="${c}" class="${c === k ? 'on' : ''}">${T(fr, en)}</button>`).join('')}</div>${list(rows, k, 40)}`;
      }
      body.innerHTML = `<p class="small muted">${T('Les Pokémon qui gagnent le plus à passer rang 5, d’après notre propre simulation avec les formules du jeu.', 'The Pokémon that gain the most from Rank 5, from our own simulation with the game’s formulas.')}</p>
        <details class="r5rules"><summary>📌 ${T('Règles à connaître', 'Rules to know')}</summary><ul class="where">
          <li>${T('Rang 5 = 15 gemmes du type et de la rareté du Pokémon (un des deux types s’il en a deux). Il doit être niveau 100 et revient niveau 5 à chaque rang.', 'Rank 5 = 15 gems of the Pokémon’s type and rarity (either type for dual types). It must be level 100 and goes back to level 5 at each rank.')}</li>
          <li>${T('Chaque rang : stats ×1,15 (×2 au rang 5).', 'Each rank: stats ×1.15 (×2 at Rank 5).')}</li>
          <li>${T('Élite I à V : 1 légendaire et 1 Méga maximum par équipe. Les rangs au-dessus du palier Élite ne comptent qu’à 1/10 : le rang 5 sert pleinement en Élite V, au Souterrain, à la Tour et au Pokébloc.', 'Elite I–V: at most 1 legendary and 1 Mega per team. Ranks above the Elite tier count only 1/10: Rank 5 fully counts in Elite V, the Underground, the Tower and Pokéblock.')}</li>
          <li>${T('Fusion : 3 gemmes = 1 de la rareté au-dessus, jusqu’à Rare. Les gemmes légendaires et suprêmes ne se fusionnent pas.', 'Fusion: 3 gems = 1 of the next rarity, up to Rare. Legendary and Supreme gems cannot be fused.')}</li>
          <li>${T('Si tu as un chromatique de l’espèce, monte-le : son bonus s’ajoute, et un rang 5 non chromatique rend les raids Méga de chapitre plus durs.', 'If you own a shiny of the species, rank that one: its bonus adds up, and a non-shiny Rank 5 makes chapter Mega raids harder.')}</li>
        </ul></details>
        <div class="diffs r5v">${R5_VIEWS.map(([c, fr, en]) => `<button data-k="${c}" class="${c === v ? 'on' : ''}">${T(fr, en)}</button>`).join('')}</div>
        ${main}
        <p class="small muted">${T('Méthode : chaque Pokémon niveau 100, rang 5, goût conseillé, sa meilleure attaque, en duel contre les', 'Method: each Pokémon level 100, Rank 5, recommended taste, its best move, in duels against the')} ${R.bosses} boss, ${T('les gardiens et sauvages des 6 zones du Souterrain et des adversaires de Tour. 100 = Pokémon moyen. Global = (2 × Boss + 2 × Souterrain + Tour) ÷ 5. Priorité = global, + bonus s’il est dans le top 10 contre beaucoup de boss, + bonus si ses gemmes sont moins chères. Statuts et synergie d’équipe non comptés.', 'the guards and wild Pokémon of the 6 Underground zones and Tower opponents. 100 = average Pokémon. Overall = (2 × Bosses + 2 × Underground + Tower) ÷ 5. Priority = overall, + bonus when top 10 against many bosses, + bonus for cheaper gems. Status effects and team synergy not counted.')}
          ${T('Données du jeu', 'Game data')} ${esc(R.version || '')} (pokecatch-sim).</p>`;
      body.querySelectorAll('.r5v button').forEach((bt) => (bt.onclick = () => { st.r5v = bt.dataset.k; st.r5hl = null; save(); renderRank(); }));
      body.querySelectorAll('.r5k button').forEach((bt) => (bt.onclick = () => { st.r5k = +bt.dataset.k; save(); renderRank(); }));
      const hl = st.r5hl && body.querySelector(`li.r5[data-id="${st.r5hl}"]`);
      if (hl) setTimeout(() => hl.scrollIntoView({ block: 'center' }), 0);
    }
    // where a Pokémon sits in the Rank 5 advice (Pokédex card)
    function rankBlock(id) {
      const R = DATA.rank;
      if (!R) return '';
      const x = R.rows.find((r) => r[0] === id);
      const mega = R.rows.filter((r) => r[3] & 2 && r[1] === id && r[0] !== id);
      if (!x && !mega.length) return '';
      const pos = x ? R.rows.indexOf(x) + 1 : 0;
      const v = x ? (x[3] & 2 ? 'mega' : x[3] & 1 ? 'legend' : 'core') : 'mega';
      const open = (i) => esc(JSON.stringify({ t: 'rank', id: i, v }));
      return `<p><b>🏅 ${T('Rang 5', 'Rank 5')} :</b> ${x ? `${T('score global', 'overall score')} <b>${x[4]}</b> (${T('n°', '#')}${pos} / ${R.rows.length}) · Boss ${x[5]} · ${T('Souterrain', 'Underground')} ${x[6]} · ${T('Tour', 'Tower')} ${x[7]} · ${T('top 10 contre', 'top 10 against')} ${x[9]} boss <button class="lnk" data-open='${open(id)}'>${T('voir le classement', 'see the ranking')}</button>` : ''}
        ${mega.map((m) => `${x ? '<br>' : ''}${T('En Méga', 'As a Mega')} : <button class="lnk" data-open='${open(m[0])}'>${spr(m[0], 24)}${esc(name(m[0]))}</button> ${T('score global', 'overall score')} <b>${m[4]}</b> (${T('il garde son rang en méga-évoluant', 'it keeps its rank when it Mega Evolves')})`).join('')}</p>`;
    }

    // ----- Progression tab -----
    function renderProg() {
      const no = st.chapter || 1;
      const c = DATA.chapters.find((x) => x.no === no) || DATA.chapters[0];
      const rm = DATA.regionMeta[c.region];
      const setups = Object.entries(c.ref || {}).map(([key, i]) => {
        const [mode, starter, fossil, second] = key.split(':');
        const fo = rm.fossil?.choices.find((x) => x.item === fossil);
        const label = `${mode === 'full' ? T('Complet', 'Full') : T('Facile', 'Easy')} · ${name(+starter)}${fo ? ' · ' + T('fossile', 'fossil') + ' ' + name(fo.mon) : ''}${second ? ' · ' + name(+second) : ''}`;
        return { key, i, label, mode };
      });
      const cur = setups.find((s) => s.key === st.setup) || setups.find((s) => s.mode === 'easy') || setups[0];
      body.innerHTML = `<label>${T('Chapitre', 'Chapter')} <select class="ch">${DATA.chapters.map((x) => `<option value="${x.no}" ${x.no === c.no ? 'selected' : ''}>Ch.${x.no} — ${esc(L(x.name))} (${esc(regionLabel(x.region))})</option>`).join('')}</select></label>
        ${setups.length ? `<label>${T('Configuration', 'Setup')} <select class="setup">${setups.map((s) => `<option value="${esc(s.key)}" ${s === cur ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label>` : ''}
        <p class="note small">${T('« Facile » : rencontres sauvages normales, cadeaux et boutiques. « Complet » : ajoute captures rares, Fil de Liaison, casino et échanges.', '"Easy": regular wild encounters, gifts and shops. "Full": adds rare catches, Linking Cord, casino and trades.')}</p>
        <div class="detail"></div>`;
      body.querySelector('.ch').onchange = (e) => { st.chapter = +e.target.value; save(); renderProg(); };
      const ss = body.querySelector('.setup');
      if (ss) ss.onchange = (e) => { st.setup = e.target.value; save(); renderProg(); };
      const b = c.pool[cur ? cur.i : 0];
      const det = body.querySelector('.detail');
      if (!b) { det.innerHTML = `<p class="muted">${T('Pas de données.', 'No data.')}</p>`; return; }
      det.innerHTML = `<h3>Ch.${c.no} ${esc(L(c.name))} ${starBtn({ t: 'ch', no: c.no })}</h3>
        <p class="muted">${esc(L(c.route))} · ${T('Niveau max', 'Level cap')} ${c.cap}${c.league ? ' · ' + T('Ligue', 'League') : ''}</p>
        <p><b>${esc(L(b.leader))}</b> ${typePills([b.type])}</p><div class="foes">${b.enemy.map(([id, lv]) => `<span class="foe">${spr(id, 40)}<span>${esc(name(id))}<br><span class="muted">N.${lv}</span></span></span>`).join('')}</div>
        <p class="muted">${T('Faiblesses', 'Weaknesses')} : ${typePills(b.weak)}</p>
        ${b.teams.map((t, i) => `<article class="team">
          <div class="tags"><span class="tag">#${i + 1}</span>${t.easy ? `<span class="tag tag-cheap80">${T('Toujours dispo', 'Anytime')}</span>` : ''}<span class="win ${winClass(t.win)}">${t.win}%</span></div>
          <ol>${t.ids.map((id, j) => `<li>${spr(id, 36)}<div><span class="mon">${esc(name(id))}</span> <span class="build">N.${t.lv[j]}</span><div class="src">${esc(L(DATA.src[t.src[j]]))}</div></div></li>`).join('')}</ol>
          <div class="meta">${T('EXP totale', 'Total EXP')} ${t.xp.toLocaleString(lang)}${t.tags.length ? ' · ' + esc(t.tags.map(L).join(', ')) : ''}</div></article>`).join('')}`;
    }

    // ----- Pokédex tab: one Pokémon card, picked from the search bar -----
    function renderDex() {
      const p = DATA.dex.find((x) => x.id === st.dexId);
      if (!p) { body.innerHTML = `<p class="note">${T('Cherche un Pokémon dans la barre 🔎 en haut (nom français ou anglais, ou numéro du Pokédex).', 'Search a Pokémon in the 🔎 bar at the top (French or English name, or Pokédex number).')}</p>`; return; }
      const link = (id) => `<button class="lnk" data-open='${esc(JSON.stringify({ t: 'dex', id }))}'>${spr(id, 24)}${esc(name(id))}</button>`;
      const boss = DATA.bosses.find((b) => b.id === p.id);
      const raid = [...DATA.megaRaids, ...DATA.chapterRaids].filter((m) => m.base === p.id);
      body.innerHTML = `<article class="team">
          <h3 class="hero">${spr(p.id, 72)}<span>#${p.num} ${esc(name(p.id))} ${typePills(types(p.id))}</span>${starBtn({ t: 'dex', id: p.id })}</h3>
          <p class="muted">${esc(regionLabel(p.region))} · ${T('PV', 'HP')} ${p.st[0]} / Atq ${p.st[1]} / Déf ${p.st[2]} / Atq.Spé ${p.st[3]} / Déf.Spé ${p.st[4]} / Vit ${p.st[5]} · ${T('capture', 'catch')} ${p.catch}%</p>
          ${boss || raid.length ? `<p>${boss ? `<button class="chip" data-open='${esc(JSON.stringify({ t: 'boss', id: p.id }))}'>🐉 ${T('Équipes contre ce boss', 'Teams against this boss')}</button> ` : ''}${raid.map((m) => `<button class="chip" data-open='${esc(JSON.stringify({ t: 'mega', id: m.id }))}'>💎 ${esc(name(m.id))}</button>`).join(' ')}</p>` : ''}
          ${p.legend ? `<p><b>${T('Légendaire', 'Legendary')} :</b> ${esc(L(p.legend))}</p>` : ''}
          ${p.where.length ? `<p><b>${T('Où le trouver', 'Where to find')} :</b></p><ul class="where">${p.where.map((w) => `<li>${esc(L(w))}</li>`).join('')}</ul>` : ''}
          ${p.from ? `<p><b>${T('Évolue de', 'Evolves from')} :</b> ${link(p.from[0])} (${esc(L(p.from[1]))})</p>` : ''}
          ${p.evo.length ? `<p><b>${T('Évolue en', 'Evolves into')} :</b> ${p.evo.map(([id, c]) => `${link(id)} (${esc(L(c))})`).join(', ')}</p>` : ''}
          ${p.moves.length ? `<p><b>${T('Meilleures attaques', 'Top moves')} :</b> ${p.moves.map(([n, t, pw]) => `${esc(n)} <span class="type t-${t}">${esc(typeLabel(t))}</span> ${pw}`).join(' · ')}</p>` : ''}
          ${p.taste ? `<p><b>${T('Goût conseillé', 'Recommended taste')} :</b> ${esc(cost(p.taste))}</p>` : ''}
          ${gemBlock(p.id)}
          ${rankBlock(p.id)}
          ${weakBlock(types(p.id))}
        </article>`;
    }

    // ----- Settings -----
    function renderSettings() {
      const v = view();
      const z = S.get('zoom', 1);
      const last = S.get('lastDetect', null);
      body.innerHTML = `<h3>⚙️ ${T('Réglages', 'Settings')}</h3>
        <h4>${T('Affichage du panneau', 'Panel layout')}</h4>
        <div class="diffs">${[['half', T('Demi-écran', 'Half screen')], ['full', T('Plein écran', 'Full screen')], ['float', T('Fenêtre', 'Window')]].map(([k, l]) => `<button data-view="${k}" class="${k === v ? 'on' : ''}">${l}</button>`).join('')}</div>
        <p class="small muted">${T('Pour fermer : ✕, ou fais glisser la barre du haut vers le bas.', 'To close: ✕, or swipe the top bar down.')}</p>
        <h4>${T('Taille du texte', 'Text size')}</h4>
        <div class="zoom"><button data-z="-1">A−</button><b>${Math.round(z * 100)} %</b><button data-z="1">A+</button></div>
        <h4>${T('Langue', 'Language')}</h4>
        <div class="diffs"><button data-lang="fr" class="${lang === 'fr' ? 'on' : ''}">Français</button><button data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button></div>
        <h4>${T('Détection automatique du boss', 'Automatic boss detection')}</h4>
        <label class="inline"><input type="checkbox" class="auto" ${S.get('auto', true) ? 'checked' : ''}> ${T('Ouvrir le boss affiché dans le jeu', 'Open the boss the game is showing')}</label>
        <p class="small muted">${T('Dernière détection', 'Last detection')} : ${last ? `<b>${esc(name(last.id))}</b> (${new Date(last.at).toLocaleString(lang)})` : T('rien pour l’instant', 'nothing yet')}</p>
        <h4>${T('Données du guide', 'Guide data')}</h4>
        <p class="small">${T('Jeu', 'Game')} v${esc(DATA.version)} · ${T('données du', 'data from')} ${esc(fmtDate(DATA.generated))}<br>
          ${T('Raids chromatiques jusqu’au', 'Shiny raids up to')} ${esc(Object.keys(DATA.daily.raids).sort().pop() || '—')}<br>
          <span class="muted">${T('Dernière vérification', 'Last check')} : ${S.get('checked', 0) ? new Date(S.get('checked', 0)).toLocaleString(lang) : '—'}</span></p>
        ${upd.state !== 'idle' ? `<p class="small ${upd.state === 'error' || upd.state === 'old' ? 'err' : 'muted'}">${updText()}</p>` : ''}
        <button class="chip upd" ${upd.state === 'busy' ? 'disabled' : ''}>🔄 ${T('Vérifier maintenant', 'Check now')}</button>
        <p class="small muted">${T('Les données se mettent à jour toutes seules : vérification toutes les 3 h, et toutes les 30 min pour les raids du jour tant qu’ils ne sont pas publiés.', 'Data updates on its own: checked every 3 h, and every 30 min for today’s raids until they are published.')}</p>`;
      body.querySelector('.upd').onclick = () => update();
      body.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => { S.set('view', b.dataset.view); applyLayout(); renderSettings(); }));
      body.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => {
        const i = ZOOMS.indexOf(S.get('zoom', 1));
        const n = ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, (i < 0 ? 2 : i) + +b.dataset.z))];
        S.set('zoom', n); applyLayout(); renderSettings();
      }));
      body.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { lang = b.dataset.lang; S.set('lang', lang); render(); }));
      body.querySelector('.auto').onchange = (e) => { S.set('auto', e.target.checked); if (!e.target.checked) { detected = null; paintFab(); } };
    }

    // ----- Today tab -----
    function renderToday() {
      const date = parisDate();
      const di = dayIndex(date);
      const h = DATA.daily.honey;
      const hi = di - h.first;
      const loc = hi >= 0 && hi < h.days.length ? h.locations[h.days[hi]] : null;
      const next = [1, 2, 3].map((o) => (hi + o >= 0 && hi + o < h.days.length ? [o, h.locations[h.days[hi + o]]] : null)).filter(Boolean);
      const sf = DATA.daily.safari;
      const sType = sf.cycle[((di % sf.cycle.length) + sf.cycle.length) % sf.cycle.length];
      const cond = (c) => c.map((x) => ({ day: T('jour', 'day'), night: T('nuit', 'night') })[x] || weather(x)).join(', ');
      const raidDates = Object.keys(DATA.daily.raids);
      const rd = DATA.daily.raids[date] ? date : raidDates[0];
      const raid = DATA.daily.raids[rd];
      body.innerHTML = `<p class="muted">${T('Date (heure de Paris)', 'Date (Paris time)')} : <b>${date}</b></p>
        <article class="team"><h3>🍯 ${T('Arbre à Miel', 'Honey Tree')}</h3>
          ${loc ? `<p class="hero">${spr(loc[2], 48)}<span><b>Ch.${loc[0]} ${esc(L(loc[1]))}</b> — ${esc(name(loc[2]))}</span></p>
            <p class="muted small">${T('Prochains jours', 'Next days')} : ${next.map(([o, l]) => `+${o} : Ch.${l[0]} ${esc(L(l[1]))}`).join(' · ')}</p>
            <div class="foes">${h.pool.map(([id, pc]) => `<span class="foe">${spr(id, 32)}<span>${esc(name(id))}<br><span class="muted">${pc} %</span></span></span>`).join('')}</div>` : `<p class="muted">${T('Hors calendrier connu.', 'Outside the known schedule.')}</p>`}
        </article>
        <article class="team"><h3>🌿 ${T('Safari des Amis (Ch.102)', 'Friend Safari (Ch.102)')} — ${typePills([sType])}</h3>
          <div class="foes">${sf.pools[sType].map(([id, c]) => `<span class="foe">${spr(id, 32)}<span>${esc(name(id))}${c ? `<br><span class="muted">${esc(cond(c))}</span>` : ''}</span></span>`).join('')}</div>
          <p class="muted small">${T('Demain', 'Tomorrow')} : ${esc(typeLabel(sf.cycle[(di + 1) % sf.cycle.length]))} · ${T('après-demain', 'day after')} : ${esc(typeLabel(sf.cycle[(di + 2) % sf.cycle.length]))}</p>
        </article>
        <article class="team"><h3>✨ ${T('Raids chromatiques du jour', 'Daily Shiny Raids')}</h3>
          ${raid ? `${rd !== date ? `<p class="note small">${T('Données du', 'Data from')} ${rd} — ${T("le guide n'a pas encore publié les raids d'aujourd'hui, nouvel essai automatique toutes les 30 min.", "the guide has not published today's raids yet; retried automatically every 30 min.")}</p>` : ''}
          <div class="foes">${Object.entries(raid).map(([r, id]) => `<span class="foe">${spr(id, 40)}<span><b>${esc(name(id))}</b><br><span class="muted">${esc(regionLabel(r))}</span></span></span>`).join('')}</div>` : ''}
        </article>`;
    }

    ui = {
      refresh() { NAMES = null; $('.sprcss').textContent = sprCss(); $('.ver').textContent = 'v' + DATA.version; if (open) render(); },
      status() { if (open && tab === 'settings' && !gsearch.value.trim()) renderSettings(); }
    };
    setOpen(open);
  }

  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
  .fab{position:fixed;right:0;width:44px;height:44px;border-radius:12px 0 0 12px;border:0;background:rgba(43,89,195,.92);color:#fff;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;padding:0;display:flex;align-items:center;justify-content:center}
  .fab[data-side=left]{left:0;right:auto;border-radius:0 12px 12px 0}
  .fab[hidden],.panel[hidden]{display:none}
  .panel{position:fixed;bottom:12px;right:12px;width:min(440px,calc(100vw - 24px));height:min(78vh,720px);background:#fff;color:#1d2433;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.4);display:flex;flex-direction:column;overflow:hidden;font-size:13px;line-height:1.4}
  .panel[data-side=left]{left:12px;right:auto}
  @media (prefers-color-scheme:dark){.panel{background:#1b1f2a;color:#e8ecf4}.team{background:#232838!important;border-color:#333a4d!important}.search,select{background:#232838;color:#e8ecf4;border-color:#3a4258!important}nav button,.diffs button,.chip{background:#2a3042!important;color:#e8ecf4!important}.muted{color:#9aa3b5!important}}
  header{display:flex;align-items:center;gap:6px;padding:10px 12px;background:#2b59c3;color:#fff}
  header strong{flex:1;font-size:14px}.ver{opacity:.8;font-size:11px}
  header button{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:12px}
  nav{display:flex;gap:4px;padding:8px;overflow-x:auto;border-bottom:1px solid rgba(127,127,127,.25);flex-shrink:0}
  nav button,.diffs button,.chip{border:0;border-radius:999px;padding:5px 10px;background:#eef1f7;color:#1d2433;cursor:pointer;white-space:nowrap;font-size:12px}
  nav button.on,.diffs button.on,.chip.on{background:#2b59c3!important;color:#fff!important}
  .body{overflow-y:auto;padding:10px 12px 16px;flex:1;-webkit-overflow-scrolling:touch}
  .search,select{width:100%;padding:8px 10px;border:1px solid #cfd6e4;border-radius:8px;font-size:14px;margin:2px 0 8px}
  label{display:block;font-weight:600;margin-bottom:4px}
  .diffs,.chips{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 8px}
  .group h4,h4{margin:8px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.04em;opacity:.7}
  .group{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.group h4{width:100%}
  .list.collapsed{display:none}
  h3{margin:8px 0 4px;font-size:15px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}
  p{margin:4px 0}.muted{color:#6b7385}.small{font-size:11.5px}.note{background:rgba(255,193,7,.15);border-radius:8px;padding:6px 8px}
  a{color:#2b59c3}
  .kpis{display:flex;flex-wrap:wrap;gap:4px 12px;margin:4px 0 8px;font-size:12px}
  .team{position:relative;border:1px solid #e1e6ef;background:#f8fafd;border-radius:10px;padding:8px 10px;margin:8px 0}
  .team ol{margin:6px 0;padding:0;list-style:none}.team li{margin:3px 0;display:flex;align-items:center;gap:8px}
  .sb{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;vertical-align:middle}
  .spr{display:block;background-repeat:no-repeat;image-rendering:pixelated}
  .chip{display:inline-flex;align-items:center;gap:3px}.chip .sb{margin:-3px 0 -3px -4px}
  .hero{display:flex;align-items:center;gap:8px}.hero>span{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
  .banner{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:rgba(43,89,195,.14);border:1px solid rgba(43,89,195,.45);border-radius:10px;padding:6px 8px;margin:0 0 8px;font-size:12.5px}
  .banner button{margin-left:auto;border:0;background:#2b59c3;color:#fff;border-radius:6px;padding:4px 8px;font-size:12px;cursor:pointer}
  .fab .sb{pointer-events:none}.fab .dot{position:absolute;top:5px;left:5px;width:9px;height:9px;border-radius:50%;background:#ff5252;box-shadow:0 0 0 2px #fff;pointer-events:none}
  .foes{display:flex;flex-wrap:wrap;gap:6px 12px;margin:4px 0 6px;font-size:12px}.foe{display:inline-flex;align-items:center;gap:4px;line-height:1.2}
  .mon{font-weight:600}.build{color:#2b59c3;font-size:12px}.src{font-size:11px;opacity:.7}
  .meta{font-size:11.5px;opacity:.8}
  .tags{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding-right:40px}
  .tag{font-size:11px;padding:2px 7px;border-radius:999px;background:#e3e8f4;color:#1d2433}
  .tag-best{background:#ffd54f}.tag-cheap80{background:#a5d6a7}.tag-cheap50{background:#c5e1a5}.tag-noMega,.tag-noLegend,.tag-noMegaNoLegend{background:#b3e5fc}.tag-cheapest{background:#e0e0e0}
  .win{position:absolute;top:8px;right:10px;font-weight:700;font-size:13px}.win.hi{color:#2e7d32}.win.mid{color:#ef6c00}.win.lo{color:#c62828}
  .copy{margin-top:4px;border:1px solid #2b59c3;color:#2b59c3;background:transparent;border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer}
  .type{display:inline-block;font-size:10.5px;padding:1px 6px;border-radius:4px;color:#fff;font-weight:600;background:#888}
  .err{color:#c0392b}
  .where{margin:2px 0 4px;padding-left:18px;font-size:12px}
  table.gems{width:100%;border-collapse:collapse;table-layout:fixed;margin:4px 0 6px;font-size:10.5px}
  table.gems th,table.gems td{border-bottom:1px solid rgba(127,127,127,.2);padding:3px 1px;text-align:center;vertical-align:middle}
  table.gems thead th{font-size:12px}table.gems tbody th{width:64px;text-align:left}
  table.gems tr.hl{background:rgba(43,89,195,.14)}
  .r5l{list-style:none;margin:4px 0 10px;padding:0}.r5{display:flex;gap:6px;align-items:flex-start;padding:5px 2px;border-bottom:1px solid rgba(127,127,127,.2)}
  .r5.hl{background:rgba(43,89,195,.14);border-radius:8px}.r5n{min-width:18px;font-weight:700;color:#6b7385;padding-top:10px;text-align:right}
  .r5p{border:0;background:transparent;padding:0;cursor:pointer}.r5b{flex:1;min-width:0;line-height:1.3}.r5b .type{font-size:10px}
  .r5s{background:#2b59c3;color:#fff;border-radius:999px;padding:0 6px}.r5rules summary{cursor:pointer;font-weight:600;margin:4px 0}
  .gm{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;gap:1px;width:100%;line-height:1.15;overflow-wrap:anywhere}
  .tier{font-weight:800}.tS{color:#e0a100}.tA{color:#2e9d4f}.tB{color:#2b78c3}.tC{color:#8a8f9c}
  .t-normal{background:#A8A77A}.t-fire{background:#EE8130}.t-water{background:#6390F0}.t-grass{background:#7AC74C}.t-electric{background:#F7D02C;color:#333}.t-ice{background:#96D9D6;color:#333}.t-fighting{background:#C22E28}.t-poison{background:#A33EA1}.t-ground{background:#E2BF65;color:#333}.t-flying{background:#A98FF3}.t-psychic{background:#F95587}.t-bug{background:#A6B91A}.t-rock{background:#B6A136}.t-ghost{background:#735797}.t-dragon{background:#6F35FC}.t-dark{background:#705746}.t-steel{background:#B7B7CE;color:#333}.t-fairy{background:#D685AD}
  .panel{zoom:1}.body{zoom:var(--z,1)}
  .panel[data-view=half]{left:0!important;right:0!important;bottom:0;width:100%;height:62vh;height:62dvh;border-radius:16px 16px 0 0;padding-bottom:env(safe-area-inset-bottom)}
  .panel[data-view=full]{left:0!important;right:0!important;top:0;bottom:0;width:100%;height:100%;border-radius:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}
  .panel{transition:transform .2s}
  .grab{display:flex;justify-content:center;padding:6px 0 2px;background:#2b59c3;touch-action:none;cursor:grab}.grab span{width:40px;height:5px;border-radius:3px;background:rgba(255,255,255,.6)}
  .panel[data-view=float] .grab{display:none}
  header{touch-action:none}
  .top{padding:8px 8px 0;flex-shrink:0}.top .gsearch{width:100%;padding:9px 12px;border:1px solid #cfd6e4;border-radius:10px;font-size:16px;margin:0;-webkit-appearance:none;appearance:none;background:#fff;color:#1d2433}
  .star{-webkit-tap-highlight-color:transparent;outline:none;border:0;background:transparent;color:#f5a623;font-size:22px;line-height:1;cursor:pointer;padding:0 4px;margin-left:auto}.star.small{font-size:18px;position:absolute;right:8px;bottom:6px}
  h3 .star{margin-left:auto}
  .pin{display:inline-flex;align-items:center}.unpin{border:0;background:transparent;color:inherit;opacity:.5;cursor:pointer;font-size:12px;padding:0 4px}
  .lnk{border:0;background:transparent;color:#2b59c3;font:inherit;font-weight:600;cursor:pointer;padding:0;display:inline-flex;align-items:center;gap:2px}
  .wkd{margin:6px 0}.wkd summary{cursor:pointer;font-weight:600;font-size:12.5px;padding:4px 0}
  .wk{border:1px solid rgba(127,127,127,.25);border-radius:10px;padding:6px 8px;margin:6px 0}.wk-title{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.7;margin-bottom:4px}
  .wk-row{display:flex;gap:6px;align-items:flex-start;margin:3px 0}.wk-row>span:last-child{display:flex;flex-wrap:wrap;gap:3px}
  .wk-m{min-width:30px;text-align:center;font-weight:700;border-radius:4px;padding:1px 4px;font-size:11.5px;color:#fff}.wk-4{background:#c62828}.wk-2{background:#ef6c00}.wk-05{background:#2e7d32}.wk-025{background:#1b5e20}.wk-0{background:#455a64}
  .zoom{display:flex;align-items:center;gap:12px}.zoom button{border:0;border-radius:8px;padding:6px 14px;background:#eef1f7;color:#1d2433;font-size:15px;cursor:pointer}
  label.inline{display:flex;align-items:center;gap:6px;font-weight:400}
  @media (prefers-color-scheme:dark){.top .gsearch{background:#232838;color:#e8ecf4;border-color:#3a4258}.zoom button{background:#2a3042;color:#e8ecf4}.lnk{color:#8fb0ff}}
  `;
  // ---------- data: downloaded from GitHub, kept on the device, refreshed automatically ----------
  // dist/ is rebuilt every day by a GitHub workflow from the community guide; the newest of the two branches wins
  const SCHEMA = 1;
  const DIST = ['main', 'claude/vigilant-hawking-5u8psv'].map((b) => `https://raw.githubusercontent.com/samueldelagrange30-maker/opus5/${b}/pokecatch-addon/dist/`);
  // today's shiny raids come straight from the guide, which publishes them each morning
  const RAIDS_URL = 'https://raw.githubusercontent.com/eeeeeeeedison/pokecatch-online-guide/main/docs/public/data/daily-raids.json';
  const CHECK_EVERY = 3 * 3600e3;
  const RAIDS_EVERY = 30 * 60e3;

  // HTTP: the userscript manager's request (not limited by the game's security rules), else fetch
  const GMX = typeof GM !== 'undefined' && GM && GM.xmlHttpRequest ? GM.xmlHttpRequest.bind(GM) : typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest : null;
  function viaGM(url) {
    return new Promise((res, rej) => GMX({
      method: 'GET', url, timeout: 90000,
      onload: (r) => (r.status >= 200 && r.status < 300 ? res(r.responseText) : rej(new Error('HTTP ' + r.status))),
      onerror: () => rej(new Error('réseau')), ontimeout: () => rej(new Error('délai dépassé'))
    }));
  }
  const viaFetch = (url) => fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  async function getText(url) {
    if (GMX) { try { return await viaGM(url); } catch (e) { if (/^HTTP/.test(e.message)) throw e; } }
    return viaFetch(url);
  }
  const getJSON = async (url) => JSON.parse(await getText(url));

  // IndexedDB: a few MB, so not in localStorage (shared with the game's saves)
  let dbp = null;
  const db = () => (dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('pokecatch-guide', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const idb = (mode, fn) => db().then((d) => new Promise((res, rej) => {
    const t = d.transaction('kv', mode);
    const q = fn(t.objectStore('kv'));
    t.oncomplete = () => res(q.result);
    t.onerror = t.onabort = () => rej(t.error);
  }));
  const cacheGet = (k) => idb('readonly', (s) => s.get(k)).catch(() => undefined);
  const cacheSet = (k, v) => idb('readwrite', (s) => s.put(v, k)).catch(() => {});

  const sprCss = () => (SPR ? `.spr{background-image:url("${SPR.url}")}` : '');
  const fmtDate = (d) => { const t = Date.parse(d); return isNaN(t) ? String(d || '—') : new Date(t).toLocaleDateString(lang); };
  let raids = null; // { at, days } from the guide
  function mergeRaids() {
    if (!DATA || !raids) return;
    const all = { ...DATA.daily.raids, ...raids.days };
    DATA.daily.raids = Object.fromEntries(Object.keys(all).sort().reverse().slice(0, 30).map((d) => [d, all[d]]));
  }

  const upd = { state: 'idle', err: '' };
  function updText() {
    return {
      idle: '', ok: T('✅ Données à jour.', '✅ Data is up to date.'), updated: T('✅ Nouvelles données installées.', '✅ New data installed.'),
      busy: T('⏳ Vérification…', '⏳ Checking…'), old: T('⚠️ Les nouvelles données demandent une version plus récente de l’add-on : réinstallez-le.', '⚠️ The new data needs a newer add-on: reinstall it.'),
      error: T('⚠️ Pas de connexion au serveur des données', '⚠️ Could not reach the data server') + (upd.err ? ` (${esc(upd.err)})` : '') + T('. Les données en mémoire restent utilisables.', '. The stored data still works.')
    }[upd.state];
  }
  function onStatus() { ui?.status(); loading?.paint(); }

  async function latest() {
    const found = await Promise.all(DIST.map((base) => getJSON(`${base}version.json?t=${Math.floor(Date.now() / 60e3)}`).then((v) => ({ ...v, base }), () => null)));
    const ok = found.filter(Boolean).sort((a, b) => String(b.built).localeCompare(String(a.built)));
    if (!ok.length) throw new Error(T('version introuvable', 'version not found'));
    return ok[0];
  }
  async function updateRaids() {
    try {
      const r = await getJSON(`${RAIDS_URL}?t=${Math.floor(Date.now() / 60e3)}`);
      if (!r || typeof r.days !== 'object') return false;
      raids = { at: Date.now(), days: Object.fromEntries(Object.keys(r.days).sort().reverse().slice(0, 30).map((d) => [d, r.days[d]])) };
      cacheSet('raids', raids);
      const had = DATA && JSON.stringify(DATA.daily.raids);
      mergeRaids();
      return !!DATA && had !== JSON.stringify(DATA.daily.raids);
    } catch { return false; }
  }
  async function update() {
    if (upd.state === 'busy') return;
    upd.state = 'busy'; onStatus();
    let changed = false;
    try {
      const v = await latest();
      if (v.schema && v.schema > SCHEMA) { upd.state = 'old'; }
      else {
        if (!DATA || DATA.hash !== v.data) {
          const d = await getJSON(`${v.base}data.json?v=${v.data}`);
          d.hash = v.data;
          await cacheSet('data', d);
          DATA = d; mergeRaids(); changed = true;
        }
        if (!SPR || SPR.hash !== v.sprites) {
          const sp = await getJSON(`${v.base}sprite-sheet.json?v=${v.sprites}`);
          sp.hash = v.sprites;
          await cacheSet('sprites', sp);
          SPR = sp; changed = true;
        }
        upd.state = changed ? 'updated' : 'ok';
      }
      S.set('checked', Date.now());
      upd.err = '';
    } catch (e) {
      upd.err = String(e && e.message || e); upd.state = 'error';
    }
    if (await updateRaids()) changed = true;
    if (changed && DATA) ready();
    onStatus();
  }

  // first run: nothing stored yet, so a small tab shows the download until the data is there
  let loading = null;
  function showLoading() {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;z-index:2147483646;right:0;top:calc(${(S.get('fabTop', 0.72) * 100).toFixed(2)}vh - 22px)`;
    document.documentElement.appendChild(host);
    const r = host.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>:host{all:initial}*{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
      button{width:44px;height:44px;border:0;border-radius:12px 0 0 12px;background:rgba(43,89,195,.92);color:#fff;font-size:20px;box-shadow:0 4px 14px rgba(0,0,0,.35)}
      p{position:absolute;right:50px;top:0;width:230px;margin:0;padding:8px 10px;background:#fff;color:#1d2433;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.3);font-size:13px}
      p[hidden]{display:none}</style><button>⏳</button><p hidden></p>`;
    const btn = r.querySelector('button'), msg = r.querySelector('p');
    btn.onclick = () => { msg.hidden = !msg.hidden; if (upd.state === 'error') update(); };
    loading = {
      paint() {
        btn.textContent = upd.state === 'error' ? '⚠️' : '⏳';
        msg.textContent = upd.state === 'error'
          ? T('PokeCatch Guide : téléchargement des données impossible', 'PokeCatch Guide: could not download the data') + (upd.err ? ` (${upd.err})` : '') + T('. Touchez ⚠️ pour réessayer.', '. Tap ⚠️ to retry.')
          : T('PokeCatch Guide : téléchargement des données du guide (environ 1 Mo, une seule fois)…', 'PokeCatch Guide: downloading the guide data (about 1 MB, once)…');
        if (upd.state === 'error') msg.hidden = false;
      },
      remove() { host.remove(); loading = null; }
    };
    loading.paint();
  }
  function ready() {
    if (ui) { ui.refresh(); return; }
    loading?.remove();
    mount();
  }

  async function start() {
    const [d, sp, r] = await Promise.all([cacheGet('data'), cacheGet('sprites'), cacheGet('raids')]);
    if (sp) SPR = sp;
    raids = r || null;
    if (d) { DATA = d; mergeRaids(); ready(); } else showLoading();
    if (!DATA || Date.now() - S.get('checked', 0) > CHECK_EVERY) await update();
    else if (!DATA.daily.raids[parisDate()]) { if (await updateRaids()) ready(); }
    setInterval(async () => {
      if (Date.now() - S.get('checked', 0) > CHECK_EVERY || !DATA) return update();
      if (DATA && !DATA.daily.raids[parisDate()] && Date.now() - (raids?.at || 0) > RAIDS_EVERY) { if (await updateRaids()) ready(); }
    }, 5 * 60e3);
  }

  // ---------- activation: only on the game ----------
  const FORCE_KEY = 'pcg-force';
  if (/pcg/i.test(location.hash)) store.set(FORCE_KEY, '1');
  const looksLikeGame = () => /(^|\.)pokecatch-online\.app$/i.test(location.hostname) || /poke-?catch/i.test(`${location.hostname} ${location.pathname} ${document.title}`) || store.get(FORCE_KEY) === '1';
  function boot() {
    if (window.__pcgLoaded || !looksLikeGame()) return false;
    window.__pcgLoaded = true;
    start();
    return true;
  }
  window.addEventListener('hashchange', () => { if (/pcg/i.test(location.hash)) { store.set(FORCE_KEY, '1'); boot(); } });
  if (!boot()) {
    // single-page games may set their title late
    let tries = 0;
    const timer = setInterval(() => { if (boot() || ++tries > 20) clearInterval(timer); }, 1500);
  }

})();
