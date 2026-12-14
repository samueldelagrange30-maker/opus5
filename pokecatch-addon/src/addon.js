/* PokeCatch Guide — in-game overlay. DATA is injected by build/build.mjs. */
(function () {
  'use strict';
  if (window.__pcgLoaded) return;
  const DATA = /*__DATA__*/ null;
  const SPR = /*__SPRITES__*/ null;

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

  // ---------- UI ----------
  function mount() {
    const host = document.createElement('div');
    host.id = 'pcg-host';
    host.style.cssText = 'position:fixed;z-index:2147483646;inset:auto 0 0 auto;';
    document.documentElement.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <button class="fab" part="fab" title="PokeCatch Guide">📘</button>
      <section class="panel" hidden>
        <header>
          <strong>PokeCatch Guide</strong>
          <span class="ver">v${esc(DATA.version)}</span>
          <button class="lang"></button>
          <button class="side" title="Changer de côté">⇆</button>
          <button class="close" title="Fermer">✕</button>
        </header>
        <nav></nav>
        <div class="body"></div>
      </section>`;
    const $ = (s) => root.querySelector(s);
    const panel = $('.panel');
    const body = $('.body');
    const nav = $('nav');
    let side = S.get('side', 'right');
    const applySide = () => { host.dataset.side = side; root.host.style.left = side === 'left' ? '0' : 'auto'; root.host.style.right = side === 'right' ? '0' : 'auto'; panel.dataset.side = side; $('.fab').dataset.side = side; };
    applySide();
    let open = S.get('open', false);
    const setOpen = (v) => { open = v; panel.hidden = !v; $('.fab').hidden = v; S.set('open', v); if (v) render(); };
    // the button sits on the screen edge; drag it up/down so it never hides game controls
    const fab = $('.fab');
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
    $('.close').onclick = () => setOpen(false);
    $('.side').onclick = () => { side = side === 'right' ? 'left' : 'right'; S.set('side', side); applySide(); };
    $('.lang').onclick = () => { lang = lang === 'fr' ? 'en' : 'fr'; S.set('lang', lang); render(); };
    // stop the game from reacting to keys typed in the panel
    for (const ev of ['keydown', 'keyup', 'keypress', 'wheel']) panel.addEventListener(ev, (e) => e.stopPropagation());

    const TABS = [['boss', '🐉', 'Boss', 'Bosses'], ['league', '🏆', 'Ligues', 'Leagues'], ['mega', '💎', 'Méga-raids', 'Mega raids'], ['prog', '🗺️', 'Progression', 'Progression'], ['dex', '📖', 'Pokédex', 'Pokédex'], ['today', '📅', "Aujourd'hui", 'Today']];
    let tab = S.get('tab', 'boss');
    const st = S.get('state', {});
    const save = () => S.set('state', st);

    function render() {
      $('.lang').textContent = lang === 'fr' ? 'FR' : 'EN';
      nav.innerHTML = TABS.map(([k, i, fr, en]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${i} ${T(fr, en)}</button>`).join('');
      nav.querySelectorAll('button').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; S.set('tab', tab); render(); }));
      ({ boss: renderBoss, league: renderLeague, mega: renderMega, prog: renderProg, dex: renderDex, today: renderToday })[tab]();
    }

    // ----- team cards -----
    function teamCards(bucket, label) {
      if (!bucket) return `<p class="muted">${T('Pas de données pour ce niveau.', 'No data for this tier.')}</p>`;
      const head = `<div class="kpis">${bucket.hp ? `<span>${T('PV du boss', 'Boss HP')} <b>${bucket.hp.toLocaleString(lang)}</b></span>` : ''}<span>${T('Premier passage minimum', 'Min first clear')} <b>${esc(cost(bucket.min))}</b></span><span class="muted">${bucket.n} ${T('builds testés', 'builds tested')}</span></div>`;
      return head + bucket.teams.map((t, i) => `
        <article class="team">
          <div class="tags">${t.tags.map((g) => `<span class="tag tag-${g}">${esc(TAGS[g][lang === 'fr' ? 0 : 1])}</span>`).join('')}
            <span class="win ${winClass(t.win)}">${t.win}%</span></div>
          <ol>${t.ids.map((id, j) => `<li>${spr(id, 36)}<div><span class="mon">${esc(name(id))}</span> <span class="build">${esc(cost(t.b[j] || ''))}</span></div></li>`).join('')}</ol>
          <div class="meta">${T('K.O. moyens', 'Avg KO')} ${t.ko} · ${T('tours', 'turns')} ${t.turns} · ${esc(cost(t.cost))}</div>
          <button class="copy" data-i="${i}">${T('Copier', 'Copy')}</button>
        </article>`).join('') + `<p class="muted small">${T('Taux de victoire sur 100 combats simulés (graine fixe). Rangs au-delà du palier Élite comptent à 10 %.', 'Win rate over 100 fixed-seed simulated battles. Ranks above the Elite tier count at 10%.')}</p>`;
    }
    function wireCopy(bucket, title) {
      body.querySelectorAll('.copy').forEach((b) => (b.onclick = async () => {
        const t = bucket.teams[+b.dataset.i];
        const text = `${title} — ${t.win}% : ` + t.ids.map((id, j) => `${name(id)} (${cost(t.b[j] || '')})`).join(' / ');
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

    // ----- Boss tab -----
    function renderBoss() {
      const q = st.bossQ || '';
      const sel = DATA.bosses.find((b) => b.id === st.bossId) || null;
      body.innerHTML = `<input class="search" placeholder="${T('Chercher un boss…', 'Search a boss…')}" value="${esc(q)}">
        <div class="list"></div><div class="detail"></div>`;
      const input = body.querySelector('.search');
      const list = body.querySelector('.list');
      const det = body.querySelector('.detail');
      const drawList = () => {
        const nq = norm(input.value.trim());
        // typing a name always shows the matching bosses, even when one is open
        list.classList.toggle('collapsed', !!sel && !nq && !showAll);
        det.hidden = !!nq;
        const hits = DATA.bosses.filter((b) => !nq || norm(DATA.poke[b.id]?.[0] + ' ' + DATA.poke[b.id]?.[1]).includes(nq));
        const by = {};
        hits.forEach((b) => (by[b.region] ||= []).push(b));
        list.innerHTML = Object.entries(by).map(([r, bs]) => `<div class="group"><h4>${esc(regionLabel(r))}</h4>${bs.map((b) => `<button data-id="${b.id}" class="chip ${b.id === st.bossId ? 'on' : ''}">${spr(b.id, 24)}${esc(name(b.id))}</button>`).join('')}</div>`).join('') || `<p class="muted">${T('Aucun boss.', 'No boss.')}</p>`;
        list.querySelectorAll('.chip').forEach((c) => (c.onclick = () => { st.bossId = +c.dataset.id; st.bossQ = ''; save(); renderBoss(); }));
      };
      let showAll = false;
      onType(input, () => { st.bossQ = input.value; save(); drawList(); });
      drawList();
      if (sel) {
        const keys = Object.keys(sel.d);
        let k = keys.includes(st.bossDiff) ? st.bossDiff : keys.includes('3') ? '3' : keys[0];
        const when = WHEN[sel.when] ? WHEN[sel.when][lang === 'fr' ? 0 : 1] : '';
        det.innerHTML = `<h3 class="hero">${spr(sel.id, 64)}<span>${esc(name(sel.id))} ${typePills(types(sel.id))}</span></h3>
          <p class="muted">${esc(regionLabel(sel.region))} · ${esc(weather(sel.weather))}${when ? ' · ' + esc(when) : ''} · ${sel.kind === 'roam' ? T('Légendaire errant', 'Roaming') : T('Boss de zone', 'Zone boss')}
          · <a href="#" class="showlist">${T('Changer de boss', 'Change boss')}</a></p>
          ${sel.noElite ? `<p class="note">${sel.noElite === 'deoxys' ? T("Les builds Élite sont listés sous Deoxys forme Normale (#386).", 'Elite builds are listed under Normal Forme Deoxys (#386).') : T("Les formes à module n'ont pas de mode Élite propre (battre d'abord Genesect de base en Élite).", 'Drive formes have no separate Elite mode (clear base Genesect Elite first).')}</p>` : ''}`;
        det.append(diffBar(keys, k, (nk) => { st.bossDiff = nk; save(); renderBoss(); }));
        const cards = document.createElement('div');
        cards.innerHTML = teamCards(sel.d[k]);
        det.append(cards);
        wireCopy(sel.d[k], `${name(sel.id)} ${diffLabel(k)}`);
        det.querySelector('.showlist').onclick = (e) => { e.preventDefault(); showAll = !showAll; drawList(); };
      }
    }

    // ----- League tab -----
    function renderLeague() {
      const r = st.league || 'kanto';
      const l = DATA.leagues.find((x) => x.region === r);
      body.innerHTML = `<div class="diffs">${DATA.leagues.map((x) => `<button data-r="${x.region}" class="${x.region === r ? 'on' : ''}">${esc(regionLabel(x.region))}</button>`).join('')}</div>
        <p class="muted">${l.battles} ${T('combats', 'battles')} : ${l.members.map((m) => `${esc(m.name)} (${esc(typeLabel(m.type))}${m.champion ? T(', Maître', ', Champion') : ''})`).join(' → ')}</p>
        <p class="note small">${T("1 légendaire/fabuleux et 1 Méga max par équipe · l'équipe est soignée avant chaque combat · pas de jeu en arrière-plan (gel ≤ 15 min, expulsion au-delà).", 'Max 1 legendary/mythical and 1 Mega per team · team healed before each battle · no background play (≤15 min freeze, kicked after).')}</p>`;
      body.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { st.league = b.dataset.r; save(); renderLeague(); }));
      const keys = Object.keys(l.d);
      const k = keys.includes(st.leagueDiff) ? st.leagueDiff : keys[0];
      body.append(diffBar(keys, k, (nk) => { st.leagueDiff = nk; save(); renderLeague(); }));
      const c = document.createElement('div'); c.innerHTML = teamCards(l.d[k]); body.append(c);
      wireCopy(l.d[k], `${T('Ligue', 'League')} ${regionLabel(r)} ${diffLabel(k)}`);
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
        <h3 class="hero">${spr(m.id, 64)}<span>${esc(name(m.id))} ${typePills(types(m.id))}</span></h3>
        <p class="muted">${m.kind === 'legend'
          ? `${T('Requiert', 'Requires')} ${esc(name(m.base))} · ${esc(m.zone)} · ${esc(weather(m.weather))} · ${T('Attaque de rage', 'Max-rage move')} : ${esc(m.burst)}`
          : `Ch.${m.ch} · ${esc(m.zone)} · ${esc(weather(m.weather))} · ${T('Lâche', 'Drops')} ${esc(m.stone)} (${m.shinyOnly ? T('100 % chromatique', '100% shiny') : Math.round(m.drop * 100) + ' %'})${m.trainer ? ' · ' + esc(m.trainer) : ''} · ${T('Requiert', 'Requires')} ${esc(name(m.base))}`}</p>
        ${m.kind === 'chapter' ? `<p class="note small">${T('Aura de rang : les rangs R1–R5 non chromatiques augmentent les PV et l’attaque du boss. Utilisez des équipes R0 ; les chromatiques ignorent la pénalité.', 'Rank aura: non-shiny R1–R5 boost the boss HP and Attack. Use R0 teams; shinies ignore the penalty.')}</p>` : ''}`;
      body.querySelectorAll('.chip').forEach((c) => (c.onclick = () => { st.megaId = +c.dataset.id; save(); renderMega(); }));
      const keys = Object.keys(m.d);
      const k = keys.includes(st.megaDiff) ? st.megaDiff : keys[0];
      body.append(diffBar(keys, k, (nk) => { st.megaDiff = nk; save(); renderMega(); }));
      const c = document.createElement('div'); c.innerHTML = teamCards(m.d[k]); body.append(c);
      wireCopy(m.d[k], `${name(m.id)} ${diffLabel(k)}`);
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
      body.innerHTML = `<label>${T('Chapitre', 'Chapter')} <select class="ch">${DATA.chapters.map((x) => `<option value="${x.no}" ${x.no === c.no ? 'selected' : ''}>Ch.${x.no} — ${esc(x.name)} (${esc(regionLabel(x.region))})</option>`).join('')}</select></label>
        ${setups.length ? `<label>${T('Configuration', 'Setup')} <select class="setup">${setups.map((s) => `<option value="${esc(s.key)}" ${s === cur ? 'selected' : ''}>${esc(s.label)}</option>`).join('')}</select></label>` : ''}
        <p class="note small">${T('« Facile » : rencontres sauvages normales, cadeaux et boutiques. « Complet » : ajoute captures rares, Linking Cord, casino et échanges.', '"Easy": regular wild encounters, gifts and shops. "Full": adds rare catches, Linking Cord, casino and trades.')}</p>
        <div class="detail"></div>`;
      body.querySelector('.ch').onchange = (e) => { st.chapter = +e.target.value; save(); renderProg(); };
      const ss = body.querySelector('.setup');
      if (ss) ss.onchange = (e) => { st.setup = e.target.value; save(); renderProg(); };
      const b = c.pool[cur ? cur.i : 0];
      const det = body.querySelector('.detail');
      if (!b) { det.innerHTML = `<p class="muted">${T('Pas de données.', 'No data.')}</p>`; return; }
      det.innerHTML = `<h3>Ch.${c.no} ${esc(c.name)}</h3>
        <p class="muted">${esc(c.route)} · ${T('Niveau max', 'Level cap')} ${c.cap}${c.league ? ' · ' + T('Ligue', 'League') : ''}</p>
        <p><b>${esc(b.leader)}</b> ${typePills([b.type])}</p><div class="foes">${b.enemy.map(([id, lv]) => `<span class="foe">${spr(id, 40)}<span>${esc(name(id))}<br><span class="muted">N.${lv}</span></span></span>`).join('')}</div>
        <p class="muted">${T('Faiblesses', 'Weaknesses')} : ${typePills(b.weak)}</p>
        ${b.teams.map((t, i) => `<article class="team">
          <div class="tags"><span class="tag">#${i + 1}</span>${t.easy ? `<span class="tag tag-cheap80">${T('Toujours dispo', 'Anytime')}</span>` : ''}<span class="win ${winClass(t.win)}">${t.win}%</span></div>
          <ol>${t.ids.map((id, j) => `<li>${spr(id, 36)}<div><span class="mon">${esc(name(id))}</span> <span class="build">N.${t.lv[j]}</span><div class="src">${esc(DATA.src[t.src[j]] || '')}</div></div></li>`).join('')}</ol>
          <div class="meta">${T('EXP totale', 'Total EXP')} ${t.xp.toLocaleString(lang)}${t.tags.length ? ' · ' + esc(t.tags.join(', ')) : ''}</div></article>`).join('')}`;
    }

    // ----- Pokédex tab -----
    function renderDex() {
      const q = st.dexQ || '';
      body.innerHTML = `<input class="search" placeholder="${T('Nom du Pokémon (FR ou EN)…', 'Pokémon name (FR or EN)…')}" value="${esc(q)}"><div class="results"></div>`;
      const input = body.querySelector('.search');
      const res = body.querySelector('.results');
      const draw = () => {
        const nq = norm(input.value.trim());
        if (nq.length < 2) { res.innerHTML = `<p class="muted">${T('Tapez au moins 2 lettres.', 'Type at least 2 letters.')}</p>`; return; }
        const hits = DATA.dex.filter((p) => norm(DATA.poke[p.id]?.[0] + ' ' + DATA.poke[p.id]?.[1]).includes(nq) || String(p.num) === nq).slice(0, 8);
        res.innerHTML = hits.map((p) => `<article class="team">
          <h3 class="hero">${spr(p.id, 64)}<span>#${p.num} ${esc(name(p.id))} ${typePills(types(p.id))}</span></h3>
          <p class="muted">${esc(regionLabel(p.region))} · ${T('PV', 'HP')} ${p.st[0]} / Atq ${p.st[1]} / Déf ${p.st[2]} / Atq.Spé ${p.st[3]} / Déf.Spé ${p.st[4]} / Vit ${p.st[5]} · ${T('capture', 'catch')} ${p.catch}%</p>
          ${p.legend ? `<p><b>${T('Légendaire', 'Legendary')} :</b> ${esc(p.legend)}</p>` : ''}
          ${p.where.length ? `<p><b>${T('Où le trouver', 'Where to find')} :</b></p><ul class="where">${p.where.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
          ${p.from ? `<p><b>${T('Évolue de', 'Evolves from')} :</b> ${spr(p.from[0], 24)}${esc(name(p.from[0]))} (${esc(p.from[1])})</p>` : ''}
          ${p.evo.length ? `<p><b>${T('Évolue en', 'Evolves into')} :</b> ${p.evo.map(([id, c]) => `${spr(id, 24)}${esc(name(id))} (${esc(c)})`).join(', ')}</p>` : ''}
          ${p.moves.length ? `<p><b>${T('Meilleures attaques', 'Top moves')} :</b> ${p.moves.map(([n, t, pw]) => `${esc(n)} <span class="type t-${t}">${esc(typeLabel(t))}</span> ${pw}`).join(' · ')}</p>` : ''}
          ${p.taste ? `<p><b>${T('Goût conseillé', 'Recommended taste')} :</b> ${esc(cost(p.taste))}</p>` : ''}
        </article>`).join('') || `<p class="muted">${T('Aucun résultat.', 'No result.')}</p>`;
      };
      onType(input, () => { st.dexQ = input.value; save(); draw(); });
      draw();
      input.focus();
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
          ${loc ? `<p class="hero">${spr(loc[2], 48)}<span><b>Ch.${loc[0]} ${esc(loc[1])}</b> — ${esc(name(loc[2]))}</span></p>
            <p class="muted small">${T('Prochains jours', 'Next days')} : ${next.map(([o, l]) => `+${o} : Ch.${l[0]} ${esc(l[1])}`).join(' · ')}</p>
            <div class="foes">${h.pool.map(([id, pc]) => `<span class="foe">${spr(id, 32)}<span>${esc(name(id))}<br><span class="muted">${pc} %</span></span></span>`).join('')}</div>` : `<p class="muted">${T('Hors calendrier connu.', 'Outside the known schedule.')}</p>`}
        </article>
        <article class="team"><h3>🌿 ${T('Safari des Amis (Ch.102)', 'Friend Safari (Ch.102)')} — ${typePills([sType])}</h3>
          <div class="foes">${sf.pools[sType].map(([id, c]) => `<span class="foe">${spr(id, 32)}<span>${esc(name(id))}${c ? `<br><span class="muted">${esc(cond(c))}</span>` : ''}</span></span>`).join('')}</div>
          <p class="muted small">${T('Demain', 'Tomorrow')} : ${esc(typeLabel(sf.cycle[(di + 1) % sf.cycle.length]))} · ${T('après-demain', 'day after')} : ${esc(typeLabel(sf.cycle[(di + 2) % sf.cycle.length]))}</p>
        </article>
        <article class="team"><h3>✨ ${T('Raids chromatiques du jour', 'Daily Shiny Raids')}</h3>
          ${raid ? `${rd !== date ? `<p class="note small">${T('Données du', 'Data from')} ${rd} — ${T("l'add-on n'a pas encore les raids d'aujourd'hui (mettez-le à jour).", "the add-on does not have today's raids yet (update it).")}</p>` : ''}
          <div class="foes">${Object.entries(raid).map(([r, id]) => `<span class="foe">${spr(id, 40)}<span><b>${esc(name(id))}</b><br><span class="muted">${esc(regionLabel(r))}</span></span></span>`).join('')}</div>` : ''}
        </article>`;
    }

    setOpen(open);
  }

  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
  .fab{position:fixed;right:0;width:44px;height:44px;border-radius:12px 0 0 12px;border:0;background:rgba(43,89,195,.92);color:#fff;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;padding:0}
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
  ${SPR ? `.spr{background-image:url("${SPR.url}")}` : ''}
  .chip{display:inline-flex;align-items:center;gap:3px}.chip .sb{margin:-3px 0 -3px -4px}
  .hero{display:flex;align-items:center;gap:8px}.hero>span{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
  .foes{display:flex;flex-wrap:wrap;gap:6px 12px;margin:4px 0 6px;font-size:12px}.foe{display:inline-flex;align-items:center;gap:4px;line-height:1.2}
  .mon{font-weight:600}.build{color:#2b59c3;font-size:12px}.src{font-size:11px;opacity:.7}
  .meta{font-size:11.5px;opacity:.8}
  .tags{display:flex;flex-wrap:wrap;gap:4px;align-items:center;padding-right:40px}
  .tag{font-size:11px;padding:2px 7px;border-radius:999px;background:#e3e8f4;color:#1d2433}
  .tag-best{background:#ffd54f}.tag-cheap80{background:#a5d6a7}.tag-cheap50{background:#c5e1a5}.tag-noMega,.tag-noLegend,.tag-noMegaNoLegend{background:#b3e5fc}.tag-cheapest{background:#e0e0e0}
  .win{position:absolute;top:8px;right:10px;font-weight:700;font-size:13px}.win.hi{color:#2e7d32}.win.mid{color:#ef6c00}.win.lo{color:#c62828}
  .copy{margin-top:4px;border:1px solid #2b59c3;color:#2b59c3;background:transparent;border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer}
  .type{display:inline-block;font-size:10.5px;padding:1px 6px;border-radius:4px;color:#fff;font-weight:600;background:#888}
  .where{margin:2px 0 4px;padding-left:18px;font-size:12px}
  .t-normal{background:#A8A77A}.t-fire{background:#EE8130}.t-water{background:#6390F0}.t-grass{background:#7AC74C}.t-electric{background:#F7D02C;color:#333}.t-ice{background:#96D9D6;color:#333}.t-fighting{background:#C22E28}.t-poison{background:#A33EA1}.t-ground{background:#E2BF65;color:#333}.t-flying{background:#A98FF3}.t-psychic{background:#F95587}.t-bug{background:#A6B91A}.t-rock{background:#B6A136}.t-ghost{background:#735797}.t-dragon{background:#6F35FC}.t-dark{background:#705746}.t-steel{background:#B7B7CE;color:#333}.t-fairy{background:#D685AD}
  `;
  // ---------- activation: only on the game ----------
  const FORCE_KEY = 'pcg-force';
  if (/pcg/i.test(location.hash)) store.set(FORCE_KEY, '1');
  const looksLikeGame = () => /(^|\.)pokecatch-online\.app$/i.test(location.hostname) || /poke-?catch/i.test(`${location.hostname} ${location.pathname} ${document.title}`) || store.get(FORCE_KEY) === '1';
  function boot() {
    if (window.__pcgLoaded || !looksLikeGame()) return false;
    window.__pcgLoaded = true;
    mount();
    return true;
  }
  window.addEventListener('hashchange', () => { if (/pcg/i.test(location.hash)) { store.set(FORCE_KEY, '1'); boot(); } });
  if (!boot()) {
    // single-page games may set their title late
    let tries = 0;
    const timer = setInterval(() => { if (boot() || ++tries > 20) clearInterval(timer); }, 1500);
  }

})();
