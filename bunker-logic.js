// Bunker: the rules. No screen and no network here: the whole game is the plain object `S`,
// changed only by act() (a player did something) and tick() (time ran out).
const BunkerLogic = (() => {
  const makeSpecials = typeof module !== 'undefined' ? require('./bunker-specials.js') : BunkerSpecials;
  const KINDS = ['Peşə', 'Biologiya', 'Sağlamlıq', 'Hobbi', 'Fobiya', 'Baqaj', 'Xarakter', 'Fakt'];
  const ROUNDS = KINDS.length, MIN = 4, MAX = 16;
  const T = { read: 20e3, speech: 60e3, silent: 8e3, window: 15e3, tie: 30e3, last: 30e3, final: 180e3 };

  const shuffle = (list, rnd) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const ord = (n) => (n === 6 ? 'cı' : n === 3 || n === 4 ? 'cü' : 'ci');
  const alive = (S) => S.order.filter((u) => S.P[u].alive);
  const others = (S, me) => alive(S).filter((u) => u !== me);
  const name = (S, u) => S.P[u].name;
  const slot = (S, u, k) => S.P[u].slots[k] || {};
  const needVote = (S) => alive(S).length - S.seats > ROUNDS - S.round;
  const judges = (S) => S.order.filter((u) => !S.P[u].alive && !S.P[u].left);

  function draw(S, k, ctx) {
    if (!S.decks[k].length) { S.decks[k] = shuffle(S.gone[k], ctx.rnd); S.gone[k] = []; }
    const id = S.decks[k].pop();
    return id === undefined ? null : { k, id };
  }
  const drop = (S, c) => { if (c && !c.healed) S.gone[c.k].push(c.id); };
  // Something everyone sees. big: also pops up on every screen
  function say(S, icon, text, cards = [], big = false) {
    const e = { n: ++S.seq, icon, text, cards };
    S.log.unshift(e); S.log.length = Math.min(S.log.length, 40);
    if (big) S.flash = e;
  }
  function note(S, u, text, cards = [], err = false) {
    const p = S.P[u];
    p.notes.unshift({ n: ++S.seq, text, cards, err }); p.notes.length = Math.min(p.notes.length, 12);
  }
  function go(S, phase, ctx, ms) {
    S.phase = phase; S.step++; S.passed = [];
    S.endsAt = ms ? ctx.now + ms : null;
  }

  // ---- Lobby ----
  const lobby = () => ({ phase: 'lobby', step: 1, order: [], adult: false, talk: 180 });
  function syncLobby(S, uids) {
    S.order = S.order.filter((u) => uids.includes(u)).concat(uids.filter((u) => !S.order.includes(u)));
  }

  function start(S, names, cards, ctx) {
    const order = S.order.slice(), n = order.length;
    if (n < MIN) return `Ən azı ${MIN} oyunçu lazımdır`;
    if (n > MAX) return `Ən çox ${MAX} oyunçu ola bilər`;
    const { adult, talk, step } = S;
    Object.keys(S).forEach((k) => delete S[k]);
    Object.assign(S, {
      phase: '', step, order, adult, talk, seq: 0, log: [], flash: null, round: 0, n, seats: Math.floor(n / 2),
      first: Math.floor(ctx.rnd() * n), decks: {}, gone: {}, P: {}, half: false, shown: 0, endsAt: null, paused: null,
      queue: [], qi: 0, speaking: false, ask: null, threat: null, vote: null, tie: null, out: null, judged: {}, verdict: {},
    });
    for (const [k, list] of Object.entries(cards)) {
      S.decks[k] = shuffle(list.filter((c) => adult || !c.adult).map((c) => c.id), ctx.rnd);
      S.gone[k] = [];
    }
    S.disaster = draw(S, 'Fəlakət', ctx).id;
    S.bunker = [1, 2, 3, 4, 5].map(() => draw(S, 'Bunker', ctx).id);
    S.threats = [1, 2, 3].map(() => draw(S, 'Təhlükə', ctx).id);
    order.forEach((u) => {
      S.P[u] = {
        name: names[u] || 'Oyunçu', alive: true, left: false, outRound: null, slots: {}, extras: [], notes: [], spRound: 0,
        sp: [1, 2].map(() => ({ id: draw(S, 'Xüsusi', ctx).id, used: false, shown: false })),
      };
    });
    clearRound(S);
    go(S, 'setup', ctx);
    return null;
  }

  // ---- Rounds ----
  function clearVote(S) { Object.assign(S.fx, { double: [], cancel: [], chosen: [], moved: null }); }
  function clearRound(S) { S.fx = { immune: [], silent: [], mute: [], allies: [], pairs: [] }; S.threat = null; clearVote(S); }

  function startRound(S, ctx) {
    S.round++; clearRound(S);
    const k = KINDS[S.round - 1];
    alive(S).forEach((u) => { S.P[u].slots[k] = { open: false, card: draw(S, k, ctx) }; });
    if (S.round === 4 || S.round === 7) { say(S, '⚠️', 'Yeni təhlükə', [{ k: 'Təhlükə', id: S.threats[S.shown] }]); S.shown++; }
    const s = (S.first + S.round - 1) % S.n;
    S.queue = S.order.slice(s).concat(S.order.slice(0, s)).filter((u) => S.P[u].alive);
    S.qi = -1; S.speaking = false;
    go(S, 'deal', ctx, T.read);
  }
  function nextTurn(S, ctx) {
    if (S.ask) showSpecial(S, S.ask, null, ctx);
    S.speaking = false;
    do S.qi++; while (S.qi < S.queue.length && !S.P[S.queue[S.qi]].alive);
    if (S.qi < S.queue.length) go(S, 'turn', ctx); else go(S, 'talk', ctx, S.talk * 1000);
  }
  function openCard(S, ctx) {
    const u = S.queue[S.qi], s = slot(S, u, KINDS[S.round - 1]);
    if (s.card || s.open === false) s.open = true;
    S.speaking = true;
    S.endsAt = ctx.now + (S.fx.silent.includes(u) ? T.silent : T.speech);
  }
  function showSpecial(S, u, id, ctx) {
    const left = S.P[u].sp.filter((c) => !c.used && !c.shown);
    const c = left.find((x) => x.id === id) || left[Math.floor(ctx.rnd() * left.length)];
    S.ask = null;
    if (c) { c.shown = true; say(S, '👁️', `${name(S, u)} Xüsusi kartını göstərdi`, [{ k: 'Xüsusi', id: c.id }], true); }
  }

  // ---- Voting ----
  function afterTalk(S, ctx) {
    S.vote = null; S.tie = null; S.out = null;
    if (!alive(S).length) return finish(S, ctx, false);
    if (needVote(S)) { if (S.round === 1) openVote(S, alive(S), false, ctx); else go(S, 'prevote', ctx, T.window); }
    else if (S.round < ROUNDS) startRound(S, ctx);
    else { say(S, '⚠️', 'Son təhlükə', [{ k: 'Təhlükə', id: S.threats[2] }]); S.shown = 3; go(S, 'final', ctx, T.final); }
  }
  function openVote(S, cands, re, ctx) {
    S.vote = { cands: cands.filter((u) => S.P[u].alive && !S.fx.immune.includes(u)), re, to: {} };
    S.fx.moved = null; S.tie = null;
    go(S, 'vote', ctx);
    voteDone(S, ctx);
  }
  const revote = (S, ctx) => openVote(S, S.vote.cands, S.vote.re, ctx);
  function voteOptions(S, u) {
    if (S.phase !== 'vote' || !S.P[u].alive || S.fx.mute.includes(u)) return [];
    return S.vote.cands.filter((c) => c !== u && !S.fx.allies.some((p) => p.includes(u) && p.includes(c)));
  }
  const waiting = (S) => alive(S).filter((u) => S.vote.to[u] === undefined && voteOptions(S, u).length);
  function voteDone(S, ctx) {
    if (waiting(S).length) return;
    const b = S.threat; // blackmail: the vote is now known
    if (b && S.vote.to[b.who] !== undefined && S.P[b.who].alive) {
      const c = S.P[b.who].sp.find((x) => x.id === b.id);
      if (S.vote.to[b.who] !== b.to && S.vote.cands.includes(b.to) && !c.used && !c.shown) {
        c.shown = true; say(S, '👁️', `${name(S, b.who)} şantaja tabe olmadı`, [{ k: 'Xüsusi', id: c.id }], true);
      }
      S.threat = null;
    }
    go(S, 'reveal', ctx, T.window);
  }
  function tally(S) {
    const { cands, to } = S.vote, sum = {}, list = [];
    cands.forEach((c) => { sum[c] = 0; });
    Object.entries(to).forEach(([u, t]) => {
      if (!t || sum[t] === undefined) return;
      const m = S.fx.moved, goes = m && m.from === t ? m.to : t;
      const w = S.fx.cancel.includes(u) ? 0 : (S.fx.double.includes(u) ? 2 : 1) * (S.fx.pairs.some((p) => p.includes(u)) ? 0.5 : 1);
      sum[goes] += w; list.push({ from: u, to: goes, w });
    });
    const top = Math.max(0, ...Object.values(sum));
    const all = cands.filter((c) => sum[c] === top), safe = all.filter((c) => !S.fx.chosen.includes(c));
    return { sum, list, top, tied: safe.length ? safe : all };
  }
  function afterReveal(S, ctx) {
    const { tied, top } = tally(S);
    if (tied.length === 1) return eliminate(S, tied[0], ctx);
    if (S.vote.re) {
      const u = tied[Math.floor(ctx.rnd() * tied.length)];
      say(S, '🎲', `Yenə bərabərlik: püşk ${name(S, u)} adına düşdü`, [], true);
      return eliminate(S, u, ctx);
    }
    if (!top) return openVote(S, tied, true, ctx); // nobody got a vote, so nobody has anything to defend
    S.tie = { list: tied, i: 0 };
    go(S, 'tie', ctx, T.tie);
  }
  function nextTie(S, ctx) {
    if (++S.tie.i < S.tie.list.length) go(S, 'tie', ctx, T.tie); else openVote(S, S.tie.list, true, ctx);
  }
  function dismiss(S, u) {
    const p = S.P[u];
    p.alive = false; p.outRound = S.round;
    Object.values(p.slots).forEach((s) => { s.open = true; });
    p.sp.forEach((c) => { c.shown = true; });
    if (S.ask === u) S.ask = null;
  }
  function eliminate(S, u, ctx) {
    dismiss(S, u); clearVote(S);
    S.vote = null; S.out = { uid: u, also: [] };
    say(S, '🚪', `${name(S, u)} bunkerdən kənarda qaldı`);
    go(S, 'out', ctx, T.last);
  }

  // ---- Final ----
  function finish(S, ctx, win) { if (win !== undefined) S.verdict.win = win; go(S, 'end', ctx); }
  function startJudge(S, phase, ctx) { S.judged = {}; go(S, phase, ctx); judgeDone(S, ctx); }
  function judgeDone(S, ctx) {
    const j = judges(S);
    if (j.some((u) => S.judged[u] === undefined)) return;
    const v = j.map((u) => S.judged[u]), yes = v.filter((x) => x === true).length, no = v.filter((x) => x === false).length;
    const ok = j.length ? yes > no : true;
    if (S.phase === 'judge') { Object.assign(S.verdict, { win: ok, yes, no }); startJudge(S, 'future', ctx); }
    else { S.verdict.future = ok; finish(S, ctx); }
  }

  // ---- Leaving, skipping ----
  function remove(S, u, ctx) {
    const p = S.P[u], was = p.alive, turn = S.phase === 'turn' && S.queue[S.qi] === u;
    if (p.left) return;
    p.left = true;
    say(S, '👋', `${p.name} oyundan çıxdı`);
    if (S.phase === 'end') return;
    if (was) dismiss(S, u);
    if (!alive(S).length) return finish(S, ctx, false);
    if (turn) return nextTurn(S, ctx);
    if (was && ['prevote', 'vote', 'reveal', 'tie'].includes(S.phase)) return afterTalk(S, ctx);
    if (S.phase === 'out' && S.out.uid === u) return afterTalk(S, ctx);
    if (S.phase === 'judge' || S.phase === 'future') judgeDone(S, ctx);
  }
  function skip(S, u, ctx) {
    if (S.phase === 'turn' && S.queue[S.qi] === u) { openCard(S, ctx); nextTurn(S, ctx); }
    else if (S.phase === 'vote' && waiting(S).includes(u)) { S.vote.to[u] = ''; voteDone(S, ctx); }
    else if (S.phase === 'tie' && S.tie.list[S.tie.i] === u) nextTie(S, ctx);
    else if ((S.phase === 'judge' || S.phase === 'future') && judges(S).includes(u) && S.judged[u] === undefined) { S.judged[u] = null; judgeDone(S, ctx); }
    else return 'İndi onu gözləmirik';
    return null;
  }
  // Who the game is standing still for
  function waitingFor(S) {
    if (S.phase === 'turn') return [S.queue[S.qi]];
    if (S.phase === 'vote') return waiting(S);
    if (S.phase === 'tie') return [S.tie.list[S.tie.i]];
    if (S.phase === 'judge' || S.phase === 'future') return judges(S).filter((u) => S.judged[u] === undefined);
    return [];
  }

  function advance(S, ctx) {
    switch (S.phase) {
      case 'setup': return startRound(S, ctx);
      case 'deal': case 'turn': return nextTurn(S, ctx);
      case 'talk': case 'out': return afterTalk(S, ctx);
      case 'prevote': return openVote(S, alive(S), false, ctx);
      case 'reveal': return afterReveal(S, ctx);
      case 'tie': return nextTie(S, ctx);
      case 'final': return startJudge(S, 'judge', ctx);
    }
  }
  function tick(S, ctx) {
    if (!S.endsAt || S.paused || ctx.now < S.endsAt) return false;
    advance(S, ctx);
    return true;
  }
  function resume(S, ctx) { S.endsAt = S.paused.left === null ? null : ctx.now + S.paused.left; S.paused = null; }

  const specials = makeSpecials({
    KINDS, T, alive, others, name, slot, draw, drop, note, say, needVote, shuffle, tally, revote, dismiss, ord,
  });

  // The host only runs the clock. Anything that would cut another player short needs that player to be offline.
  const HOST = {
    next: (S, a, ctx) => { if (!['setup', 'deal', 'talk'].includes(S.phase)) return 'İndi keçmək olmaz'; advance(S, ctx); return null; },
    pause: (S, a, ctx) => { if (!S.paused && S.phase !== 'end') S.paused = { left: S.endsAt ? Math.max(0, S.endsAt - ctx.now) : null }; return null; },
    resume: (S, a, ctx) => { if (S.paused) resume(S, ctx); return null; },
    more: (S) => { if (S.endsAt) S.endsAt += 30e3; return null; },
    skip: (S, a, ctx) => (ctx.offline.has(a.uid) ? skip(S, a.uid, ctx) : 'Oyunçu xətdədir'),
    kick: (S, a, ctx) => { if (!S.P[a.uid]) return 'Belə oyunçu yoxdur'; if (!ctx.offline.has(a.uid)) return 'Oyunçu xətdədir'; remove(S, a.uid, ctx); return null; },
    again: (S) => {
      if (S.phase !== 'end') return 'Oyun hələ bitməyib';
      const next = { ...lobby(), step: S.step + 1, order: S.order.filter((u) => !S.P[u].left), adult: S.adult, talk: S.talk };
      Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, next);
      return null;
    },
  };
  const PLAYER = {
    open: (S, u, a, ctx) => { if (S.phase !== 'turn' || S.queue[S.qi] !== u || S.speaking) return ''; openCard(S, ctx); return null; },
    done: (S, u, a, ctx) => {
      if (S.phase === 'turn' && S.queue[S.qi] === u && S.speaking) nextTurn(S, ctx);
      else if (S.phase === 'tie' && S.tie.list[S.tie.i] === u) nextTie(S, ctx);
      else if (S.phase === 'out' && S.out.uid === u) afterTalk(S, ctx);
      else if (S.phase === 'final' && S.P[u].alive) startJudge(S, 'judge', ctx);
      else return '';
      return null;
    },
    // "I am not playing a card": the window closes early once everyone says so
    pass: (S, u, a, ctx) => {
      if (!['prevote', 'reveal'].includes(S.phase) || !S.P[u].alive) return '';
      if (!S.passed.includes(u)) S.passed.push(u);
      if (alive(S).every((x) => S.passed.includes(x))) advance(S, ctx);
      return null;
    },
    vote: (S, u, a, ctx) => {
      if (S.phase !== 'vote' || S.vote.to[u] !== undefined) return '';
      if (!voteOptions(S, u).includes(a.to)) return 'Ona səs verə bilməzsən';
      S.vote.to[u] = a.to; voteDone(S, ctx);
      return null;
    },
    judge: (S, u, a, ctx) => {
      if (!['judge', 'future'].includes(S.phase) || !judges(S).includes(u) || S.judged[u] !== undefined) return '';
      S.judged[u] = a.yes === true; judgeDone(S, ctx);
      return null;
    },
    use: (S, u, a, ctx) => specials.use(S, u, a.id, a.args, ctx),
    show: (S, u, a, ctx) => { if (S.ask !== u) return ''; showSpecial(S, u, a.id, ctx); return null; },
    leave: (S, u, a, ctx) => { remove(S, u, ctx); return null; },
  };

  // Returns null when done, '' when quietly ignored (late or repeated tap), or the reason it was refused
  function act(S, u, a, ctx) {
    if (!a || typeof a.type !== 'string') return '';
    const own = (o) => Object.prototype.hasOwnProperty.call(o, a.type);
    if (S.phase === 'lobby') {
      if (u !== ctx.host) return '';
      if (a.type === 'set') { S.adult = !!a.adult; S.talk = a.talk === 120 ? 120 : 180; return null; }
      if (a.type === 'move') {
        const i = S.order.indexOf(a.uid), j = i + (a.by < 0 ? -1 : 1);
        if (i < 0 || j < 0 || j >= S.order.length) return '';
        [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; return null;
      }
      return '';
    }
    if (!S.P[u]) return '';
    const late = a.step !== undefined && a.step !== S.step;
    if (a.type !== 'leave' && a.type !== 'kick' && late) return '';
    if (S.paused && (a.type === 'leave' || a.type === 'kick')) resume(S, ctx);
    if (own(HOST)) return u === ctx.host ? HOST[a.type](S, a, ctx) : 'Bunu yalnız aparıcı edə bilər';
    if (!own(PLAYER) || (S.P[u].left && a.type !== 'leave')) return '';
    if (S.paused) return 'Fasilədir';
    return PLAYER[a.type](S, u, a, ctx);
  }

  // ---- What each phone may see ----
  function publicView(S) {
    if (S.phase === 'lobby') return S;
    const v = {
      phase: S.phase, step: S.step, round: S.round, kind: KINDS[S.round - 1] || null, order: S.order, seats: S.seats,
      disaster: S.disaster, half: S.half, bunker: S.bunker, threats: S.threats.slice(0, S.shown), endsAt: S.endsAt, paused: S.paused,
      log: S.log, flash: S.flash, waiting: waitingFor(S), willVote: S.round > 0 && needVote(S), fx: { immune: S.fx.immune, silent: S.fx.silent, mute: S.fx.mute },
      players: {},
    };
    S.order.forEach((u) => {
      const p = S.P[u], slots = {};
      Object.entries(p.slots).forEach(([k, s]) => { slots[k] = s.open ? { open: true, card: s.card } : { open: false }; });
      v.players[u] = {
        name: p.name, alive: p.alive, left: p.left, outRound: p.outRound, slots, extras: p.extras,
        sp: p.sp.filter((c) => c.used || c.shown).map((c) => ({ id: c.id, used: c.used })), hidden: p.sp.filter((c) => !c.used && !c.shown).length,
      };
    });
    if (S.phase === 'turn') { v.turn = S.queue[S.qi]; v.speaking = S.speaking; v.next = S.queue.slice(S.qi + 1).filter((u) => S.P[u].alive); v.ask = S.ask; }
    if (S.phase === 'deal') v.next = S.queue;
    if (S.phase === 'prevote' || S.phase === 'reveal') v.passed = S.passed;
    if (S.phase === 'vote') v.vote = { cands: S.vote.cands, re: S.vote.re, voted: Object.keys(S.vote.to) };
    if (S.phase === 'reveal') v.vote = { cands: S.vote.cands, re: S.vote.re, ...tally(S) };
    if (S.phase === 'tie') v.tie = S.tie;
    if (S.phase === 'out') v.out = S.out;
    if (S.phase === 'judge' || S.phase === 'future') v.judges = judges(S);
    if (S.phase === 'end') v.verdict = S.verdict;
    return v;
  }
  function handView(S, u) {
    const p = S.P && S.P[u];
    if (!p) return null;
    const slots = {};
    Object.entries(p.slots).forEach(([k, s]) => { slots[k] = s; });
    return {
      slots, extras: p.extras, notes: p.notes, voteOptions: voteOptions(S, u), voted: S.vote && S.phase === 'vote' ? S.vote.to[u] : undefined,
      judged: S.judged[u] !== undefined,
      sp: p.sp.map((c) => {
        const why = specials.why(S, u, c.id);
        return { id: c.id, used: c.used, shown: c.shown, why, steps: why ? [] : specials.options(S, u, c.id) };
      }),
    };
  }

  return { KINDS, MIN, MAX, T, lobby, syncLobby, start, act, tick, publicView, handView, note, tally, waitingFor, needVote, specials, ord };
})();
if (typeof module !== 'undefined') module.exports = BunkerLogic;
