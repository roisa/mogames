/* Mo Factory – menu screens: home, factory (world) selection, level map and the collection book. */
(function () {
  const MF = window.MF, $ = MF.$, $$ = MF.$$;
  const t = (k, v) => MF.i18n.t(k, v), L = (o) => o[MF.i18n.lang] || o.en;

  /* ---------- home ---------- */
  const Home = {
    render() {
      $('#miFactory').innerHTML = MF.Art.station('wash'); $('#miBook').innerHTML = MF.Art.jelly('star', 'yellow');
      const age = MF.Save.data.age; $$('#age button').forEach((b) => b.classList.toggle('on', b.dataset.a === age));
      const all = Book.ids(), got = all.filter((id) => MF.Save.data.found[id]).length;
      $('#bookCount').textContent = got + ' / ' + all.length;
      if (!$('#hbItems').children.length) {
        const fruit = ['apple', 'banana', 'orange', 'grapes', 'strawberry', 'pineapple', 'pear', 'watermelon'];
        $('#hbItems').innerHTML = fruit.concat(fruit).map((f) => `<img src="art/products/${f}.webp" alt="" loading="lazy" draggable="false">`).join('');
      }
      MF.Prayer.renderChip(Date.now());
    },
    init() {
      $('#goPlay').onclick = () => { MF.Audio.sfx.tap(); Worlds.render(); MF.UI.show('worlds'); };
      $('#goFactory').onclick = () => { MF.Audio.sfx.tap(); MF.Factory.render(); MF.UI.show('factory'); };
      $('#goBook').onclick = () => { MF.Audio.sfx.tap(); Book.render(); MF.UI.show('book'); };
      $('#age').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; MF.Save.data.age = b.dataset.a; MF.Save.save(); MF.Audio.sfx.tap(); Home.render(); });
      $('#setBtn').onclick = () => MF.UI.gate(() => MF.Parents.open());
    },
  };

  /* ---------- factories (worlds) ---------- */
  const Worlds = {
    render() {
      const total = MF.WORLDS.reduce((a, w) => a + MF.Save.totalStars(w.id), 0);
      // the app lists only factories that are ready (App Review: no coming-soon content); the website shows them all
      $('#wlist').innerHTML = MF.WORLDS.filter(w => w.ready || !window.MoGamesApp).map((w, i) => {
        const sv = MF.Save.world(w.id), done = Object.keys(sv.stars).length, stars = MF.Save.totalStars(w.id);
        const open = w.ready && total >= w.need;
        const status = !w.ready ? `<span class="wsoon">${t('soon')}</span>` : !open ? `<span class="wsoon">${t('needStars', { n: w.need })}</span>`
          : `<span class="wprog"><i style="width:${Math.round((done / w.levels) * 100)}%"></i></span><span class="wnum">${t('levelsDone', { a: done, b: w.levels })} · <img src="art/f/star.webp" alt=""> ${stars}</span>`;
        return `<button class="wcard${open ? '' : ' locked'}" data-w="${w.id}" style="--a:${w.colors[0]};--b:${w.colors[1]}">
          <span class="wbadge">${MF.Art.badge(w.badge)}${open ? '' : '<img class="wlock" src="art/f/padlock.webp" alt="">'}</span>
          <span class="winfo"><small>${i + 1}</small><b class="fun">${L(w.name)}</b>${status}</span>
          ${open ? '<img class="wgo" src="ui/play.webp" alt="">' : ''}</button>`;
      }).join('');
    },
    init() {
      $('#wlist').addEventListener('click', (e) => {
        const b = e.target.closest('.wcard'); if (!b) return;
        if (b.classList.contains('locked')) { MF.Audio.sfx.oops(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); MF.UI.toast(t('soon')); return; }
        MF.Audio.sfx.tap(); MF.Game.openWorld(b.dataset.w);
      });
    },
  };

  /* ---------- level map ---------- */
  const Map = {
    render(wid) {
      const w = MF.WORLDS.find((x) => x.id === wid), levels = MF.LEVELS[wid], sv = MF.Save.world(wid);
      $('#mapT').textContent = L(w.name); $('#mapStars').textContent = MF.Save.totalStars(wid) + ' / ' + levels.length * 3;
      $('#map').style.setProperty('--a', w.colors[0]); $('#map').style.setProperty('--b', w.colors[1]);
      const X = [50, 76, 62, 30, 20], ROW = 104, SEC = 62; let y = 16, html = '', pts = [];
      levels.forEach((lv, i) => {
        if (i % 5 === 0) { html += `<div class="msec fun" style="top:${y}px"><span>${t('sec.' + lv.id)}</span></div>`; y += SEC; }
        const x = X[i % 5], st = sv.stars[lv.id] || 0, locked = lv.id > sv.open, cur = lv.id === sv.open && !st;
        const art = locked ? 'node-silver' : lv.boss ? 'node-boss' : st ? 'node-gold' : 'node-green';
        pts.push([x, y + 40]);
        html += `<button class="node${locked ? ' lock' : ''}${cur ? ' cur' : ''}${lv.boss ? ' boss' : ''}" data-n="${lv.id}" style="left:${x}%;top:${y}px" aria-label="Level ${lv.id}">
          <img class="nart" src="art/f/${art}.webp" alt="" draggable="false"><b class="fun">${locked ? '' : lv.id}</b>
          ${locked ? '<img class="nlock" src="art/f/padlock.webp" alt="">' : ''}
          <span class="nst">${[1, 2, 3].map((k) => `<i class="${k <= st ? 'on' : ''}"></i>`).join('')}</span></button>`;
        y += ROW;
      });
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
      $('#path').style.height = y + 30 + 'px';
      $('#path').innerHTML = `<svg class="trail" viewBox="0 0 100 ${y + 30}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".55"/><path d="${d}" fill="none" stroke="#4a2c14" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".45"/></svg>` + html;
    },
    focus() { const c = $('#path .cur') || $$('#path .node:not(.lock)').pop(); if (c) setTimeout(() => c.scrollIntoView({ block: 'center' }), 60); },
    init() {
      $('#path').addEventListener('click', (e) => {
        const b = e.target.closest('.node'); if (!b) return;
        if (b.classList.contains('lock')) { MF.Audio.sfx.oops(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
        MF.Audio.sfx.tap(); MF.Game.start(+b.dataset.n);
      });
    },
  };

  /* ---------- collection book ---------- */
  const Book = {
    /* every product used by the first world, in a steady order */
    ids() { return Object.keys(MF.PRODUCTS).filter((id) => { const p = MF.PRODUCTS[id]; return !p.jelly || Book.JELLY.includes(id); }); },
    JELLY: ['jelly-circle-red', 'jelly-circle-blue', 'jelly-circle-green', 'jelly-circle-pink', 'jelly-circle-yellow', 'jelly-circle-orange', 'jelly-square-yellow', 'jelly-square-green', 'jelly-square-blue', 'jelly-square-orange', 'jelly-square-pink', 'jelly-square-purple', 'jelly-square-red',
      'jelly-triangle-yellow', 'jelly-triangle-purple', 'jelly-triangle-green', 'jelly-triangle-red', 'jelly-triangle-blue', 'jelly-triangle-orange', 'jelly-star-yellow', 'jelly-star-pink', 'jelly-star-orange', 'jelly-heart-orange', 'jelly-heart-red', 'jelly-heart-blue', 'jelly-heart-pink'],
    render() {
      const found = MF.Save.data.found, ids = Book.ids();
      const sec = (cat) => {
        const list = ids.filter((id) => MF.PRODUCTS[id].category === cat), got = list.filter((id) => found[id]).length;
        return `<h4 class="fun">${t('cat.' + cat)} <small>${got} / ${list.length}</small></h4><div class="stickers">` + list.map((id) =>
          found[id] ? `<button class="stk" data-p="${id}"><span>${MF.Art.pimg(id)}</span><small>${MF.Products.name(id)}</small></button>`
            : `<span class="stk off"><span>${MF.Art.pimg(id)}</span><small>?</small></span>`).join('') + '</div>';
      };
      const ms = Object.keys(MF.MACHINES).filter((m) => MF.MACHINES[m].world === 'w1' && MF.MACHINES[m].kind !== 'fixed' || m === 'pack');
      const mach = `<h4 class="fun">${t('cat.machine')} <small>${ms.filter((m) => MF.Save.data.machines.includes(m)).length} / ${ms.length}</small></h4><div class="stickers">` + ms.map((m) => {
        const on = MF.Save.data.machines.includes(m), art = MF.MACHINES[m].kind === 'station' ? MF.Art.station(m) : m === 'pack' ? MF.Art.box() : MF.Art.label(m === 'colorSort' ? { color: 'red' } : m === 'shapeSort' ? { shape: 'star' } : { size: 'l' });
        return on ? `<button class="stk" data-say="${L(MF.MACHINES[m].name)}"><span>${art}</span><small>${L(MF.MACHINES[m].name)}</small></button>` : `<span class="stk off"><span>${art}</span><small>?</small></span>`;
      }).join('') + '</div>';
      $('#bookIn').innerHTML = `<p class="hintline">${t('bookS')}</p>` + sec('fruit') + sec('vegetable') + sec('sweet') + mach;
    },
    init() {
      $('#bookIn').addEventListener('click', (e) => {
        const b = e.target.closest('button.stk'); if (!b) return;
        MF.Audio.sfx.tap(); MF.Audio.say(b.dataset.say || MF.Products.name(b.dataset.p));
        b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing');
      });
    },
  };

  MF.Screens = { Home, Worlds, Map, Book, init() { Home.init(); Worlds.init(); Map.init(); Book.init(); Home.render(); } };
  MF.on('lang', () => { Home.render(); if (MF.scene === 'worlds') Worlds.render(); if (MF.scene === 'book') Book.render(); if (MF.scene === 'map' && MF.Game.world) Map.render(MF.Game.world); });
  MF.on('scene', (e) => { if (e.s === 'home') Home.render(); if (e.s === 'worlds') Worlds.render(); if (e.s === 'map' && MF.Game.world) { Map.render(MF.Game.world); Map.focus(); } });
  MF.on('save:reset', () => Home.render());
})();
