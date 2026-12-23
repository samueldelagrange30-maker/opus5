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
    async function battles(team) {
      const won = new Uint8Array(N);
      const hp = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const r = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 1, seed: SEED + i * 7919, meter: false });
        won[i] = r.wins;
        hp[i] = r.wins ? 0 : r.avgLossBossHpPct || 0;
        if (i % 100 === 99) { await breathe(); if (stop()) return null; }
      }
      return { won, hp };
    }
    const mean = (a) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i]; return t / a.length; };
    const view = (b) => ({ winRate: mean(b.won), hpLeft: mean(b.hp) });
    // b compared with a, pair by pair: gain in wins and in boss HP removed, with their standard errors
    function paired(a, b) {
      let tw = 0, tw2 = 0, th = 0, th2 = 0;
      for (let i = 0; i < N; i++) {
        const dw = b.won[i] - a.won[i]; tw += dw; tw2 += dw * dw;
        const dh = a.hp[i] - b.hp[i]; th += dh; th2 += dh * dh;
      }
      const se = (t, t2) => Math.sqrt(Math.max(0, t2 / N - (t / N) ** 2) / N);
      return { dWin: tw / N, seWin: se(tw, tw2), dHp: th / N, seHp: se(th, th2) };
    }
    const better = (a, b) => a.winRate - b.winRate || b.hpLeft - a.hpLeft; // > 0: a is better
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
    // a team that breaks the rules (possible in Normal): the weakest extra legendary or Méga gives its place
    function repair(team, pool) {
      let t = [...team];
      for (let guard = 0; guard < 6 && !rulesOk(t); guard++) {
        const legs = t.filter(isLeg), megas = t.filter(isMega);
        const extra = legs.length > 1 ? legs : megas.length > 1 ? megas : null;
        if (!extra) return null;
        const out = [...extra].sort((a, b) => scoreOf(a) - scoreOf(b))[0];
        const i = t.indexOf(out);
        const repl = pool.filter((x) => !t.some((y) => y.uid === x.uid) && !isLeg(x) && !isMega(x))
          .sort((a, b) => scoreOf(b) - scoreOf(a)).find((x) => rulesOk(swap(t, i, x)));
        if (!repl) return null;
        t = swap(t, i, repl);
      }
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
    return { tier, stop, say, breathe, N, battles, view, paired, better, quick, rulesOk, swap, scoreOf, search, bestSlot, startTeam };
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

      if (m.type === 'upgrades' || m.type === 'ladder') {
        const result = await (m.type === 'upgrades' ? upgrades : ladder)(m, boss, post);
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
