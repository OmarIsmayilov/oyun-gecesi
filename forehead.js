// Alnındakı Ad — hold the phone on your forehead, friends explain the word, tilt down = found, tilt up = skip.
(() => {
  const { render, esc, vibrate } = App;
  const { sheet } = App.ui;

  const X = (id, name, emoji, list) => ({ id, name, emoji, words: list.split(',').map((w) => ({ w: w.trim() })).filter((x) => x.w) });
  const EXTRA = [
    X('celebs', 'Məşhurlar', '⭐', 'Messi, Ronaldo, Neymar, Mbappe, Zidan, Maradona, Mo Salah, Mayk Tayson, Məhəmməd Əli, Usain Bolt, Maykl Cordan, Eynşteyn, Nyuton, Tesla, Mariya Küri, Elon Musk, Bill Geyts, Stiv Cobs, Mark Zukerberq, Napoleon, Kleopatra, Yuli Sezar, Çingiz xan, Atatürk, Leonardo da Vinçi, Mona Liza, Pikasso, Van Qoq, Şekspir, Mosart, Bethoven, Maykl Cekson, Şakira, Rihanna, Biyonse, Eminem, Ledi Qaqa, Tarkan, Sezen Aksu, İbrahim Tatlısəs, Çarli Çaplin, Mister Bin, Cekki Çan, Brüs Li, Leonardo Di Kaprio, Tom Kruz, Brəd Pitt, Ancelina Coli, Arnold Şvartsenegger, Marko Polo, Xristofor Kolumb, Yuri Qaqarin, Nil Armstronq, Kraliça Yelizaveta, Şahzadə Diana'),
    X('azcelebs', 'Azərbaycan məşhurları', '🇦🇿', 'Nizami Gəncəvi, Füzuli, Nəsimi, Molla Pənah Vaqif, Xurşidbanu Natəvan, Mirzə Ələkbər Sabir, Cəlil Məmmədquluzadə, Səməd Vurğun, Bəxtiyar Vahabzadə, Hüseyn Cavid, Üzeyir Hacıbəyov, Qara Qarayev, Fikrət Əmirov, Müslüm Maqomayev, Rəşid Behbudov, Bülbül, Zeynəb Xanlarova, Alim Qasımov, Vaqif Mustafazadə, Şah İsmayıl Xətai, Koroğlu, Babək, Cavanşir, Nəsirəddin Tusi, Hacı Zeynalabdin Tağıyev, Məmməd Əmin Rəsulzadə, Lütfi Zadə, Tofiq Bəhramov, Qarri Kasparov, Şəhriyar Məmmədyarov, Teymur Rəcəbov, Səttar Bəhlulzadə, Tahir Salahov, Nəsibə Zeynalova, Bəşir Səfəroğlu, Dədə Qorqud, Molla Nəsrəddin, Emin Ağalarov, Eldar Qasımov, Röya, Aygün Kazımova'),
    X('cartoon', 'Cizgi və nağıl qəhrəmanları', '🧸', 'Mikki Maus, Donald Dak, Tom və Cerri, Şrek, Eşşək (Şrek), Simba, Pinokkio, Zoluşka, Ələddin, Cin, Hörümçək Adam, Betmen, Supermen, Hulk, Dəmir Adam, Kapitan Amerika, Tor, Pikaçu, Sponcbob, Patrik, Elza, Olaf, Nemo, Vinni Pux, Maşa və Ayı, Qırmızı papaq, Üç donuz balası, Ağbəniz, Rapunzel, Su pərisi Ariel, Piter Pen, Karlson, Bakş Banni, Kunq-fu Panda, Minyonlar, Maykl Vazovski, Şimşək Makkuin, Bart Simpson, Skubi-Du, Naruto, Harri Potter, Cırtdan, Məlikməmməd, Göyçək Fatma, Tıq-tıq xanım, Div, Əjdaha, Şaxta baba, Qar qız, Molla Nəsrəddin, Ağıllı Cücə, Bambi, Garfield, Transformers, Çəhrayı Pantera'),
    X('acts', 'Hərəkətlər', '🕺', 'Rəqs etmək, Üzmək, Velosiped sürmək, Selfi çəkmək, Diş fırçalamaq, Yuxulamaq, Asqırmaq, Ağlamaq, Qaçmaq, Futbol oynamaq, Gitara çalmaq, Yemək bişirmək, Maşın sürmək, Telefonla danışmaq, Ütü çəkmək, Paltar sərmək, Balıq tutmaq, Dağa çıxmaq, Kitab oxumaq, Mahnı oxumaq, Boks etmək, Yoqa etmək, İplə tullanmaq, Xizək sürmək, Çay süzmək, Saç daramaq, Üz qırxmaq, Dodaq boyamaq, Dırnaq tutmaq, Şam üfürmək, Şar şişirtmək, Hədiyyə açmaq, Qar topu atmaq, Ox atmaq, At minmək, Ştanqa qaldırmaq, Basketbol oynamaq, Ağcaqanad qovmaq, Pəncərə silmək, Tozsoran çəkmək, Körpə yatızdırmaq, İynə vurmaq, Pul saymaq, Taksi saxlamaq, Avtobusa çatmaq, Buzda sürüşmək, Soğan doğramaq, Xəmir yoğurmaq, Manqal yelləmək, Kabab çevirmək, Nərd atmaq, Skripka çalmaq, Yallı getmək, Göz vurmaq, Xoruldamaq, Hıçqırmaq, İmtahanda köçürmək, Klaviaturada yazmaq, Divar boyamaq, Ayaqqabı bağlamaq'),
    X('films', 'Filmlər və seriallar', '🎬', 'Titanik, Harri Potter, Üzüklərin Hökmdarı, Ulduz Müharibələri, Avatar, Matris, Yura Dövrü Parkı, Kral Şir, Buz Dövrü, Oyuncaq Hekayəsi, Şrek, Hörümçək Adam, Dəmir Adam, Qisasçılar, Betmen, Coker, Qladiator, Terminator, Rembo, Rokki, Forsaj, Karib Dənizi Piratları, Evdə Tək, Godzilla, Kinq Konq, Çənələr, İnterstellar, Başlanğıc, Barbi, Xaç Atası, Forrest Qamp, Ceyms Bond, Maska, Alatoran, Cumanci, Squid Game, Breaking Bad, Game of Thrones, Friends, Şerlok, Stranger Things, La Casa de Papel, Möhtəşəm Yüzil, Qurdlar Vadisi, Arşın mal alan, O olmasın bu olsun, Ögey ana, Uzaq sahillərdə, Yeddi oğul istərəm, Dəli Kür, Bəxt üzüyü, Bir məhəlləli iki oğlan, Əhməd haradadır, Qayınana, Böyük dayaq, Görüş, Nəsimi, Babək, Şərikli çörək, Bizim Cəbiş müəllim'),
    X('brands', 'Markalar', '🛍️', 'Coca-Cola, Pepsi, McDonald\'s, KFC, Burger King, Starbucks, Nike, Adidas, Puma, Zara, Gucci, Louis Vuitton, Chanel, Rolex, Apple, Samsung, Xiaomi, Sony, PlayStation, Nintendo, Google, YouTube, Instagram, TikTok, WhatsApp, Facebook, Netflix, Spotify, Amazon, Bolt, Uber, Wolt, Mercedes, BMW, Audi, Toyota, Tesla, Ferrari, Lamborghini, Porsche, Lada, Red Bull, Nutella, Snickers, Oreo, Kinder, Lays, Lego, Barbie, IKEA, Colgate, Nivea, SOCAR, Azercell, AZAL, Kapital Bank, Bravo, Araz, Bakı Elektronika'),
  ];
  const allPacks = () => [...EXTRA, ...WORD_PACKS];

  const SKEY = 'og_forehead_v1';
  const DEFAULTS = { pack: 'celebs', seconds: 60, tilt: true, invert: false };
  const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return { ...DEFAULTS }; } };
  const save = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  let S = null;
  let timer = null;
  let motionOff = null;
  const stop = () => { if (timer) clearInterval(timer); timer = null; if (motionOff) motionOff(); motionOff = null; };
  const cls = 'head-theme';
  const topbar = (title) => `<div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
    <button class="icon-btn" data-act="rules">?</button></div>`;
  const common = {
    exit: () => {
      const leave = () => { stop(); S = null; App.home(); };
      if (!S || ['intro', 'over'].includes(S.phase)) leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  function start() {
    S = { phase: 'intro', settings: load() };
    if (!allPacks().some((p) => p.id === S.settings.pack)) S.settings.pack = 'celebs';
    const st = S.settings;
    render(`
      ${topbar('Alnındakı Ad')}
      <div class="stack grow">
        <div class="center"><div style="font-size:80px;line-height:1.1">🤳</div><h1>Alnındakı Ad</h1>
          <div class="muted">Telefonu alnına qoy, dostların izah etsin, sən tap!</div></div>
        <div class="section-title" style="margin:6px 0 0">Kateqoriya</div>
        <div class="packs">${allPacks().map((p) => `<button class="pack ${st.pack === p.id ? 'on' : ''}" data-act="pack:${p.id}">
          ${st.pack === p.id ? '<span class="tick">✓</span>' : ''}<span class="pack-e">${p.emoji}</span><span class="pack-n">${esc(p.name)}</span></button>`).join('')}</div>
        <div class="card" style="padding:0 14px">
          <button class="opt opt-btn" data-act="sec"><div class="grow opt-t">⏱️ Vaxt</div><strong>${st.seconds} san ›</strong></button>
          <div class="opt"><div class="grow"><div class="opt-t">📱 Əyərək idarə et</div><div class="opt-d">Aşağı əy — tapdın, yuxarı əy — keç. Sönülü olsa, ekrana toxun.</div></div>
            <button class="switch ${st.tilt ? 'on' : ''}" data-act="tilt"></button></div>
          ${st.tilt ? `<div class="opt"><div class="grow"><div class="opt-t">🔄 İstiqaməti tərsinə çevir</div><div class="opt-d">Əyəndə tərsinə işləyirsə, bunu yandır</div></div>
            <button class="switch ${st.invert ? 'on' : ''}" data-act="inv"></button></div>` : ''}
        </div>
        <button class="btn" data-act="go">Başla ▶</button>
      </div>`, {
      ...common,
      pack: (id) => { st.pack = id; save(); start(); },
      sec: () => App.ui.numberSheet({ title: 'Vaxt', value: st.seconds / 15, min: 2, max: 12, unit: '× 15 saniyə', onConfirm: (v) => { st.seconds = v * 15; save(); start(); } }),
      tilt: () => { st.tilt = !st.tilt; save(); start(); },
      inv: () => { st.invert = !st.invert; save(); start(); },
      go: async () => {
        if (st.tilt && typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
          try { if ((await DeviceMotionEvent.requestPermission()) !== 'granted') { st.tilt = false; App.toast('Hərəkət icazəsi verilmədi — toxunaraq oyna'); } }
          catch (_) { st.tilt = false; }
        }
        countdown();
      },
    }, { cls });
  }

  // ---------- Motion ----------
  const TILT = 50;       // degrees from upright that count as an answer
  const UPRIGHT = 25;    // back within this angle = ready for the next answer
  const HOLD_MS = 250;   // the angle has to be held this long, so a jolt is never an answer
  const SMOOTH_MS = 150; // low-pass filter: keeps gravity, drops hand shake

  // Calls S.onTilt(true|false) on a deliberate tilt, and keeps the sideways stage the right way up.
  function watchMotion() {
    const st = S.settings;
    let v = null, last = 0, armed = false, zone = 0, since = 0;
    const onMotion = (e) => {
      const g = e.accelerationIncludingGravity;
      if (!g || g.x === null || g.y === null || g.z === null) return;
      const now = Date.now();
      const sign = isIOS ? -1 : 1; // make the vector point up on both platforms
      const raw = [g.x * sign, g.y * sign, g.z * sign];
      const k = v ? (now - last) / (SMOOTH_MS + now - last) : 1;
      v = v ? v.map((a, i) => a + (raw[i] - a) * k) : raw;
      last = now;
      const len = Math.hypot(...v);
      if (len < 3) return; // free fall / no usable reading

      // Which long edge is up? Only matters while the page itself is still portrait (see .head-stage)
      if (Math.abs(v[0]) > len * 0.6) document.documentElement.classList.toggle('head-flip', v[0] < 0);

      const deg = Math.asin(Math.max(-1, Math.min(1, -v[2] / len))) * 180 / Math.PI * (st.invert ? -1 : 1); // >0: screen toward the floor
      const z = deg > TILT ? 1 : deg < -TILT ? -1 : Math.abs(deg) < UPRIGHT ? 0 : null;
      if (z !== zone) { zone = z; since = now; }
      if (z === null || now - since < HOLD_MS) return;
      if (z === 0) armed = true;
      else if (armed && S.onTilt) { armed = false; S.onTilt(z > 0); }
    };
    window.addEventListener('devicemotion', onMotion);
    motionOff = () => window.removeEventListener('devicemotion', onMotion);
  }

  // Biggest font size at which the word still fits its box
  function fitWord(el) {
    let size = 150;
    do { el.style.fontSize = size + 'px'; size -= 6; }
    while (size > 24 && (el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight));
  }

  function countdown() {
    stop();
    S.phase = 'count';
    S.onTilt = null;
    watchMotion();
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (_) {}
    let n = 3;
    render(`<div class="head-stage"><div class="pass"><div style="font-size:20px">Telefonu yan tut və alnına qoy 🤳</div><div class="word-big" id="cd" style="font-size:120px">3</div>
      <div>Ekran dostlarına baxsın</div></div></div>`, {}, { cls: 'head-play' });
    const iv = setInterval(() => {
      n--;
      const el = document.getElementById('cd');
      if (!el) return clearInterval(iv);
      if (n > 0) { el.textContent = n; vibrate(30); } else { clearInterval(iv); play(); }
    }, 1000);
  }

  function play() {
    S.phase = 'play';
    const st = S.settings;
    const pack = allPacks().find((p) => p.id === st.pack);
    const next = () => App.Fresh.pick('forehead', pack.words, (x) => x.w).w;
    const results = [];
    let left = st.seconds;
    let word = next();
    let locked = false;
    render(`
      <div class="head-stage" id="stage">
        <div class="head-top"><span id="t">${left}</span><span class="muted">${esc(pack.emoji)} ${esc(pack.name)}</span></div>
        <div class="head-word" id="w">${esc(word)}</div>
        <div class="head-taps"><button data-act="skip">⏭ Keç</button><button data-act="ok">✅ Tapdım</button></div>
      </div>`, { skip: () => answer(false), ok: () => answer(true) }, { cls: 'head-play' });
    const stage = document.getElementById('stage');
    const wEl = document.getElementById('w');
    const show = (text) => { wEl.textContent = text; fitWord(wEl); };
    const refit = () => fitWord(wEl);
    refit();
    window.addEventListener('resize', refit);
    const offMotion = motionOff;
    motionOff = () => { offMotion(); window.removeEventListener('resize', refit); };

    function answer(ok) {
      if (locked || S.phase !== 'play') return;
      locked = true;
      results.push({ w: word, ok });
      vibrate(ok ? [40, 40, 40] : 120);
      beep(ok ? 880 : 220);
      stage.classList.add(ok ? 'flash-ok' : 'flash-skip');
      show(ok ? 'TAPDIN! 🎉' : 'KEÇ ⏭');
      setTimeout(() => {
        if (S.phase !== 'play') return;
        word = next();
        stage.classList.remove('flash-ok', 'flash-skip');
        show(word);
        locked = false;
      }, 900);
    }

    if (st.tilt) S.onTilt = answer;

    timer = setInterval(() => {
      left--;
      const t = document.getElementById('t');
      if (t) { t.textContent = left; if (left <= 5) t.style.color = '#fecaca'; }
      if (left <= 5 && left > 0) beep(600, 0.05);
      if (left <= 0) { stop(); vibrate([300, 100, 300]); beep(150, 0.5); over(results); }
    }, 1000);
  }

  let actx = null;
  function beep(freq, dur = 0.12) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(); const g = actx.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.15, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
      o.start(); o.stop(actx.currentTime + dur);
    } catch (_) {}
  }

  function over(results) {
    S.phase = 'over';
    try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (_) {}
    const ok = results.filter((r) => r.ok).length;
    render(`
      ${topbar('Nəticə')}
      <div class="stack grow">
        <div class="banner" style="background:linear-gradient(135deg,#0e7490,#22d3ee)"><div class="emoji">🎉</div><h2>${ok} söz tapdın!</h2>
          <p>${results.length - ok} söz keçildi</p></div>
        <div class="stack" style="gap:8px">${results.map((r) => `<div class="player-row"><span class="pname">${esc(r.w)}</span><span>${r.ok ? '✅' : '⏭'}</span></div>`).join('') || '<div class="muted center">Heç bir söz yoxdur</div>'}</div>
        <div class="grow"></div>
        <button class="btn" data-act="again">Növbəti oyunçu ▶</button>
        <button class="btn secondary" data-act="menu">Kateqoriyanı dəyiş</button>
      </div>`, { ...common, again: countdown, menu: start }, { cls });
  }

  function rules() {
    sheet(`<h2>Alnındakı Ad 🤳</h2>
      <p>1. Kateqoriya seç və <strong>Başla</strong>ya bas.</p>
      <p>2. Telefonu üfüqi (yan) tut və ekranı dostlarına tərəf alnına qoy.</p>
      <p>3. Dostların ekrandakı sözü izah edir, mahnı oxuyur və ya göstərir. Sən tapmağa çalışırsan.</p>
      <p>4. Tapdın? Telefonu <strong>aşağı əy</strong> ✅. Çətindir? <strong>Yuxarı əy</strong> ⏭. Sonra telefonu yenidən düz tut. Əyilmə işləmirsə, aşağıdakı düymələrə toxun.</p>
      <p>5. Vaxt bitəndə telefonu növbəti oyunçuya ver. Ən çox söz tapan qalib!</p>
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('forehead', { start });
})();
