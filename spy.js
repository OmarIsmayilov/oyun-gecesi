// Casus — everyone knows the location (and gets a role there) except the spy.
// Players ask each other questions; the spy tries to work out the location before being caught.
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const L = (name, emoji, roles) => ({ name, emoji, roles: roles.split(',').map((r) => r.trim()) });
  const LOCATIONS = [
    L('Təyyarə', '✈️', 'Pilot, Stüardessa, Sərnişin, Biznes sinif sərnişini, Mexanik, Körpə ilə ana, Hava marşalı'),
    L('Bank', '🏦', 'Kassir, Mühafizəçi, Müdir, Müştəri, Soyğunçu, İnkassator, Məsləhətçi'),
    L('Çimərlik', '🏖️', 'Xilasedici, Dondurma satıcısı, Turist, Fotoqraf, Uşaq, Sörfçü, Masajçı'),
    L('Kazino', '🎰', 'Krupye, Qumarbaz, Mühafizəçi, Barmen, Müdir, Fırıldaqçı, Turist'),
    L('Kilsə', '⛪', 'Keşiş, Xorda oxuyan, Turist, Gəlin, Bəy, Dilənçi, Kilsə gözətçisi'),
    L('Sirk', '🎪', 'Kloun, Akrobat, Heyvan təlimçisi, Sehrbaz, Tamaşaçı, Bilet satıcısı, Fil'),
    L('Şirkət ziyafəti', '🥂', 'Direktor, Mühasib, Kuryer, Təlimçi, Katibə, Ofisiant, Yeni işçi'),
    L('Restoran', '🍽️', 'Aşpaz, Ofisiant, Müştəri, Musiqiçi, Qab yuyan, Restoran tənqidçisi, Menecer'),
    L('Xəstəxana', '🏥', 'Həkim, Tibb bacısı, Xəstə, Cərrah, Ziyarətçi, Təcili yardım sürücüsü, Psixoloq'),
    L('Otel', '🏨', 'Resepşionist, Qulluqçu, Hambal, Qonaq, Müdir, Barmen, Mühafizəçi'),
    L('Hərbi baza', '🪖', 'General, Əsgər, Snayper, Həkim, Aşpaz, Tank sürücüsü, Kəşfiyyatçı'),
    L('Kinostudiya', '🎬', 'Rejissor, Aktyor, Kaskadyor, Operator, Qrimçi, Ssenarist, Prodüser'),
    L('Okean gəmisi', '🛳️', 'Kapitan, Matros, Kok, Sərnişin, Barmen, Musiqiçi, Radist'),
    L('Qatar', '🚆', 'Maşinist, Bələdçi, Sərnişin, Konduktor, Restoran vaqonu aşpazı, Satıcı, Turist'),
    L('Pirat gəmisi', '🏴‍☠️', 'Kapitan, Aşpaz, Matros, Topçu, Əsir, Kayutçu, Xəzinə ovçusu'),
    L('Qütb stansiyası', '🧊', 'Alim, Rəis, Həkim, Geoloq, Radist, Meteoroloq, Aşpaz'),
    L('Polis bölməsi', '🚓', 'Detektiv, Vəkil, Jurnalist, Şübhəli, Arxivçi, Növbətçi polis, Kriminalist'),
    L('Məktəb', '🏫', 'Müəllim, Şagird, Direktor, Gözətçi, Aşpaz, Psixoloq, Valideyn'),
    L('Kosmik stansiya', '🚀', 'Kosmonavt, Komandir, Mühəndis, Alim, Həkim, Turist, Yadplanetli'),
    L('Supermarket', '🛒', 'Kassir, Müştəri, Mühafizəçi, Anbar işçisi, Qəssab, Menecer, Kuryer'),
    L('Teatr', '🎭', 'Aktyor, Rejissor, Tamaşaçı, Suflyor, Qarderobçu, İşıqçı, Bilet satıcısı'),
    L('Universitet', '🎓', 'Professor, Tələbə, Dekan, Laborant, Kitabxanaçı, Gözətçi, Qəbul komissiyası'),
    L('Zoopark', '🦁', 'Baxıcı, Baytar, Ziyarətçi, Fotoqraf, Bilet satıcısı, Uşaq, Direktor'),
    L('Toy', '💍', 'Gəlin, Bəy, Tamada, Musiqiçi, Ofisiant, Qohum, Fotoqraf'),
    L('Stadion', '🏟️', 'Futbolçu, Hakim, Azarkeş, Məşqçi, Şərhçi, Mühafizəçi, Satıcı'),
    L('Bərbərxana', '💈', 'Bərbər, Müştəri, Manikürçü, Kassir, Şagird, Kosmetoloq, Növbə gözləyən'),
    L('Muzey', '🏛️', 'Bələdçi, Turist, Mühafizəçi, Rəssam, Oğru, Bərpaçı, Direktor'),
    L('Hava limanı', '🛫', 'Pilot, Gömrük işçisi, Sərnişin, Mühafizəçi, Qeydiyyat işçisi, Taksi sürücüsü, Satıcı'),
    L('Ad günü məclisi', '🎂', 'Ad günü sahibi, Kloun, Nənə, Fotoqraf, Çağırılmamış qonaq, Sinif yoldaşı, Tort gətirən'),
    L('Çayxana', '🫖', 'Çayçı, Nərd oynayan, Qəzet oxuyan, Müştəri, Sahibkar, Qonşu, Turist'),
    L('Bazar', '🧺', 'Satıcı, Alıcı, Hambal, Kassir, Polis, Turist, Bazarlıq edən nənə'),
    L('Metro', '🚇', 'Maşinist, Sərnişin, Növbətçi, Musiqiçi, Dilənçi, Polis, Tələbə'),
    L('Dağ kəndi', '🏔️', 'Çoban, Turist, Kənd sakini, Bələdçi, Müəllim, Həkim, Arıçı'),
    L('Kəşfiyyat idarəsi', '🕶️', 'Agent, Rəis, Haker, Analitik, Tərcüməçi, İkili agent, Katibə'),
    L('İdman zalı', '🏋️', 'Məşqçi, İdmançı, Yeni başlayan, Administrator, Masajçı, Bodibilder, Diyetoloq'),
    L('Kinoteatr', '🍿', 'Tamaşaçı, Kassir, Popkorn satıcısı, Təmizlikçi, Mexanik, Sevgililər, Kino tənqidçisi'),
    L('Sualtı qayıq', '🌊', 'Kapitan, Mexanik, Sonar operatoru, Kok, Dalğıc, Həkim, Matros'),
    L('Ferma', '🚜', 'Fermer, Traktorçu, Baytar, Fəhlə, Sağıcı, Qonşu, Satıcı'),
    L('Kitabxana', '📚', 'Kitabxanaçı, Oxucu, Tələbə, Yazıçı, Gözətçi, Uşaq, Arxivçi'),
    L('Konsert', '🎤', 'Müğənni, Azarkeş, Səs operatoru, Mühafizəçi, Gitaraçı, Menecer, Barabançı'),
    L('Həbsxana', '⛓️', 'Məhbus, Nəzarətçi, Rəis, Vəkil, Ziyarətçi, Aşpaz, Qaçış planı quran'),
    L('Məhkəmə', '⚖️', 'Hakim, Vəkil, Prokuror, Şahid, Müttəhim, Katib, Jurnalist'),
    L('Yanğınsöndürmə idarəsi', '🚒', 'Yanğınsöndürən, Rəis, Sürücü, Dispetçer, Təzə işçi, Həkim, Mexanik'),
    L('Televiziya studiyası', '📺', 'Aparıcı, Operator, Rejissor, Qonaq, Qrimçi, Səs operatoru, Tamaşaçı'),
    L('Lunapark', '🎡', 'Uşaq, Valideyn, Bilet satıcısı, Karusel operatoru, Pambıq şəkər satan, Kloun, Mexanik'),
    L('Avtoservis', '🔧', 'Usta, Şagird, Müştəri, Sahibkar, Rəngsaz, Ehtiyat hissə satıcısı, Kassir'),
    L('Xizək kurortu', '⛷️', 'Təlimçi, Snoubordçu, Turist, Xilasedici, Kanat yolu operatoru, Yeni başlayan, Otel işçisi'),
    L('Neft platforması', '🛢️', 'Neftçi, Mühəndis, Vertolyot pilotu, Aşpaz, Rəis, Dalğıc, Həkim'),
    L('Uşaq bağçası', '🧒', 'Tərbiyəçi, Uşaq, Müdirə, Aşpaz, Tibb bacısı, Valideyn, Musiqi müəllimi'),
    L('Hamam', '🧖', 'Kisəçi, Müştəri, Kassir, Masajçı, Çayçı, Ocaqçı, Təmizlikçi'),
    L('Akvapark', '🏊', 'Xilasedici, Uşaq, Turist, Bilet satıcısı, Üzgüçülük məşqçisi, Fotoqraf, Dondurma satan'),
    L('Çadır düşərgəsi', '🏕️', 'Bələdçi, Turist, Aşpaz, Gitara çalan, Skaut, Ayıdan qorxan, Təbiət fotoqrafı'),
    L('Formula 1 yarışı', '🏎️', 'Pilot, Mexanik, Komanda rəisi, Şərhçi, Azarkeş, Marşal, Sponsor'),
    L('İnternet klub', '🎮', 'Oyunçu, Administrator, Dərsdən qaçan, Strimer, Kompüter ustası, Növbə gözləyən, Axtarışa çıxan valideyn'),
    L('Səfirlik', '🛂', 'Səfir, Konsul, Mühafizəçi, Viza istəyən, Tərcüməçi, Katibə, Sürücü'),
    L('Baytar klinikası', '🐶', 'Baytar, Pişik sahibi, İt sahibi, Assistent, Qeydiyyatçı, Heyvan xilasedicisi, Tutuquşu sahibi'),
    L('Gecə klubu', '🪩', 'DJ, Barmen, Rəqqasə, Mühafizəçi, Qonaq, Müdir, Taksi sürücüsü'),
    L('Yanacaqdoldurma məntəqəsi', '⛽', 'Doldurucu, Kassir, Sürücü, Yük maşını sürücüsü, Müdir, Qəhvə alan, Motosikletçi'),
    L('Aptek', '💊', 'Əczaçı, Xəstə, Nənə, Kassir, Dərman nümayəndəsi, Təcili resept gətirən, Müdir'),
    L('Tikinti meydançası', '🏗️', 'Bənna, Mühəndis, Kran operatoru, Memar, Gözətçi, Fəhlə, Mənzil alıcısı'),
  ];

  const SKEY = 'og_spy_v1';
  const DEFAULTS = { spies: 1, minutes: 8, count: 40, showRoles: true };
  const loadSettings = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return { ...DEFAULTS }; } };
  const saveSettings = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));

  let S = null;
  let timer = null;
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cls = 'spy-theme';
  const maxSpies = (n) => Math.max(1, Math.floor((n - 1) / 3));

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
    S = { phase: 'intro', settings: loadSettings(), scores: {} };
    render(`
      ${topbar('Casus')}
      <div class="stack grow">
        <div class="center" style="font-size:96px;line-height:1.1">🗺️</div>
        <div><h1>Casus</h1>
          <div class="muted" style="font-size:17px">Hamı eyni məkandadır — bir nəfərdən başqa. Casus məkanı bilmir və özünü ələ verməməlidir.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><span class="pill">3–12 oyunçu</span><span class="pill">8 dəq</span><span class="pill">#Blef</span></div>
        </div>
        ${[['Kartına bax', 'Hər kəs məkanı və orada kim olduğunu görür. Casus yalnız "Sən casussan" yazısını görür.'],
          ['Sual ver', 'Növbə ilə bir-birinizə məkan barədə sual verin. Çox açıq danışmayın — casus eşidir!'],
          ['Casusu tap', 'Vaxt bitəndə və ya istənilən an şübhəlini səsə qoyun.'],
          ['Casusun şansı', 'Casus istənilən an özünü açıb məkanı təxmin edə bilər. Düz tapsa, qalib odur.']]
          .map(([t, d], i) => `<div class="rule"><div class="rule-n">${i + 1}</div><div><strong>${t}</strong><div class="rule-d">${d}</div></div></div>`).join('')}
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>`, { ...common, go: players }, { cls });
  }

  function players() {
    S.phase = 'setup';
    App.ui.players({ title: 'Casus', recommended: 4, cls, warnText: 'Casus 4 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: start, onHelp: rules, onNext: (list) => { S.names = list; setup(); } });
  }

  function setup() {
    S.phase = 'setup';
    const st = S.settings;
    const n = S.names.length;
    if (st.spies !== 'random') st.spies = Math.max(1, Math.min(st.spies, maxSpies(n)));
    render(`
      ${topbar('Casus')}
      <div class="stack grow">
        <div class="section-title" style="margin:4px 0 0">Ayarlar · ${n} oyunçu</div>
        <div class="card" style="padding:0 14px">
          <button class="opt opt-btn" data-act="spies"><div class="grow"><div class="opt-t">🕵️ Casus sayı</div><div class="opt-d">Ən çox ${maxSpies(n)}</div></div>
            <strong>${st.spies === 'random' ? '🎲' : st.spies} ›</strong></button>
          <button class="opt opt-btn" data-act="min"><div class="grow"><div class="opt-t">⏱️ Raund vaxtı</div></div><strong>${st.minutes} dəq ›</strong></button>
          <button class="opt opt-btn" data-act="count"><div class="grow"><div class="opt-t">📍 Məkan sayı</div><div class="opt-d">Az məkan — casus üçün asan</div></div><strong>${st.count} ›</strong></button>
          <div class="opt"><div class="grow"><div class="opt-t">🎭 Məkanda rollar</div><div class="opt-d">Hər kəs məkanda bir peşə də alır</div></div>
            <button class="switch ${st.showRoles ? 'on' : ''}" data-act="roles"></button></div>
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="go">Kartları payla</button>
      </div>`, {
      ...common, exit: players,
      spies: () => App.ui.numberSheet({ title: 'Casus sayı', value: st.spies, min: 1, max: maxSpies(n), random: maxSpies(n) > 1,
        onConfirm: (v) => { st.spies = v; saveSettings(); setup(); } }),
      min: () => App.ui.numberSheet({ title: 'Raund vaxtı', value: st.minutes, min: 2, max: 20, unit: 'dəqiqə', onConfirm: (v) => { st.minutes = v; saveSettings(); setup(); } }),
      count: () => App.ui.numberSheet({ title: 'Məkan sayı', value: st.count, min: 10, max: LOCATIONS.length, onConfirm: (v) => { st.count = v; saveSettings(); setup(); } }),
      roles: () => { st.showRoles = !st.showRoles; saveSettings(); setup(); },
      go: deal,
    }, { cls });
  }

  function deal() {
    const st = S.settings;
    const n = S.names.length;
    S.pool = shuffle(LOCATIONS).slice(0, st.count).sort((a, b) => a.name.localeCompare(b.name, 'az'));
    S.loc = App.Fresh.pick('spy', S.pool, (l) => l.name);
    const k = st.spies === 'random' ? 1 + Math.floor(Math.random() * maxSpies(n)) : st.spies;
    const spyIdx = new Set(shuffle([...Array(n).keys()]).slice(0, k));
    const roles = shuffle(S.loc.roles);
    S.players = S.names.map((name, i) => ({ name, spy: spyIdx.has(i), role: roles[i % roles.length] }));
    S.first = S.players[Math.floor(Math.random() * n)];
    S.left = 0;
    S.crossed = {};
    S.idx = 0;
    S.phase = 'reveal';
    card();
  }

  function card() {
    const p = S.players[S.idx];
    const last = S.idx === S.players.length - 1;
    const other = S.players.filter((q) => q.spy && q !== p).map((q) => esc(q.name));
    const under = p.spy
      ? `<div class="center"><div style="font-size:60px">🕵️</div><div class="rname">Sən CASUSSAN</div>
          <div class="rdesc">Məkanı bilmirsən. Suallara diqqətlə qulaq as və özünü ələ vermə.${other.length ? `<br>Digər casus: <strong>${other.join(', ')}</strong>` : ''}</div></div>`
      : `<div class="center"><div style="font-size:60px">${S.loc.emoji}</div><div class="rname">${esc(S.loc.name)}</div>
          ${S.settings.showRoles ? `<div class="rdesc">Sənin rolun: <strong>${esc(p.role)}</strong></div>` : ''}</div>`;
    render(`
      ${topbar('Kartlar')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(p.name, under, p.spy ? 'linear-gradient(135deg,#111827,#374151)' : 'linear-gradient(135deg,#065f46,#10b981)')}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${last ? 'Oyunu başlat' : 'Növbətiyə ver'}</button>
      </div>`, { ...common, next: () => { if (last) play(); else { S.idx++; card(); } } }, { cls });
    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  function play() {
    S.phase = 'play';
    if (!S.left) S.left = S.settings.minutes * 60;
    const first = S.first;
    const draw = () => {
      render(`
        ${topbar('Casus')}
        <div class="stack grow">
          <div class="card center">İlk sualı <strong>${esc(first.name)}</strong> verir 🎤</div>
          <div class="timer" id="t">${fmt(S.left)}</div>
          <div class="row"><button class="btn secondary" data-act="locs">📍 Məkanlar</button><button class="btn secondary" data-act="pause" id="pz">Dayandır</button></div>
          <div class="muted center" style="font-size:14px">Kimdənsə şübhələnirsiniz? İstənilən an səsverməyə keçin.</div>
          <div class="grow"></div>
          <button class="btn" data-act="vote">🗳️ Səsvermə</button>
          <button class="btn secondary" data-act="spy">🕵️ Casusam — məkanı təxmin edirəm</button>
        </div>`, {
        ...common,
        locs: () => locSheet(),
        pause: (_, __, btn) => { if (timer) { stopTimer(); btn.textContent = 'Davam et'; } else { tick(); btn.textContent = 'Dayandır'; } },
        vote: () => { stopTimer(); vote(); },
        spy: () => { stopTimer(); spyGuess(); },
      }, { cls });
    };
    const tick = () => {
      stopTimer();
      timer = setInterval(() => {
        S.left = Math.max(0, S.left - 1);
        const t = document.getElementById('t'); if (t) t.textContent = fmt(S.left);
        if (S.left === 0) { stopTimer(); vibrate([200, 100, 200]); App.toast('Vaxt bitdi! Səsvermə vaxtıdır'); vote(); }
      }, 1000);
    };
    draw(); tick();
  }

  // Location list with tap-to-cross-out (useful for the spy, harmless for others)
  function locSheet() {
    S.crossed = S.crossed || {};
    sheet(`<h2>Mümkün məkanlar</h2><div class="muted" style="font-size:13px;margin-bottom:10px">Toxunaraq üstündən xətt çək</div>
      <div class="loc-grid">${S.pool.map((l, i) => `<button class="loc ${S.crossed[i] ? 'x' : ''}" data-i="${i}">${l.emoji}<br>${esc(l.name)}</button>`).join('')}</div>
      <button class="btn" data-close style="margin-top:14px">Bağla</button>`, (el, close) => {
      el.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { S.crossed[b.dataset.i] = !S.crossed[b.dataset.i]; b.classList.toggle('x'); });
      el.querySelector('[data-close]').onclick = close;
    });
  }

  function vote() {
    S.phase = 'vote';
    let sel = null;
    const draw = () => render(`
      ${topbar('Səsvermə')}
      <div class="stack grow">
        <div class="center"><h2>Kim casusdur? 🗳️</h2><div class="muted">Birlikdə qərar verin və ən çox səs alanı seçin</div></div>
        <div class="targets">${S.players.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}<span class="tname">${esc(q.name)}</span></button>`).join('')}</div>
        <div class="grow"></div>
        <button class="btn" data-act="ok" ${sel ? '' : 'disabled'}>Açıqla</button>
        <button class="btn ghost" data-act="back">‹ Oyuna qayıt</button>
      </div>`, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      back: play,
      ok: () => {
        const p = S.players.find((q) => q.name === sel);
        App.ui.suspense(`${p.name} casusdur`, () => {
          if (p.spy) {
            App.toast('Casus tutuldu! Son şans — məkanı təxmin etsin');
            spyGuess(p.name, true);
          } else over('spy', `${p.name} casus deyildi!`);
        });
      },
    }, { cls });
    draw();
  }

  // The spy names the location. caught=true → last chance after being voted out.
  function spyGuess(who, caught) {
    let sel = null;
    const draw = () => render(`
      ${topbar('Casusun təxmini')}
      <div class="stack grow">
        <div class="center"><h2>${caught ? 'Son şans! 🎯' : 'Məkan haradır? 🕵️'}</h2>
          <div class="muted">${caught ? `${esc(who)}, məkanı düz tapsan, yenə də qalib sənsən` : 'Yalnız casus bu düyməyə basmalıdır'}</div></div>
        <div class="loc-grid">${S.pool.map((l, i) => `<button class="loc ${sel === i ? 'sel' : ''} ${S.crossed && S.crossed[i] ? 'x' : ''}" data-act="pick:${i}">${l.emoji}<br>${esc(l.name)}</button>`).join('')}</div>
        <button class="btn" data-act="ok" ${sel === null ? 'disabled' : ''}>Təxmin et</button>
        ${caught ? '' : '<button class="btn ghost" data-act="back">‹ Oyuna qayıt</button>'}
      </div>`, {
      ...common,
      pick: (i) => { sel = +i; vibrate(15); draw(); },
      back: play,
      ok: () => {
        const right = S.pool[sel] === S.loc;
        App.ui.suspense(`Məkan ${S.pool[sel].name}`, () => {
          if (right) over('spy', caught ? 'Casus tutuldu, amma məkanı tapdı!' : 'Casus məkanı tapdı!', true);
          else over('town', caught ? 'Casus tutuldu və məkanı tapa bilmədi!' : 'Casus səhv təxmin etdi!');
        });
      },
    }, { cls });
    draw();
  }

  function over(winner, why, guessed) {
    stopTimer();
    S.phase = 'over';
    S.left = 0;
    S.crossed = {};
    // scoring: spies win 2 (+2 if they named the location), town players 1 each
    S.players.forEach((p) => {
      const pts = winner === 'spy' ? (p.spy ? 2 + (guessed ? 2 : 0) : 0) : (p.spy ? 0 : 1);
      S.scores[p.name] = (S.scores[p.name] || 0) + pts;
    });
    const spies = S.players.filter((p) => p.spy);
    const board = Object.entries(S.scores).sort((a, b) => b[1] - a[1]);
    render(`
      <div class="stack grow" style="padding-top:10px">
        <div class="banner" style="background:${winner === 'spy' ? 'linear-gradient(135deg,#111827,#4b5563)' : 'linear-gradient(135deg,#065f46,#22c55e)'}">
          <div class="emoji">${winner === 'spy' ? '🕵️' : '🏆'}</div>
          <h2>${winner === 'spy' ? (spies.length > 1 ? 'Casuslar qalib gəldi!' : 'Casus qalib gəldi!') : 'Şəhər qalib gəldi!'}</h2><p>${esc(why)}</p></div>
        <div class="card center"><div class="muted">Məkan</div><div style="font-size:44px">${S.loc.emoji}</div><h2>${esc(S.loc.name)}</h2>
          <div class="muted">${spies.length > 1 ? 'Casuslar' : 'Casus'}: <strong style="color:var(--text)">${spies.map((p) => esc(p.name)).join(', ')}</strong></div></div>
        <div class="card"><strong>Xallar</strong><div class="stack" style="gap:8px;margin-top:10px">
          ${board.map(([n, s], i) => `<div class="player-row" style="background:var(--card2)">${i === 0 ? '👑' : ''}${avatar(n)}<span class="pname">${esc(n)}</span><strong>${s}</strong></div>`).join('')}
        </div></div>
        <button class="btn" data-act="again">Növbəti raund</button>
        <button class="btn secondary" data-act="home">Başqa oyun kəşf et</button>
      </div>`, { ...common, again: deal, home: () => { S = null; App.home(); } }, { cls });
  }

  function rules() {
    sheet(`<h2>Casus necə oynanılır? 🗺️</h2>
      <p>Hər raundda bir məkan seçilir. Oyunçular məkanı (və orada öz rolunu) görür, <strong>casus isə görmür</strong>.</p>
      <p><strong>Suallar:</strong> İlk oyunçu istədiyi birinə məkanla bağlı sual verir ("Bura nə vaxt gəlirsən?"). Cavab verən növbəti sualı verir. Sual verənə dərhal geri sual vermək olmaz.</p>
      <p><strong>Məqsəd:</strong> Dinc oyunçular casusu tapmalıdır, amma çox açıq sual versələr, casus məkanı anlayacaq.</p>
      <p><strong>Səsvermə:</strong> Vaxt bitəndə və ya istənilən an şübhəlini birlikdə seçin. Səhv adam seçilsə, casus qalib gəlir.</p>
      <p><strong>Casus:</strong> İstənilən an özünü açıb məkanı təxmin edə bilər. Tutulanda da son şansı var.</p>
      <p><strong>Xallar:</strong> Casus qələbəsi 2 xal (+2 məkanı tapsa), dinc oyunçular qələbədə 1 xal.</p>
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('spy', { start });
})();
