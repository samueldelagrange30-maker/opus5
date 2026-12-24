// The heavy work (team search, battle simulations, per-Pokémon scores) with the pokecatch-sim battle engine (MIT).
// Shared by the Web Worker of the Firefox page and by the in-page runner of the Orion / userscript version.
// PCECalcHandler(EngineModule) returns handle(message, post): post() sends the answer(s) back.
'use strict';
globalThis.PCECalcHandler = function (EngineModule) {
  let engine = null;
  let DATA = null;
  const cancelled = new Set();
  const bossOf = (key) => DATA.bosses.find((b) => b.key === key);

  // ---------- the best teams with a Pokémon lent by a friend (one per team, as in the game) ----------
  // Put all at once in the engine's search, many strong borrowed Pokémon fill its shortlist although a team can take
  // only one: the other places then go to weak Pokémon, and the result can be worse than with the box alone. So:
  //   1. the best teams of the box alone;
  //   2. each borrowed Pokémon (the strongest of each species) tried in each place of the best of them, on the same
  //      battles (paired), and the teams it makes better verified like the others;
  // and the best teams of all are kept: borrowing can only add. (Also searching the box with the 3 strongest borrowed
  // Pokémon took as long again and found nothing better in tests.)
  async function searchLend(m, boss, post) {
    const o = m.opts || {};
    const full = !m.opts;
    const tier = m.tier;
    const verifyRuns = o.verifyRuns || 600;
    const topK = o.topK || 3;
    const stop = () => cancelled.has(m.id);
    const breathe = () => new Promise((r) => setTimeout(r, 0));
    const own = m.pool.filter((x) => !x.lent);
    const score = new Map();
    for (const x of m.pool) if (x.lent) score.set(x.uid, engine.scoreMonAgainstBoss(x, boss, { eliteTier: tier }).totalScore);
    // the strongest borrowed Pokémon of each species, best first
    const bySp = new Map();
    for (const x of m.pool.filter((y) => y.lent).sort((a, b) => score.get(b.uid) - score.get(a.uid))) if (!bySp.has(x.id)) bySp.set(x.id, x);
    const lent = [...bySp.values()];
    let best = 0;
    const say = (pct) => post({ type: 'progress', id: m.id, pct, best: best ? best * 100 : null });
    const part = (from, span) => (pct, text) => {
      const b = /([\d.]+)%/.exec(text || '');
      if (b) best = Math.max(best, +b[1] / 100);
      say(from + (span * pct) / 100);
    };
    const run = (pool, onP) => engine.findBestTeamsAsync(pool, boss, {
      eliteTier: tier, fastRuns: o.fastRuns || 40, midRuns: o.midRuns || 120, verifyRuns, topK: Math.max(3, topK), isCancelled: stop, onProgress: onP,
    });
    const found = [];
    const A = own.length ? await run(own, part(0, 70)) : [];
    if (stop()) return null;
    found.push(...A);
    // 2. each borrowed Pokémon in each place of the best teams
    const byWin = (a, b) => b.stats.winRate - a.stats.winRate || (a.stats.avgLossBossHpPct || 0) - (b.stats.avgLossBossHpPct || 0);
    const sigOf = (mons) => mons.map((x) => x.uid).sort().join('|');
    const bases = [];
    for (const r of [...found].sort(byWin)) if (bases.length < (full ? 2 : 1) && !bases.some((b) => sigOf(b) === sigOf(r.mons))) bases.push(r.mons);
    const tryLent = lent.slice(0, full ? 8 : 5);
    const Q = full ? 60 : 40, QSEED = 626261;
    const quick = (team) => {
      const s = engine.simulateTeam(team, boss, { eliteTier: tier, runs: Q, seed: QSEED, meter: false });
      return { w: s.winRate, hp: s.winRate >= 1 ? 0 : s.avgLossBossHpPct || 0 };
    };
    const better = (a, b) => a.w - b.w || b.hp - a.hp;
    const picks = [];
    const total = bases.length * tryLent.length || 1;
    let done = 0;
    const from = 70;
    for (const base of bases) {
      const q0 = quick(base);
      for (const x of tryLent) {
        for (let i = 0; i < base.length; i++) {
          const t = base.map((y, j) => (j === i ? x : y));
          if (!engine.validateTeam(t, Math.max(1, tier)).ok) continue;
          const q = quick(t);
          if (better(q, q0) > 0) picks.push({ t, q });
        }
        done++;
        say(from + (22 * done) / total);
        await breathe();
        if (stop()) return null;
      }
    }
    picks.sort((a, b) => better(b.q, a.q));
    const seen = new Set(found.map((r) => sigOf(r.mons)));
    let k = 0;
    for (const p of picks) {
      if (k >= 3) break;
      const sig = sigOf(p.t);
      if (seen.has(sig)) continue;
      seen.add(sig);
      found.push({ mons: p.t, stats: engine.simulateTeam(p.t, boss, { eliteTier: tier, runs: verifyRuns, seed: 777001 + k * 97, meter: true }) });
      k++;
      say(92 + k * 2);
      await breathe();
      if (stop()) return null;
    }
    // the best teams of all, once each
    const out = [];
    const kept = new Set();
    for (const r of found.sort(byWin)) {
      const sig = sigOf(r.mons);
      if (kept.has(sig)) continue;
      kept.add(sig);
      out.push(r);
      if (out.length >= topK) break;
    }
    for (const r of out) {
      if (!r.banTips) r.banTips = engine.suggestTeamMoveBans(r.mons, boss, r.stats, { eliteTier: tier, runs: Math.min(160, verifyRuns) }) || [];
    }
    const ownBest = A.length ? Math.max(...A.map((r) => r.stats.winRate)) : null;
    return { results: out.map((r) => ({ mons: r.mons, stats: r.stats, banTips: r.banTips || [] })), ownBest };
  }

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


  // ---------- event modes: Fabrique de bonbons and boss de Pokéblocs ----------
  // Their team rules in the game: no limit on legendaries, 1 Méga at most, the same Pokémon twice only if one is shiny
  // and not the other (forms that count as one count once), and the pairs that cannot be in the same team.
  function beingKey(mon) {
    const d = DATA.pokedex[mon.id];
    if (d?.mega) return 'mega';
    if (d?.single) return d.single;
    return (mon.shiny ? 'shiny:' : 'mon:') + mon.id;
  }
  const apart = (a, b) => (DATA.config.TEAM_APART || []).some(([l, g]) => (a.id === l && g.includes(b.id)) || (b.id === l && g.includes(a.id)));
  const fitsWith = (team, mon, skip = -1) => team.every((x, i) => i === skip || !x || (beingKey(x) !== beingKey(mon) && !apart(x, mon)));
  // FNV-1a and the Park–Miller generator, as the game seeds its own event draws
  const fnv = (str) => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const parkMiller = (seed) => { let x = seed % 2147483647 || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const sleep0 = () => new Promise((r) => setTimeout(r, 0));
  // the best of a few teams kept during a search, without the same team twice
  function keepBest(list, team, score, n) {
    const key = team.map((x) => x.uid).sort().join();
    if (list.some((t) => t.key === key)) return;
    list.push({ key, team: team.slice(), score });
    list.sort((a, b) => b.score - a.score);
    list.length = Math.min(list.length, n);
  }
  // the damaging moves a Pokémon can use (level, banned moves and the game's black list respected)
  function attacksOf(mon) {
    const black = new Set(DATA.config.MOVE_BLACKLIST || []);
    const types = DATA.pokedex[mon.id].types;
    const out = [];
    for (const [lv, key] of engine.learnOf(mon)) {
      if (lv > mon.level || black.has(key)) continue;
      const mv = DATA.moves[key];
      const pw = engine.movePower(key);
      if (!mv || pw <= 0) continue;
      out.push({ key, type: mv.type, cat: mv.cat, pw, acc: engine.moveAcc(key) / 100, stab: types.includes(mv.type) ? 1.5 : 1 });
    }
    return out;
  }

  // --- Fabrique de bonbons ---
  // Each floor is a trainer battle against 6 Pokémon of the type of the day; every 5th floor gives the candies and heals
  // the whole team (fainted ones too). So a run is a series of independent blocks of 4 battles (floors 5k+1 to 5k+4),
  // where the HP left after a battle carry to the next one. The battles are those of pokecatch-sim (single battles).
  function candyRules() {
    const CR = DATA.candyRun || {};
    const CURVE = CR.CURVE || [[1, 80], [56, 100]];
    const RF = CR.RANK_FROM ?? 60, RE = CR.RANK_EVERY ?? 5, OA = CR.OVER_AFTER ?? 0.04;
    const RMAX = DATA.config.RANK_MAX || 5;
    const lvAt = (f) => {
      for (let i = 1; i < CURVE.length; i++) {
        const [a, x] = CURVE[i - 1], [b, y] = CURVE[i];
        if (f <= b) return x + ((y - x) * (f - a)) / (b - a);
      }
      return 100;
    };
    return {
      STEP: CR.STEP || 5, SIZE: CR.SIZE || 6, TEAM: CR.TEAM || 6,
      level: (f) => Math.min(100, Math.floor(lvAt(f))),
      rank: (f) => (f < RF ? 0 : Math.min(RMAX, 1 + Math.floor((f - RF) / RE))),
      mult: (f) => 1 + OA * Math.max(0, f - (RF + (RMAX - 1) * RE)),
      rewards: CR.stepRewards || {},
    };
  }
  async function candy(m, post) {
    const R = candyRules();
    const stop = () => cancelled.has(m.id);
    const say = (pct, text) => post({ type: 'progress', id: m.id, pct, text });
    const foePool = (DATA.candyRun?.pools || {})[m.ctype] || [];
    if (foePool.length < 1) throw new Error('type inconnu : ' + m.ctype);
    const KMAX = 40; // floor 200
    const dmgMult = DATA.config.ENEMY_DAMAGE?.trainer ?? 0.9;
    const pool = m.pool.map((x) => ({ ...x, level: Math.min(100, x.level ?? 100) }));
    // one block of 4 battles; returns how many were won. Draws depend only on (seed, block, battle): every team meets
    // the same trainers with the same luck, so two teams are compared on the same runs.
    let fights = 0;
    function block(team, k, seed) {
      const hp = new Map();
      for (let j = 0; j < 4; j++) {
        const f = 5 * k + j + 1;
        const alive = team.filter((x) => !hp.has(x.uid) || hp.get(x.uid) > 0);
        if (!alive.length) return j;
        const pick = parkMiller(fnv(`candy|${m.ctype}|${seed}|${f}`));
        const enemyMons = Array.from({ length: R.SIZE }, (_, i) => ({
          uid: `cf${i}`, id: foePool[Math.floor(pick() * foePool.length)], level: R.level(f), shiny: false, foe: true,
          rank: R.rank(f), statMult: R.mult(f), hpMult: 1,
        }));
        const allies = alive.map((x) => (hp.has(x.uid) ? { ...x, startHp: hp.get(x.uid) } : x));
        // eliteTier 5: the ranks of your Pokémon count in full, as in the game outside the Élite (ranks stop at 5)
        const r = engine.simulateLeagueGym(allies, null, { eliteTier: 5, rng: engine.createRng(fnv(`cb|${seed}|${f}`)), _cfg: { enemyDamageMult: dmgMult, enemyMons } });
        fights++;
        if (!r.won) return j;
        r.hpLeft.forEach((h, i) => hp.set(alive[i].uid, h));
      }
      return 4;
    }
    // first block where a run can fail (6 tries per block)
    function frontier(team) {
      for (let k = 0; k < KMAX; k++) for (let s = 0; s < 6; s++) if (block(team, k, 900 + s) < 4) return k;
      return KMAX;
    }
    // expected floor reached, with the blocks before "from" taken as always cleared
    function evaluate(team, n, from, seed0 = 0) {
      let reach = 1, floor = 0;
      const blocks = [];
      for (let k = Math.max(0, from); k < KMAX; k++) {
        const fails = [0, 0, 0, 0];
        let ok = 0;
        for (let s = 0; s < n; s++) {
          const w = block(team, k, seed0 + s);
          if (w === 4) ok++; else fails[w]++;
        }
        for (let i = 0; i < 4; i++) floor += (reach * fails[i] / n) * (5 * k + i);
        blocks.push({ k, ok: ok / n, fails: fails.map((x) => x / n) });
        reach *= ok / n;
        if (reach < 0.002) { reach = 0; break; }
      }
      floor += reach * 5 * KMAX;
      return { floor, blocks, from: Math.max(0, from) };
    }

    // 1. a first guess for each Pokémon: against the trainers of the floors that decide the run (level 100, rank 5),
    //    how much of a foe's HP it takes away for each life of its own (best move each way, 1 against 1)
    say(2, 'Analyse de ta boîte…');
    const fRef = 85;
    const foes = [...new Set(foePool)].map((id) => {
      const f = { uid: 'x' + id, id, level: 100, foe: true, rank: R.rank(fRef), statMult: R.mult(fRef), hpMult: 1 };
      return { st: engine.statsOf(f, null, 0), hp: engine.maxHpOf(f, null, false, 0), types: DATA.pokedex[id].types, moves: attacksOf(f) };
    });
    const hit = (lv, pw, a, d) => ((2 * lv) / 5 + 2) * pw * (a / Math.max(1, d)) / 50 + 2;
    const best = (moves, lv, ast, dst, dtypes) => {
      let top = 0;
      for (const mv of moves) {
        const v = hit(lv, mv.pw, mv.cat === 'phys' ? ast.atk : ast.spa, mv.cat === 'phys' ? dst.def : dst.spd) * mv.stab * engine.typeEff(mv.type, dtypes) * mv.acc;
        if (v > top) top = v;
      }
      return top;
    };
    const guess = new Map();
    for (let i = 0; i < pool.length; i++) {
      const x = pool[i];
      const st = engine.statsOf(x, null, 0);
      const hpx = engine.maxHpOf(x, null, false, 0);
      const mv = attacksOf(x);
      const types = DATA.pokedex[x.id].types;
      const gap = 1.06 ** (x.level - 100);
      let sum = 0;
      for (const f of foes) {
        const out = best(mv, x.level, st, f.st, f.types) * gap;
        const inc = best(f.moves, 100, f.st, st, types) * dmgMult / gap;
        const toKo = out > 0 ? Math.ceil(f.hp / out) : 99;
        const lives = inc > 0 ? Math.ceil(hpx / inc) : 99;
        sum += Math.min(3, (lives + (st.spe > f.st.spe ? 1 : 0)) / toKo);
      }
      guess.set(x.uid, sum / foes.length);
      if (i % 40 === 39) { await sleep0(); if (stop()) return null; }
    }
    // the best of each "being" (the same Pokémon cannot be twice), then the 18 best of them
    const byGuess = [...pool].sort((a, b) => guess.get(b.uid) - guess.get(a.uid));
    const seen = new Set();
    const cands = [];
    for (const x of byGuess) {
      const k = beingKey(x);
      if (k !== 'mega' && seen.has(k)) continue;
      seen.add(k);
      cands.push(x);
      if (cands.length >= 18) break;
    }
    const current = (m.team || []).map((uid) => pool.find((x) => x.uid === uid)).filter(Boolean).slice(0, R.TEAM);
    for (const x of current) if (!cands.includes(x)) cands.push(x);
    const greedy = [];
    for (const x of cands) if (greedy.length < R.TEAM && fitsWith(greedy, x)) greedy.push(x);
    if (!greedy.length) throw new Error('aucun Pokémon utilisable');

    // 2. better teams by swapping one Pokémon at a time, each try on the same runs
    let team = greedy;
    let kf = frontier(team);
    const NS = 12;
    let cur = evaluate(team, NS, kf - 2);
    if (current.length) {
      const kc = frontier(current);
      const c = evaluate(current, NS, Math.min(kf, kc) - 2);
      if (c.floor > cur.floor) { team = current.slice(); kf = kc; cur = c; }
    }
    const kept = [];
    keepBest(kept, team, cur.floor, 4);
    const passes = 3;
    for (let pass = 0; pass < passes; pass++) {
      let bestTry = null;
      const tries = [];
      for (let s = 0; s < R.TEAM; s++) for (const c of cands) {
        if (team.includes(c)) continue;
        if (s >= team.length && team.length < R.TEAM) { if (fitsWith(team, c)) tries.push([s, c]); continue; }
        if (s < team.length && fitsWith(team, c, s)) tries.push([s, c]);
      }
      for (let i = 0; i < tries.length; i++) {
        const [s, c] = tries[i];
        const t = team.slice();
        if (s < t.length) t[s] = c; else t.push(c);
        const e = evaluate(t, NS, kf - 2);
        keepBest(kept, t, e.floor, 4);
        if (!bestTry || e.floor > bestTry.e.floor) bestTry = { t, e };
        if (i % 4 === 3) {
          say(5 + (85 * (pass + (i + 1) / tries.length)) / passes, `Essai d’autres équipes (tour ${pass + 1}) : étage ${cur.floor.toFixed(1)} en moyenne pour l’instant…`);
          await sleep0();
          if (stop()) return null;
        }
      }
      if (!bestTry || bestTry.e.floor < cur.floor + 0.3) break;
      // the swap must hold on new runs, and from where the new team itself starts to lose
      const k2 = frontier(bestTry.t);
      const a = evaluate(bestTry.t, NS * 2, Math.min(k2, kf) - 2, 5000 + pass * 100);
      const b = evaluate(team, NS * 2, Math.min(k2, kf) - 2, 5000 + pass * 100);
      if (a.floor <= b.floor) break;
      team = bestTry.t; kf = k2; cur = evaluate(team, NS, kf - 2);
    }

    // 3. the final numbers: the 3 best teams (and the one set in the game), on 60 new runs each
    say(92, 'Vérification des meilleures équipes…');
    const finals = [];
    const order = [team, ...kept.map((x) => x.team).filter((t) => t.map((x) => x.uid).sort().join() !== team.map((x) => x.uid).sort().join())].slice(0, 3);
    const NF = m.runs || 60;
    const report = (t, e) => {
      // chance to reach each floor (to clear it), and the candies earned on average
      const reachOf = [];
      let p = 1;
      for (let k = 0; k < e.from; k++) for (let j = 1; j <= 5; j++) reachOf[5 * k + j] = 1;
      for (const bl of e.blocks) {
        let q = p;
        for (let j = 1; j <= 4; j++) { q -= p * bl.fails[j - 1]; reachOf[5 * bl.k + j] = q; }
        p *= bl.ok;
        reachOf[5 * bl.k + 5] = p;
      }
      const got = {};
      for (const [fl, r] of Object.entries(R.rewards)) {
        const pr = reachOf[+fl] ?? 0;
        if (!pr) continue;
        got[r.item] = (got[r.item] || 0) + pr * r.qty;
        if (r.sb) got['rare-candy'] = (got['rare-candy'] || 0) + pr * r.sb;
      }
      // the floors where the run may stop (a floor that ends in 0 or 5 is reached with the one before)
      const marks = [];
      for (let f = 1; f < reachOf.length; f++) if (f % 5 && reachOf[f] < 0.99 && reachOf[f] > 0.01) marks.push([f, reachOf[f]]);
      return { uids: t.map((x) => x.uid), floor: e.floor, marks, got };
    };
    for (let i = 0; i < order.length; i++) {
      const t = order[i];
      const e = evaluate(t, NF, frontier(t) - 3, 20000);
      finals.push(report(t, e));
      say(92 + (6 * (i + 1)) / (order.length + 1), 'Vérification des meilleures équipes…');
      await sleep0();
      if (stop()) return null;
    }
    finals.sort((a, b) => b.floor - a.floor);
    let mine = null;
    if (current.length) mine = report(current, evaluate(current, NF, frontier(current) - 3, 20000));
    say(100, 'Terminé');
    return { ctype: m.ctype, teams: finals, mine, runs: NF, fights, pool: foePool.length };
  }

  // --- boss de Pokéblocs ---
  // The game's own calculation, rewritten: 150 seconds against a boss that goes up one step each time its HP bar is
  // emptied; each Pokémon hits about every 1.1 s with its best move against the boss, plus a special attack (×3) every
  // 12 s; the boss attacks every 5 s, one Pokémon at random or all of them (half damage) with Séisme, Canicule, etc.
  function blocRules(taste) {
    const B = DATA.blocBoss;
    const multi = taste === (B.MULTI?.TASTE || 'all');
    return { B, multi, steps: multi ? B.MULTI.STEPS : B.STEPS };
  }
  function blocBossAt(B, steps, id, i, taste) {
    const s = steps[i];
    const base = DATA.pokedex[id].stats;
    const tot = Object.values(base).reduce((a, b) => a + b, 0);
    const A = B.BST / tot, k = s.lv, Rm = (DATA.config.RANK_STAT || 1.15) ** (s.r || 0);
    const st = (x) => Math.floor((Math.floor((2 * base[x] * A * k) / 100) + 5) * Rm * (x === taste ? 1 + B.LIKE : 1));
    const hp = Math.floor((Math.floor((2 * base.hp * A * k) / 100) + k + 10) * Rm);
    return { id, level: k, types: DATA.pokedex[id].types, stats: { atk: st('atk'), def: st('def'), spa: st('spa'), spd: st('spd'), spe: st('spe') }, hp: Math.round(hp * B.HP_K * (s.hp ?? 1)) };
  }
  const blocEff = (type, types) => types.reduce((g, t) => g * (DATA.typeChart[type]?.[t] ?? 1), 1);
  const blocDmg = (L, P, A, D) => Math.floor(Math.floor(Math.floor((2 * L) / 5 + 2) * P * A / Math.max(1, D)) / 50) + 2;
  // the move the game picks against the boss: power × accuracy × STAB × type, with the species' base Atk or Atk Spé
  function blocMove(mon, types) {
    const d = DATA.pokedex[mon.id];
    let top = null, val = -1;
    for (const mv of attacksOf(mon)) {
      const v = mv.pw * mv.acc * mv.stab * blocEff(mv.type, types) * (mv.cat === 'phys' ? d.stats.atk : d.stats.spa);
      if (v > val) { val = v; top = mv; }
    }
    return top || { key: 'struggle', type: 'normal', cat: 'phys', pw: engine.movePower('struggle') || 50, stab: 1 };
  }
  function blocFighter(mon, types) {
    const st = engine.statsOf(mon, null, 0);
    const mv = blocMove(mon, types);
    return {
      uid: mon.uid, id: mon.id, st, hp: engine.maxHpOf(mon, null, false, 0), mv, L: Math.min(100, mon.level),
      stab: DATA.pokedex[mon.id].types.includes(mv.type) ? 1.5 : 1, eff: Math.max(0.25, blocEff(mv.type, types)), cat: mv.cat === 'spec' ? 'spa' : 'atk',
      _base: [], _take: [],
    };
  }
  // one fight, as the game plays it (same order of draws); rnd is a Park–Miller generator. What does not depend on the
  // draws (boss at each step, base damage each way) is computed once and kept on the fighters (one boss per search).
  function blocFight(fighters, bossId, taste, rnd, meter, ctx) {
    const { B, steps, bosses, moves, every } = ctx;
    const n = fighters.length;
    let step = 0, boss = bosses[0], left = boss.hp, dealt = 0;
    const hp = fighters.map((f) => f.hp);
    const ko = new Array(n).fill(null);
    let alive = fighters.map((_, i) => i);
    let next = every, mi = Math.floor(rnd() * moves.length);
    const hitAt = fighters.map((_, i) => 0.3 + (i * B.HIT_S) / n);
    const spAt = fighters.map((_, i) => B.SPECIAL_S * (0.35 + (0.65 * i) / n));
    const base = (f) => (f._base[step] ??= blocDmg(f.L, f.mv.pw, f.st[f.cat], f.cat === 'atk' ? boss.stats.def : boss.stats.spd) * f.stab * f.eff);
    const strike = (i, mult) => {
      const f = fighters[i];
      const crit = rnd() < 1 / 16;
      const roll = 0.85 + 0.15 * rnd();
      const dmg = Math.round(base(f) * roll * (crit ? 1.5 : 1) * mult * B.TEAM_K);
      dealt += dmg;
      if (meter) meter[f.uid] = (meter[f.uid] || 0) + dmg;
      let rest = dmg;
      while (rest >= left && step < steps.length - 1) { rest -= left; step++; boss = bosses[step]; left = boss.hp; }
      left = Math.max(0, left - rest);
    };
    for (let guard = 0; guard < 20000 && alive.length; guard++) {
      let at = next, who = -1, kind = 0; // 0 boss, 1 special, 2 hit
      for (const i of alive) {
        if (spAt[i] < at) { at = spAt[i]; who = i; kind = 1; }
        if (hitAt[i] < at) { at = hitAt[i]; who = i; kind = 2; }
      }
      if (at >= B.RIPOSTE_S) break;
      if (kind === 2) {
        strike(who, 1);
        hitAt[who] = at + B.HIT_S * (0.92 + 0.16 * rnd());
      } else if (kind === 1) {
        strike(who, B.SPECIAL_X);
        spAt[who] = at + B.SPECIAL_S;
        hitAt[who] = Math.max(hitAt[who], at + 1);
      } else {
        const j = mi++ % moves.length;
        const mv = moves[j];
        let down = false;
        for (const i of mv.spread ? alive : [alive[Math.floor(rnd() * alive.length)]]) {
          const f = fighters[i];
          const row = (f._take[step] ??= []);
          const b0 = (row[j] ??= blocDmg(boss.level, mv.pw, mv.cat === 'spec' ? boss.stats.spa : boss.stats.atk, mv.cat === 'spec' ? f.st.spd : f.st.def) * mv.stab * blocEff(mv.type, DATA.pokedex[f.id].types));
          const dmg = Math.round(b0 * (0.85 + 0.15 * rnd()) * (mv.spread ? B.SPREAD_X : 1) * B.BOSS_K);
          hp[i] = Math.max(0, hp[i] - dmg);
          if (!hp[i]) { ko[i] = at; down = true; }
        }
        if (down) alive = alive.filter((i) => ko[i] == null);
        next = at + every;
      }
    }
    return { step, pct: left / boss.hp, dealt, ko };
  }
  function blocContext(bossId, taste) {
    const { B, steps } = blocRules(taste);
    const types = DATA.pokedex[bossId].types;
    return {
      B, steps,
      bosses: steps.map((_, i) => blocBossAt(B, steps, bossId, i, taste)),
      every: B.BOSS_S / (taste === 'spe' ? 1 + B.LIKE : 1),
      moves: B.MOVES[bossId].map((key) => {
        const mv = DATA.moves[key];
        return { key, type: mv.type, cat: mv.cat, pw: engine.movePower(key), spread: B.SPREAD.includes(key), stab: types.includes(mv.type) ? 1.5 : 1 };
      }),
    };
  }
  async function bloc(m, post) {
    const stop = () => cancelled.has(m.id);
    const say = (pct, text) => post({ type: 'progress', id: m.id, pct, text });
    const { B, steps } = blocRules(m.taste);
    if (!B.BOSSES.includes(m.boss)) throw new Error('boss inconnu : ' + m.boss);
    const types = DATA.pokedex[m.boss].types;
    const pool = m.pool.map((x) => ({ ...x, level: Math.min(100, x.level ?? 100) }));
    const F = new Map(pool.map((x) => [x.uid, blocFighter(x, types)]));
    const ctx = blocContext(m.boss, m.taste);
    const size = B.TEAM || 10;
    const progressOf = (r) => r.step + (1 - r.pct);
    const roman = (r) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.floor(r) - 1] + (r % 1 ? '+' : '');
    const stepTxt = (v) => { const st = steps[Math.min(steps.length - 1, Math.floor(v))]; return st.r ? `rang ${roman(st.r)}` : `niveau ${st.lv}`; };
    // the average over n fights, the same n draws for every team
    const run = (team, n, seed0 = 0, meter = null) => {
      const fs = team.map((x) => F.get(x.uid));
      let sum = 0;
      const stepsHit = new Array(steps.length).fill(0);
      let dealt = 0;
      for (let i = 0; i < n; i++) {
        const r = blocFight(fs, m.boss, m.taste, parkMiller(fnv(`bloc|${seed0 + i}`)), meter, ctx);
        sum += progressOf(r);
        dealt += r.dealt;
        stepsHit[r.step]++;
      }
      return { v: sum / n, stepsHit: stepsHit.map((x) => x / n), dealt: dealt / n };
    };
    // 1. a first guess: damage a Pokémon deals before the boss knocks it out, in a team of 10, at a given step
    say(2, 'Analyse de ta boîte…');
    const guessAt = (si) => {
      const boss = blocBossAt(B, steps, m.boss, si, m.taste);
      const every = B.BOSS_S / (m.taste === 'spe' ? 1 + B.LIKE : 1);
      const out = new Map();
      for (const x of pool) {
        const f = F.get(x.uid);
        const def = f.cat === 'atk' ? boss.stats.def : boss.stats.spd;
        const per = blocDmg(f.L, f.mv.pw, f.st[f.cat], def) * f.stab * Math.max(0.25, blocEff(f.mv.type, boss.types)) * 0.925 * (1 + 0.5 / 16);
        let taken = 0;
        for (const key of B.MOVES[m.boss]) {
          const mv = DATA.moves[key];
          const spread = B.SPREAD.includes(key);
          const atk = mv.cat === 'spec' ? boss.stats.spa : boss.stats.atk;
          const d = blocDmg(boss.level, engine.movePower(key), atk, mv.cat === 'spec' ? f.st.spd : f.st.def) * (types.includes(mv.type) ? 1.5 : 1) * blocEff(mv.type, DATA.pokedex[x.id].types) * 0.925;
          taken += spread ? d * B.SPREAD_X : d / size;
        }
        taken /= B.MOVES[m.boss].length;
        const lives = taken > 0 ? (f.hp / taken) * every : B.RIPOSTE_S;
        out.set(x.uid, per * (1 / B.HIT_S + B.SPECIAL_X / B.SPECIAL_S) * Math.min(B.RIPOSTE_S, lives));
      }
      return out;
    };
    const pickTop = (g, n) => {
      const sorted = [...pool].sort((a, b) => g.get(b.uid) - g.get(a.uid));
      const out = [];
      for (const x of sorted) if (out.length < n && fitsWith(out, x)) out.push(x);
      return out;
    };
    let g = guessAt(0);
    let team = pickTop(g, size);
    if (!team.length) throw new Error('aucun Pokémon utilisable');
    // the guess again at the step this team reaches
    const reached = Math.min(steps.length - 1, Math.floor(run(team, 30).v));
    g = guessAt(reached);
    team = pickTop(g, size);
    const sorted = [...pool].sort((a, b) => g.get(b.uid) - g.get(a.uid));
    const seenB = new Set();
    const cands = [];
    for (const x of sorted) {
      const k = beingKey(x);
      if (k !== 'mega' && seenB.has(k)) continue;
      seenB.add(k);
      cands.push(x);
      if (cands.length >= 26) break;
    }
    const current = (m.team || []).map((uid) => pool.find((x) => x.uid === uid)).filter(Boolean).slice(0, size);
    for (const x of current) if (!cands.includes(x)) cands.push(x);
    // 2. swaps, one at a time, each try on the same 100 fights; only the 3 Pokémon that deal the least damage are
    //    replaced (the damage of the others hardly depends on them)
    const NS = 100;
    let cur = run(team, NS).v;
    if (current.length) { const c = run(current, NS).v; if (c > cur) { team = current.slice(); cur = c; } }
    const kept = [];
    keepBest(kept, team, cur, 4);
    for (let pass = 0; pass < 6; pass++) {
      let bestTry = null;
      const tries = [];
      const meter = {};
      run(team, NS, 0, meter);
      const weak = team.map((x, i) => [i, meter[x.uid] || 0]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([i]) => i);
      if (team.length < size) weak.push(team.length);
      for (const s of weak) for (const c of cands) {
        if (team.includes(c)) continue;
        if (s >= team.length) { if (fitsWith(team, c)) tries.push([s, c]); continue; }
        if (fitsWith(team, c, s)) tries.push([s, c]);
      }
      for (let i = 0; i < tries.length; i++) {
        const [s, c] = tries[i];
        const t = team.slice();
        if (s < t.length) t[s] = c; else t.push(c);
        const v = run(t, NS).v;
        keepBest(kept, t, v, 4);
        if (!bestTry || v > bestTry.v) bestTry = { t, v };
        if (i % 10 === 9) {
          say(Math.min(90, 5 + 15 * (pass + (i + 1) / tries.length)), `Essai d’autres équipes (tour ${pass + 1}) : ${stepTxt(cur)} en moyenne pour l’instant…`);
          await sleep0();
          if (stop()) return null;
        }
      }
      if (!bestTry || bestTry.v <= cur + 0.005) break;
      const a = run(bestTry.t, NS * 2, 7000 + pass * 1000).v, b = run(team, NS * 2, 7000 + pass * 1000).v;
      if (a <= b) break;
      team = bestTry.t;
      cur = run(team, NS).v;
    }
    // 3. the final numbers on 1000 new fights
    say(93, 'Vérification…');
    const NF = m.runs || 1000;
    const report = (t) => {
      const meter = {};
      const r = run(t, NF, 50000, meter);
      return {
        uids: t.map((x) => x.uid), v: r.v, stepsHit: r.stepsHit, dealt: r.dealt,
        per: t.map((x) => ({ uid: x.uid, dealt: (meter[x.uid] || 0) / NF, move: F.get(x.uid).mv.key })),
      };
    };
    const order = [team, ...kept.map((x) => x.team).filter((t) => t.map((x) => x.uid).sort().join() !== team.map((x) => x.uid).sort().join())].slice(0, 3);
    const teams = order.map(report).sort((a, b) => b.v - a.v);
    const mine = current.length ? report(current) : null;
    say(100, 'Terminé');
    return { boss: m.boss, taste: m.taste, multi: blocRules(m.taste).multi, teams, mine, runs: NF, steps: steps.map((s) => ({ lv: s.lv, r: s.r || 0, g: s.g || 0, rb: s.rb || 0 })) };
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
      if (m.type === 'candy' || m.type === 'bloc') {
        const result = await (m.type === 'candy' ? candy : bloc)(m, post);
        post({ type: m.type, id: m.id, result });
        cancelled.delete(m.id);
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

      if (m.type === 'search' && m.pool.some((x) => x.lent)) {
        const r = await searchLend(m, boss, post);
        post({ type: 'search', id: m.id, results: cancelled.has(m.id) ? null : r && r.results, ownBest: r && r.ownBest });
        cancelled.delete(m.id);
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
