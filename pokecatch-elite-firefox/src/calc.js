// Calculator page: reads the save copied from the game page, shows the box with its stats in the chosen Elite tier,
// and asks the worker (pokecatch-sim battle engine) for the teams with the best win rate.
'use strict';
(async () => {
  const api = globalThis.browser ?? globalThis.chrome;
  const Engine = globalThis.PCBossEngine;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (x, d = 1) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pc = (x, d = 1) => `${num(x * 100, d)} %`;
  const wrClass = (w) => (w >= 0.8 ? 'hi' : w >= 0.25 ? 'mid' : 'lo');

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
  const pref = Object.assign({ boss: '150:150', tier: 5, lv: 'real', away: true, onlyUnl: true, region: 'all', bossQ: '', boxQ: '', boxF: 'all', sort: 'score', dir: -1, custom: [] }, saved);
  const savePref = () => localStorage.setItem(PREF_KEY, JSON.stringify(pref));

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
  const [bundled, FR, SPR] = await Promise.all([getJSON('data/game-data.json'), getJSON('data/fr.json'), getJSON('data/sprites.json').catch(() => null)]);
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
  } catch { /* offline or incompatible: bundled data */ }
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
    return `<span class="sb" style="width:${size}px;height:${size}px"><i class="spr" style="width:${f(w)};height:${f(h)};background-image:url('${SPR.url}');background-position:-${f(x)} -${f(y)};background-size:${f(SPR.w)} ${f(SPR.h)}"></i></span>`;
  };
  const isLegend = (m) => !!DEX[m.id]?.legend;
  const isMega = (m) => engine.isMegaMon(m);
  const tasteFr = (t) => {
    if (!t || !t.h) return '—';
    const ups = Object.entries(t.up || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
      .map(([s, v]) => `+${STAT_FR[s]} ${Math.round(engine.tasteEff(v) * 100)} %`);
    return `${ups.join(' ') || '+0'} / −${STAT_FR[t.h]} ${Math.round((DATA.tastes?.dis0 ?? 0.2) * 100)} %`;
  };

  // ---------- the worker that runs the battles ----------
  const worker = new Worker('worker.js');
  let seq = 0;
  const pending = new Map();
  const progressCb = new Map();
  worker.onmessage = ({ data: m }) => {
    if (m.type === 'progress') { progressCb.get(m.id)?.(m); return; }
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    progressCb.delete(m.id);
    if (m.type === 'error') p.reject(new Error(m.error)); else p.resolve(m);
  };
  worker.onerror = (e) => {
    for (const p of pending.values()) p.reject(new Error(e.message || 'erreur du calcul'));
    pending.clear();
  };
  function call(msg, onProgress) {
    const id = ++seq;
    const promise = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
    if (onProgress) progressCb.set(id, onProgress);
    worker.postMessage({ ...msg, id });
    promise.id = id;
    return promise;
  }
  await call({ type: 'init', data: DATA });

  // ---------- the save ----------
  let SAVE = null;
  let BOX = [];
  let TEAM = new Set();
  let savedAt = 0;
  function loadSave(raw, at) {
    const u = Engine.unpackSave(raw);
    if (!u.mons.length) throw new Error('Aucun Pokémon trouvé dans cette sauvegarde.');
    SAVE = u;
    savedAt = at || Date.now();
    engine.setShinyDexSave(u.raw || null);
    worker.postMessage({ type: 'save', raw: u.raw || null });
    BOX = u.mons.filter((m) => DEX[m.id]);
    TEAM = new Set((u.team || []).filter(Boolean));
  }
  const stored = await api.storage.local.get(['save', 'savedAt']);
  let saveError = '';
  if (stored.save) {
    try { loadSave(stored.save, stored.savedAt); } catch (e) { saveError = e.message; }
  }

  // level rule chosen by the player; "rank100" and "all100" are what-ifs
  function prep(m) {
    const lv = m.level ?? 100;
    if (lv < 100 && (pref.lv === 'all100' || (pref.lv === 'rank100' && engine.rankOf(m) > 0))) return { ...m, level: 100, _origLevel: lv };
    return m;
  }
  const poolMons = () => BOX.filter((m) => pref.away || m._source === 'pc').map(prep);
  const byUid = (uid) => BOX.find((m) => m.uid === uid);

  // ---------- bosses ----------
  const BOSSES = DATA.bosses.filter((b) => !b.noElite && !b.wb);
  const groupOf = (b) => (b.mega ? 'mega' : b.region);
  const GROUPS = [['all', 'Tous'], ...Object.entries(REGION_FR).filter(([k]) => BOSSES.some((b) => groupOf(b) === k)), ['mega', 'Raids Méga du mardi']];
  const currentBoss = () => BOSSES.find((b) => b.key === pref.boss) || BOSSES.find((b) => b.key === '150:150') || BOSSES[0];
  const unlocked = (b) => !SAVE || engine.isBossEliteUnlocked(b, SAVE);
  const doneTier = (b) => +(SAVE?.elite?.[b.zoneId]?.t || 0);
  const tiersOf = (b) => [0, 1, 2, 3, 4, 5, ...(b.chromaKnobs && C.ELITE?.CHROMA?.ON ? [6] : [])];
  const zoneLv = (b, tier) => (tier ? C.MAX_LEVEL : b.level);

  function renderBosses() {
    $('#regions').innerHTML = GROUPS.map(([k, l]) => `<button type="button" data-k="${k}" class="${pref.region === k ? 'on' : ''}">${esc(l)}</button>`).join('');
    const q = pref.bossQ.trim().toLowerCase();
    const list = BOSSES.filter((b) => (pref.region === 'all' || groupOf(b) === pref.region)
      && (!pref.onlyUnl || !SAVE || unlocked(b) || b.key === pref.boss)
      && (!q || nameOf(b.foeId).toLowerCase().includes(q)));
    $('#bosses').innerHTML = list.map((b) => {
      const t = doneTier(b);
      const bits = [b.mega ? 'Raid Méga' : REGION_FR[b.region], WEATHER_FR[b.weather], TIME_FR[b.when], MOON_FR[b.moon]].filter(Boolean).join(' · ');
      const status = !unlocked(b) ? '🔒 pas débloqué en Élite' : t ? `✓ ${TIER_FR[Math.min(t, 6)]} réussie` : 'pas encore battu en Élite';
      return `<button type="button" class="boss${b.key === pref.boss ? ' on' : ''}${unlocked(b) ? '' : ' locked'}" data-key="${esc(b.key)}">${spr(b.foeId, 40)}
        <span><b>${esc(nameOf(b.foeId))}</b><span class="small muted">${esc(bits)}<br>${esc(status)}</span></span></button>`;
    }).join('') || '<p class="muted">Aucun légendaire ne correspond.</p>';
  }

  function renderTiers() {
    const b = currentBoss();
    if (!tiersOf(b).includes(pref.tier)) pref.tier = 5;
    $('#tiers').innerHTML = tiersOf(b).map((t) => `<button type="button" data-t="${t}" class="${t === pref.tier ? 'on' : ''}">${TIER_FR[t]}</button>`).join('');
    const env = [WEATHER_FR[b.weather], TIME_FR[b.when], MOON_FR[b.moon]].filter(Boolean).join(' · ') || 'pas de météo particulière';
    const t = doneTier(b);
    $('#boss-info').innerHTML = `${spr(b.foeId, 28)} <b>${esc(nameOf(b.foeId))}</b> · ${esc(b.mega ? 'Raid Méga du mardi' : REGION_FR[b.region])} · ${esc(env)}
      · ${unlocked(b) ? (t ? `déjà réussi jusqu’en <b>${TIER_FR[Math.min(t, 6)]}</b>` : 'pas encore battu en Élite') : '🔒 pas encore débloqué en Élite'}
      <div class="small muted">${pref.tier ? `Règles de l’Élite : 1 légendaire ou fabuleux et 1 Méga au maximum, pas deux fois la même espèce. Les rangs au-dessus de ${TIER_FR[Math.min(pref.tier, 5)]} ne comptent que pour 1/10.` : 'Mode normal : l’aura du boss grandit avec le niveau et le rang de ton équipe (sauf pour les chromatiques).'}</div>`;
  }

  // ---------- box table ----------
  let scores = new Map();
  let scoreFor = '';
  let scoreBest = 1;
  async function refreshScores() {
    if (!BOX.length) return;
    const key = `${pref.boss}|${pref.tier}|${pref.lv}`;
    if (key === scoreFor) return;
    scoreFor = key;
    const pool = BOX.map(prep);
    try {
      const r = await call({ type: 'score', pool, boss: currentBoss().key, tier: pref.tier });
      if (scoreFor !== key) return;
      scores = new Map(r.out.map(([uid, s, surv, mv]) => [uid, { s, surv, mv }]));
      scoreBest = Math.max(1e-9, ...r.out.map((x) => x[1]));
      renderBox();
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
  const whereTag = (m) => (m._source === 'pension' ? '<span class="tag">🏠 pension</span>' : m._source === 'under' ? '<span class="tag">⛏️ Souterrain</span>' : '') + (TEAM.has(m.uid) ? '<span class="tag">⚔️ équipe</span>' : '');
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
        <td class="l nm">${spr(m.id, 30)}<span>${esc(r.nm)}${m.shiny ? ' <span class="shiny" title="Chromatique : +' + Math.round(engine.shinyBonusOf(m) * 100) + ' % de stats">★</span>' : ''}${kindTag(m)}${whereTag(m)}</span></td>
        <td class="l">${sc}</td><td>${rankTxt(r.rank, r.eff)}</td><td>${lv}</td><td class="l small taste">${esc(tasteFr(m.taste))}</td>
        ${STATS.map((s) => `<td>${r.st[s]}</td>`).join('')}<td><b>${r.total}</b></td></tr>`;
    }).join('') || `<tr><td colspan="${COLS.length + 1}" class="l muted">Aucun Pokémon ne correspond.</td></tr>`;
  }

  // ---------- best teams ----------
  let last = null;
  let running = null;
  const stageText = (pct) => (pct < 12 ? 'Analyse de ta boîte…' : pct <= 62 ? 'Essais de remplacements dans les équipes…' : pct < 74 ? 'Nouvelle vérification des 12 meilleures équipes…' : 'Recherche fine et vérification finale (600 combats par équipe)…');

  function teamCard(r, i) {
    const s = r.stats;
    const total = s.perMon.reduce((a, p) => a + p.avgDealt + p.avgDot, 0) || 1;
    const line = s.winRate > 0
      ? `victoire en ${num(s.avgWinTurns, 1)} tours en moyenne, ${num(s.avgSurvivors, 1)} Pokémon encore debout`
      : `défaite : le boss garde en moyenne ${pc(s.avgLossBossHpPct, 0)} de ses PV`;
    const mems = r.mons.map((m, j) => {
      const pm = s.perMon[j] || { avgDealt: 0, avgDot: 0, koRate: 0 };
      const rank = engine.rankOf(m), eff = engine.effectiveRank(m, last.tier);
      return `<div class="mem">${spr(m.id, 44)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}${kindTag(m)}
        <div class="small">${rankTxt(rank, eff)} · Niv. ${m.level}${m._origLevel != null ? ` (vraiment ${m._origLevel})` : ''} ${whereTag(m)}</div>
        <div class="small muted">${pc((pm.avgDealt + pm.avgDot) / total, 0)} des dégâts · mis K.O. ${pc(pm.koRate, 0)} du temps</div></div></div>`;
    }).join('');
    const tips = (r.banTips || []).map((t) => `<div class="tip">💡 Dans le jeu, désactive l’attaque <b>${esc(moveFr(t.moveKey))}</b> de ${esc(nameOf(t.id))} : ${pc(t.afterWr)} de victoire (${t.deltaWr >= 0 ? '+' : ''}${num(t.deltaWr * 100, 1)} points).</div>`).join('');
    return `<div class="team" data-i="${i}"><div class="team-h"><b>Équipe ${i + 1}</b><span class="wr ${wrClass(s.winRate)}">${pc(s.winRate)}</span>
      <span class="small muted">de victoire (± ${num(s.margin95 * 100, 1)}) · ${line}</span></div>
      <div class="mems">${mems}</div>${tips}
      <div class="row"><button type="button" data-use="${i}">Copier dans « Tester ta propre équipe »</button>
      <button type="button" class="ghost" data-verify="${i}">Revérifier sur 3 000 combats</button><span class="small muted" data-vout="${i}"></span></div></div>`;
  }

  function renderResults() {
    const out = $('#results');
    if (!last) {
      out.innerHTML = `<p class="small muted">Le calcul essaie des centaines d’équipes tirées de ta boîte et simule chaque combat avec le moteur du jeu, en respectant les règles de l’Élite. Compte entre 10 secondes et une minute.</p>`;
      return;
    }
    const b = BOSSES.find((x) => x.key === last.boss);
    if (!last.results.length) {
      out.innerHTML = '<p class="err">Aucune équipe possible avec ta boîte pour ce boss (règles de l’Élite).</p>';
      return;
    }
    out.innerHTML = `<p class="small muted">Contre <b>${esc(nameOf(b.foeId))}</b> en <b>${TIER_FR[last.tier]}</b> · calculé en ${num(last.ms / 1000, 1)} s · les 3 meilleures équipes trouvées, chacune vérifiée sur 600 combats.</p>${last.results.map(teamCard).join('')}`;
  }

  async function search() {
    if (!BOX.length || running) return;
    const b = currentBoss();
    const tier = pref.tier;
    const pool = poolMons();
    $('#go').disabled = true;
    $('#progress').hidden = false;
    $('#progress .bar i').style.width = '3%';
    $('#progress .ptxt').textContent = stageText(0);
    const t0 = performance.now();
    const p = call({ type: 'search', pool, boss: b.key, tier }, (m) => {
      $('#progress .bar i').style.width = m.pct + '%';
      $('#progress .ptxt').textContent = stageText(m.pct) + (m.best != null ? ` Meilleure équipe pour l’instant : ${num(m.best)} %.` : '');
    });
    running = p.id;
    try {
      const r = await p;
      if (r.results) {
        last = { boss: b.key, tier, results: r.results, ms: performance.now() - t0 };
        renderResults();
      }
    } catch (e) {
      $('#results').innerHTML = `<p class="err">Le calcul a échoué : ${esc(e.message)}</p>`;
    } finally {
      running = null;
      $('#go').disabled = false;
      $('#progress').hidden = true;
    }
  }

  // ---------- custom team ----------
  const ERR_FR = [
    ['超级与基础', 'Le même Pokémon ne peut pas être là en Méga et en forme normale.'],
    ['超级宝可梦', '1 seul Pokémon Méga par équipe.'],
    ['传说', '1 seul légendaire ou fabuleux par équipe en Élite.'],
    ['重复', 'Pas deux fois la même espèce.'],
    ['不可同队', 'Deux de ces Pokémon ne peuvent pas être dans la même équipe.'],
    ['为空', 'L’équipe est vide.'],
    ['最多', '6 Pokémon au maximum.'],
  ];
  const errFr = (e) => (ERR_FR.find(([k]) => e.includes(k)) || [null, e])[1];
  const customMons = () => pref.custom.map(byUid).filter(Boolean).map(prep);

  function renderCustom() {
    pref.custom = pref.custom.filter((u) => byUid(u)).slice(0, C.TEAM_SIZE || 6);
    const mons = customMons();
    const slots = [];
    for (let i = 0; i < (C.TEAM_SIZE || 6); i++) {
      const m = mons[i];
      slots.push(m
        ? `<div class="slot full">${spr(m.id, 40)}<div><b>${esc(nameOf(m.id))}</b>${m.shiny ? ' <span class="shiny">★</span>' : ''}<div class="small muted">R${engine.rankOf(m)} · Niv. ${m.level}</div></div><button type="button" class="x" data-rm="${esc(m.uid)}" title="Retirer">✕</button></div>`
        : '<div class="slot small muted">Vide : utilise le bouton ＋ dans « Ma boîte »</div>');
    }
    $('#custom').innerHTML = slots.join('');
    const v = engine.validateTeam(mons, pref.tier);
    $('#sim').disabled = !mons.length || !v.ok;
    $('#sim-out').innerHTML = mons.length && !v.ok ? `<p class="err">${[...new Set(v.errors.map(errFr))].map(esc).join('<br>')}</p>` : '';
  }

  async function simulate(mons, runs, seed) {
    return call({ type: 'simulate', team: mons, boss: currentBoss().key, tier: pref.tier, runs, seed });
  }
  function simLine(s) {
    return `<span class="wr ${wrClass(s.winRate)}">${pc(s.winRate)}</span> de victoire sur ${num(s.runs, 0)} combats (± ${num(s.margin95 * 100, 1)})
      · ${s.winRate > 0 ? `victoire en ${num(s.avgWinTurns, 1)} tours en moyenne` : `le boss garde ${pc(s.avgLossBossHpPct, 0)} de ses PV`}`;
  }

  // ---------- page wiring ----------
  function renderSave() {
    const pill = $('#save-pill');
    if (SAVE) {
      const when = new Date(savedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
      pill.textContent = `${SAVE.trainer?.name || 'Ta sauvegarde'} · ${BOX.length} Pokémon · lue le ${when}`;
      pill.className = 'pill ok';
    } else {
      pill.textContent = saveError ? `Sauvegarde illisible : ${saveError}` : 'Pas encore de sauvegarde';
      pill.className = 'pill bad';
    }
    $('#nosave').hidden = !!SAVE;
    $('#app').hidden = !SAVE;
  }
  function renderAll() {
    renderSave();
    if (!SAVE) return;
    renderBosses();
    renderTiers();
    renderResults();
    renderCustom();
    renderBox();
    refreshScores();
  }
  function changed() {
    savePref();
    last = null;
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
    Données du jeu ${esc(DATA.meta?.version || '')}. Ta sauvegarde reste dans ton navigateur. Addon non officiel, sans lien avec les auteurs du jeu.`;
  $('#boss-q').value = pref.bossQ;
  $('#box-q').value = pref.boxQ;
  $('#only-unl').checked = pref.onlyUnl;
  $('#away').checked = pref.away;
  $('#lv-mode').value = pref.lv;

  $('#regions').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; pref.region = b.dataset.k; savePref(); renderBosses(); });
  $('#bosses').addEventListener('click', (e) => { const b = e.target.closest('[data-key]'); if (!b || b.dataset.key === pref.boss) return; pref.boss = b.dataset.key; const t = doneTier(currentBoss()); if (t >= 1 && t < 5) pref.tier = t + 1; changed(); });
  $('#boss-q').addEventListener('input', (e) => { pref.bossQ = e.target.value; savePref(); renderBosses(); });
  $('#only-unl').addEventListener('change', (e) => { pref.onlyUnl = e.target.checked; savePref(); renderBosses(); });
  $('#tiers').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; pref.tier = +b.dataset.t; changed(); });
  $('#lv-mode').addEventListener('change', (e) => { pref.lv = e.target.value; changed(); });
  $('#away').addEventListener('change', (e) => { pref.away = e.target.checked; savePref(); last = null; renderResults(); });
  $('#go').addEventListener('click', search);
  $('#stop').addEventListener('click', () => { if (running) worker.postMessage({ type: 'cancel', target: running }); });
  $('#results').addEventListener('click', async (e) => {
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
    pref.custom = uids.slice(0, C.TEAM_SIZE || 6); savePref(); renderCustom(); renderBox();
  });
  $('#clear-team').addEventListener('click', () => { pref.custom = []; savePref(); renderCustom(); renderBox(); $('#sim-out').innerHTML = ''; });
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
  $('#box-q').addEventListener('input', (e) => { pref.boxQ = e.target.value; savePref(); renderBox(); });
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
    if (pref.custom.length >= (C.TEAM_SIZE || 6)) { toast('L’équipe a déjà 6 Pokémon : retires-en un d’abord.'); return; }
    pref.custom.push(b.dataset.add); savePref(); renderCustom(); renderBox();
  });
  $('#paste-go').addEventListener('click', async () => {
    const raw = $('#paste').value.trim();
    const err = $('#paste-err');
    try {
      loadSave(raw, Date.now());
      saveError = '';
      err.hidden = true;
      await api.storage.local.set({ save: raw, savedAt: savedAt, from: 'collée' });
      renderAll();
    } catch (e) {
      // JSON errors and the engine's own messages are not in French
      err.textContent = 'Sauvegarde illisible : ' + (e instanceof SyntaxError || /[^\u0000-\u024f\s]/.test(e.message) ? 'ce texte n’est pas une sauvegarde complète du jeu.' : e.message);
      err.hidden = false;
    }
  });

  // a fresher save arrives from the game page
  api.storage.onChanged.addListener((ch, area) => {
    if (area !== 'local' || !ch.save?.newValue) return;
    try {
      loadSave(ch.save.newValue, Date.now());
      saveError = '';
      scoreFor = '';
      renderAll();
      toast('Ta boîte a été mise à jour depuis le jeu.');
    } catch { /* keep the previous save */ }
  });
  // the toolbar button or the game's 🧮 button brings this tab to the front
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type !== 'focus-calc') return;
    sendResponse(true);
    api.tabs.getCurrent().then((t) => {
      if (!t) return;
      api.tabs.update(t.id, { active: true });
      api.windows?.update?.(t.windowId, { focused: true });
    });
  });

  renderAll();
})().catch((e) => {
  const p = document.getElementById('loading');
  p.hidden = false;
  p.className = 'card warn';
  p.textContent = 'Le calculateur n’a pas pu démarrer : ' + ((e && e.message) || e);
});
