// Bunker: the 47 special cards. Pure rules; `H` gives access to the helpers in bunker-logic.js.
// when: 'turn' own turn · 'pre' window before a vote · 'post' window after the votes are shown · 'out' when voted out
// steps(S, me): what the player must choose, one list per step. check(S, me): a reason the card cannot be used now.
const BunkerSpecials = (H) => {
  const { KINDS, alive, others, name, slot, draw, drop, note, say, needVote, shuffle, tally } = H;
  const NEGATIVE = [16, 17, 18, 20, 34, 35, 57]; // Bunker cards that are a problem rather than a help
  const player = (list, label = 'Oyunçu seç') => ({ t: 'player', list, label });
  const none = () => [];
  const has = (S, u, k) => !!slot(S, u, k).card;
  const unused = (S, u) => S.P[u].sp.filter((c) => !c.used);
  const ring = (S) => S.order.filter((u) => S.P[u].alive);

  // Cards change hands; whether a place on the table is face up stays with the person sitting there
  const swap = (k) => ({
    when: 'turn', from: KINDS.indexOf(k) + 1,
    check: (S, me) => (has(S, me, k) ? null : `Səndə ${k} kartı yoxdur`),
    steps: (S, me) => [player(others(S, me).filter((u) => has(S, u, k)), 'Kiminlə dəyişirsən?')],
    run: (S, me, [u]) => { const a = slot(S, me, k), b = slot(S, u, k); [a.card, b.card] = [b.card, a.card]; },
  });
  const renew = (k) => ({
    when: 'turn', from: KINDS.indexOf(k) + 1, steps: none,
    check: (S, me) => (has(S, me, k) ? null : `Səndə ${k} kartı yoxdur`),
    run: (S, me, _, ctx) => { const s = slot(S, me, k), c = draw(S, k, ctx); drop(S, s.card); s.card = c; s.open = true; },
  });
  const pass = (k, dir) => ({
    when: 'turn', from: KINDS.indexOf(k) + 1, steps: none,
    run: (S) => {
      const r = ring(S), cards = r.map((u) => slot(S, u, k).card);
      r.forEach((u, i) => { slot(S, r[(i + dir + r.length) % r.length], k).card = cards[i]; });
    },
  });
  const extra = (k) => ({
    when: 'turn', steps: (S, me) => [player(others(S, me))],
    run: (S, me, [u], ctx) => { const c = draw(S, k, ctx); if (c) S.P[u].extras.push(c); return [c]; },
  });
  const mark = (when, key, self) => ({
    when, steps: self ? none : (S, me) => [player(others(S, me))],
    run: (S, me, [u]) => { S.fx[key].push(self ? me : u); },
  });

  const CARDS = {
    1: swap('Peşə'), 2: swap('Sağlamlıq'), 3: swap('Baqaj'), 4: swap('Hobbi'),
    5: swap('Fobiya'), 6: swap('Biologiya'), 7: swap('Fakt'), 8: swap('Xarakter'),
    9: renew('Peşə'), 10: renew('Sağlamlıq'), 11: renew('Baqaj'), 12: renew('Hobbi'),
    13: pass('Baqaj', 1), 14: pass('Sağlamlıq', -1),
    15: {
      when: 'turn', from: 3,
      steps: (S) => [player(alive(S).filter((u) => has(S, u, 'Sağlamlıq') && !slot(S, u, 'Sağlamlıq').card.healed), 'Kimi sağaldırsan?')],
      run: (S, me, [u]) => { const s = slot(S, u, 'Sağlamlıq'); drop(S, s.card); s.card = { k: 'Sağlamlıq', healed: true }; },
    },
    16: mark('pre', 'immune', true), 17: mark('pre', 'double', true), 18: mark('pre', 'cancel'),
    19: { when: 'post', steps: none, run: (S, me, _, ctx) => { H.revote(S, ctx); } },
    20: {
      when: 'out',
      check: (S) => (alive(S).length > 1 ? null : 'Bunkerdə heç kim qalmaz'),
      steps: (S) => [player(alive(S), 'Kimi özünlə aparırsan?')],
      run: (S, me, [u], ctx) => { H.dismiss(S, u); S.out.also.push(u); S.endsAt = Math.max(S.endsAt || 0, ctx.now) + H.T.last; },
    },
    21: {
      when: 'turn',
      steps: (S, me) => [player(others(S, me).filter((u) => unused(S, u).some((c) => !c.shown)))],
      run: (S, me, [u]) => {
        const left = unused(S, u).filter((c) => !c.shown);
        if (left.length === 1) { left[0].shown = true; return [{ k: 'Xüsusi', id: left[0].id }]; }
        S.ask = u;
      },
    },
    22: {
      when: 'turn', steps: (S, me) => [player(others(S, me).filter((u) => unused(S, u).length))],
      run: (S, me, [u]) => note(S, me, `${name(S, u)}: Xüsusi kartları`, unused(S, u).map((c) => ({ k: 'Xüsusi', id: c.id }))),
    },
    23: {
      when: 'turn', steps: (S) => [{ t: 'bunker', list: S.bunker, label: 'Hansı kart dəyişsin?' }],
      run: (S, me, [id], ctx) => { const c = draw(S, 'Bunker', ctx); S.bunker[S.bunker.indexOf(id)] = c.id; drop(S, { k: 'Bunker', id }); return [c]; },
    },
    24: { when: 'turn', steps: none, run: (S, me, _, ctx) => { const c = draw(S, 'Bunker', ctx); S.bunker.push(c.id); return [c]; } },
    25: { when: 'turn', steps: none, check: (S) => (S.seats < alive(S).length ? null : 'Onsuz da hamıya yer var'), run: (S) => { S.seats++; } },
    26: {
      when: 'turn', from: 5, steps: none,
      check: (S, me) => (has(S, me, 'Fobiya') || S.P[me].extras.some((c) => c.k === 'Fobiya') ? null : 'Səndə Fobiya kartı yoxdur'),
      run: (S, me) => {
        const s = slot(S, me, 'Fobiya'), p = S.P[me];
        drop(S, s.card); s.card = null;
        p.extras.filter((c) => c.k === 'Fobiya').forEach((c) => drop(S, c));
        p.extras = p.extras.filter((c) => c.k !== 'Fobiya');
      },
    },
    27: extra('Fakt'), 28: extra('Fobiya'),
    29: {
      when: 'turn', from: 2, steps: none, check: (S, me) => (has(S, me, 'Biologiya') ? null : 'Səndə Biologiya kartı yoxdur'),
      run: (S, me) => { const c = slot(S, me, 'Biologiya').card; c.plus = (c.plus || 0) - 15; },
    },
    30: {
      when: 'turn', steps: (S) => [player(S.order.filter((u) => !S.P[u].alive && !S.P[u].left), 'Kimi qaytarırsan?')],
      run: (S, me, [u], ctx) => {
        const p = S.P[u];
        p.alive = true; p.outRound = null;
        KINDS.slice(0, S.round).forEach((k, i) => {
          if (!p.slots[k]) p.slots[k] = { open: i + 1 < S.round, card: draw(S, k, ctx) };
        });
        if (!S.queue.includes(u)) S.queue.push(u);
      },
    },
    31: {
      when: 'post', check: (S, me) => (tally(S).sum[me] > 0 ? null : 'Sənə səs verilməyib'),
      steps: (S, me) => [player(S.vote.cands.filter((u) => u !== me), 'Səslər kimə keçsin?')],
      run: (S, me, [u]) => { S.fx.moved = { from: me, to: u }; },
    },
    32: {
      when: 'turn', from: 6, steps: (S, me) => [player(others(S, me).filter((u) => has(S, u, 'Baqaj')))],
      run: (S, me, [u]) => {
        const mine = slot(S, me, 'Baqaj'), c = slot(S, u, 'Baqaj').card;
        slot(S, u, 'Baqaj').card = null;
        if (mine.card) S.P[me].extras.push(c); else mine.card = c;
        return [c];
      },
    },
    33: {
      when: 'turn', steps: (S) => [player(S.queue.slice(S.qi + 1).filter((u) => S.P[u].alive && !S.fx.silent.includes(u)), 'Kim danışmasın?')],
      run: (S, me, [u]) => { S.fx.silent.push(u); },
    },
    34: {
      when: 'turn', steps: none, check: (S, me) => (has(S, me, 'Peşə') ? null : 'Səndə Peşə kartı yoxdur'),
      run: (S, me) => { const c = slot(S, me, 'Peşə').card; c.plus = (c.plus || 0) + 10; },
    },
    35: {
      when: 'turn', from: 4, steps: none,
      run: (S, me, _, ctx) => {
        const r = ring(S), cards = shuffle(r.map((u) => slot(S, u, 'Hobbi').card), ctx.rnd);
        r.forEach((u, i) => { slot(S, u, 'Hobbi').card = cards[i]; });
      },
    },
    36: { when: 'turn', steps: none, run: (S) => { S.half = true; } },
    37: { when: 'turn', steps: none, run: (S, me) => note(S, me, 'Növbəti təhlükə', [{ k: 'Təhlükə', id: S.threats[S.shown] }]) },
    38: mark('pre', 'mute'),
    39: {
      when: 'turn', steps: (S, me) => [player(others(S, me).filter((u) => KINDS.some((k) => slot(S, u, k).open && slot(S, me, k).open)))],
      run: (S, me, [u]) => {
        KINDS.forEach((k) => { const a = slot(S, me, k), b = slot(S, u, k); if (a.open && b.open) [a.card, b.card] = [b.card, a.card]; });
        [S.P[me].extras, S.P[u].extras] = [S.P[u].extras, S.P[me].extras];
      },
    },
    40: {
      when: 'turn',
      steps: (S, me) => {
        const by = {};
        others(S, me).forEach((u) => { const l = KINDS.filter((k) => slot(S, u, k).open && has(S, u, k)); if (l.length) by[u] = l; });
        return [player(Object.keys(by)), { t: 'kind', by, label: 'Hansı kartı unudulsun?' }];
      },
      run: (S, me, [u, k]) => { slot(S, u, k).open = false; },
    },
    41: { when: 'pre', steps: (S, me) => [player(others(S, me), 'Kiminlə ittifaq?')], run: (S, me, [u]) => { S.fx.allies.push([me, u]); } },
    42: {
      when: 'turn', check: (S) => (needVote(S) ? null : 'Bu raundda səsvermə yoxdur'),
      steps: (S, me) => [player(others(S, me).filter((u) => unused(S, u).length), 'Kimi şantaj edirsən?'),
        { t: 'player', list: alive(S), not: true, label: 'Kimə səs verməlidir?' }],
      run: (S, me, [u, to], ctx) => {
        const l = unused(S, u), c = l[Math.floor(ctx.rnd() * l.length)];
        S.threat = { by: me, who: u, to, id: c.id };
        note(S, me, `${name(S, u)}: Xüsusi kartı`, [{ k: 'Xüsusi', id: c.id }]);
        note(S, u, `Səni şantaj edirlər: səsini ${name(S, to)} adına ver, yoxsa bu kartın hamıya açılacaq`, [{ k: 'Xüsusi', id: c.id }]);
      },
      hide: true,
    },
    43: {
      when: 'turn', steps: (S) => [{ t: 'bunker', list: S.bunker.filter((id) => NEGATIVE.includes(id)), label: 'Hansı problem yox olsun?' }],
      run: (S, me, [id]) => { S.bunker.splice(S.bunker.indexOf(id), 1); drop(S, { k: 'Bunker', id }); },
    },
    44: {
      when: 'post', steps: none,
      check: (S, me) => { const t = tally(S).tied; return t.length > 1 && t.includes(me) ? null : 'Yalnız səslərin bərabər olanda'; },
      run: (S, me) => { S.fx.chosen.push(me); },
    },
    45: { when: 'turn', steps: none, check: (S) => (S.seats > 1 ? null : 'Bunkerdə cəmi 1 yer qalıb'), run: (S) => { S.seats--; } },
    46: { when: 'turn', steps: (S, me) => [player(others(S, me), 'Kim cavab versin?')], run: () => {} },
    47: {
      when: 'pre', steps: (S) => [player(alive(S), 'Birinci oyunçu'), { t: 'player', list: alive(S), not: true, label: 'İkinci oyunçu' }],
      run: (S, me, [a, b]) => { S.fx.pairs.push([a, b]); },
    },
  };

  const WAIT = { turn: 'Yalnız öz növbəndə', pre: 'Səsvermədən əvvəl açılır', post: 'Səslər açılandan sonra', out: 'Yalnız səni qovanda' };

  function options(S, me, id) { return CARDS[id].steps(S, me); }

  // null when the card can be played right now, otherwise the reason it cannot
  function why(S, me, id) {
    const c = CARDS[id], p = S.P[me], mine = p && p.sp.find((x) => x.id === id);
    if (!mine) return 'Bu kart səndə deyil';
    if (mine.used) return 'İşlənib';
    if (p.left) return 'Oyundan çıxmısan';
    if (!p.alive && c.when !== 'out') return 'Qovulmusan';
    if (S.round < 2) return '1-ci raundda olmaz';
    if (c.from > S.round) return `${c.from}-${H.ord(c.from)} raunddan işlənir`;
    if (p.spRound === S.round) return 'Bu raundda artıq kart işlətmisən';
    const now = c.when === 'turn' ? S.phase === 'turn' && S.queue[S.qi] === me
      : c.when === 'pre' ? S.phase === 'prevote'
        : c.when === 'post' ? S.phase === 'reveal'
          : S.phase === 'out' && S.out.uid === me;
    if (!now) return WAIT[c.when];
    const no = c.check && c.check(S, me);
    if (no) return no;
    const first = options(S, me, id)[0];
    return first && !first.list.length ? 'Uyğun seçim yoxdur' : null;
  }

  function use(S, me, id, args, ctx) {
    const no = CARDS[id] ? why(S, me, id) : 'Belə kart yoxdur';
    if (no) return no;
    const steps = options(S, me, id), a = Array.isArray(args) ? args : [];
    const ok = steps.every((s, i) => (s.by ? s.by[a[0]] || [] : s.list).includes(a[i]) && !(s.not && a[i] === a[0]));
    if (!ok) return 'Bu seçim artıq mümkün deyil';
    S.P[me].sp.find((x) => x.id === id).used = true;
    S.P[me].spRound = S.round;
    // Said before it runs, so the log reads "card, then what it caused"
    const who = CARDS[id].hide ? [a[0]] : a.filter((x, i) => steps[i] && steps[i].t === 'player');
    say(S, '🃏', `${name(S, me)} kart işlətdi${who.length ? ' → ' + who.map((u) => name(S, u)).join(', ') : ''}`, [{ k: 'Xüsusi', id }], true);
    const got = CARDS[id].run(S, me, a, ctx);
    if (Array.isArray(got) && got[0]) S.flash.cards.push(...got.filter(Boolean));
    return null;
  }

  return { CARDS, NEGATIVE, why, options, use };
};
if (typeof module !== 'undefined') module.exports = BunkerSpecials;
