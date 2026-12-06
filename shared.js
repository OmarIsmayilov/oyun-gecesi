// Shared UI pieces used by several games: bottom sheet, players screen, secret peek card, reveal
App.ui = (() => {
  const { render, esc, vibrate, Players } = App;

  function sheet(html, onMount) {
    const ov = document.createElement('div');
    ov.className = 'sheet-ov';
    ov.innerHTML = `<div class="sheet fade-in"><div class="grip"></div>${html}</div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    onMount && onMount(ov.querySelector('.sheet'), close);
    return close;
  }

  // Saved groups: every group that starts a game is remembered
  const GKEY = 'og_groups';
  const loadGroups = () => { try { return JSON.parse(localStorage.getItem(GKEY)) || []; } catch (_) { return []; } };
  const saveGroup = (names) => {
    const key = names.join('|').toLowerCase();
    const groups = loadGroups().filter((g) => g.join('|').toLowerCase() !== key);
    groups.unshift(names);
    localStorage.setItem(GKEY, JSON.stringify(groups.slice(0, 12)));
  };

  // "Kim oynayır?" screen. opts: { title, recommended, warnText, cls, onBack, onHelp, onNext(names) }
  function players(opts) {
    let list = Players.get();
    const draw = () => {
      const groups = loadGroups();
      render(`
        <div class="topbar"><button class="icon-btn" data-act="back">‹</button><div class="title">${esc(opts.title)}</div>
          <button class="icon-btn" data-act="help">?</button></div>
        <div class="stack grow">
          <div class="muted" style="font-size:18px">Kim oynayır?</div>
          <div class="stack" style="gap:8px">
            ${list.map((n, i) => `<div class="player-row"><span class="pname">${esc(n)}</span><button data-act="remove:${i}" aria-label="Sil">✕</button></div>`).join('')}
          </div>
          <form id="addForm" class="row">
            <input type="text" id="pname" placeholder="Oyunçunun adını yaz" maxlength="16" autocomplete="off" />
            <button class="btn small" type="submit">＋</button>
          </form>
          <div class="grow"></div>
          ${groups.length ? '<button class="btn secondary" data-act="groups">Saxlanmış qrupdan seç</button>' : ''}
          <button class="btn" data-act="next" ${list.length ? '' : 'disabled'}>Davam et</button>
        </div>
      `, {
        back: opts.onBack, help: opts.onHelp,
        remove: (i) => { list.splice(+i, 1); Players.set(list); draw(); },
        groups: () => sheet(`<h2>Qrup seç</h2><div class="stack" style="gap:8px">
            ${groups.map((g, i) => `<button class="group-btn" data-g="${i}">${g.map(esc).join(', ')}<span>›</span></button>`).join('')}</div>`,
          (el, close) => el.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => {
            list = groups[+b.dataset.g].slice(); Players.set(list); close(); draw();
          })),
        next: () => {
          if (list.length < 2) return App.toast('Ən azı 2 oyunçu lazımdır');
          const go = () => { saveGroup(list); opts.onNext(list.slice()); };
          if (list.length >= opts.recommended) return go();
          sheet(`<p class="center" style="font-size:20px;margin:8px 0 18px">${esc(opts.warnText)}</p>
            <button class="btn" data-a>Oyunçu əlavə et</button>
            <button class="btn ghost" data-b style="margin-top:8px">Yenə də oyna</button>`, (el, close) => {
            el.querySelector('[data-a]').onclick = () => { close(); document.getElementById('pname').focus(); };
            el.querySelector('[data-b]').onclick = () => { close(); go(); };
          });
        },
      }, { cls: opts.cls });
      document.getElementById('addForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('pname').value.trim();
        if (!name) return;
        if (list.some((p) => p.toLowerCase() === name.toLowerCase())) return App.toast('Bu ad artıq var');
        list.push(name); Players.set(list); draw();
        document.getElementById('pname').focus();
      });
    };
    draw();
  }

  // Secret card: cover with the player's name; pull up (or tap) to see what's underneath.
  // Returns HTML; call bindPeek(onSeen) after render.
  const peekHtml = (name, underHtml, color) => `
    <div class="peek" id="peek">
      <div class="under" style="background:${color}">${underHtml}</div>
      <div class="cover" id="cover">
        <div class="cover-name">${esc(name)}</div>
        <div class="cover-hint">↑<br>Yuxarı çək və saxla</div>
      </div>
    </div>`;

  function bindPeek(onSeen) {
    const peek = document.getElementById('peek');
    const cover = document.getElementById('cover');
    const maxLift = () => -(peek.querySelector('.under').offsetHeight + 12);
    let startY = null;
    const seen = () => { if (peek.dataset.seen) return; peek.dataset.seen = '1'; vibrate(40); onSeen(); };
    cover.addEventListener('pointerdown', (e) => {
      startY = e.clientY; cover.setPointerCapture(e.pointerId);
      cover.style.transition = 'transform .2s'; cover.style.transform = `translateY(${maxLift() * 0.35}px)`;
    });
    cover.addEventListener('pointermove', (e) => {
      if (startY === null) return;
      const dy = Math.max(maxLift(), Math.min(0, e.clientY - startY + maxLift() * 0.35));
      cover.style.transition = 'none'; cover.style.transform = `translateY(${dy}px)`;
      if (dy < maxLift() * 0.6) seen();
    });
    const drop = () => { startY = null; cover.style.transition = 'transform .3s cubic-bezier(.2,.9,.3,1.2)'; cover.style.transform = ''; };
    cover.addEventListener('pointerup', drop);
    cover.addEventListener('pointercancel', drop);
    cover.addEventListener('click', () => {
      if (peek.dataset.seen) return;
      cover.style.transition = 'transform .25s'; cover.style.transform = `translateY(${maxLift()}px)`;
      seen(); setTimeout(drop, 1500);
    });
  }

  // Dramatic typewriter on black, then calls done()
  function suspense(text, done) {
    render(`<div class="suspense"><span id="type"></span></div>`, {}, { cls: 'blackout' });
    const el = document.getElementById('type');
    let i = 0;
    const iv = setInterval(() => {
      if (!document.getElementById('type')) return clearInterval(iv);
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) {
        clearInterval(iv);
        let dots = 0;
        const d = setInterval(() => {
          if (!document.getElementById('type')) return clearInterval(d);
          el.textContent = text + '.'.repeat((dots++ % 3) + 1);
          if (dots > 5) { clearInterval(d); vibrate([100, 60, 200]); done(); }
        }, 380);
      }
    }, 70);
  }

  // −/+ number picker sheet. opts: { title, value, min, max, unit, random (bool), onConfirm(value|'random') }
  function numberSheet(opts) {
    let v = opts.value === 'random' ? opts.min : opts.value;
    sheet(`<h2 class="center">${esc(opts.title)}</h2>
      <div class="row" style="justify-content:center;gap:28px;margin:18px 0">
        <button class="round-btn" data-m>−</button><span class="big-num" id="nv">${v}</span><button class="round-btn" data-p>＋</button></div>
      ${opts.unit ? `<div class="center muted" style="margin-top:-10px;margin-bottom:14px">${esc(opts.unit)}</div>` : ''}
      ${opts.random ? '<button class="btn secondary" data-r>🎲 Təsadüfi</button>' : ''}
      <button class="btn" data-c style="margin-top:8px">Təsdiqlə</button>`, (el, close) => {
      const nv = el.querySelector('#nv');
      el.querySelector('[data-m]').onclick = () => { v = Math.max(opts.min, v - 1); nv.textContent = v; };
      el.querySelector('[data-p]').onclick = () => { v = Math.min(opts.max, v + 1); nv.textContent = v; };
      if (opts.random) el.querySelector('[data-r]').onclick = () => { close(); opts.onConfirm('random'); };
      el.querySelector('[data-c]').onclick = () => { close(); opts.onConfirm(v); };
    });
  }

  return { sheet, players, peekHtml, bindPeek, suspense, numberSheet, saveGroup };
})();
