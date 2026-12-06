// Qruplar — create, edit, pick and delete saved player groups (reachable from the home screen)
(() => {
  const { render, esc, Players, Groups } = App;

  const isActive = (g) => { const cur = Players.get(); return cur.length > 0 && Groups.sameSet(g.players, cur); };

  function list() {
    const groups = Groups.all();
    render(`
      <div class="topbar"><button class="icon-btn" data-act="back">‹</button><div class="title">Qruplar</div><span style="width:40px"></span></div>
      <div class="stack grow">
        <div class="muted">Dostlarınızı qrup kimi yadda saxlayın, oyuna başlayanda bir toxunuşla seçin.</div>
        <button class="btn" data-act="new">＋ Yeni qrup</button>
        ${groups.length ? '' : '<div class="card center muted" style="padding:28px">Hələ qrup yoxdur.<br>İlk qrupunuzu yaradın 👆</div>'}
        <div class="stack" style="gap:10px">
          ${groups.map((g) => `
            <div class="group-card ${isActive(g) ? 'active' : ''}">
              <div class="row">
                <strong class="grow" style="font-size:17px">${esc(g.name || 'Adsız qrup')}</strong>
                ${isActive(g) ? '<span class="pill" style="background:var(--green);color:#fff">Aktiv</span>' : ''}
                <span class="muted" style="font-size:13px">${g.players.length} nəfər</span>
              </div>
              <div class="who-list">${g.players.map((n) => `<span class="chip-name">${esc(n)}</span>`).join('')}</div>
              <div class="row" style="gap:8px">
                <button class="btn small" data-act="use:${g.id}" style="flex:1">${isActive(g) ? 'Seçilib ✓' : 'Bu qrupla oyna'}</button>
                <button class="btn small secondary" data-act="edit:${g.id}">✏️ Dəyiş</button>
                <button class="btn small secondary" data-act="del:${g.id}" aria-label="Sil">🗑</button>
              </div>
            </div>`).join('')}
        </div>
      </div>
    `, {
      back: App.home,
      new: () => edit({ id: 'g' + Date.now().toString(36), name: '', players: [] }, true),
      use: (id) => {
        const g = Groups.all().find((x) => x.id === id);
        Players.set(g.players.slice()); Groups.remember(g.players);
        App.toast(`${g.name || 'Qrup'} seçildi`); App.home();
      },
      edit: (id) => edit(Groups.all().find((x) => x.id === id), false),
      del: (id) => {
        const g = Groups.all().find((x) => x.id === id);
        App.ask(`"${g.name || 'Adsız qrup'}" silinsin?`, () => { Groups.remove(id); list(); }, 'Sil');
      },
    });
  }

  function edit(group, isNew) {
    const g = { ...group, players: group.players.slice() };
    const draw = () => {
      render(`
        <div class="topbar"><button class="icon-btn" data-act="back">‹</button><div class="title">${isNew ? 'Yeni qrup' : 'Qrupu dəyiş'}</div><span style="width:40px"></span></div>
        <div class="stack grow">
          <label class="muted" for="gname">Qrupun adı</label>
          <input type="text" id="gname" placeholder="Məsələn: Universitet dostları" maxlength="30" value="${esc(g.name)}" />
          <div class="muted" style="margin-top:6px">Oyunçular (${g.players.length})</div>
          <div class="stack" style="gap:8px">
            ${g.players.map((n, i) => `<div class="player-row"><span class="pname">${esc(n)}</span><button data-act="rm:${i}" aria-label="Sil">✕</button></div>`).join('')}
          </div>
          <form id="addForm" class="row">
            <input type="text" id="pname" placeholder="Oyunçunun adını yaz" maxlength="16" autocomplete="off" />
            <button class="btn small" type="submit">＋</button>
          </form>
          <div class="grow"></div>
          <button class="btn" data-act="save" ${g.players.length >= 2 ? '' : 'disabled'}>Yadda saxla</button>
          ${g.players.length < 2 ? '<div class="center muted" style="font-size:13px">Ən azı 2 oyunçu əlavə edin</div>' : ''}
        </div>
      `, {
        back: list,
        rm: (i) => { g.name = document.getElementById('gname').value; g.players.splice(+i, 1); draw(); },
        save: () => {
          g.name = document.getElementById('gname').value.trim();
          Groups.upsert(g);
          Players.set(g.players.slice());
          App.toast('Qrup yadda saxlanıldı');
          list();
        },
      });
      document.getElementById('addForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('pname').value.trim();
        if (!name) return;
        if (g.players.some((p) => p.toLowerCase() === name.toLowerCase())) return App.toast('Bu ad artıq var');
        g.name = document.getElementById('gname').value;
        g.players.push(name); draw();
        document.getElementById('pname').focus();
      });
    };
    draw();
  }

  App.groupsScreen = list;
})();
