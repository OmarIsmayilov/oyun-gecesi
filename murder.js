// Qatil — wink murder. Flow: intro → players → roles → secret cards → play → reveal
(() => {
  const { render, esc, shuffle, vibrate, Players } = App;

  // All roles. Specials are all free/unlocked.
  const ROLES = {
    murderer:   { name: 'Qatil', emoji: '🔪', short: 'Göz vuraraq öldürür', color: '#be185d',
      info: 'Kimə göz vursan, o ölür. Səssizcə öldür və tutulma.' },
    civilian:   { name: 'Vətəndaş', emoji: '🙂', short: 'Yalnız cüt halda ittiham edir', color: '#475569',
      info: 'Qatil sənə göz vurmamış onu tap. İttiham üçün iki oyunçu lazımdır.' },
    detective:  { name: 'Detektiv', emoji: '🕵️', short: 'Öldürülə bilməz, tək ittiham edir', color: '#1d4ed8',
      info: 'Kartını hamıya göstər. Səni heç kim öldürə bilməz. Tək başına ittiham edə bilərsən, amma cəmi 3 dəfə.' },
    doctor:     { name: 'Həkim', emoji: '💉', short: 'Bir ölünü həyata qaytarır', color: '#047857',
      info: 'Oyunda bir dəfə, indicə ölən birinə öpücük göndərərək onu həyata qaytar. Əgər əvvəl sən ölsən, öpücük də gedir.' },
    cop:        { name: 'Gizli Polis', emoji: '👮', short: 'Ona göz vuran oyundan çıxır', color: '#0e7490',
      info: 'Rolunu gizli saxla. Qatil sənə göz vursa, ölmürsən: kartını göstər və qatil oyundan çıxır.' },
    lovers:     { name: 'Aşiqlər', emoji: '💞', short: 'Biri ölsə, digəri də ölür', color: '#db2777', count: 2,
      info: 'Siz gizlicə bir-birinizə aşiqsiniz. Biriniz ölsə, digəri dərhal qəlbi qırılaraq ölür.' },
    jester:     { name: 'Təlxək', emoji: '🃏', short: 'İttiham olunsa, tək qalib gəlir', color: '#7c3aed',
      info: 'İttiham olunsan və raund bitsə, tək başına qalib gəlirsən. Şübhəli davran, amma heç vaxt göz vurma.' },
    accomplice: { name: 'Əlaltı', emoji: '🥷', short: 'Qatillərə kömək edir, öldürmür', color: '#9f1239',
      info: 'Qatilləri tanıyırsan və onlarla birlikdə qalib gəlirsən, amma öldürə bilməzsən. Səni ittiham edən oyundan çıxır.' },
  };
  const SPECIALS = ['detective', 'doctor', 'cop', 'lovers', 'jester', 'accomplice'];

  const RULES = [
    ['Rolları paylayın', 'Oyunçular gizlicə rol alır: bəziləri qatil, qalanları günahsız vətəndaşdır.'],
    ['Səssiz öldürmə', 'Qatil vətəndaşa göz vuraraq onu "öldürür". Göz vurulan 2 saniyə gözləyir, sonra qollarını çarpazlayıb öldüyünü göstərir.'],
    ['İttiham edin', 'Kimisə ittiham etmək üçün əlini qaldır. Başqa bir oyunçu da qoşulanda üçə qədər sayın və birlikdə şübhəliyə işarə edin.'],
    ['Qələbə və ya məğlubiyyət', 'İkiniz də eyni qatili göstərsəniz, o oyundan çıxır. Fərqli adamları və ya vətəndaşı göstərsəniz, ittiham edənlər çıxır. Bütün qatillər və ya bütün vətəndaşlar çıxanda oyun bitir.'],
  ];

  const SKEY = 'og_murder_v3';
  const loadSettings = () => {
    const d = { murderers: 1, specials: {} };
    try { return { ...d, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return d; }
  };
  const saveSettings = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));
  let S = null;

  const topbar = (title, back = 'back') => `
    <div class="topbar">
      <button class="icon-btn" data-act="${back}">‹</button>
      <div class="title">${esc(title)}</div>
      <button class="icon-btn" data-act="help">?</button>
    </div>`;

  const { sheet } = App.ui;
  const rulesHtml = () => RULES.map(([t, d], i) => `
    <div class="rule"><div class="rule-n">${i + 1}</div><div><strong>${t}</strong><div class="rule-d">${d}</div></div></div>`).join('');
  const help = () => sheet(`<h2>Necə oynanılır? 🔪</h2><div class="stack" style="gap:10px">${rulesHtml()}</div>
    <button class="btn" style="margin-top:16px" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  const roleInfo = (id) => {
    const r = ROLES[id];
    sheet(`<div class="center"><div style="font-size:84px">${r.emoji}</div></div>
      <h2>${r.name}${r.count ? ` <span class="pill">×${r.count}</span>` : ''}</h2><p>${r.info}</p>`);
  };

  // ---------- 1. Intro ----------
  function start() {
    S = { players: Players.get(), settings: loadSettings() };
    intro();
  }

  function intro() {
    render(`
      ${topbar('Qatil', 'home')}
      <div class="stack grow">
        <div>
          <h1>Qatil 🔪</h1>
          <div class="muted">Birinizdən biri qatildir və göz vuraraq öldürür. Növbə sənə çatmamış göz vurmanı tut.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
            <span class="pill">4+ oyunçu</span><span class="pill">10 dəq</span><span class="pill">#Aldatma</span>
          </div>
        </div>
        <div class="stack" style="gap:10px">${rulesHtml()}</div>
        <div class="grow"></div>
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>
    `, { home: exitGame, help, go: players }, { cls: 'murder-theme' });
  }

  // ---------- 2. Players ----------
  function players() {
    App.ui.players({
      title: 'Qatil', recommended: 4, cls: 'murder-theme',
      warnText: 'Qatil 4 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: intro, onHelp: help,
      onNext: (list) => { S.players = list; roles(); },
    });
  }

  // ---------- 3. Roles ----------
  function specialSlots() {
    return SPECIALS.filter((id) => S.settings.specials[id]).reduce((a, id) => a + (ROLES[id].count || 1), 0);
  }
  function roles() {
    const n = S.players.length;
    const st = S.settings;
    st.murderers = Math.max(1, Math.min(st.murderers, n - 1));
    const civ = n - st.murderers - specialSlots();
    const row = (id, right) => {
      const r = ROLES[id];
      return `<div class="role-row">
        <div class="role-ic" style="background:${r.color}">${r.emoji}</div>
        <div class="grow"><div class="rn">${r.name}${r.count ? ` <span class="pill">×${r.count}</span>` : ''}
          <button class="info" data-act="info:${id}">i</button></div><div class="rs">${r.short}</div></div>
        ${right}</div>`;
    };
    render(`
      ${topbar('Qatil')}
      <div class="stack grow">
        <div class="section-title" style="margin:4px 0 0">Aktiv rollar · ${n} oyunçu</div>
        <div class="card" style="padding:4px 14px">
          ${row('murderer', `<div class="ctrl"><button data-act="m:-1">−</button><span class="val">×${st.murderers}</span><button data-act="m:1">+</button></div>`)}
          ${row('civilian', `<span class="val" style="font-weight:800">×${Math.max(0, civ)}</span>`)}
        </div>
        <div class="section-title" style="margin:8px 0 0">Xüsusi rollar <span class="pill" style="text-transform:none;letter-spacing:0">🔓 Hamısı açıqdır</span></div>
        <div class="card" style="padding:4px 14px">
          ${SPECIALS.map((id) => row(id, `<button class="switch ${st.specials[id] ? 'on' : ''}" data-act="t:${id}"></button>`)).join('')}
        </div>
        ${civ < 0 ? '<div class="center" style="color:var(--red)">Rollar oyunçu sayından çoxdur — bəzi rolları söndürün.</div>' : ''}
        <button class="btn" data-act="ready" ${civ < 0 ? 'disabled' : ''}>Hazır</button>
      </div>
    `, {
      back: players, help,
      info: roleInfo,
      m: (d) => { st.murderers = Math.max(1, Math.min(n - 1, st.murderers + +d)); saveSettings(); roles(); },
      t: (id) => { st.specials[id] = !st.specials[id]; saveSettings(); roles(); },
      ready: deal,
    }, { cls: 'murder-theme' });
  }

  // ---------- 4. Secret cards ----------
  function deal() {
    const st = S.settings;
    const pool = [];
    for (let i = 0; i < st.murderers; i++) pool.push('murderer');
    SPECIALS.forEach((id) => { if (st.specials[id]) for (let i = 0; i < (ROLES[id].count || 1); i++) pool.push(id); });
    while (pool.length < S.players.length) pool.push('civilian');
    const dealt = shuffle(pool);
    S.cards = S.players.map((name, i) => ({ name, role: dealt[i] }));
    S.idx = 0;
    card();
  }

  function extraFor(c) {
    const names = (role) => S.cards.filter((x) => x.role === role && x !== c).map((x) => esc(x.name));
    if (c.role === 'murderer') {
      const o = names('murderer');
      return o.length ? `Digər qatil${o.length > 1 ? 'lər' : ''}: <strong>${o.join(', ')}</strong>` : '';
    }
    if (c.role === 'accomplice') return `Qatil${names('murderer').length > 1 ? 'lər' : ''}: <strong>${names('murderer').join(', ')}</strong>`;
    if (c.role === 'lovers') return `Sevgilin: <strong>${names('lovers').join(', ')}</strong> 💘`;
    return '';
  }

  function card() {
    const c = S.cards[S.idx];
    const r = ROLES[c.role];
    const last = S.idx === S.cards.length - 1;
    const extra = extraFor(c);
    render(`
      ${topbar('Qatil')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(c.name, `<div class="row" style="align-items:flex-start">
              <div class="grow"><div class="rname">${r.name}</div><div class="rdesc">${r.info}</div>
                ${extra ? `<div class="rdesc" style="margin-top:8px">${extra}</div>` : ''}</div>
              <div style="font-size:54px">${r.emoji}</div></div>`, r.color)}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${last ? 'Oyuna başla' : 'Növbətiyə ver'}</button>
      </div>
    `, {
      back: () => { if (S.idx > 0) { S.idx--; card(); } else roles(); },
      help,
      next: () => { if (last) play(); else { S.idx++; card(); } },
    }, { cls: 'murder-theme' });

    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  // ---------- 5. Play ----------
  function play() {
    render(`
      ${topbar('Qatil')}
      <div class="stack grow">
        <div><div style="font-size:20px;font-weight:700">Qatil göz vuraraq öldürür</div>
          <div class="muted">Sənə göz vurdular? 2 saniyə gözlə, sonra qollarını çarpazla 🙅</div></div>
        <div class="grow center" style="display:flex;align-items:center;justify-content:center">
          <div class="wink">😉</div>
        </div>
        <button class="btn" data-act="reveal">Açıqla</button>
      </div>
    `, {
      back: () => App.ask('Rollar yenidən paylansın?', deal),
      help,
      reveal: () => App.ask('Qatil açıqlansın? Oyun bitəcək.', reveal, 'Açıqla'),
    }, { cls: 'murder-theme' });
  }

  // ---------- 6. Reveal ----------
  function reveal() {
    const murderers = S.cards.filter((c) => c.role === 'murderer');
    const plural = murderers.length > 1;
    App.ui.suspense(plural ? 'Qatillər bunlar idi' : 'Qatil bu idi', () => final(murderers, plural));
  }

  function final(murderers, plural) {
    render(`
      <div class="stack grow center" style="justify-content:center">
        <div class="grow"></div>
        <div style="font-size:96px">🔪</div>
        <div class="stamp">${plural ? 'QATİLLƏR' : 'QATİL'}</div>
        <div style="font-size:30px;font-weight:800">${murderers.map((m) => esc(m.name)).join(', ')}</div>
        <button class="btn ghost small" data-act="all" style="margin:14px auto 0">Bütün rolları göstər</button>
        <div id="allRoles"></div>
        <div class="grow"></div>
        <button class="btn light" data-act="again">Növbəti raund</button>
        <button class="btn dark" data-act="home">Başqa oyun kəşf et</button>
      </div>
    `, {
      all: (_, __, btn) => {
        btn.remove();
        document.getElementById('allRoles').innerHTML = `<div class="stack" style="gap:6px;margin-top:10px;text-align:left">
          ${S.cards.map((c) => `<div class="player-row" style="background:rgba(0,0,0,.25)"><span class="pname">${esc(c.name)}</span><span>${ROLES[c.role].emoji} ${ROLES[c.role].name}</span></div>`).join('')}</div>`;
      },
      again: deal,
      home: exitGame,
    }, { cls: 'reveal-bg' });
  }

  function exitGame() { S = null; App.home(); }

  App.register('murder', { start });
})();
