// Team games: Pantomima (act it out) and Söz İzahı (explain it without saying it).
// Same engine: two teams, timed turns, the explainer rotates, first team to the target wins.
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const CONFIGS = {
    mime: {
      id: 'mime', title: 'Pantomima', emoji: '🤹', cls: 'mime-theme', skey: 'og_mime_v1',
      blurb: 'Sözü səssizcə, yalnız jestlərlə göstər. Komandan nə qədər çox söz tapsa, bir o qədər xal!',
      verb: 'göstərən', act: 'Göstər — danışmaq olmaz! 🤐',
      rules: ['Komandalara bölünün', 'Növbəli oyunçu sözü <strong>danışmadan</strong>, yalnız jest və mimika ilə göstərir.', 'Komanda yoldaşları tapmağa çalışır. Tapılan hər söz +1 xal.', 'Çətin sözü keçmək olar (ayardan asılı olaraq −1 xal).'],
      defaults: { seconds: 60, target: 20, skipPenalty: false, packs: ['animals', 'jobs', 'sports', 'objects'] },
    },
    alias: {
      id: 'alias', title: 'Söz İzahı', emoji: '💬', cls: 'alias-theme', skey: 'og_alias_v1',
      blurb: 'Sözü komandana izah et, amma özünü və qadağan olunmuş sözü demə! Vaxt azdır, tez ol.',
      verb: 'izah edən', act: 'İzah et — sözün özünü demək olmaz!',
      rules: ['Komandalara bölünün', 'Növbəli oyunçu sözü başqa sözlərlə izah edir. Sözün özünü, kökünü və qadağan sözü demək olmaz.', 'Komanda yoldaşları tapmağa çalışır. Tapılan hər söz +1 xal.', 'Keçilən söz −1 xal (ayarda söndürmək olar).'],
      defaults: { seconds: 60, target: 30, skipPenalty: true, taboo: true, packs: ['places', 'objects', 'food', 'jobs'] },
    },
  };

  function make(C) {
    let S = null;
    let timer = null;
    const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
    const load = () => { try { return { ...C.defaults, ...JSON.parse(localStorage.getItem(C.skey)) }; } catch (_) { return { ...C.defaults }; } };
    const save = () => localStorage.setItem(C.skey, JSON.stringify(S.settings));
    const cls = C.cls;
    const TEAM_STYLE = ['team-a', 'team-b'];
    const topbar = (title) => `<div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
      <button class="icon-btn" data-act="rules">?</button></div>`;
    const common = {
      exit: () => {
        const leave = () => { stopTimer(); S = null; App.home(); };
        if (!S || ['intro', 'setup', 'over'].includes(S.phase)) leave();
        else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
      },
      rules: () => rules(),
    };

    function start() {
      S = { phase: 'intro', settings: load() };
      render(`
        ${topbar(C.title)}
        <div class="stack grow">
          <div class="center" style="font-size:96px;line-height:1.1">${C.emoji}</div>
          <div><h1>${C.title}</h1><div class="muted" style="font-size:17px">${C.blurb}</div>
            <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><span class="pill">4–20 oyunçu</span><span class="pill">2 komanda</span><span class="pill">#Komanda</span></div></div>
          ${C.rules.map((d, i) => `<div class="rule"><div class="rule-n">${i + 1}</div><div class="rule-d" style="color:var(--text);font-size:15px">${d}</div></div>`).join('')}
          <button class="btn" data-act="go">Oyuna başla</button>
        </div>`, { ...common, go: players }, { cls });
    }

    function players() {
      S.phase = 'setup';
      App.ui.players({ title: C.title, recommended: 4, cls, warnText: 'Hər komandada ən azı 2 nəfər olsa, daha maraqlıdır',
        onBack: start, onHelp: rules, onNext: (list) => { S.names = list; split(); setup(); } });
    }
    function split() {
      const s = shuffle(S.names);
      const half = Math.ceil(s.length / 2);
      S.teams = [
        { name: 'Komanda 1', players: s.slice(0, half), score: 0, turn: 0 },
        { name: 'Komanda 2', players: s.slice(half), score: 0, turn: 0 },
      ];
    }

    function setup() {
      S.phase = 'setup';
      const st = S.settings;
      st.packs = st.packs.filter((id) => WORD_PACKS.some((p) => p.id === id));
      if (!st.packs.length) st.packs = [WORD_PACKS[0].id];
      render(`
        ${topbar(C.title)}
        <div class="stack grow">
          <div class="row" style="justify-content:space-between"><div class="section-title" style="margin:4px 0 0">Komandalar</div>
            <button class="link" data-act="mix">🔀 Qarışdır</button></div>
          <div class="row" style="align-items:stretch">
            ${S.teams.map((t, i) => `<div class="score-card ${TEAM_STYLE[i]}" style="text-align:left">
              <input type="text" value="${esc(t.name)}" data-team="${i}" maxlength="16" style="padding:8px 10px;font-weight:800;margin-bottom:8px" />
              ${t.players.map((n, j) => `<button class="chip-name" style="border:0;color:var(--text);font:inherit;margin:2px;cursor:pointer" data-act="move:${i}-${j}">${esc(n)} ⇄</button>`).join('')}
            </div>`).join('')}
          </div>
          <div class="muted center" style="font-size:13px">Oyunçunu digər komandaya keçirmək üçün adına toxun</div>
          <div class="section-title" style="margin:8px 0 0">Ayarlar</div>
          <div class="card" style="padding:0 14px">
            <button class="opt opt-btn" data-act="sec"><div class="grow opt-t">⏱️ Növbə vaxtı</div><strong>${st.seconds} san ›</strong></button>
            <button class="opt opt-btn" data-act="target"><div class="grow opt-t">🏁 Qələbə xalı</div><strong>${st.target} ›</strong></button>
            <div class="opt"><div class="grow"><div class="opt-t">⏭ Keçmək −1 xal</div></div><button class="switch ${st.skipPenalty ? 'on' : ''}" data-act="pen"></button></div>
            ${C.id === 'alias' ? `<div class="opt"><div class="grow"><div class="opt-t">🚫 Qadağan söz</div><div class="opt-d">Sözə yaxın bir söz də demək olmaz</div></div><button class="switch ${st.taboo ? 'on' : ''}" data-act="taboo"></button></div>` : ''}
          </div>
          <div class="row" style="justify-content:space-between"><div class="section-title" style="margin:8px 0 0">Söz paketləri</div><button class="link" data-act="all">Hamısını seç</button></div>
          <div class="packs">${WORD_PACKS.map((p) => `<button class="pack ${st.packs.includes(p.id) ? 'on' : ''}" data-act="pack:${p.id}">
            ${st.packs.includes(p.id) ? '<span class="tick">✓</span>' : ''}<span class="pack-e">${p.emoji}</span><span class="pack-n">${esc(p.name)}</span></button>`).join('')}</div>
          <button class="btn" data-act="go">Başla</button>
        </div>`, {
        ...common, exit: players,
        mix: () => { split(); setup(); },
        move: (arg) => {
          const [i, j] = arg.split('-').map(Number);
          if (S.teams[i].players.length <= 1) return App.toast('Komandada ən azı 1 nəfər olmalıdır');
          S.teams[1 - i].players.push(S.teams[i].players.splice(j, 1)[0]); setup();
        },
        sec: () => App.ui.numberSheet({ title: 'Növbə vaxtı', value: st.seconds / 15, min: 2, max: 12, unit: '× 15 saniyə', onConfirm: (v) => { st.seconds = v * 15; save(); setup(); } }),
        target: () => App.ui.numberSheet({ title: 'Qələbə xalı', value: st.target / 5, min: 1, max: 20, unit: '× 5 xal', onConfirm: (v) => { st.target = v * 5; save(); setup(); } }),
        pen: () => { st.skipPenalty = !st.skipPenalty; save(); setup(); },
        taboo: () => { st.taboo = !st.taboo; save(); setup(); },
        all: () => { st.packs = st.packs.length === WORD_PACKS.length ? [WORD_PACKS[0].id] : WORD_PACKS.map((p) => p.id); save(); setup(); },
        pack: (id) => { const i = st.packs.indexOf(id); if (i >= 0) { if (st.packs.length > 1) st.packs.splice(i, 1); } else st.packs.push(id); save(); setup(); },
        go: begin,
      }, { cls });
      document.querySelectorAll('[data-team]').forEach((inp) => inp.addEventListener('input', () => { S.teams[+inp.dataset.team].name = inp.value.trim() || `Komanda ${+inp.dataset.team + 1}`; }));
    }

    function begin() {
      if (S.teams.some((t) => !t.players.length)) return App.toast('Hər komandada ən azı 1 oyunçu olmalıdır');
      S.deck = shuffle(WORD_PACKS.filter((p) => S.settings.packs.includes(p.id)).flatMap((p) => p.words));
      S.teams.forEach((t) => { t.score = 0; t.turn = 0; });
      S.cur = Math.floor(Math.random() * 2);
      S.turns = 0;
      ready();
    }
    const nextWord = () => {
      if (!S.deck.length) S.deck = shuffle(WORD_PACKS.filter((p) => S.settings.packs.includes(p.id)).flatMap((p) => p.words));
      return S.deck.pop();
    };

    function scoreRow() {
      return `<div class="row" style="align-items:stretch">${S.teams.map((t, i) => `<div class="score-card ${TEAM_STYLE[i]}" ${i === S.cur ? 'style="outline:2px solid var(--tc)"' : ''}>
        <div class="muted" style="font-size:13px">${esc(t.name)}</div><div class="sc">${t.score}</div></div>`).join('')}</div>`;
    }

    function ready() {
      S.phase = 'ready';
      const t = S.teams[S.cur];
      const who = t.players[t.turn % t.players.length];
      render(`
        ${topbar(C.title)}
        <div class="stack grow">
          ${scoreRow()}
          <div class="pass">
            <div class="muted">${esc(t.name)} · ${C.verb}:</div>
            ${avatar(who, 'big-avatar')}<div class="who">${esc(who)}</div>
            <div class="muted">${S.settings.seconds} saniyə · məqsəd ${S.settings.target} xal</div>
          </div>
          <button class="btn" data-act="go">Hazıram! ▶</button>
        </div>`, { ...common, go: () => play(who) }, { cls });
    }

    function play(who) {
      S.phase = 'play';
      let left = S.settings.seconds;
      const results = [];
      let word = nextWord();
      const draw = () => {
        render(`
          <div class="stack grow" style="padding-top:8px">
            <div class="row"><div class="grow muted">${esc(who)} · ${C.act}</div><div class="timer" id="t" style="font-size:44px;margin:0">${left}</div></div>
            <div class="grow"></div>
            <div class="card" style="padding:28px 16px">
              <div class="word-big">${esc(word.w)}</div>
              ${C.id === 'alias' && S.settings.taboo && word.s ? `<div class="center" style="margin-top:12px;color:var(--red);font-weight:700">🚫 ${esc(word.s)}</div>` : ''}
            </div>
            <div class="center muted">Tapılan: <strong style="color:var(--text)">${results.filter((r) => r.ok).length}</strong> · Keçilən: ${results.filter((r) => !r.ok).length}</div>
            <div class="grow"></div>
            <div class="swipe-btns"><button class="btn secondary" data-act="skip">⏭ Keç</button><button class="btn" data-act="ok" style="background:var(--green)">✅ Tapdılar</button></div>
          </div>`, {
          ok: () => { results.push({ w: word.w, ok: true }); vibrate(25); word = nextWord(); draw(); },
          skip: () => { results.push({ w: word.w, ok: false }); vibrate(10); word = nextWord(); draw(); },
        }, { cls });
      };
      draw();
      stopTimer();
      timer = setInterval(() => {
        left--;
        const t = document.getElementById('t');
        if (t) { t.textContent = left; if (left <= 5) t.style.color = 'var(--red)'; }
        if (left <= 5 && left > 0) vibrate(15);
        if (left <= 0) {
          stopTimer(); vibrate([300, 100, 300]);
          results.push({ w: word.w, ok: false, last: true }); // the word on screen when time ran out — can be marked as found
          review(results);
        }
      }, 1000);
    }

    // Let the team fix mistakes before the points are added
    function review(results) {
      S.phase = 'review';
      const pts = () => results.reduce((s, r) => s + (r.ok ? 1 : (S.settings.skipPenalty && !r.last ? -1 : 0)), 0);
      const draw = () => render(`
        ${topbar('Vaxt bitdi! ⏰')}
        <div class="stack grow">
          <div class="center muted">Səhv varsa, sözə toxunub düzəldin</div>
          <div class="stack" style="gap:8px">${results.map((r, i) => `<button class="player-row" style="border:0;color:var(--text);font:inherit;cursor:pointer;width:100%" data-act="flip:${i}">
            <span class="pname" style="text-align:left">${esc(r.w)}${r.last ? ' <span class="muted">(son söz)</span>' : ''}</span><span>${r.ok ? '✅' : r.last ? '—' : '⏭'}</span></button>`).join('')}</div>
          <div class="banner" style="background:var(--card2)"><h2>${pts() >= 0 ? '+' : ''}${pts()} xal</h2><div class="muted">${esc(S.teams[S.cur].name)}</div></div>
          <button class="btn" data-act="go">Təsdiqlə</button>
        </div>`, {
        ...common,
        flip: (i) => { results[+i].ok = !results[+i].ok; draw(); },
        go: () => {
          const t = S.teams[S.cur];
          t.score += pts(); t.turn++; S.turns++;
          // A round ends after both teams played; then check the target
          if (S.turns % 2 === 0 && S.teams.some((x) => x.score >= S.settings.target)) return over();
          S.cur = 1 - S.cur;
          ready();
        },
      }, { cls });
      draw();
    }

    function over() {
      S.phase = 'over';
      const [a, b] = S.teams;
      const tie = a.score === b.score;
      const win = a.score > b.score ? a : b;
      render(`
        <div class="stack grow" style="padding-top:10px">
          <div class="banner" style="background:linear-gradient(135deg,#b45309,#facc15)"><div class="emoji">${tie ? '🤝' : '🏆'}</div>
            <h2>${tie ? 'Heç-heçə!' : `${esc(win.name)} qalib gəldi!`}</h2>
            ${tie ? '' : `<p>${win.players.map(esc).join(', ')}</p>`}</div>
          ${scoreRow()}
          <div class="grow"></div>
          ${tie ? '<button class="btn" data-act="more">Bir dövrə də</button>' : ''}
          <button class="btn ${tie ? 'secondary' : ''}" data-act="again">Yenidən oyna</button>
          <button class="btn secondary" data-act="home">Başqa oyun kəşf et</button>
        </div>`, {
        ...common,
        more: () => { S.settings.target = Math.max(a.score, b.score) + 1; S.cur = 1 - S.cur; ready(); },
        again: () => { S.settings = load(); setup(); },
        home: () => { S = null; App.home(); },
      }, { cls });
    }

    function rules() {
      sheet(`<h2>${C.title} ${C.emoji}</h2>
        ${C.rules.map((r) => `<p>• ${r}</p>`).join('')}
        <p>• Növbə komandalar arasında dəyişir, hər komandada ${C.verb} növbə ilə dəyişir.</p>
        <p>• Vaxt bitəndə ekranda qalan sözü komanda tapıbsa, onu da ✅ işarələyə bilərsiniz.</p>
        <p>• Dövrə sonunda kimsə qələbə xalına çatıbsa, ən çox xalı olan komanda qalib gəlir.</p>
        <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
    }

    return { start };
  }

  Object.values(CONFIGS).forEach((C) => App.register(C.id, make(C)));
})();
