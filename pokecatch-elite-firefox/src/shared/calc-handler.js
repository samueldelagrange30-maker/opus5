// The heavy work (team search, battle simulations, per-Pokémon scores) with the pokecatch-sim battle engine (MIT).
// Shared by the Web Worker of the Firefox page and by the in-page runner of the Orion / userscript version.
// PCECalcHandler(EngineModule) returns handle(message, post): post() sends the answer(s) back.
'use strict';
globalThis.PCECalcHandler = function (EngineModule) {
  let engine = null;
  let DATA = null;
  const cancelled = new Set();
  const bossOf = (key) => DATA.bosses.find((b) => b.key === key);

  // ---------- shared by "who to upgrade first" (upgrades) and "rank by rank" (ladder) ----------
  // Battles are compared pair by pair: battle i of one team uses the same random draws as battle i of another (one seed
  // per battle), so a gap comes from the teams and not from luck, and its error margin is computed from the pairs.
  // Teams always follow the Élite rules, even in Normal: 1 legendary and 1 Méga at most, no species twice.
  function kit(m, boss, post) {
    const tier = m.tier;
    const stop = () => cancelled.has(m.id);
    const say = (pct, text) => post({ type: 'progress', id: m.id, pct, text });
    const breathe = () => new Promise((r) => setTimeout(r, 0));
    const N = m.runs || 1000;
    const SEED = 515131;
    // n battles, one seed each: won (0/1), the boss's HP left (0 to 1, 0 when won), Pokémon still standing (when won), turns
    async function battles(team, n = N) {
      const won = new Uint8Array(n);
      const hp = new Float32Array(n);
      const sv = new Uint8Array(n);
      const tu = new Uint16Array(n);
      for (let i = 0; i < n; i++) {
        const r = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 1, seed: SEED + i * 7919, meter: false });
        won[i] = r.wins;
        hp[i] = r.wins ? 0 : r.avgLossBossHpPct || 0;
        sv[i] = r.wins ? Math.round(r.avgSurvivors || 0) : 0;
        tu[i] = Math.round(r.avgTurns || 0);
        if (i % 100 === 99) { await breathe(); if (stop()) return null; }
      }
      return { won, hp, sv, tu };
    }
    const mean = (a) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i]; return t / a.length; };
    const view = (b) => {
      const w = mean(b.won);
      return { winRate: w, hpLeft: mean(b.hp), survivors: w ? mean(b.sv) / w : 0, turns: mean(b.tu) };
    };
    // b compared with a, pair by pair: gain in wins and in boss HP removed, with their standard errors
    function paired(a, b) {
      const n = Math.min(a.won.length, b.won.length);
      let tw = 0, tw2 = 0, th = 0, th2 = 0;
      for (let i = 0; i < n; i++) {
        const dw = b.won[i] - a.won[i]; tw += dw; tw2 += dw * dw;
        const dh = a.hp[i] - b.hp[i]; th += dh; th2 += dh * dh;
      }
      const se = (t, t2) => Math.sqrt(Math.max(0, t2 / n - (t / n) ** 2) / n);
      return { dWin: tw / n, seWin: se(tw, tw2), dHp: th / n, seHp: se(th, th2) };
    }
    // > 0: a is better (more wins, then less HP left to the boss, then more Pokémon standing, then fewer turns)
    const better = (a, b) => a.winRate - b.winRate || b.hpLeft - a.hpLeft || (a.survivors ?? 0) - (b.survivors ?? 0) || (b.turns ?? 0) - (a.turns ?? 0);
    const quick = (team) => {
      const s = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 150, seed: SEED + 7, meter: false });
      return { winRate: s.winRate, hpLeft: s.winRate >= 1 ? 0 : s.avgLossBossHpPct || 0 };
    };
    const rulesOk = (t) => engine.validateTeam(t, Math.max(1, tier)).ok;
    const isLeg = (x) => !!DATA.pokedex[x.id]?.legend;
    const isMega = (x) => engine.isMegaMon(x);
    const swap = (t, i, mon) => t.map((y, j) => (j === i ? mon : y));
    const scores = new Map();
    const scoreOf = (x) => {
      const k = `${x.uid}@${x.rank}/${x.level}`;
      if (!scores.has(k)) scores.set(k, engine.scoreMonAgainstBoss(x, boss, { eliteTier: tier }).totalScore);
      return scores.get(k);
    };
    // a team that breaks the rules (possible in Normal): its best legendary and its best Méga stay, the other
    // legendaries and Mégas give their place to the best Pokémon of the pool that keep the team within the rules
    function repair(team, pool) {
      if (rulesOk(team)) return team;
      const best = (list) => [...list].sort((a, b) => scoreOf(b) - scoreOf(a))[0] || null;
      const keepLeg = best(team.filter(isLeg));
      const keepMega = keepLeg && isMega(keepLeg) ? keepLeg : best(team.filter((x) => isMega(x) && !isLeg(x)));
      const kept = team.filter((x) => (!isLeg(x) && !isMega(x)) || x === keepLeg || x === keepMega);
      const okPart = (t) => engine.validateTeam(t, Math.max(1, tier)).ok;
      if (!okPart(kept)) return null;
      const out = [...kept];
      const fill = pool.filter((x) => !isLeg(x) && !isMega(x) && !team.some((y) => y.uid === x.uid)).sort((a, b) => scoreOf(b) - scoreOf(a));
      for (const x of fill) {
        if (out.length >= team.length) break;
        if (okPart([...out, x])) out.push(x);
      }
      if (out.length < team.length) return null;
      // the same order as before, the new Pokémon in the places that were freed
      const added = out.slice(kept.length);
      const t = team.map((x) => (kept.includes(x) ? x : added.shift()));
      return rulesOk(t) ? t : null;
    }
    // the best teams of the engine's search, kept only if they follow the rules (else repaired)
    async function search(pool, opts, onPct) {
      const res = await engine.findBestTeamsAsync(pool, boss, {
        eliteTier: tier, ...opts, isCancelled: stop, onProgress: (pct) => onPct && onPct(pct),
      });
      if (stop()) return null;
      const out = [];
      for (const r of res) {
        const t = rulesOk(r.mons) ? r.mons : repair(r.mons, pool);
        if (t) out.push(t);
      }
      return out;
    }
    // the best place for a Pokémon in a team (quick battles), following the rules; -1 if it fits nowhere
    function bestSlot(team, mon) {
      let at = -1, bestQ = null;
      for (let i = 0; i < team.length; i++) {
        const t = swap(team, i, mon);
        if (!rulesOk(t)) continue;
        const q = quick(t);
        if (!bestQ || better(q, bestQ) > 0) { bestQ = q; at = i; }
      }
      return at;
    }
    // the best team to start from: the one already found (m.team) or a full search
    async function startTeam(share) {
      let team = m.team && m.team.length ? m.team : null;
      if (team && !rulesOk(team)) team = repair(team, m.pool);
      if (team) return team;
      say(1, 'Recherche de ta meilleure équipe…');
      const found = await search(m.pool, { fastRuns: 40, midRuns: 120, verifyRuns: 400, topK: 2 },
        (pct) => say(pct * share / 100, 'Recherche de ta meilleure équipe…'));
      if (!found) return null;
      if (!found.length) throw new Error('aucune équipe possible avec ta boîte');
      return found[0];
    }
    return { tier, stop, say, breathe, N, battles, view, paired, better, quick, rulesOk, swap, scoreOf, search, bestSlot, startTeam, SEED };
  }

  // Which Pokémon to level up or rank up first against this boss (m.pool, m.tier, m.cap level cap, m.rankMax, m.team the
  // best team when known): each upgrade (level max, or one rank) of a team member, and of the most promising Pokémon
  // outside the team, tried in each place of the team. The gain of a Pokémon outside the team is counted against the
  // same team with the Pokémon as it is now in that place, or the team itself if that is better.
  async function upgrades(m, boss, post) {
    const K = kit(m, boss, post);
    const { tier, stop, say, breathe } = K;
    const team = await K.startTeam(40);
    if (!team) return null;
    const searchShare = m.team && m.team.length ? 0 : 40;
    const ups = (x) => {
      const out = [];
      if ((x.level ?? 100) < m.cap) out.push({ kind: 'level', from: x.level, to: m.cap, mon: { ...x, level: m.cap } });
      const r = engine.rankOf(x);
      if (r < m.rankMax) out.push({ kind: 'rank', from: r, to: r + 1, mon: { ...x, rank: r + 1 } });
      return out;
    };

    say(searchShare + 2, 'Combats de ton équipe actuelle…');
    const base = await K.battles(team);
    if (!base) return null;

    const jobs = [];
    team.forEach((x, i) => ups(x).forEach((u) => jobs.push({ x, u, slot: i })));
    const inTeam = new Set(team.map((x) => x.uid));
    const outside = [];
    for (let i = 0; i < m.pool.length; i++) {
      const x = m.pool[i];
      if (inTeam.has(x.uid)) continue;
      const list = ups(x);
      if (!list.length) continue;
      const s0 = K.scoreOf(x);
      for (const u of list) {
        const s1 = K.scoreOf(u.mon);
        if (s1 > s0 * 1.005) outside.push({ x, u, s1 });
      }
      if (i % 20 === 19) { await breathe(); if (stop()) return null; }
    }
    outside.sort((a, b) => b.s1 - a.s1);
    for (const o of outside.slice(0, m.outside || 10)) jobs.push({ x: o.x, u: o.u, slot: -1 });

    const found = [];
    for (let k = 0; k < jobs.length; k++) {
      if (stop()) return null;
      const { x, u, slot } = jobs[k];
      say(searchShare + 6 + (k / jobs.length) * (94 - searchShare - 6), `Essai ${k + 1} sur ${jobs.length}…`);
      await breathe();
      let at = slot;
      let ref = base;
      let plainGain = null; // the Pokémon outside the team already does better than the one it replaces, as it is
      if (at < 0) {
        at = K.bestSlot(team, u.mon);
        if (at < 0) continue; // it cannot join this team (rules)
        const plain = await K.battles(K.swap(team, at, x));
        if (!plain) return null;
        if (K.better(K.view(plain), K.view(base)) > 0) { ref = plain; plainGain = K.paired(base, plain); }
      }
      const now = await K.battles(K.swap(team, at, u.mon));
      if (!now) return null;
      found.push({
        uid: x.uid, id: x.id, kind: u.kind, from: u.from, to: u.to, inTeam: slot >= 0,
        replaces: slot >= 0 ? null : team[at].uid,
        before: K.view(ref), after: K.view(now), plainGain, ...K.paired(ref, now),
      });
    }
    found.sort((a, b) => (b.dWin - a.dWin) || (b.dHp - a.dHp));
    say(100, 'Terminé');
    return { team, base: K.view(base), runs: K.N, list: found, tried: jobs.length };
  }

  // One Pokémon (m.uid), step by step: each rank up to the highest, each level step up to the cap, then both at the
  // highest. Pass 1 gathers teams: the best team, and at each step the engine's best teams with the upgraded Pokémon
  // in the box and the best team with it in its best place. Pass 2 gives every step the best of all these teams (the
  // Pokémon at that step's rank and level in those that have it), over the paired battles. Every step choosing among
  // the same teams, a gain comes from the upgrade, not from a better team found by chance at one step.
  async function ladder(m, boss, post) {
    const K = kit(m, boss, post);
    const { stop, say } = K;
    const X0 = m.pool.find((x) => x.uid === m.uid);
    if (!X0) throw new Error('ce Pokémon n’est pas dans les Pokémon utilisés (pension et Souterrain compris ?)');
    const byUid = new Map(m.pool.map((x) => [x.uid, x]));
    const T = await K.startTeam(20);
    if (!T) return null;
    const share0 = m.team && m.team.length ? 1 : 20;

    const r0 = engine.rankOf(X0);
    const lv0 = X0.level ?? 100;
    const steps = [{ key: 'now', rank: r0, level: lv0, mon: X0, label: 'Aujourd’hui', prev: -1 }];
    for (let r = r0 + 1; r <= m.rankMax; r++) steps.push({ key: 'rank', rank: r, level: lv0, mon: { ...X0, rank: r }, label: `Rang ${r}`, prev: steps.length - 1 });
    if (lv0 < m.cap) {
      let lvls = [];
      for (let L = Math.floor(lv0 / 10) * 10 + 10; L < m.cap; L += 10) lvls.push(L);
      if (lvls.length > 3) lvls = lvls.filter((_, i) => (lvls.length - 1 - i) % Math.ceil(lvls.length / 3) === 0).slice(-3);
      let prev = 0;
      for (const L of [...lvls, m.cap]) { steps.push({ key: 'level', rank: r0, level: L, mon: { ...X0, level: L }, label: `Niveau ${L}`, prev }); prev = steps.length - 1; }
      if (r0 < m.rankMax) {
        const lastRank = steps.map((x) => x.key).lastIndexOf('rank');
        steps.push({ key: 'max', rank: m.rankMax, level: m.cap, mon: { ...X0, rank: m.rankMax, level: m.cap }, label: `Niveau ${m.cap} et rang ${m.rankMax}`, prev: lastRank });
      }
    }
    // a team is kept as its list of uids; the Pokémon studied gets the stats of the step
    const shapes = new Map();
    const addShape = (t) => { const u = t.map((y) => y.uid); shapes.set(u.join(), u); };
    const build = (u, st) => u.map((id) => (id === X0.uid ? st.mon : byUid.get(id)));
    addShape(T);
    // teams found by earlier "rank by rank" calculations for the same boss (so that "today" is the same for everyone)
    for (const u of m.extra || []) if (u.every((id) => byUid.has(id))) addShape(u.map((id) => byUid.get(id)));

    // pass 1: the teams
    const p1 = 70 - share0;
    for (let k = 0; k < steps.length; k++) {
      if (stop()) return null;
      const st = steps[k];
      const pct = share0 + (k / steps.length) * p1;
      if (st.key !== 'now') {
        const pool = m.pool.map((x) => (x.uid === X0.uid ? st.mon : x));
        const found = await K.search(pool, { fastRuns: 30, midRuns: 90, verifyRuns: 100, topK: 2 },
          (p) => say(pct + (p1 / steps.length) * p / 100, `${st.label} : recherche de la meilleure équipe…`));
        if (!found) return null;
        found.forEach(addShape);
      }
      const at = T.some((y) => y.uid === X0.uid) ? -2 : K.bestSlot(T, st.mon);
      if (at >= 0) addShape(K.swap(T, at, st.mon));
    }

    // pass 2: each step, the best of all the teams
    const sig = (t) => t.map((y) => (y.uid === X0.uid ? `${y.uid}@${y.rank}/${y.level}` : y.uid)).join();
    const memo = new Map();
    const play = async (t) => { const k = sig(t); if (!memo.has(k)) { const b = await K.battles(t); if (!b) return null; memo.set(k, b); } return memo.get(k); };
    const hasX = (u) => u.includes(X0.uid);
    const out = [];
    const chosen = [];
    for (let k = 0; k < steps.length; k++) {
      if (stop()) return null;
      const st = steps[k];
      say(70 + (k / steps.length) * 28, `${st.label} : combats…`);
      await K.breathe();
      // quick battles for every team, then the 3 best (and the team of the step before) over the paired battles
      const ranked = [...shapes.values()].map((u) => ({ u, t: build(u, st) })).filter((c) => K.rulesOk(c.t))
        .map((c) => ({ ...c, q: K.quick(c.t) })).sort((a, b) => K.better(b.q, a.q));
      const short = ranked.slice(0, 3);
      const prevShape = st.prev >= 0 && chosen[st.prev] ? chosen[st.prev].u : null;
      if (prevShape && !short.some((c) => c.u === prevShape)) { const c = ranked.find((x) => x.u === prevShape); if (c) short.push(c); }
      let best = null;
      for (const c of short) {
        const b = await play(c.t);
        if (!b) return null;
        if (!best || K.better(K.view(b), K.view(best.b)) > 0) best = { ...c, b };
      }
      if (!best) return null;
      chosen[k] = best;
      // without it in the best team: how well it does when it is in the team anyway
      let forced = null;
      if (!hasX(best.u)) {
        const withIt = short.filter((c) => hasX(c.u));
        const c = withIt[0] || ranked.find((x) => hasX(x.u));
        if (c) { const b = await play(c.t); if (!b) return null; forced = K.view(b); }
      }
      out.push({
        key: st.key, label: st.label, rank: st.rank, level: st.level, mon: st.mon,
        team: best.t, withX: hasX(best.u), view: K.view(best.b), forced,
        vsNow: k ? K.paired(chosen[0].b, best.b) : null,
        vsPrev: st.prev >= 0 ? K.paired(chosen[st.prev].b, best.b) : null,
        prevLabel: st.prev >= 0 ? steps[st.prev].label : null,
      });
    }
    // the starting team (the 1st of "best teams" when given), on the same battles
    const startB = await play(T);
    if (!startB) return null;
    say(100, 'Terminé');
    return { uid: X0.uid, runs: K.N, steps: out, teams: shapes.size, shapes: [...shapes.values()], start: { uids: T.map((y) => y.uid), view: K.view(startB) } };
  }

  // The best team possible against this boss among every Pokémon of the game (Méga included), whatever the box holds:
  // each Pokémon at level 100, at rank m.rank (5 by default), shiny with the bonus m.shiny (+20 % when the region's
  // shiny Pokédex is complete) and with the best taste for this boss. A taste lowers one stat by 20 % and raises one or
  // two others by 20 % in all (the game's rule: +20 % on one stat, or +10 % on two). Teams keep 1 legendary and 1 Méga
  // at most. The tastes are first chosen by the engine's quick estimate, then those of the best team are set again
  // with battles; every team is then checked on 1,000 battles.
  async function dream(m, boss, post) {
    const K = kit(m, boss, post);
    const { tier, stop, say, breathe } = K;
    const DEX = DATA.pokedex;
    const TC = DATA.tastes;
    const STS = TC.order;
    const rank = Math.max(0, Math.min(DATA.config.RANK_MAX, m.rank ?? DATA.config.RANK_MAX));
    const bonus = +m.shiny || 0;
    const level = DATA.config.MAX_LEVEL || 100;
    // the value of a taste that gives this effect (the effect grows with the value, up to TC.max)
    const valueFor = (e) => { let lo = 0, hi = TC.max; for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (engine.tasteEff(mid) < e) lo = mid; else hi = mid; } return lo; };
    const half = valueFor(TC.cap / 2);
    const taste = (h, up) => ({ h, up, sw: {}, n: 0 });
    const TASTES = [];
    for (const h of STS) {
      const others = STS.filter((x) => x !== h);
      for (const x of others) TASTES.push(taste(h, { [x]: TC.max }));
      for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) TASTES.push(taste(h, { [others[i]]: half, [others[j]]: half }));
    }
    const mk = (id, t) => ({
      uid: 'ideal-' + id, id, level, rank, taste: t, _source: 'ideal',
      shiny: bonus > 0 && !DEX[id].noShiny, _shinyBonus: bonus > 0 && !DEX[id].noShiny ? bonus : undefined,
    });
    const plain = (id) => { const st = DEX[id].stats; return st.atk >= st.spa ? taste('spa', { atk: TC.max }) : taste('atk', { spa: TC.max }); };
    const score = (mon) => engine.scoreMonAgainstBoss(mon, boss, { eliteTier: tier }).totalScore;

    // 1. every Pokémon, with a plain taste (raises its better attack, lowers the other); the best 220 try every taste
    say(1, `Préparation des ${Object.keys(DEX).length} Pokémon…`);
    const pool = [];
    const ids = Object.keys(DEX).map(Number);
    for (let i = 0; i < ids.length; i++) {
      const mon = mk(ids[i], plain(ids[i]));
      pool.push({ mon, s: score(mon) });
      if (i % 40 === 39) { await breathe(); if (stop()) return null; }
    }
    pool.sort((a, b) => b.s - a.s);
    const TOP = Math.min(220, pool.length);
    const topTastes = new Map(); // id → the tastes sorted by the quick estimate
    for (let i = 0; i < TOP; i++) {
      const it = pool[i];
      const sc = TASTES.map((t) => ({ t, s: score({ ...it.mon, taste: t }) })).sort((a, b) => b.s - a.s);
      it.mon = { ...it.mon, taste: sc[0].t };
      topTastes.set(it.mon.id, sc.map((x) => x.t));
      if (i % 10 === 9) { say(1 + 9 * i / TOP, 'Choix du meilleur goût de chaque Pokémon…'); await breathe(); if (stop()) return null; }
    }
    const mons = pool.map((x) => x.mon);
    const byId = new Map(mons.map((x) => [x.id, x]));

    // 2. the engine's search among all of them
    const found = await K.search(mons, { fastRuns: 40, midRuns: 120, verifyRuns: 400, topK: 4 },
      (pct) => say(10 + pct * 0.55, 'Recherche de la meilleure équipe parmi tous les Pokémon…'));
    if (!found) return null;
    if (!found.length) throw new Error('aucune équipe possible');
    const seen = new Set();
    const teams = found.filter((t) => { const k = t.map((x) => x.id).sort().join(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 3);

    // 3. the tastes of the best team, set again with battles (300, the same for every try), one Pokémon at a time
    const N2 = 300;
    let best = teams[0];
    let bestB = await K.battles(best, N2);
    if (!bestB) return null;
    for (let j = 0; j < best.length; j++) {
      const x = best[j];
      const main = DEX[x.id].stats.atk >= DEX[x.id].stats.spa ? 'atk' : 'spa';
      const weak = main === 'atk' ? 'spa' : 'atk';
      const bulky = [taste(weak, { def: TC.max }), taste(weak, { spd: TC.max }), taste(weak, { spe: TC.max }), taste(weak, { def: half, spd: half }),
        taste(weak, { [main]: half, spd: half }), taste(weak, { [main]: half, def: half }), taste(weak, { [main]: half, spe: half }), taste(weak, { [main]: TC.max })];
      const list = [...(topTastes.get(x.id) || []).slice(0, 5), ...bulky];
      const tried = new Set([JSON.stringify(x.taste)]);
      for (const t of list) {
        const k = JSON.stringify(t);
        if (tried.has(k)) continue;
        tried.add(k);
        say(65 + 25 * (j + tried.size / (list.length + 1)) / best.length, `Réglage du goût de chaque Pokémon (${j + 1} sur ${best.length})…`);
        const t2 = K.swap(best, j, { ...best[j], taste: t });
        const b = await K.battles(t2, N2);
        if (!b) return null;
        if (K.better(K.view(b), K.view(bestB)) > 0) { best = t2; bestB = b; }
      }
    }
    teams[0] = best;

    // 4. each team on 1,000 battles, with the share of each Pokémon
    const out = [];
    for (let i = 0; i < teams.length; i++) {
      say(90 + 9 * i / teams.length, 'Combats de vérification…');
      const b = await K.battles(teams[i]);
      if (!b) return null;
      const s = engine.simulateTeam(teams[i], boss, { eliteTier: tier, runs: 300, seed: K.SEED + 11, meter: true });
      out.push({
        mons: teams[i], view: K.view(b), tuned: i === 0,
        perMon: s.perMon.map((p) => ({ dealt: p.avgDealt + p.avgDot, ko: p.koRate })),
        moves: teams[i].map((x) => engine.scoreMonAgainstBoss(x, boss, { eliteTier: tier }).bestMoveKey),
      });
    }
    out.sort((a, b) => K.better(b.view, a.view));
    say(100, 'Terminé');
    return { teams: out, count: ids.length, rank, shiny: bonus, runs: K.N, byIdUsed: byId.size };
  }

  // The Pokémon missing from the box that would raise the win rate the most once caught (m.pool the box, m.team its
  // best team when known, m.cap level, m.rank the rank assumed for a new Pokémon, no taste, not shiny): each species the
  // box lacks is scored quickly, the most promising are tried in the places of the team where they fit best (the
  // weakest members first; a legendary or a Méga only instead of the team's own), then on 1,000 paired battles. The
  // best pair is tried too. The gain counts the team as it is; a team rebuilt around the newcomer could do better.
  async function missing(m, boss, post) {
    const K = kit(m, boss, post);
    const { tier, stop, say, breathe } = K;
    const DEX = DATA.pokedex;
    const team = await K.startTeam(25);
    if (!team) return null;
    const share0 = m.team && m.team.length ? 2 : 25;
    say(share0, 'Combats de ta meilleure équipe…');
    const B = await K.battles(team);
    if (!B) return null;
    const base = K.view(B);
    const isLeg = (x) => !!DEX[x.id]?.legend;
    const isMega = (x) => engine.isMegaMon(x);
    // which members do the least: they are tried first
    const meter = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 200, seed: K.SEED + 3, meter: true });
    const share = meter.perMon.map((p, i) => ({ i, v: p.avgDealt + p.avgDot * 1.15 - p.koRate * 1e-6 }));
    const weakest = share.sort((a, b) => a.v - b.v).map((x) => x.i);
    const slotsFor = (c) => {
      const out = new Set(weakest.slice(0, 3));
      team.forEach((y, i) => { if ((isLeg(c) && isLeg(y)) || (isMega(c) && isMega(y))) out.add(i); });
      return [...out].filter((i) => K.rulesOk(K.swap(team, i, c)));
    };
    const quickSlot = (t, c, slots) => {
      let best = null;
      for (const i of slots) {
        const tt = K.swap(t, i, c);
        if (!K.rulesOk(tt)) continue;
        const q = K.quick(tt);
        if (!best || K.better(q, best.q) > 0) best = { i, q, t: tt };
      }
      return best;
    };

    // 1. the species the box lacks, as a newly caught Pokémon raised to the level cap
    const owned = new Set(m.pool.map((x) => x.id));
    const rank = Math.max(0, Math.min(DATA.config.RANK_MAX, m.rank || 0));
    const fresh = (id) => ({ uid: 'new-' + id, id, level: m.cap, rank, shiny: false, taste: null, _source: 'new' });
    const scored = [];
    const ids = Object.keys(DEX).map(Number).filter((id) => !owned.has(id));
    for (let i = 0; i < ids.length; i++) {
      const c = fresh(ids[i]);
      scored.push({ c, s: K.scoreOf(c) });
      if (i % 40 === 39) { say(share0 + 4 * i / ids.length, 'Tri des Pokémon qui te manquent…'); await breathe(); if (stop()) return null; }
    }
    scored.sort((a, b) => b.s - a.s);
    const pick = new Map();
    for (const x of scored.slice(0, 26)) pick.set(x.c.id, x.c);
    for (const x of scored.filter((y) => isLeg(y.c)).slice(0, 5)) pick.set(x.c.id, x.c);
    for (const x of scored.filter((y) => isMega(y.c)).slice(0, 5)) pick.set(x.c.id, x.c);
    const cands = [...pick.values()];

    // 2. each in its best place (quick battles), then the most promising on 1,000 paired battles
    const tried = [];
    for (let k = 0; k < cands.length; k++) {
      if (stop()) return null;
      say(share0 + 6 + 44 * k / cands.length, `Essai des Pokémon qui te manquent (${k + 1} sur ${cands.length})…`);
      await breathe();
      const c = cands[k];
      const b = quickSlot(team, c, slotsFor(c));
      if (b) tried.push({ c, ...b });
    }
    tried.sort((a, b) => K.better(b.q, a.q));
    const top = tried.slice(0, 8);
    const singles = [];
    for (let k = 0; k < top.length; k++) {
      say(50 + 30 * k / top.length, 'Combats des meilleurs candidats…');
      const x = top[k];
      const bb = await K.battles(x.t);
      if (!bb) return null;
      singles.push({ id: x.c.id, replaces: team[x.i].uid, slot: x.i, after: K.view(bb), ...K.paired(B, bb), b: bb, t: x.t });
    }
    singles.sort((a, b) => K.better(b.after, a.after));

    // 3. the best pair among the best four
    let pair = null;
    const four = singles.filter((x) => x.dWin > 0 || x.dHp > 0).slice(0, 4);
    const pairs = [];
    for (let i = 0; i < four.length; i++) {
      for (let j = 0; j < four.length; j++) {
        if (i === j) continue;
        const a = four[i], c = four[j];
        const slots = slotsFor(fresh(c.id)).filter((s) => s !== a.slot);
        const extra = a.t.map((_, s) => s).filter((s) => s !== a.slot && !slots.includes(s));
        const b = quickSlot(a.t, fresh(c.id), [...slots, ...extra]);
        if (b) pairs.push({ ids: [a.id, c.id], t: b.t, q: b.q });
      }
      await breathe();
      if (stop()) return null;
    }
    if (pairs.length) {
      say(85, 'Essai du meilleur duo…');
      pairs.sort((x, y) => K.better(y.q, x.q));
      const pb = await K.battles(pairs[0].t);
      if (!pb) return null;
      const bestSingle = singles[0];
      const pv = K.view(pb);
      if (!bestSingle || K.better(pv, bestSingle.after) > 0) {
        pair = { ids: pairs[0].ids, team: pairs[0].t.map((y) => ({ id: y.id, uid: y.uid, rank: y.rank, level: y.level, shiny: y.shiny })), after: pv, ...K.paired(B, pb) };
      }
    }
    say(100, 'Terminé');
    return {
      team: team.map((y) => y.uid), base, runs: K.N, rank, cap: m.cap, tried: cands.length, lacking: ids.length,
      list: singles.map(({ b, t, ...x }) => x), pair,
    };
  }

  return async function handle(m, post) {
    try {
      if (m.type === 'init') {
        DATA = m.data;
        engine = EngineModule.createEngine(DATA);
        post({ type: 'ready', id: m.id });
        return;
      }
      if (m.type === 'save') {
        engine.setShinyDexSave(m.raw || null);
        return;
      }
      if (m.type === 'cancel') {
        cancelled.add(m.target);
        return;
      }
      const boss = bossOf(m.boss);
      if (!boss) throw new Error('boss inconnu : ' + m.boss);

      if (m.type === 'score') {
        // quick estimate of each Pokémon alone against the boss (used to sort the box)
        // in small batches, so that the page stays responsive when this runs on the game page
        const out = [];
        for (let i = 0; i < m.pool.length; i++) {
          const mon = m.pool[i];
          const s = engine.scoreMonAgainstBoss(mon, boss, { eliteTier: m.tier });
          out.push([mon.uid, s.totalScore, s.survivalTurns, s.bestMoveKey]);
          if (i % 20 === 19) await new Promise((r) => setTimeout(r, 0));
        }
        post({ type: 'score', id: m.id, out });
        return;
      }

      if (m.type === 'search') {
        // full search by default; a quicker one (m.opts) when every legendary is computed in a row
        const o = m.opts || {};
        const results = await engine.findBestTeamsAsync(m.pool, boss, {
          eliteTier: m.tier,
          fastRuns: o.fastRuns || 40,
          midRuns: o.midRuns || 120,
          verifyRuns: o.verifyRuns || 600,
          topK: o.topK || 3,
          isCancelled: () => cancelled.has(m.id),
          onProgress: (pct, text) => {
            const best = /([\d.]+)%/.exec(text || '');
            post({ type: 'progress', id: m.id, pct, best: best ? +best[1] : null });
          },
        });
        post({
          type: 'search',
          id: m.id,
          results: cancelled.has(m.id) ? null : results.map((r) => ({ mons: r.mons, stats: r.stats, banTips: r.banTips || [] })),
        });
        cancelled.delete(m.id);
        return;
      }

      if (m.type === 'upgrades' || m.type === 'ladder' || m.type === 'dream' || m.type === 'missing') {
        const result = await ({ upgrades, ladder, dream, missing })[m.type](m, boss, post);
        post({ type: m.type, id: m.id, result });
        cancelled.delete(m.id);
        return;
      }

      if (m.type === 'simulate') {
        const valid = engine.validateTeam(m.team, m.tier);
        const stats = engine.simulateTeam(m.team, boss, { eliteTier: m.tier, runs: m.runs || 1000, seed: m.seed || 99173, meter: true });
        post({ type: 'simulate', id: m.id, stats, valid });
      }
    } catch (e) {
      post({ type: 'error', id: m.id, error: String((e && e.message) || e) });
    }
  };
};
