// Alnındakı Ad — hold the phone on your forehead, friends explain the word, tilt down = found, tilt up = skip.
(() => {
  const { render, esc, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const X = (id, name, emoji, list) => ({ id, name, emoji, words: list.split(',').map((w) => ({ w: w.trim() })).filter((x) => x.w) });
  const EXTRA = [
    X('celebs', 'Məşhurlar', '⭐', 'Messi, Ronaldo, Eynşteyn, Mona Liza, Nizami Gəncəvi, Üzeyir Hacıbəyov, Rəşid Behbudov, Müslüm Maqomayev, Nəsimi, Füzuli, Elon Musk, Maykl Cekson, Napoleon, Kleopatra, Şekspir, Mosart, Pikasso, Bill Geyts, Stiv Cobs, Usain Bolt, Məhəmmədəli, Mo Salah, Neymar, Bethoven, Da Vinçi, Nyuton, Marko Polo, Çarli Çaplin, Natavan, Səməd Vurğun, Mirzə Cəlil, Əli və Nino, Koroğlu, Dədə Qorqud'),
    X('cartoon', 'Cizgi qəhrəmanları', '🧸', 'Mikki Maus, Tom və Cerri, Şrek, Simba, Pinokkio, Zoluşka, Alladin, Spayderman, Betmen, Supermen, Pikaçu, Sponcbob, Kral Şir, Qarlı qız, Şaxta baba, Cırtdan, Tıq-tıq xanım, Məlik Məmməd, Hulk, Elza, Nemo, Vinni Pux, Kolobok, Qırmızı papaq, Pəri, Div, Əjdaha, Robot, Pinqvin, Panda Po'),
    X('acts', 'Hərəkətlər', '🕺', 'Rəqs etmək, Üzmək, Velosiped sürmək, Selfi çəkmək, Diş fırçalamaq, Yuxulamaq, Asqırmaq, Gülmək, Ağlamaq, Qaçmaq, Futbol oynamaq, Gitara çalmaq, Yemək bişirmək, Maşın sürmək, Telefonla danışmaq, Ütü çəkmək, Paltar yumaq, Balıq tutmaq, Dağa çıxmaq, Kitab oxumaq, Şəkil çəkmək, Mahnı oxumaq, Boks etmək, Yoqa etmək, Tullanmaq, Xizək sürmək, Çay dəmləmək, Saç daramaq, Əl sıxmaq, Qucaqlamaq'),
    X('films', 'Filmlər və seriallar', '🎬', 'Titanik, Harri Potter, Üzüklərin Hökmdarı, Ulduz Müharibələri, Avatar, Matris, Yura Parkı, Arslan Kral, Dondurulmuş, Toy Story, Şrek, Hörümçək Adam, Dəmir Adam, Qisasçılar, Bəxt üzüyü, Uzaq sahillərdə, Ögey ana, O olmasın bu olsun, Arşın mal alan, Məhəllə, Qatır Məmməd, Babamın babasının babası, Yeddi oğul istərəm, Dəli Kür, Ad günü, Mavi Ekran, Squid Game, Breaking Bad, Game of Thrones, Friends'),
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

  function countdown() {
    S.phase = 'count';
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (_) {}
    let n = 3;
    render(`<div class="pass"><div class="muted" style="font-size:20px">Telefonu alnına qoy 🤳</div><div class="word-big" id="cd" style="font-size:120px">3</div>
      <div class="muted">Ekran dostlarına baxsın</div></div>`, {}, { cls: 'head-play' });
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
    let deck = shuffle(pack.words.map((x) => x.w));
    const results = [];
    let left = st.seconds;
    let word = deck.pop();
    let locked = false;
    render(`
      <div class="head-stage" id="stage">
        <div class="head-top"><span id="t">${left}</span><span class="muted">${esc(pack.emoji)} ${esc(pack.name)}</span></div>
        <div class="head-word" id="w">${esc(word)}</div>
        <div class="head-taps"><button data-act="skip">⏭ Keç</button><button data-act="ok">✅ Tapdım</button></div>
      </div>`, { skip: () => answer(false), ok: () => answer(true) }, { cls: 'head-play' });
    const stage = document.getElementById('stage');
    const wEl = document.getElementById('w');

    function answer(ok) {
      if (locked || S.phase !== 'play') return;
      locked = true;
      results.push({ w: word, ok });
      vibrate(ok ? [40, 40, 40] : 120);
      beep(ok ? 880 : 220);
      stage.classList.add(ok ? 'flash-ok' : 'flash-skip');
      wEl.textContent = ok ? 'TAPDIN! 🎉' : 'KEÇ ⏭';
      setTimeout(() => {
        if (S.phase !== 'play') return;
        if (!deck.length) deck = shuffle(pack.words.map((x) => x.w));
        word = deck.pop();
        stage.classList.remove('flash-ok', 'flash-skip');
        wEl.textContent = word;
        // in tilt mode wait until the phone is back upright
        if (!st.tilt) locked = false; else S.needNeutral = true;
      }, 900);
    }

    if (st.tilt) {
      S.needNeutral = false;
      const onMotion = (e) => {
        const g = e.accelerationIncludingGravity;
        if (!g || g.z === null) return;
        let z = g.z * (isIOS ? 1 : -1) * (st.invert ? -1 : 1); // >0: screen tilted toward the floor
        if (S.needNeutral) { if (Math.abs(z) < 3.5) { S.needNeutral = false; locked = false; } return; }
        if (z > 7) answer(true);
        else if (z < -7) answer(false);
      };
      window.addEventListener('devicemotion', onMotion);
      motionOff = () => window.removeEventListener('devicemotion', onMotion);
    }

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
      <p>4. Tapdın? Telefonu <strong>aşağı əy</strong> ✅. Çətindir? <strong>Yuxarı əy</strong> ⏭. Əyilmə işləmirsə, ekranın sağ/sol tərəfinə toxun.</p>
      <p>5. Vaxt bitəndə telefonu növbəti oyunçuya ver. Ən çox söz tapan qalib!</p>
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('forehead', { start });
})();
