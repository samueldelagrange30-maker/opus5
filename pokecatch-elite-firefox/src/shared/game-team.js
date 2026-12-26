// Puts a team found by the calculator into the game, on the game page, the way a player would: it opens the
// legendary's "Composer l'équipe" window (the team the game keeps for each legendary zone, used in Élite too),
// takes the current members out and taps the chosen Pokémon in order ("Un clic ajoute / retire" in the game).
// The game itself records each change; the save is never written by the add-on.
// If the legendary's page is not open, it is opened the way a player would: the chapter card opens the game's map,
// then the region, then the legendary's zone. If that fails (or for a Méga raid), a banner asks the player to open it
// and the team is placed as soon as its button appears.
// PCEGameTeam.start(job) with job = { zoneId, region, mega, boss, tier (text), tierNum (0 normal, 1-5 Élite,
//   6 shiny Élite), mons: [{ uid, id, num, name, where }] }
// or, for the two daily modes of the Raids tab, job = { kind: 'candy' | 'bloc', size (6 or 10), mons }: the mode's page is
// opened the way a player would (the Raids tab, then the mode's card) and its "Choisir l'équipe" window is used the same way.
'use strict';
globalThis.PCEGameTeam = (() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const WAIT_PAGE_MS = 5 * 60 * 1000;
  let current = null; // the job in progress: { job, cancelled }
  // the two daily modes: their card on the Raids tab, their page and the page's team button
  const EVENTS = {
    candy: { page: 'candy', root: '#candy-root', team: '[data-cr-team]', de: 'de la <b>Fabrique de Bonbons</b>', go: 'Ouverture de la <b>Fabrique de Bonbons</b> (onglet Raids)…', pour: 'pour la <b>Fabrique de Bonbons</b>',
      la: 'la Fabrique de Bonbons (onglet Raids)', busy: 'Une course de la Fabrique est en cours : son équipe ne peut pas changer avant la fin de la course.' },
    bloc: { page: 'bloc', root: '#bloc-root', team: '[data-bb-team]', de: 'du <b>boss des Pokéblocs</b>', go: 'Ouverture du <b>boss des Pokéblocs</b> (onglet Raids)…', pour: 'pour le <b>boss des Pokéblocs</b>',
      la: 'le boss des Pokéblocs (onglet Raids)', busy: 'Le boss des Pokéblocs a déjà été affronté aujourd’hui (ou une attaque est en cours) : le jeu ne laisse changer son équipe qu’au prochain boss.' },
    // Arceus, the world boss: its banner on the Raids tab opens its page; the capture team (key zone:493) has its button
    // there only once the shield has fallen, until Arceus is caught
    wb: { card: '[data-wb-go]', root: '.wb-view', team: '[data-wbz-team]', de: 'de capture d’<b>Arceus</b>', go: 'Ouverture du <b>world boss</b> (onglet Raids)…', pour: 'pour capturer <b>Arceus</b>',
      la: 'le world boss (onglet Raids)', busy: 'Arceus n’est pas capturable en ce moment : le jeu ne montre son équipe de capture qu’après la chute du bouclier, jusqu’à sa capture.' },
  };
  const seen = (el) => !!el && el.getClientRects().length > 0;

  // ---------- the banner ----------
  // At the top while the game's pages are in view (its menu bar is at the bottom), at the bottom while the team window is
  // open (it shows the team at the top). Taps go through it to the game, all but its own button.
  let host = null;
  let bannerTimer = null;
  function banner(html, { busy = false, cancel = false, autoHide = 0, top = false } = {}) {
    if (!host) {
      host = document.createElement('div');
      host.id = 'pce-job';
      const sh = host.attachShadow({ mode: 'open' });
      sh.innerHTML = `<style>:host{all:initial}
        .b{pointer-events:none;display:flex;gap:10px;align-items:center;background:rgba(29,36,51,.94);color:#fff;border:2px solid #2b59c3;border-radius:14px;padding:8px 10px;
          font:13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 22px rgba(0,0,0,.45)}
        .t{flex:1}.t b{color:#ffd76a}
        .sp{width:18px;height:18px;border:3px solid rgba(255,255,255,.25);border-top-color:#fff;border-radius:50%;animation:r 1s linear infinite;flex:none}
        @keyframes r{to{transform:rotate(360deg)}}
        button{pointer-events:auto;font:inherit;border:0;border-radius:9px;padding:6px 10px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;flex:none}
      </style><div class="b"><span class="sp"></span><span class="t"></span><button type="button" class="x"></button></div>`;
      for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend']) host.addEventListener(ev, (e) => e.stopPropagation());
      sh.querySelector('.x').addEventListener('click', () => {
        if (current && !current.done) current.cancelled = true;
        hide();
      });
      (document.body || document.documentElement).appendChild(host);
    }
    host.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);z-index:2147483645;width:min(94vw,460px);pointer-events:none;${
      top ? 'top:max(8px,env(safe-area-inset-top))' : 'bottom:max(14px,env(safe-area-inset-bottom))'}`;
    const sh = host.shadowRoot;
    sh.querySelector('.t').innerHTML = html;
    sh.querySelector('.sp').style.display = busy ? '' : 'none';
    sh.querySelector('.x').textContent = cancel ? 'Annuler' : '✕';
    host.style.display = 'block';
    clearTimeout(bannerTimer);
    if (autoHide) bannerTimer = setTimeout(hide, autoHide);
  }
  function hide() {
    clearTimeout(bannerTimer);
    if (host) host.style.display = 'none';
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- acting on the game's window ----------
  // a tap as the game reads it: pressed on the Pokémon, released without moving
  function tap(el) {
    const r = el.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, composed: true, pointerId: 9071, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    el.dispatchEvent(new PointerEvent('pointerdown', o));
    document.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 }));
  }
  const openPicker = () => document.querySelector('#evt-pick.open');
  const teamUids = (pick) => [...pick.querySelectorAll('#evt-team .slot.filled[data-uid]')].map((s) => s.dataset.uid);
  function setSearch(pick, value) {
    const input = pick.querySelector('#evt-search');
    if (!input) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  async function until(fn, ms, step = 100) {
    const end = Date.now() + ms;
    for (;;) {
      const v = fn();
      if (v) return v;
      if (Date.now() > end) return null;
      await wait(step);
    }
  }
  // the box only draws the Pokémon in view: it is searched by Pokédex number, then scrolled if needed
  async function findCell(pick, mon) {
    const sel = `#evt-pc .pc-cell[data-uid="${CSS.escape(mon.uid)}"]`;
    setSearch(pick, String(mon.num));
    let cell = await until(() => pick.querySelector(sel), 900);
    if (cell) return cell;
    for (const box of [pick.querySelector('#evt-pc'), pick.querySelector('.evt-pick')]) {
      if (!box) continue;
      for (let i = 0; i < 25 && !cell; i++) {
        box.scrollTop += Math.max(200, box.clientHeight * 0.8);
        cell = await until(() => pick.querySelector(sel), 200, 50);
        if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) break;
      }
      if (cell) return cell;
    }
    return null;
  }

  // the two tabs of the window: the player's box, the Pokémon lent by friends
  async function showTab(pick, tab) {
    const box = pick.querySelector(tab === 'lend' ? '#evt-lend' : '#evt-pc');
    const btn = pick.querySelector(`#evt-seg [data-tab="${tab}"]`);
    if (box && !box.hidden) return true;
    if (!btn || !btn.getClientRects().length) return false;
    btn.click();
    return !!(await until(() => { const b = pick.querySelector(tab === 'lend' ? '#evt-lend' : '#evt-pc'); return b && !b.hidden; }, 1500, 50));
  }
  // a friend's Pokémon: its cell in the "Prêtés par tes amis" tab, by its id, else the same species, level and rank
  // (a Pokémon added by hand in the calculator); null with a reason when it cannot be borrowed here
  async function findLent(pick, mon) {
    if (!(await showTab(pick, 'lend'))) return { why: 'ne peut pas être emprunté ici (pas d’onglet « Prêtés par tes amis »)' };
    setSearch(pick, '');
    await wait(150);
    const box = pick.querySelector('#evt-lend');
    const cells = () => [...box.querySelectorAll('.pc-cell[data-uid^="f:"]')];
    await until(() => cells().length || box.querySelector('.pg-empty'), 1500, 60);
    globalThis.PCELend?.capture(); // the calculator learns at once what changed (borrowed today, no longer lent)
    let cell = box.querySelector(`.pc-cell[data-uid="${CSS.escape(mon.uid)}"]`);
    if (!cell) {
      const same = cells().filter((c) => Number(c.querySelector('img[data-id]')?.dataset.id) === mon.id);
      const info = (c) => globalThis.PCELend?.parse?.(c) || {};
      cell = same.find((c) => !c.classList.contains('evt-lock') && info(c).level === mon.level && info(c).rank === (mon.rank || 0))
        || same.find((c) => !c.classList.contains('evt-lock')) || same[0] || null;
    }
    if (!cell) {
      const empty = box.querySelector('.pg-empty');
      return { why: empty && /Ligue/i.test(empty.textContent) ? 'ne peut pas être emprunté ici : il faut d’abord gagner la Ligue de cette région' : 'n’est plus prêté par ton ami' };
    }
    if (cell.classList.contains('evt-lock')) {
      const t = (cell.getAttribute('title') || '').split('·').slice(1).join('·').trim();
      return { why: t ? `ne peut pas être emprunté : ${t.replace(/[.\s]+$/, '')}` : 'est déjà emprunté aujourd’hui' };
    }
    return { cell };
  }

  async function fill(pick, job, step) {
    // the player's own box, with no filter left on
    await showTab(pick, 'pc');
    for (let i = 0; i < 8; i++) {
      const pill = pick.querySelector('#evt-active:not([hidden]) [data-clear]');
      if (!pill) break;
      pill.click();
      await wait(120);
    }
    const want = job.mons.map((m) => m.uid);
    const size = job.size || 6;
    // already in place (but for the Pokémon away from the PC, which the game cannot take)
    const here = job.mons.filter((m) => !m.where || m.where === 'pc' || m.where === 'lent');
    if (teamUids(pick).join() === here.map((m) => m.uid).join()) {
      return { placed: here, missing: job.mons.filter((m) => !here.includes(m)), already: here.length === job.mons.length };
    }
    // 1. take everyone out (the game may keep the last one: it goes once the others are in)
    for (let i = 0; i < 10; i++) {
      const slot = pick.querySelector('#evt-team .slot.filled[data-uid]');
      if (!slot) break;
      const before = teamUids(pick).length;
      tap(slot);
      await until(() => teamUids(pick).length < before, 600, 50);
      if (teamUids(pick).length >= before) break;
    }
    // 2. the new members, in order (the first one goes out first)
    const placed = [];
    const missing = [];
    for (const m of job.mons) {
      if (current?.cancelled) break;
      step(`Placement de <b>${esc(m.name)}</b> (${placed.length + missing.length + 1}/${job.mons.length})…`);
      if (teamUids(pick).includes(m.uid)) { placed.push(m); continue; }
      // a full team: an old member makes room
      const extra = teamUids(pick).filter((u) => !want.includes(u));
      if (teamUids(pick).length >= size && extra.length) {
        const slot = pick.querySelector(`#evt-team .slot.filled[data-uid="${CSS.escape(extra[0])}"]`);
        if (slot) { tap(slot); await wait(250); }
      }
      if (m.where === 'lent') {
        const f = await findLent(pick, m);
        if (!f.cell) { missing.push({ ...m, why: f.why }); await showTab(pick, 'pc'); continue; }
        const uid = f.cell.dataset.uid;
        if (uid !== m.uid) want.push(uid);
        tap(f.cell);
        if (await until(() => teamUids(pick).includes(uid), 1200, 60)) placed.push(m); else missing.push({ ...m, refused: true });
        await showTab(pick, 'pc');
        continue;
      }
      const cell = await findCell(pick, m);
      if (!cell) { missing.push(m); continue; }
      tap(cell);
      if (await until(() => teamUids(pick).includes(m.uid), 1200, 60)) placed.push(m); else missing.push({ ...m, refused: true });
    }
    // 3. whoever is left from the old team goes back to the box
    for (const u of teamUids(pick).filter((x) => !want.includes(x))) {
      const slot = pick.querySelector(`#evt-team .slot.filled[data-uid="${CSS.escape(u)}"]`);
      if (slot) { tap(slot); await wait(250); }
    }
    setSearch(pick, '');
    return { placed, missing };
  }

  // The game keeps one team per legendary zone, for every level; its button is shown in the zone's view, with the Élite
  // level on display (data-lz-tier, data-lz-chroma for the shiny Élite). The button of the right level is preferred.
  // A Méga raid has its own page (Raids, Méga), whose button is data-mr-team (data-mr-tier: 1-5 Élite, 6 shiny, 7 normal).
  function teamButton(job) {
    const ev = EVENTS[job.kind];
    if (ev) {
      const all = [...document.querySelectorAll(ev.team)].filter((b) => !b.disabled);
      return all.find(seen) || null;
    }
    const id = CSS.escape(String(job.zoneId));
    const zone = [...document.querySelectorAll(`[data-lz-team="${id}"]`)];
    const lvl = (b) => (b.dataset.lzChroma ? 6 : +b.dataset.lzTier || 0);
    const raid = [...document.querySelectorAll(`[data-mr-team="${id}"]`)];
    const lvlR = (b) => (+b.dataset.mrTier === 7 ? 0 : +b.dataset.mrTier || 0);
    const pickOf = (all, f) => all.find((b) => f(b) === job.tierNum) || all.find((b) => (f(b) > 0) === (job.tierNum > 0)) || all[0];
    return zone.length ? pickOf(zone, lvl) : raid.length ? pickOf(raid, lvlR) : null;
  }

  // the game's map: the chapter card opens it, then the region, then the legendary's zone (only pages are opened, nothing
  // is started)
  async function openZone(job, me) {
    if (job.mega) return false; // a Méga raid is not on the map
    const row = () => document.querySelector(`.mp-row[data-ch="Z${CSS.escape(String(job.zoneId))}"]`);
    if (!document.querySelector('#screen-map.active') || !row()) {
      if (!document.querySelector('#screen-map.active')) {
        const card = document.querySelector('#chapter-btn');
        if (!card) return false;
        card.click();
        if (!(await until(() => me.cancelled || document.querySelector('#screen-map.active'), 2500)) || me.cancelled) return false;
        await wait(300);
      }
      if (!row()) {
        const region = document.querySelector(`.rg.open[data-rg="${CSS.escape(String(job.region || ''))}"]`);
        if (!region) return false;
        region.click();
        if (!(await until(row, 2500)) || me.cancelled) return false;
        await wait(250);
      }
    }
    row().click();
    return !!(await until(() => me.cancelled || teamButton(job), 3000)) && !me.cancelled;
  }

  // the Raids tab, back to its first page if another one is open, then the mode's card (only pages are opened)
  async function openEvent(job, me) {
    const ev = EVENTS[job.kind];
    if (!document.querySelector('#screen-raid.active')) {
      const tab = document.querySelector('button[data-screen="raid"]');
      if (!tab) return false;
      tab.click();
      if (!(await until(() => me.cancelled || document.querySelector('#screen-raid.active'), 2500)) || me.cancelled) return false;
      await wait(300);
    }
    if (seen(document.querySelector(ev.root))) return !!(await until(() => me.cancelled || teamButton(job), 2500)) && !me.cancelled;
    const card = () => [...document.querySelectorAll(`#screen-raid.active ${ev.card || `[data-raid-page="${ev.page}"]`}`)].find(seen);
    if (!card()) {
      const close = [...document.querySelectorAll('#screen-raid.active [data-raid-close]')].find(seen);
      if (!close) return false;
      close.click();
      if (!(await until(() => me.cancelled || card(), 2500)) || me.cancelled) return false;
      await wait(250);
    }
    card().click();
    // the day's boss may take a moment to load before its button shows
    return !!(await until(() => me.cancelled || teamButton(job), 3500)) && !me.cancelled;
  }

  const whereTxt = (m) => (m.why ? m.why : m.refused ? 'a été refusé par le jeu (regarde son message)'
    : m.where === 'pension' ? 'est en pension' : m.where === 'under' ? 'est au Souterrain' : 'est introuvable dans le PC du jeu');

  async function start(job) {
    if (current && !current.done) current.cancelled = true;
    const me = { job, cancelled: false, done: false };
    current = me;
    const ev = EVENTS[job.kind];
    const label = `<b>${esc(job.boss)}</b>${job.tier ? ` (${esc(job.tier)})` : ''}`;
    const de = ev ? ev.de : `de ${label}`;
    const pour = ev ? ev.pour : `pour ${label}`;
    banner(`Préparation de l’équipe ${de}…`, { busy: true, cancel: true, top: true });
    try {
      // the window of another team may be open: it is closed first
      const other = openPicker();
      if (other) {
        (other.querySelector('[data-evt-close]') || other).click();
        await wait(300);
      }
      let btn = teamButton(job);
      if (!btn) {
        banner(ev ? ev.go : `Ouverture de la zone de ${label} sur la carte…`, { busy: true, cancel: true, top: true });
        await (ev ? openEvent(job, me) : openZone(job, me)).catch(() => false);
        if (me.cancelled) return { ok: false };
        btn = teamButton(job);
      }
      // the mode's page is open but the game does not let its team change now
      if (!btn && ev && seen(document.querySelector(ev.root))) {
        banner(`${ev.busy} L’équipe n’a pas été placée.`, { autoHide: 12000, top: true });
        return { ok: false };
      }
      if (!btn && ev) {
        banner(`Ouvre ${ev.la} : l’équipe s’y placera toute seule.`, { busy: true, cancel: true, top: true });
        btn = await until(() => me.cancelled || teamButton(job), WAIT_PAGE_MS, 400);
        if (me.cancelled || !btn || btn === true) {
          if (!me.cancelled) banner(`Je n’ai pas trouvé la page ${de} : l’équipe n’a pas été placée.`, { autoHide: 8000, top: true });
          return { ok: false };
        }
        await wait(300);
      }
      if (!btn) {
        banner(job.mega
          ? `Ouvre le raid Méga de ${label} (Raids, puis Méga) : l’équipe s’y placera toute seule.`
          : `Ouvre la zone de ${label} sur la carte : l’équipe s’y placera toute seule.`, { busy: true, cancel: true, top: true });
        btn = await until(() => me.cancelled || teamButton(job), WAIT_PAGE_MS, 400);
        if (me.cancelled || !btn || btn === true) {
          if (!me.cancelled) banner(`Je n’ai pas trouvé la zone de ${label} : l’équipe n’a pas été placée.`, { autoHide: 8000, top: true });
          return { ok: false };
        }
        await wait(300);
      }
      banner(`Ouverture de l’équipe ${de}…`, { busy: true, cancel: true });
      btn.click();
      const pick = await until(openPicker, 3000);
      if (!pick) {
        banner(`La fenêtre de l’équipe ${de} ne s’est pas ouverte. Ouvre-la, puis réessaie depuis le calculateur.`, { autoHide: 10000, top: true });
        return { ok: false };
      }
      await wait(250);
      const r = await fill(pick, job, (t) => banner(t, { busy: true, cancel: true }));
      if (me.cancelled) { banner('Placement annulé.', { autoHide: 4000 }); return { ok: false }; }
      if (r.already) {
        banner(`✓ Cette équipe est déjà en place ${pour}.`, { autoHide: 7000 });
      } else if (!r.missing.length) {
        banner(`✓ Équipe placée ${pour} : ${r.placed.length} / ${job.mons.length}. Vérifie-la puis ${ev ? 'lance-toi' : 'lance le combat'}.`, { autoHide: 9000 });
      } else {
        const own = r.missing.filter((m) => m.where !== 'lent');
        const lent = r.missing.filter((m) => m.where === 'lent');
        const parts = [];
        if (own.length) parts.push(`${own.map((m) => `<b>${esc(m.name)}</b> ${whereTxt(m)}`).join(', ')} : ${own.length > 1 ? 'ajoute-les' : 'ajoute-le'} à la main une fois ${own.length > 1 ? 'qu’ils sont' : 'qu’il est'} dans le PC.`);
        if (lent.length) parts.push(`${lent.map((m) => `🤝 <b>${esc(m.name)}</b> ${esc(whereTxt(m))}`).join(', ')} : prends un autre Pokémon à sa place, ou relance le calcul.`);
        banner(`${r.placed.length} / ${job.mons.length} placés ${pour}. ${parts.join(' ')}`, { autoHide: 20000 });
      }
      return { ok: true, ...r };
    } catch (e) {
      banner(`Le placement a échoué : ${esc(e.message || e)}`, { autoHide: 10000 });
      return { ok: false };
    } finally {
      me.done = true;
    }
  }

  return { start };
})();

// The Pokémon that friends lend. The game gets them from its server and keeps them in memory only, but it shows them
// in the "Prêtés par tes amis" tab of its team windows: each cell has the borrowed Pokémon's id (f:friend:n), its
// sprite (species, shiny), its level, its rank and the friend's name, or a lock (borrowed today, region not done).
// While such a tab is on screen, the list is read and kept in the page's storage under "pce-lend" (a few lines);
// nothing in the game is touched. The calculator reads it from there.
globalThis.PCELend = (() => {
  const KEY = 'pce-lend';
  const KEEP_DAYS = 7;
  const ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
  const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
  const today = () => dayFmt.format(new Date());
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.v === 1 && Array.isArray(v.list)) return v;
    } catch { /* unreadable: start again */ }
    return { v: 1, at: 0, list: [] };
  }
  function parseCell(c) {
    const m = /^f:([^:]+):(.+)$/.exec(c.dataset.uid || '');
    const img = c.querySelector('img[data-id]');
    const id = img ? Number(img.dataset.id) : NaN;
    if (!m || !Number.isFinite(id)) return null;
    const title = c.getAttribute('title') || '';
    const lv = /(?:Nv|Lv|Niv)\.?\s*(\d+)/i.exec(title) || /(\d+)/.exec(c.querySelector('.lvl')?.textContent || '');
    const by = /·\s*[^·]*?\b(?:par|by)\s+([^·]+)$/i.exec(title);
    const locked = c.classList.contains('evt-lock');
    return {
      uid: c.dataset.uid,
      friend: m[1],
      id,
      level: lv ? Math.max(1, Math.min(100, +lv[1])) : 100,
      rank: ROMAN[(c.querySelector('.rk-n')?.textContent || '').trim()] || 0,
      shiny: /\/shiny\//.test(img.getAttribute('src') || ''),
      name: by ? by[1].split('#')[0].trim() : null,
      // borrowed today (a clock on the cell), or not usable yet (the name of a region to finish)
      lock: !locked ? null : /⏱/.test(c.querySelector('.evt-cd')?.textContent || '') ? 'today' : 'region',
    };
  }
  let lastSig = '';
  function capture() {
    const pick = document.querySelector('#evt-pick.open');
    const box = pick && pick.querySelector('#evt-lend');
    if (!box || box.hidden || !box.getClientRects().length) return;
    const cells = [...box.querySelectorAll('.pc-cell[data-uid^="f:"]')].map(parseCell).filter(Boolean);
    if (!cells.length) return;
    const st = read();
    const now = Date.now();
    const day = today();
    const map = new Map(st.list.map((x) => [x.uid, x]));
    // with no search or filter on, a friend's cells are all there (but those in the team): the others are no longer lent
    const filtered = !!pick.querySelector('#evt-search')?.value || !!pick.querySelector('#evt-active:not([hidden]) [data-clear]');
    if (!filtered) {
      const inTeam = new Set([...pick.querySelectorAll('#evt-team .slot.filled[data-uid^="f:"]')].map((s) => s.dataset.uid));
      const friends = new Set(cells.map((c) => c.friend));
      const here = new Set(cells.map((c) => c.uid));
      for (const [uid, x] of map) if (friends.has(x.friend) && !here.has(uid) && !inTeam.has(uid)) map.delete(uid);
    }
    for (const c of cells) {
      const old = map.get(c.uid);
      map.set(c.uid, { ...c, name: c.name || old?.name || null, seen: now, day });
    }
    for (const [uid, x] of map) if (now - (x.seen || 0) > KEEP_DAYS * 864e5) map.delete(uid);
    const list = [...map.values()];
    const sig = JSON.stringify(list.map((x) => [x.uid, x.id, x.level, x.rank, x.shiny, x.lock, x.day, x.name]));
    if (sig === lastSig) return;
    lastSig = sig;
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, at: now, list }));
      document.dispatchEvent(new CustomEvent('pce-lend'));
    } catch { /* storage full or blocked */ }
  }
  // a cheap look twice a second, only while a team window is open
  setInterval(() => { if (document.querySelector('#evt-pick.open')) capture(); }, 500);
  return { KEY, read, today, capture, parse: parseCell };
})();
