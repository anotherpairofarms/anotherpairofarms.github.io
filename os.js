/* os.js — the fake Windows 98 desktop: GAMES folder, game windows, DOS prompt, Start menu, dialogs */
(function () {
  'use strict';
  const A = window.APA, G = 'assets/gifs/', SND = window.SND, SECS = window.PAGES || [];
  const R = Math.random, pick = (a) => a[(R() * a.length) | 0];
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const IG = 'https://www.instagram.com/anotherpairofarms/?hl=en';
  const play = (n, o) => SND.play(n, Object.assign({ vol: .4 }, o));
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const has = (f) => !!A.meta[f];
  let zTop = 3300;

  /* ───────── dialogs: draggable message boxes, used everywhere on the site ───────── */
  function dialog(o) {
    const d = document.createElement('div'); d.className = 'w98 dlg'; d.style.zIndex = ++zTop;
    const n = $$('.dlg').length;
    d.style.left = Math.max(8, Math.min(innerWidth - 400, innerWidth / 2 - 190 + n * 26)) + 'px'; d.style.top = Math.max(70, Math.min(innerHeight - 240, innerHeight / 2 - 110 + n * 26)) + 'px';
    const ic = o.icon ? `<div class="dico ${o.icon}">${{ error: '×', info: 'i', warn: '!', q: '?' }[o.icon] || ''}</div>` : '';
    d.innerHTML = `<div class="w-tb"><span>${o.title || 'A.P.A.'}</span><i><b data-dx>×</b></i></div><div class="w-body">${ic}<div style="flex:1;min-width:0">${o.html || ''}</div></div><div class="dbtns">${(o.buttons || ['OK']).map((b, i) => `<span class="btn" data-db="${i}">${b}</span>`).join('')}</div>`;
    document.body.appendChild(d);
    const close = () => d.remove();
    d.addEventListener('pointerdown', () => { d.style.zIndex = ++zTop; });
    d.addEventListener('click', (e) => { const bt = e.target.closest('[data-db]'), x = e.target.closest('[data-dx]'); if (x) { close(); o.onBtn && o.onBtn(-1, d); return; } if (bt) { const r = o.onBtn ? o.onBtn(+bt.dataset.db, d) : undefined; if (r !== false) close(); } });
    const tb = $('.w-tb', d); let sx, sy, ox, oy, drag = false;
    tb.addEventListener('pointerdown', (e) => { if (e.target.closest('b')) return; drag = true; sx = e.clientX; sy = e.clientY; ox = d.offsetLeft; oy = d.offsetTop; tb.setPointerCapture(e.pointerId); });
    tb.addEventListener('pointermove', (e) => { if (!drag) return; d.style.left = Math.max(-200, Math.min(innerWidth - 80, ox + e.clientX - sx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 40, oy + e.clientY - sy)) + 'px'; });
    ['pointerup', 'pointercancel'].forEach((ev) => tb.addEventListener(ev, () => { drag = false; }));
    const f = $('input', d); if (f) setTimeout(() => f.focus(), 30);
    play(o.icon === 'error' ? 'deny' : 'ui', { vol: .4 });
    return d;
  }
  window.WIN = { dialog, alert: (msg, icon, title) => dialog({ title: title || 'A.P.A.', html: msg, icon: icon || 'info' }) };
  const goto = (id) => window.APAFX && window.APAFX.goto(id);
  window.APA_OS = { open: (id) => { if (window.__openWin) window.__openWin(id); } };

  /* ───────── settings / tools ───────── */
  const TIPS = ['You get one life in Space Arms. Shields absorb a hit. Bombs erase every bullet.', 'Double-click an icon to open it. Or tap it, if you are on a phone.', 'There are 6 secrets on this site. Some are typed. Some are clicked. One involves doing nothing.', 'Start → Run… understands a few words. Try HELP.', 'Every gif that shows up twice is mirrored or recoloured. We checked.', 'Click anything. Click everything.'];
  const toolDo = {
    crt() { document.body.classList.toggle('crt'); LS.set('apa_crt', document.body.classList.contains('crt') ? '1' : '0'); sync(); },
    pixel() { window.APA_NOPIXEL = !window.APA_NOPIXEL; LS.set('apa_nopix', window.APA_NOPIXEL ? '1' : '0'); sync(); },
    sfx() { SND.setSite(!SND.state.site); play('ui'); sync(); },
    about() { dialog({ title: 'About A.P.A.', html: '<b>A.P.A. Web 98</b><br>Version 1.0 (Build 1998)<br>Copyright © another pair of arms<br><br>Licensed to: <b>you</b>, for scrolling.', icon: 'info' }); },
    tips() { dialog({ title: 'Tip of the Day', html: `<b>Did you know...</b><br><br>${pick(TIPS)}`, icon: 'info' }); },
    run() {
      const d = dialog({ title: 'Run', html: '<div style="display:flex;gap:10px;align-items:center"><img src="' + G + 'earth-slow-shine.gif" width="32" height="32" style="object-fit:contain" alt=""><span>Type the name of a program, folder, or document, and it will be opened for you.</span></div><div style="margin-top:10px">Open: <input class="field" id="run-t" style="width:210px;padding:2px 4px" autocomplete="off"></div>', buttons: ['OK', 'Cancel'], onBtn: (i, dd) => { if (i !== 0) return; const v = $('#run-t', dd).value.trim(); const r = window.APA_RUN ? window.APA_RUN(v, 'run') : null; if (typeof r === 'string' && r) window.toast && window.toast(r); else if (r === null || r === undefined) dialog({ title: v || 'Run', html: `Cannot find the file '${v.replace(/</g, '&lt;')}' (or one of its components). Make sure the path and filename are correct.`, icon: 'error' }); } });
      const f = $('#run-t', d); if (f) f.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = d.querySelector('[data-db="0"]'); b && b.click(); } });
    },
    shutdown() { dialog({ title: 'Shut Down Windows', html: '<b>What do you want the computer to do?</b><br><label><input type="radio" name="sdm" value="off" checked> Shut down</label><br><label><input type="radio" name="sdm" value="restart"> Restart</label><br><label><input type="radio" name="sdm" value="dos"> Restart in MS-DOS mode</label>', icon: 'q', buttons: ['OK', 'Cancel'], onBtn: (i, d) => { if (i === 0) { const v = (d.querySelector('input:checked') || {}).value; shutdown(v); } } }); },
  };
  window.APA_TOOLS = toolDo;
  const sync = () => { $$('[data-do=crt]').forEach((n) => n.classList.toggle('ck', document.body.classList.contains('crt'))); $$('[data-do=pixel]').forEach((n) => n.classList.toggle('ck', !window.APA_NOPIXEL)); $$('[data-do=sfx]').forEach((n) => n.classList.toggle('ck', SND.state.site)); };
  if (LS.get('apa_crt') === '1') document.body.classList.add('crt'); window.APA_NOPIXEL = LS.get('apa_nopix') === '1'; document.addEventListener('apa:snd', sync);
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-do]'); if (!t) return; e.preventDefault(); const fn = toolDo[t.dataset.do]; if (fn) fn(); const sm = $('#startmenu'); if (sm) { sm.classList.remove('on'); const s = $('#os-start'); s && s.classList.remove('on'); } });

  /* ───────── the desktop ───────── */
  const os = $('#os'); if (!os) return;
  const I = (f) => `<img src="${G}${has(f) ? f : 'star-3.gif'}" alt="">`;
  os.innerHTML = `<div class="os-wall"></div><div class="os-hint">◄ double-click GAMES</div>
    <div class="os-icons">
      <a class="dicon" href="#" data-open-win="games" data-dbl><span class="folder"></span><span>GAMES</span></a>
      <a class="dicon" href="#" data-open-win="dos" data-dbl><span class="dosico">C:\\&gt;_</span><span>MS-DOS Prompt</span></a>
      <a class="dicon" href="#" data-open-win="dream" data-dbl>${I('i-57850.gif')}<span>DREAM.EXE</span></a>
      <a class="dicon" href="#photos" data-dbl>${I('i-75733.gif')}<span>Photos &amp; Video</span></a>
      <a class="dicon" href="#" data-open-win="readme" data-dbl>${I('i-3238.gif')}<span>README.TXT</span></a>
      <a class="dicon" href="https://www.instagram.com/anotherpairofarms/" target="_blank" rel="noopener noreferrer" data-dbl>${I('hand-0033.gif')}<span>Instagram (shortcut)</span></a>
      <a class="dicon" href="https://www.youtube.com/@anotherpairofarms" target="_blank" rel="noopener noreferrer" data-dbl>${I('television-0032.gif')}<span>YouTube (shortcut)</span></a>
      <a class="dicon" href="https://www.tiktok.com/@anotherpairofarms" target="_blank" rel="noopener noreferrer" data-dbl>${I('n-012.gif')}<span>TikTok (shortcut)</span></a>
      <a class="dicon" href="#" data-bin data-dbl><span class="bin"></span><span>Recycle Bin</span></a>
    </div>
    <div class="os-wins" id="os-wins"></div>
    <div class="os-task"><button class="btn" id="os-start"><b>▞</b> Start</button><span class="sepv"></span><div id="os-tasks"></div><div class="os-tray"><span id="os-clock">12:00 PM</span></div></div>
    <nav id="startmenu" aria-label="start menu"></nav>
    <div class="os-off" id="os-off"><div>It's now safe to turn off<br>your computer.<br><small><a href="#" data-do-restart>restart</a></small></div></div>`;

  const gtr = (id, name, size, type, f) => `<tr data-game="${id}" tabindex="0"><td><img src="${G}${has(f) ? f : 'star-3.gif'}" alt=""> ${name}</td><td>${size}</td><td>${type}</td><td>11/08/1998</td></tr>`;
  const WINS = {
    games: { title: 'GAMES', icon: 'floppy-disk-0106.gif', w: 560, x: 44, y: 34, menu: ['File', 'Edit', 'View', 'Help'], status: ['5 object(s)', 'C:\\GAMES'], body: () => `<div class="w-tool"><span class="btn">◄ Back</span><span class="btn">► Fwd</span><span class="btn">▲ Up</span><span class="field addr">C:\\GAMES</span></div>
      <div class="gl inset"><table class="gtable"><thead><tr><th>Name</th><th>Size</th><th>Type</th><th>Modified</th></tr></thead><tbody>${gtr('space', 'SPACE ARMS.EXE', '642 KB', 'Application', '9.gif')}${gtr('zelda', 'LEGEND OF ARMS.EXE', '1.2 MB', 'Application', 'mastersword-2026.png')}${gtr('notes', 'CATCH THE NOTES.EXE', '310 KB', 'Application', 'imus09.gif')}${gtr('dream', 'DREAM.EXE', '1.4 MB', 'Application', 'i-57850.gif')}${gtr('readme', 'README.TXT', '1 KB', 'Text Document', 'i-3238.gif')}</tbody></table></div>
      <div class="w-tool gbtns"><span class="hint">Select a game, then Open. Or double-click.</span><span class="btn hot" data-g-open>Open</span><span class="btn" data-ow="x">Close</span></div>` },
    space: { title: 'Space Arms', icon: '9.gif', w: 740, x: 70, y: 12, menu: ['Game', 'Options', 'Help'], status: ['one life · five bosses', 'Press New Game'], init: 'space', body: () => `<div class="stage" id="stage" tabindex="0" aria-label="space arms game"><div class="layer l1"></div><div class="layer l2"></div><div class="layer l3"></div>
        <div class="hud"><span>SCORE <b id="g-score">000000</b></span><span class="lives" id="g-lives"></span><span>HI <b id="g-hi">000000</b></span></div>
        <div class="bossbar" id="g-boss"><span id="g-bossname">BOSS</span><i></i></div><div class="warn" id="g-warn">⚠ WARNING ⚠</div>
        <div class="ov" id="g-ov"><h3 id="g-title">SPACE ARMS</h3><p id="g-msg">one life. no mercy. five bosses.<br>arrows / WASD move · SPACE shoot · B bomb · M mute<br>touch: drag to fly (auto-fire) · tap 💣</p><span class="btn hot big" id="g-start">▶ New Game</span></div></div>
      <div class="ctrlbar"><span>◄ ▲ ▼ ► / WASD</span><span>SPACE fire · B bomb</span><span class="btn" id="g-mute">🔊 sound</span></div><div class="tpad" id="g-pad"><span class="btn" id="g-bomb">💣 BOMB</span></div>` },
    zelda: { title: 'Legend of Arms', icon: 'mastersword-2026.png', w: 700, x: 52, y: 8, menu: ['Quest', 'Items', 'Help'], status: ['the hub is safe', '3 shards · 3 rooms'], init: 'zelda', body: () => `<div class="zwrap" id="zwrap" tabindex="0" aria-label="legend of arms game"><div class="zstage" id="zstage"></div><div class="zhud" id="z-hud"></div>
        <div class="ov" id="z-ov"><h3 id="z-title">LEGEND OF ARMS</h3><p id="z-msg">a hand. a sword in a stone. three shards of the triforce.<br>arrows / WASD walk · SPACE swing · E interact<br>take the sword. fix the triforce. don't die.</p><span class="btn hot big" id="z-start">▶ Begin Quest</span></div></div>
      <div class="ctrlbar"><span>◄ ▲ ▼ ► / WASD</span><span>SPACE swing · E interact</span><span class="btn" id="z-mute">🔊 sound</span></div>
      <div class="tpad" id="z-pad"><span class="btn" data-k="ArrowLeft">◀</span><span class="btn" data-k="ArrowUp">▲</span><span class="btn" data-k="ArrowDown">▼</span><span class="btn" data-k="ArrowRight">▶</span><span class="btn hot" data-k=" ">⚔</span><span class="btn" data-k="e">E</span></div>` },
    dream: { title: 'Dream - dream.exe', icon: 'i-57850.gif', w: 1000, x: 30, y: 6, menu: ['File', 'Help'], status: ['walk with arrows / WASD', 'Enter to touch · 1-4 effects'], body: () => `<div class="dream-host"><iframe id="dream-frame" title="Dream (a game you can walk around in)" data-lazy-src="dream/dream.html" allow="autoplay"></iframe></div>` },
    notes: { title: 'Catch the Notes', icon: 'imus09.gif', w: 700, x: 80, y: 20, menu: ['File', 'Effects', 'Help'], status: ['3 lives', 'speeds up'], init: 'notes', body: () => `<div class="znote" id="nstage" tabindex="0" aria-label="catch the notes game"><div class="zhud" id="n-hud" style="font:16px 'Courier New';color:#fff;text-shadow:2px 2px #000;gap:16px"><span>SCORE <b id="n-score">0</b></span><span id="n-lives"></span><span>COMBO <b id="n-combo">x1</b></span></div>
        <div class="ov" id="n-ov"><h3 id="n-title">CATCH THE NOTES</h3><p id="n-msg">catch the notes. the band's real songs are up in section 01.<br>move: mouse / touch / ← → · catch notes, dodge skulls<br>every note you catch plays a note.</p><span class="btn hot big" id="n-start">▶ Record</span></div></div>
      <div class="ctrlbar"><span>mouse / touch / ← →</span><span>3 lives · speeds up</span><span class="btn" id="n-mute">🔊 sound</span></div>` },
    dos: { title: 'MS-DOS Prompt - BASEMENT', icon: '30.gif', w: 640, x: 120, y: 40, menu: [], status: ['type HELP', '<span id="egg-count">0</span>/6 secrets'], init: 'dos', body: () => `<div class="dos" id="dos"><div id="dos-out"></div><div class="dos-in"><span id="dos-prompt">C:\\BASEMENT&gt;</span><input id="dos-input" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="command"></div></div>` },
    readme: { title: 'README.TXT - Notepad', icon: 'i-3238.gif', w: 420, x: 150, y: 60, menu: ['File', 'Edit', 'Search', 'Help'], status: [''], body: () => `<pre class="note-pre">ARMS ARCADE\n-----------\n4 games. no saves. no excuses.\n\nSPACE ARMS\n  one life. five bosses.\n  they get meaner.\n\nLEGEND OF ARMS\n  pull the sword.\n  fix the triforce.\n\nCATCH THE NOTES\n  catch the notes.\n  dodge the skulls.\n\nDREAM\n  you fell asleep.\n  walk through the doors.\n\nMS-DOS PROMPT\n  type HELP.\n\nthere are 6 secrets on this site.\nwe are not telling you where.</pre>` },
  };
  const wins = $('#os-wins'), tasks = $('#os-tasks'); let activeWin = null;
  const winEl = (id) => $(`.osw[data-win="${id}"]`, wins);
  function focusWin(w) { $$('.osw', wins).forEach((x) => { x.querySelector('.w-tb').classList.toggle('off', x !== w); }); $$('.task', tasks).forEach((t) => t.classList.toggle('act', t.dataset.task === (w && w.dataset.win))); if (w) { w.style.zIndex = ++zTop > 3600 ? (zTop = 3300) : zTop; w.style.zIndex = 10 + $$('.osw', wins).length; $$('.osw', wins).forEach((x) => { if (x !== w && +x.style.zIndex >= +w.style.zIndex) x.style.zIndex = +w.style.zIndex - 1; }); } activeWin = w; }
  function openWin(id) {
    const d = WINS[id]; if (!d) return;
    let w = winEl(id);
    if (!w) {
      w = document.createElement('div'); w.className = 'osw w98'; w.dataset.win = id; const W = Math.min(d.w, os.clientWidth - 8); w.style.cssText = `left:${Math.max(4, Math.min(d.x, os.clientWidth - W - 4))}px;top:${d.y}px;width:${W}px`;
      w.innerHTML = `<div class="w-tb"><img class="ico" src="${G}${has(d.icon) ? d.icon : 'star-3.gif'}" alt=""><span>${d.title}</span><i><b data-ow="min">_</b><b data-ow="max">□</b><b data-ow="x">×</b></i></div>${d.menu && d.menu.length ? `<div class="w-menu">${d.menu.map((m) => `<span>${m}</span>`).join('')}</div>` : ''}<div class="w-body">${d.body()}</div><div class="w-status">${d.status.map((s) => `<span>${s}</span>`).join('')}</div>`;
      wins.appendChild(w);
      const t = document.createElement('span'); t.className = 'btn task act'; t.dataset.task = id; t.innerHTML = `<img src="${G}${has(d.icon) ? d.icon : 'star-3.gif'}" alt=""><span>${d.title}</span>`; tasks.appendChild(t);
      if (d.init === 'dos') { window.APA_DOS_INIT && window.APA_DOS_INIT(); } else if (d.init && window.GAME_INIT && window.GAME_INIT[d.init]) window.GAME_INIT[d.init]();
      // drag
      const tb = $('.w-tb', w); let sx, sy, ox, oy, drag = false;
      tb.addEventListener('pointerdown', (e) => { focusWin(w); if (e.target.closest('b') || matchMedia('(max-width: 820px)').matches) return; drag = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop; tb.setPointerCapture(e.pointerId); });
      tb.addEventListener('pointermove', (e) => { if (!drag) return; w.style.left = Math.max(-w.offsetWidth + 80, Math.min(os.clientWidth - 80, ox + e.clientX - sx)) + 'px'; w.style.top = Math.max(0, Math.min(os.clientHeight - 60, oy + e.clientY - sy)) + 'px'; });
      ['pointerup', 'pointercancel'].forEach((ev) => tb.addEventListener(ev, () => { drag = false; }));
      w.addEventListener('pointerdown', () => focusWin(w));
    }
    const hint = $('.os-hint', os); if (hint) hint.remove();
    w.style.display = ''; w.classList.remove('min'); const tk = $(`.task[data-task="${id}"]`, tasks); if (!tk) { /* re-add after close */ const t = document.createElement('span'); t.className = 'btn task act'; t.dataset.task = id; t.innerHTML = `<img src="${G}${has(d.icon) ? d.icon : 'star-3.gif'}" alt=""><span>${d.title}</span>`; tasks.appendChild(t); }
    const lz = w.querySelector('iframe[data-lazy-src]'); if (lz && !lz.getAttribute('src')) lz.setAttribute('src', lz.dataset.lazySrc);
    focusWin(w); play('ui', { vol: .3 }); window.dispatchEvent(new Event('resize'));
    const f = $('input#dos-input', w); if (f) setTimeout(() => f.focus({ preventScroll: true }), 60);
  }
  window.__openWin = (id) => openWin(id);
  function closeWin(w) { const lz = w.querySelector('iframe[data-lazy-src]'); if (lz) lz.removeAttribute('src'); w.style.display = 'none'; const tk = $(`.task[data-task="${w.dataset.win}"]`, tasks); if (tk) tk.remove(); play('ui', { vol: .25 }); const rest = $$('.osw', wins).filter((x) => x.style.display !== 'none'); focusWin(rest[rest.length - 1] || null); }
  os.addEventListener('click', (e) => {
    const ow = e.target.closest('[data-ow]'); if (ow) { const w = ow.closest('.osw'); if (!w) return; const k = ow.dataset.ow; if (k === 'x') closeWin(w); else if (k === 'min') { w.style.display = 'none'; w.classList.add('min'); focusWin(null); } else if (k === 'max') { w.classList.toggle('max'); play('whoosh', { vol: .3 }); window.dispatchEvent(new Event('resize')); } return; }
    const task = e.target.closest('.task'); if (task) { const w = winEl(task.dataset.task); if (!w) return; if (w.style.display === 'none') { w.style.display = ''; w.classList.remove('min'); focusWin(w); window.dispatchEvent(new Event('resize')); } else if (activeWin === w) { w.style.display = 'none'; w.classList.add('min'); focusWin(null); } else focusWin(w); return; }
    const ic = e.target.closest('[data-open-win]'); if (ic && !ic._skip) { e.preventDefault(); openWin(ic.dataset.openWin); return; }
    if (e.target.closest('[data-bin]')) { e.preventDefault(); dialog({ title: 'Recycle Bin', html: 'The Recycle Bin is empty.<br><small>(everything on this site was already thrown out.)</small>', icon: 'info' }); return; }
    const row = e.target.closest('tr[data-game]'); if (row) { $$('tr[data-game].sel', os).forEach((r) => r.classList.remove('sel')); row.classList.add('sel'); if (matchMedia('(pointer: coarse)').matches) openWin(row.dataset.game); else play('ui', { vol: .2 }); return; }
    if (e.target.closest('[data-g-open]')) { const r = $('tr[data-game].sel', os); if (r) openWin(r.dataset.game); else { play('deny', { vol: .4 }); window.toast && window.toast('select a game first.'); } return; }
    if (e.target.closest('[data-do-restart]')) { e.preventDefault(); $('#os-off').classList.remove('on'); return; }
  });
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.apa === 'dream-close') { const w = winEl('dream'); if (w) closeWin(w); } });
  os.addEventListener('dblclick', (e) => { const row = e.target.closest('tr[data-game]'); if (row) openWin(row.dataset.game); });
  os.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const r = e.target.closest && e.target.closest('tr[data-game]'); if (r) openWin(r.dataset.game); } });
  /* desktop icons: select, then double-click to open (single tap on touch) */
  let lastIcon = null, lastT = 0; const coarse = matchMedia('(pointer: coarse)').matches;
  os.addEventListener('click', (e) => { const ic = e.target.closest('.dicon[data-dbl]'); if (!ic) { $$('.dicon.sel', os).forEach((n) => n.classList.remove('sel')); return; } const now = performance.now(); if (coarse || (lastIcon === ic && now - lastT < 700)) { lastIcon = null; const h = ic.getAttribute('href'); if (h && h.length > 1 && h[0] === '#') { e.preventDefault(); goto(h.slice(1)); } return; } e.preventDefault(); e.stopImmediatePropagation(); $$('.dicon.sel', os).forEach((n) => n.classList.remove('sel')); ic.classList.add('sel'); lastIcon = ic; lastT = now; play('ui', { vol: .2 }); }, true);
  function shutdown(v) { if (v === 'restart') { $$('.osw', wins).forEach((w) => closeWin(w)); window.toast && window.toast('restarting...'); } else if (v === 'dos') openWin('dos'); else { $('#os-off').classList.add('on'); play('down', { vol: .5 }); } }

  /* start menu */
  const sm = $('#startmenu'), st = $('#os-start');
  const mi = (img, label, attrs) => `<li><a class="mi" ${attrs}>${img ? I(img) : ''}<span>${label}</span></a></li>`;
  sm.innerHTML = `<div class="brandcol"><b>A.P.A. <em>98</em></b></div><ul>
    <li><button class="mi">${I('floppy-disk-0106.gif')}<span>Programs</span><i class="ar">▶</i></button><ul>${mi('floppy-disk-0106.gif', 'GAMES', 'href="#" data-open-win="games"')}${mi('9.gif', 'Space Arms', 'href="#" data-open-win="space"')}${mi('mastersword-2026.png', 'Legend of Arms', 'href="#" data-open-win="zelda"')}${mi('imus09.gif', 'Catch the Notes', 'href="#" data-open-win="notes"')}${mi('i-57850.gif', 'Dream', 'href="#" data-open-win="dream"')}${mi('30.gif', 'MS-DOS Prompt', 'href="#" data-open-win="dos"')}</ul></li>
    <li><button class="mi">${I('earth-slow-shine.gif')}<span>Site</span><i class="ar">▶</i></button><ul>${SECS.map((s) => mi(s.icon, s.name, `href="#${s.id}"`)).join('')}</ul></li>
    <li><button class="mi">${I('i-3238.gif')}<span>Documents</span><i class="ar">▶</i></button><ul>${mi('i-75733.gif', 'photos & videos', 'href="#photos"')}${mi('i-3238.gif', 'README.TXT', 'href="#" data-open-win="readme"')}</ul></li>
    <li><button class="mi">${I('alarm-19.gif')}<span>Settings</span><i class="ar">▶</i></button><ul><li><button class="mi" data-do="sfx"><span>Sound Effects</span></button></li><li><button class="mi" data-do="crt"><span>CRT Scanlines</span></button></li><li><button class="mi" data-do="pixel"><span>Pixel Transitions</span></button></li></ul></li>
    <li><button class="mi">${I('hand-0033.gif')}<span>Find</span><i class="ar">▶</i></button><ul>${mi('floppy-disk-0106.gif', 'Every GIF…', 'href="#" data-museum')}</ul></li>
    <li><button class="mi" data-do="tips">${I('star-3.gif')}<span>Tip of the Day</span></button></li><li><button class="mi" data-do="run">${I('earth-slow-shine.gif')}<span>Run…</span></button></li><hr>
    <li><button class="mi" data-do="shutdown">${I('alarm-19.gif')}<span>Shut Down…</span></button></li></ul>`;
  st.addEventListener('click', (e) => { e.stopPropagation(); const on = sm.classList.toggle('on'); st.classList.toggle('on', on); play('ui', { vol: .3 }); });
  sm.addEventListener('click', (e) => { const li = e.target.closest('li'); const sub = li && li.querySelector(':scope > ul'); if (sub && e.target.closest('.mi') && !e.target.closest('ul ul')) { e.stopPropagation(); li.classList.toggle('open'); return; } if (e.target.closest('a.mi, button.mi[data-do]')) { sm.classList.remove('on'); st.classList.remove('on'); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('#startmenu, #os-start')) { sm.classList.remove('on'); st.classList.remove('on'); } });
  sync();

  const clock = $('#os-clock'); const tick = () => { const d = new Date(); let h = d.getHours(), m = d.getMinutes(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; clock.textContent = `${h}:${String(m).padStart(2, '0')} ${ap}`; }; tick(); setInterval(tick, 15000);
  /* the art archive: double-click opens big */
  document.addEventListener('click', (e) => { const f = e.target.closest('[data-open]'); if (!f) return; const file = f.dataset.open, m = A.meta[file]; const d = dialog({ title: file + ' — Image Preview', html: `<div style="text-align:center;line-height:0"><img src="${G}${file}" width="${m[0]}" height="${m[1]}" style="max-width:100%;height:auto" alt=""></div>`, buttons: ['Close'] }); d.style.width = Math.min(innerWidth * .94, m[0] + 60) + 'px'; });
  /* shop + jukebox gags */
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-act]'); if (!a) return; if (a.dataset.act === 'cart') { play('deny', { vol: .5 }); dialog({ title: 'Runtime Error 429', html: 'Out of stock.<br><small>everything is out of stock. we have nothing. dm us.</small>', icon: 'error' }); } if (a.dataset.act === 'track') { play('deny', { vol: .4 }); window.toast && window.toast('no tape. first track drops soon.'); } });
})();
