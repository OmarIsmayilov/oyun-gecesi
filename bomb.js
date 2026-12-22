// Bomba — hot potato with letters: say a word containing the letters, tap, pass the phone. Don't hold it when it blows.
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  // Only letter groups that occur in plenty of everyday words
  const SYL = {
    easy: 'A,B,C,Ç,D,E,Ə,F,G,Ğ,H,X,I,İ,K,Q,L,M,N,O,Ö,P,R,S,Ş,T,U,Ü,V,Y,Z'.split(','),
    mid: 'AL,AR,AN,AM,AT,AY,AŞ,AĞ,BA,BƏ,BU,ÇA,DA,DƏ,ƏK,ƏL,ƏR,ƏN,ƏS,ET,EY,GÖ,GÜ,HA,İL,İN,İR,İŞ,İT,KA,KƏ,KO,QA,QU,LA,LƏ,MA,MƏ,NA,NƏ,OL,ON,OR,PA,RA,RƏ,SA,SƏ,Sİ,ŞA,TA,TƏ,TO,UL,UN,UR,ÜR,VA,XA,YA,YU,ZA'.split(','),
    hard: 'ADA,ALA,ANA,ARA,ARI,ATA,AYA,BAL,BAN,BAR,BAŞ,BİL,ÇAY,DAM,DAN,DAŞ,DƏR,DİR,DON,ƏLİ,GÖY,GÖZ,GÜL,HƏR,XAN,İST,KAN,KAR,QAL,QAR,QAY,QIR,QIZ,LAN,LAR,LƏR,LIQ,LİK,MAN,MAQ,MƏK,MƏR,PAR,SAR,SÜR,ŞAH,TAN,TAR,TOR,ÜRƏ,YAN,YAR,YOL'.split(','),
  };
  const FIRST = SYL.easy.filter((l) => l !== 'Ğ' && l !== 'I'); // practically no word starts with these
  const CATS = ['Ev heyvanı', 'Vəhşi heyvan', 'Quş', 'Meyvə', 'Tərəvəz', 'Şirniyyat', 'İçki', 'Milli yemək', 'Azərbaycan şəhəri', 'Dünya şəhəri', 'Ölkə', 'Peşə', 'Rəng', 'Oğlan adı', 'Qız adı', 'İdman növü', 'Bədən üzvü', 'Geyim', 'Ayaqqabı və ya aksesuar', 'Gül və ya ağac', 'Nəqliyyat vasitəsi', 'Maşın markası', 'Telefon və ya texnika markası', 'Musiqi aləti', 'Müğənni', 'Aktyor', 'Futbolçu', 'Futbol komandası', 'Film', 'Serial', 'Cizgi filmi', 'Mətbəx əşyası', 'Vanna otağında olan əşya', 'Mebel', 'Məktəb ləvazimatı', 'Məktəb fənni', 'Çay, göl və ya dəniz', 'Mobil tətbiq', 'Uşaq oyunu', 'Bayram', 'Dil', 'Dükanda satılan şey', 'Çantada olan şey', 'Çimərlikdə olan şey', 'Yumru şey', 'Qırmızı şey', 'Soyuq şey', 'İsti şey', 'Sarı şey', 'Yaşıl şey', 'Uçan şey', 'Səs çıxaran şey', 'Cibdə olan şey', 'Dəniz canlısı', 'Həşərat', 'Şorba və ya isti yemək', 'Fastfud', 'Saqqız, şokolad və ya peçenye markası', 'Geyim markası', 'Bakı rayonu və ya qəsəbəsi', 'Bakı metrosunun stansiyası', 'Azərbaycan yazıçısı və ya şairi', 'Nağıl qəhrəmanı', 'Superqəhrəman', 'Kompüter oyunu', 'Stolüstü oyun', 'Rəqs növü', 'Bəhanə', 'Hiss və ya duyğu', 'Xəstəlik', 'Alət (çəkic kimi)', 'Zərgərlik və ya bəzək', 'Toyda olan şey', 'Xəstəxanada olan şey', 'Hava limanında olan şey', 'Qışda edilən şey', 'Səhər edilən şey', 'Qohumluq adı', 'Planet və ya səma cismi', 'Universitet ixtisası'];
  const MODES = {
    letters: { name: 'Hərflər', emoji: '🔤', d: 'İçində bu hərflər yan-yana olan söz de' },
    first: { name: 'İlk hərf', emoji: '🅰️', d: 'Bu hərflə başlayan söz de' },
    cat: { name: 'Kateqoriya', emoji: '🗂️', d: 'Bu kateqoriyadan bir söz de' },
  };

  const SKEY = 'og_bomb_v1';
  const DEFAULTS = { mode: 'letters', level: 'mid', lives: 3, minSec: 15, maxSec: 45 };
  const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return { ...DEFAULTS }; } };
  const save = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));

  let S = null;
  let tickT = null;
  let boomT = null;
  const stop = () => { clearTimeout(tickT); clearTimeout(boomT); tickT = boomT = null; };
  const cls = 'bomb-theme';
  const topbar = (title) => `<div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
    <button class="icon-btn" data-act="rules">?</button></div>`;
  const common = {
    exit: () => {
      const leave = () => { stop(); S = null; App.home(); };
      if (!S || ['intro', 'setup', 'over'].includes(S.phase)) leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  function start() {
    S = { phase: 'intro', settings: load() };
    render(`
      ${topbar('Bomba')}
      <div class="stack grow">
        <div class="center" style="font-size:96px;line-height:1.1">💣</div>
        <div><h1>Bomba</h1><div class="muted" style="font-size:17px">Ekrandakı hərflərlə söz de və telefonu tez ötür! Bomba kimin əlində partlasa, o can itirir.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><span class="pill">2–20 oyunçu</span><span class="pill">10 dəq</span><span class="pill">#Sürət</span></div></div>
        ${[['Söz de', 'Ekranda hərflər çıxır, məsələn "QA". İçində QA olan söz de: "QAPI", "AYAQQABI"…'],
          ['Ötür', 'Düymə ilə yeni hərflər çıxar və telefonu sağındakına ver.'],
          ['Partlayış', 'Bombanın vaxtı gizlidir. Kimin əlində partlasa, bir can itirir.'],
          ['Qalib', 'Canı qalan sonuncu oyunçu qalib gəlir.']]
          .map(([t, d], i) => `<div class="rule"><div class="rule-n">${i + 1}</div><div><strong>${t}</strong><div class="rule-d">${d}</div></div></div>`).join('')}
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>`, { ...common, go: players }, { cls });
  }

  function players() {
    S.phase = 'setup';
    App.ui.players({ title: 'Bomba', recommended: 3, cls, warnText: 'Bomba 3 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: start, onHelp: rules, onNext: (list) => { S.names = list; setup(); } });
  }

  function setup() {
    S.phase = 'setup';
    const st = S.settings;
    render(`
      ${topbar('Bomba')}
      <div class="stack grow">
        <div class="muted center">Oyunçular dairəvi otursun — telefon həmişə <strong>sağdakına</strong> ötürülür. Sıra: ${S.names.map(esc).join(' → ')}</div>
        <div class="section-title" style="margin:4px 0 0">Rejim</div>
        <div class="stack" style="gap:8px">${Object.entries(MODES).map(([id, m]) => `<button class="group-btn" data-act="mode:${id}" style="${st.mode === id ? 'outline:2px solid var(--accent2)' : ''}">
          <span class="gb-text"><strong>${m.emoji} ${m.name}</strong><br><span class="muted">${m.d}</span></span><span>${st.mode === id ? '✓' : ''}</span></button>`).join('')}</div>
        ${st.mode === 'letters' ? `<div class="section-title" style="margin:8px 0 0">Çətinlik</div>
          <div class="chips">${[['easy', 'Asan (1 hərf)'], ['mid', 'Orta (2 hərf)'], ['hard', 'Çətin (3 hərf)']].map(([id, n]) => `<button class="chip ${st.level === id ? 'on' : ''}" data-act="lvl:${id}">${n}</button>`).join('')}</div>` : ''}
        <div class="card" style="padding:0 14px">
          <button class="opt opt-btn" data-act="lives"><div class="grow opt-t">❤️ Can sayı</div><strong>${st.lives} ›</strong></button>
          <button class="opt opt-btn" data-act="time"><div class="grow"><div class="opt-t">⏱️ Bomba vaxtı</div><div class="opt-d">Təsadüfi, heç kim bilmir</div></div><strong>${st.minSec}–${st.maxSec} san ›</strong></button>
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="go">Başla 💣</button>
      </div>`, {
      ...common, exit: players,
      mode: (id) => { st.mode = id; save(); setup(); },
      lvl: (id) => { st.level = id; save(); setup(); },
      lives: () => App.ui.numberSheet({ title: 'Can sayı', value: st.lives, min: 1, max: 9, onConfirm: (v) => { st.lives = v; save(); setup(); } }),
      time: () => sheet(`<h2>Bomba vaxtı</h2><div class="stack" style="gap:8px">
          ${[[8, 20, 'Sürətli'], [15, 45, 'Normal'], [30, 90, 'Uzun']].map(([a, b, n]) => `<button class="group-btn" data-t="${a}-${b}"><span class="gb-text"><strong>${n}</strong></span><span>${a}–${b} san</span></button>`).join('')}</div>`,
        (el, close) => el.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { [st.minSec, st.maxSec] = b.dataset.t.split('-').map(Number); save(); close(); setup(); })),
      go: begin,
    }, { cls });
  }

  function begin() {
    S.players = S.names.map((name) => ({ name, lives: S.settings.lives }));
    S.holder = Math.floor(Math.random() * S.players.length);
    S.round = 0;
    S.used = new Set();
    ready();
  }

  const alive = () => S.players.filter((p) => p.lives > 0);
  const nextAlive = (i) => { let j = i; do { j = (j + 1) % S.players.length; } while (S.players[j].lives <= 0); return j; };
  const hearts = (p) => '❤️'.repeat(p.lives) + '🖤'.repeat(Math.max(0, S.settings.lives - p.lives));

  function prompt() {
    const st = S.settings;
    const pool = st.mode === 'cat' ? CATS : st.mode === 'first' ? FIRST : SYL[st.level];
    let fresh = pool.filter((x) => !S.used.has(x));
    if (!fresh.length) { S.used.clear(); fresh = pool; }
    const x = fresh[Math.floor(Math.random() * fresh.length)];
    S.used.add(x);
    return x;
  }

  function ready() {
    S.phase = 'ready';
    S.round++;
    const p = S.players[S.holder];
    render(`
      ${topbar(`Raund ${S.round}`)}
      <div class="stack grow">
        <div class="stack" style="gap:6px">${S.players.map((q, i) => `<div class="player-row" style="${q.lives ? '' : 'opacity:.4'};${i === S.holder ? 'outline:2px solid var(--accent2)' : ''}">
          ${avatar(q.name)}<span class="pname">${esc(q.name)}</span><span style="font-size:13px">${hearts(q)}</span></div>`).join('')}</div>
        <div class="grow"></div>
        <div class="center muted">Bombanı ilk tutan: <strong style="color:var(--text)">${esc(p.name)}</strong></div>
        <button class="btn" data-act="go">Fitili yandır 🔥</button>
      </div>`, { ...common, go: play }, { cls });
  }

  function play() {
    S.phase = 'play';
    const st = S.settings;
    const fuse = (st.minSec + Math.random() * (st.maxSec - st.minSec)) * 1000;
    let cur = prompt();
    const hint = st.mode === 'letters' && st.level === 'easy' ? 'İçində bu hərf olan söz de' : MODES[st.mode].d;
    const draw = () => {
      const p = S.players[S.holder];
      render(`
        <div class="stack grow" style="padding-top:8px">
          <div class="center muted">Bomba indi buradadır:</div>
          <div class="center"><div class="who" style="font-size:clamp(24px,8vw,32px);font-weight:800">${esc(p.name)}</div></div>
          <div class="grow"></div>
          <div class="bomb" id="bomb">💣</div>
          <div class="center muted">${hint}</div>
          <div class="card" style="padding:22px 12px"><div class="word-big">${esc(cur)}</div></div>
          <div class="grow"></div>
          <button class="btn" data-act="pass" style="padding:22px;font-size:20px">✓ Dedim — ötür ➜</button>
        </div>`, {
        pass: () => {
          vibrate(25);
          S.holder = nextAlive(S.holder);
          cur = prompt();
          draw();
        },
      }, { cls: cls + ' bomb-play' });
    };
    draw();
    // Same tick from start to finish: the sound must not give away how much time is left
    const tick = () => {
      beep(900, 0.04);
      const b = document.getElementById('bomb');
      if (b) { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }
      tickT = setTimeout(tick, 700);
    };
    tick();
    boomT = setTimeout(boom, fuse);
  }

  let actx = null;
  function beep(freq, dur, type = 'square', vol = 0.08) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(); const g = actx.createGain();
      o.type = type; o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(vol, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
      o.start(); o.stop(actx.currentTime + dur);
    } catch (_) {}
  }
  function explosionSound() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = actx.sampleRate * 1.2;
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
      const src = actx.createBufferSource(); const f = actx.createBiquadFilter(); const g = actx.createGain();
      f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0.9;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(actx.destination); src.start();
    } catch (_) {}
  }

  function boom() {
    stop();
    S.phase = 'boom';
    explosionSound();
    vibrate([800, 80, 800, 80, 1200]);
    const p = S.players[S.holder];
    p.lives--;
    const out = p.lives <= 0;
    render(`
      <div class="pass">
        <div style="font-size:clamp(110px,40vw,170px)" class="boom-anim">💥</div>
        <h1>BUMM!</h1>
        <div class="who">${esc(p.name)}</div>
        <div style="font-size:22px">${out ? 'oyundan çıxdı ☠️' : `bir can itirdi · ${hearts(p)}`}</div>
      </div>
      <button class="btn" data-act="next">Davam et</button>`, {
      ...common,
      next: () => {
        if (alive().length <= 1) return over();
        if (out) S.holder = nextAlive(S.holder);
        ready();
      },
    }, { cls: cls + ' boom-bg' });
  }

  function over() {
    S.phase = 'over';
    const w = alive()[0];
    render(`
      <div class="stack grow" style="padding-top:10px">
        <div class="banner" style="background:linear-gradient(135deg,#b45309,#facc15)"><div class="emoji">🏆</div><h2>${w ? `${esc(w.name)} qalib gəldi!` : 'Heç kim qalmadı'}</h2>
          <p>Bombadan sağ çıxan sonuncu oyunçu</p></div>
        <div class="stack" style="gap:8px">${S.players.slice().sort((a, b) => b.lives - a.lives).map((q) => `<div class="player-row">${avatar(q.name)}<span class="pname">${esc(q.name)}</span><span style="font-size:13px">${hearts(q)}</span></div>`).join('')}</div>
        <div class="grow"></div>
        <button class="btn" data-act="again">Yenidən oyna</button>
        <button class="btn secondary" data-act="home">Başqa oyun kəşf et</button>
      </div>`, { ...common, again: begin, home: () => { S = null; App.home(); } }, { cls });
  }

  function rules() {
    sheet(`<h2>Bomba 💣</h2>
      <p><strong>Hərflər:</strong> ekrandakı hərflər sözün istənilən yerində ola bilər, amma yan-yana olmalıdır (QA → QApı, çaqQAl, ayaqQAbı).</p>
      <p><strong>İlk hərf:</strong> söz həmin hərflə başlamalıdır.</p>
      <p><strong>Kateqoriya:</strong> həmin kateqoriyadan bir söz de (Heyvan → Pişik).</p>
      <p>Söz deyəndən sonra düyməyə bas və telefonu sağdakına ver. Eyni raundda deyilmiş sözü təkrarlamaq olmaz — qalanlar etiraz edə bilər!</p>
      <p>Bombanın vaxtı gizlidir və hər dəfə fərqlidir, tıqqıltı isə sona qədər eyni qalır. Partlayanda telefon kimin əlindədirsə, o bir can itirir. Canı bitən oyundan çıxır. Sonuncu qalan qalibdir.</p>
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('bomb', { start });
})();
