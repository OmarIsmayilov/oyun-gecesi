// Saxta Rəssam — everyone draws the secret word on one shared canvas, one stroke each.
// The fake artist only knows the category and has to blend in.
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const SKEY = 'og_artist_v1';
  const DEFAULTS = { packs: ['objects', 'animals', 'food'], rounds: 2, fakes: 1 };
  const loadSettings = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return { ...DEFAULTS }; } };
  const saveSettings = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));
  const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316', '#84cc16', '#06b6d4', '#e11d48', '#6366f1'];

  let S = null;
  const cls = 'art-theme';
  const topbar = (title) => `<div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
    <button class="icon-btn" data-act="rules">?</button></div>`;
  const common = {
    exit: () => {
      const leave = () => { S = null; App.home(); };
      if (!S || ['intro', 'setup', 'over'].includes(S.phase)) leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  function start() {
    S = { phase: 'intro', settings: loadSettings(), scores: {} };
    render(`
      ${topbar('Saxta Rəssam')}
      <div class="stack grow">
        <div class="center" style="font-size:96px;line-height:1.1">🎨</div>
        <div><h1>Saxta Rəssam</h1>
          <div class="muted" style="font-size:17px">Hamı eyni şəkli çəkir — biri isə nə çəkdiyini bilmir. Telefonda birlikdə rəsm çəkin və saxtakarı tapın.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><span class="pill">4–12 oyunçu</span><span class="pill">10 dəq</span><span class="pill">#Rəsm</span></div>
        </div>
        ${[['Sözə bax', 'Hamı gizli sözü görür. Saxta rəssam yalnız kateqoriyanı görür.'],
          ['Bir xətt çək', 'Telefon növbə ilə ötürülür. Hər kəs barmağını qaldırmadan yalnız bir xətt çəkir.'],
          ['Səs ver', 'Dövrələr bitəndə saxta rəssamı birlikdə seçin.'],
          ['Son şans', 'Saxta rəssam tutulsa, sözü təxmin edə bilər. Düz tapsa, yenə qalib odur.']]
          .map(([t, d], i) => `<div class="rule"><div class="rule-n">${i + 1}</div><div><strong>${t}</strong><div class="rule-d">${d}</div></div></div>`).join('')}
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>`, { ...common, go: players }, { cls });
  }

  function players() {
    S.phase = 'setup';
    App.ui.players({ title: 'Saxta Rəssam', recommended: 4, cls, warnText: 'Bu oyun 4 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: start, onHelp: rules, onNext: (list) => { S.names = list; setup(); } });
  }

  function setup() {
    S.phase = 'setup';
    const st = S.settings;
    st.packs = st.packs.filter((id) => WORD_PACKS.some((p) => p.id === id));
    if (!st.packs.length) st.packs = ['objects'];
    const n = S.names.length;
    const maxF = Math.max(1, Math.floor((n - 1) / 4));
    st.fakes = Math.min(st.fakes, maxF);
    render(`
      ${topbar('Saxta Rəssam')}
      <div class="stack grow">
        <div class="section-title" style="margin:4px 0 0">Ayarlar · ${n} oyunçu</div>
        <div class="card" style="padding:0 14px">
          <button class="opt opt-btn" data-act="rounds"><div class="grow opt-t">🔁 Dövrə sayı</div><strong>${st.rounds} ›</strong></button>
          <button class="opt opt-btn" data-act="fakes"><div class="grow"><div class="opt-t">🎭 Saxta rəssam sayı</div><div class="opt-d">Ən çox ${maxF}</div></div><strong>${st.fakes} ›</strong></button>
        </div>
        <div class="row" style="justify-content:space-between"><div class="section-title" style="margin:8px 0 0">Söz paketləri</div>
          <button class="link" data-act="all">Hamısını seç</button></div>
        <div class="packs">${WORD_PACKS.map((p) => `<button class="pack ${st.packs.includes(p.id) ? 'on' : ''}" data-act="pack:${p.id}">
          ${st.packs.includes(p.id) ? '<span class="tick">✓</span>' : ''}<span class="pack-e">${p.emoji}</span><span class="pack-n">${esc(p.name)}</span></button>`).join('')}</div>
        <button class="btn" data-act="go">Kartları payla</button>
      </div>`, {
      ...common, exit: players,
      rounds: () => App.ui.numberSheet({ title: 'Dövrə sayı', value: st.rounds, min: 1, max: 4, onConfirm: (v) => { st.rounds = v; saveSettings(); setup(); } }),
      fakes: () => App.ui.numberSheet({ title: 'Saxta rəssam sayı', value: st.fakes, min: 1, max: maxF, onConfirm: (v) => { st.fakes = v; saveSettings(); setup(); } }),
      all: () => { st.packs = st.packs.length === WORD_PACKS.length ? ['objects'] : WORD_PACKS.map((p) => p.id); saveSettings(); setup(); },
      pack: (id) => {
        const i = st.packs.indexOf(id);
        if (i >= 0) { if (st.packs.length > 1) st.packs.splice(i, 1); } else st.packs.push(id);
        saveSettings(); setup();
      },
      go: deal,
    }, { cls });
  }

  function deal() {
    const st = S.settings;
    const packId = st.packs[Math.floor(Math.random() * st.packs.length)];
    const pack = WORD_PACKS.find((p) => p.id === packId);
    S.pack = pack;
    S.word = pack.words[Math.floor(Math.random() * pack.words.length)].w;
    const n = S.names.length;
    const fakes = new Set(shuffle([...Array(n).keys()]).slice(0, st.fakes));
    const colors = shuffle(COLORS);
    S.players = S.names.map((name, i) => ({ name, fake: fakes.has(i), color: colors[i % colors.length] }));
    // Drawing order: a fake artist never starts
    let order = shuffle(S.players);
    while (order[0].fake && order.some((p) => !p.fake)) order = shuffle(S.players);
    S.order = order;
    S.strokes = [];
    S.turn = 0;
    S.idx = 0;
    S.phase = 'reveal';
    card();
  }

  function card() {
    const p = S.players[S.idx];
    const last = S.idx === S.players.length - 1;
    const under = p.fake
      ? `<div class="center"><div style="font-size:56px">🎭</div><div class="rname">Saxta rəssamsan</div>
          <div class="rdesc">Kateqoriya: <strong>${S.pack.emoji} ${esc(S.pack.name)}</strong><br>Sözü bilmirsən. Başqalarının xəttinə baxıb uyğunlaş!</div></div>`
      : `<div class="center"><div class="rdesc">${S.pack.emoji} ${esc(S.pack.name)}</div><div class="rname">${esc(S.word)}</div>
          <div class="rdesc">Bunu çək, amma saxta rəssam asanlıqla tapmasın.</div></div>`;
    render(`
      ${topbar('Kartlar')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(p.name, under, p.fake ? 'linear-gradient(135deg,#111827,#4b5563)' : 'linear-gradient(135deg,#86198f,#e879f9)')}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${last ? 'Rəsmə başla' : 'Növbətiyə ver'}</button>
      </div>`, { ...common, next: () => { if (last) { S.phase = 'draw'; drawTurn(); } else { S.idx++; card(); } } }, { cls });
    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  // ---------- Canvas ----------
  function paint(canvas, upto = S.strokes.length) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    S.strokes.slice(0, upto).forEach((s) => {
      ctx.strokeStyle = s.color; ctx.lineWidth = Math.max(3, w * 0.012);
      ctx.beginPath();
      s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h)));
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0] * w + 0.1, s.pts[0][1] * h);
      ctx.stroke();
    });
  }
  function sizeCanvas(canvas) {
    const r = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  }
  const canvasHtml = `<canvas id="cv" style="width:100%;aspect-ratio:1/1;max-height:58vh;border-radius:18px;background:#fff;touch-action:none;display:block"></canvas>`;

  function drawTurn() {
    const total = S.order.length * S.settings.rounds;
    if (S.turn >= total) return vote();
    const p = S.order[S.turn % S.order.length];
    const round = Math.floor(S.turn / S.order.length) + 1;
    render(`
      ${topbar(`Dövrə ${round}/${S.settings.rounds}`)}
      <div class="pass"><div class="muted">Telefonu ver:</div>${avatar(p.name, 'big-avatar')}<div class="who">${esc(p.name)}</div>
        <div class="row" style="justify-content:center"><span style="width:22px;height:22px;border-radius:50%;background:${p.color};display:inline-block"></span><span class="muted">sənin rəngin</span></div></div>
      <button class="btn" data-act="go">Mən ${esc(p.name)}-am — çəkirəm</button>`, { ...common, go: () => canvasTurn(p) }, { cls });
  }

  function canvasTurn(p) {
    let current = null;
    render(`
      ${topbar(p.name)}
      <div class="stack grow">
        <div class="center muted">Barmağını qaldırmadan <strong style="color:${p.color}">bir xətt</strong> çək</div>
        ${canvasHtml}
        <div class="row"><button class="btn secondary" data-act="undo" id="undo" disabled>↺ Yenidən</button><button class="btn" data-act="ok" id="ok" disabled>Hazırdır</button></div>
      </div>`, {
      ...common,
      undo: () => { if (current) { S.strokes.pop(); current = null; paint(cv); toggle(); } },
      ok: () => { if (current) { S.turn++; drawTurn(); } },
    }, { cls });
    const cv = document.getElementById('cv');
    sizeCanvas(cv); paint(cv);
    const toggle = () => { document.getElementById('undo').disabled = !current; document.getElementById('ok').disabled = !current; };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
    let drawing = false;
    cv.addEventListener('pointerdown', (e) => {
      if (current) return; // one stroke per turn
      drawing = true; cv.setPointerCapture(e.pointerId);
      current = { color: p.color, pts: [pos(e)], by: p.name };
      S.strokes.push(current); paint(cv);
    });
    cv.addEventListener('pointermove', (e) => { if (!drawing) return; current.pts.push(pos(e)); paint(cv); });
    const end = () => { if (!drawing) return; drawing = false; vibrate(20); toggle(); };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
  }

  // ---------- Vote & reveal ----------
  function vote() {
    S.phase = 'vote';
    let sel = null;
    const draw = () => {
      render(`
        ${topbar('Səsvermə')}
        <div class="stack grow">
          ${canvasHtml}
          <div class="center"><h2>Saxta rəssam kimdir? 🗳️</h2><div class="muted">Birlikdə müzakirə edin və seçin</div></div>
          <div class="targets">${S.players.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">
            <div class="avatar" style="background:${q.color}">${esc(q.name[0].toUpperCase())}</div><span class="tname">${esc(q.name)}</span></button>`).join('')}</div>
          <button class="btn" data-act="ok" ${sel ? '' : 'disabled'}>Açıqla</button>
        </div>`, {
        ...common,
        pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
        ok: () => {
          const p = S.players.find((q) => q.name === sel);
          App.ui.suspense(`${p.name} saxta rəssamdır`, () => (p.fake ? lastChance(p) : over(false, `${p.name} əsl rəssam idi!`)));
        },
      }, { cls });
      const cv = document.getElementById('cv'); sizeCanvas(cv); paint(cv);
    };
    draw();
  }

  function lastChance(p) {
    render(`
      ${topbar('Son şans')}
      <div class="stack grow">
        <div class="banner" style="background:linear-gradient(135deg,#86198f,#e879f9)"><div class="emoji">🎭</div><h2>${esc(p.name)} tutuldu!</h2>
          <p>İndi sözü yüksək səslə təxmin etsin. Kateqoriya: <strong>${esc(S.pack.name)}</strong></p></div>
        <div class="grow"></div>
        <button class="btn secondary" data-act="show">Sözü göstər</button>
        <div id="w"></div>
      </div>`, {
      ...common,
      show: (_, __, btn) => {
        btn.remove();
        const w = document.getElementById('w');
        w.innerHTML = `<div class="card center" style="margin-bottom:12px"><div class="muted">Söz</div><div class="word-big">${esc(S.word)}</div></div>
          <div class="stack" style="gap:8px"><button class="btn" id="y">✅ Düz tapdı</button><button class="btn secondary" id="n">❌ Tapa bilmədi</button></div>`;
        w.querySelector('#y').onclick = () => over(false, 'Saxta rəssam tutuldu, amma sözü tapdı!');
        w.querySelector('#n').onclick = () => over(true, 'Saxta rəssam tutuldu və sözü tapa bilmədi!');
      },
    }, { cls });
  }

  function over(artistsWin, why) {
    S.phase = 'over';
    S.players.forEach((p) => {
      const pts = artistsWin ? (p.fake ? 0 : 1) : (p.fake ? 2 : 0);
      S.scores[p.name] = (S.scores[p.name] || 0) + pts;
    });
    const fakes = S.players.filter((p) => p.fake);
    const board = Object.entries(S.scores).sort((a, b) => b[1] - a[1]);
    render(`
      <div class="stack grow" style="padding-top:10px">
        <div class="banner" style="background:${artistsWin ? 'linear-gradient(135deg,#065f46,#22c55e)' : 'linear-gradient(135deg,#111827,#4b5563)'}">
          <div class="emoji">${artistsWin ? '🏆' : '🎭'}</div><h2>${artistsWin ? 'Rəssamlar qalib gəldi!' : 'Saxta rəssam qalib gəldi!'}</h2><p>${esc(why)}</p></div>
        ${canvasHtml}
        <div class="card center"><div class="muted">Söz</div><div class="word-big">${esc(S.word)}</div>
          <div class="muted">Saxta: <strong style="color:var(--text)">${fakes.map((p) => esc(p.name)).join(', ')}</strong></div></div>
        <div class="card"><strong>Xallar</strong><div class="stack" style="gap:8px;margin-top:10px">
          ${board.map(([n, s], i) => `<div class="player-row" style="background:var(--card2)">${i === 0 ? '👑' : ''}${avatar(n)}<span class="pname">${esc(n)}</span><strong>${s}</strong></div>`).join('')}
        </div></div>
        <button class="btn" data-act="again">Növbəti raund</button>
        <button class="btn secondary" data-act="home">Başqa oyun kəşf et</button>
      </div>`, { ...common, again: deal, home: () => { S = null; App.home(); } }, { cls });
    const cv = document.getElementById('cv'); sizeCanvas(cv); paint(cv);
  }

  function rules() {
    sheet(`<h2>Saxta Rəssam 🎨</h2>
      <p>Hamı gizli sözü görür, <strong>saxta rəssam</strong> isə yalnız kateqoriyanı.</p>
      <p><strong>Rəsm:</strong> Telefon növbə ilə ötürülür. Hər kəs öz rəngi ilə barmağını qaldırmadan <strong>yalnız bir xətt</strong> çəkir. Ayarlarda seçilən sayda dövrə olur.</p>
      <p><strong>Taktika:</strong> Çox aydın çəksən, saxta rəssam sözü tapar. Çox qeyri-müəyyən çəksən, səndən şübhələnərlər.</p>
      <p><strong>Səsvermə:</strong> Sonda saxta rəssamı birlikdə seçin. Səhv seçsəniz, o qalib gəlir. Düz seçsəniz, sözü təxmin etməyə son şansı var.</p>
      <p><strong>Xallar:</strong> Saxta rəssam qalib gəlsə 2 xal, rəssamlar qalib gəlsə hər biri 1 xal.</p>
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('artist', { start });
})();
