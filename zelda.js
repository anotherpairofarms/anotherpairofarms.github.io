/* zelda.js — THE LEGEND OF ARMS. a hand. a sword. three shards of a triforce. */
(function () {
  'use strict';
  const G = 'assets/gifs/', M = window.APA.meta, SND = window.SND;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0];
  const has = (f) => !!M[f];
  const T = 48, WW = 768, HH = 528;

  function boot() {
    const wrap = document.getElementById('zwrap'); if (!wrap || wrap.dataset.ready) return; wrap.dataset.ready = 1;
    const $ = (id) => document.getElementById(id);
    const st = $('zstage'), ov = $('z-ov'), hud = $('z-hud'), title = $('z-title'), msg = $('z-msg'), muteBtn = $('z-mute');
    const snd = (n, o) => SND.play(n, Object.assign({ game: true, vol: .35 }, o));
    const lab = () => { muteBtn.textContent = SND.state.game ? '🔊 sound' : '🔇 muted'; }; lab();
    muteBtn.addEventListener('click', () => { SND.setGame(!SND.state.game); lab(); }); document.addEventListener('apa:snd', lab);
    const fit = () => { const s = Math.min(1.3, wrap.clientWidth / WW); st.style.transform = `scale(${s})`; st.style.left = Math.max(0, (wrap.clientWidth - WW * s) / 2) + 'px'; wrap.style.height = Math.round(HH * s) + 'px'; wrap.dataset.s = s; };
    fit(); addEventListener('resize', fit);

    const ROOMS = {
      hub: { bg: '736.gif', doors: { left: 1, right: 1, top: 1 }, rocks: [[3, 2, 1, 1], [12, 2, 1, 1], [3, 8, 1, 1], [12, 8, 1, 1]], en: [] },
      left: { bg: '094.gif', doors: { right: 1 }, rocks: [[5, 3, 1, 2], [9, 6, 2, 1], [4, 8, 1, 1]], en: [['skel', 5, 6], ['eye', 12, 2], ['eye', 12, 8], ['devil', 8, 4], ['devil', 7, 8]], boss: ['crow', 10, 5] },
      right: { bg: 'pdj50154.gif', doors: { left: 1 }, rocks: [[4, 3, 1, 1], [8, 5, 2, 1], [11, 8, 1, 1], [5, 8, 1, 1]], en: [['bat', 6, 3], ['bat', 9, 8], ['bat', 11, 4], ['devil', 5, 6]], boss: ['skull', 11, 5] },
      top: { bg: '064.gif', doors: { bottom: 1 }, rocks: [[3, 5, 1, 1], [12, 5, 1, 1], [7, 4, 2, 1]], en: [['skel', 4, 3], ['skel', 11, 3], ['eye', 8, 2]], boss: ['garg', 8, 4] },
    };
    const LINK = { hub: { left: ['left', 'right'], right: ['right', 'left'], top: ['top', 'bottom'] }, left: { right: ['hub', 'left'] }, right: { left: ['hub', 'right'] }, top: { bottom: ['hub', 'top'] } };
    const ET = {
      bat: { f: 'animated-gifs-death-13.gif', w: 46, hp: 1, sp: 120, pts: 5 },
      skel: { f: has('n-066.gif') ? 'n-066.gif' : '30.gif', w: 50, hp: 3, sp: 62, pts: 15 },
      eye: { f: 'i-57850.gif', w: 42, hp: 2, sp: 0, pts: 10, shoot: 2.2 },
      devil: { f: 'devil-cute-0561.gif', w: 34, hp: 1, sp: 90, pts: 5 },
      crow: { f: 'i-7101.gif', w: 120, hp: 14, sp: 70, pts: 100, boss: 1 },
      skull: { f: '30.gif', w: 86, hp: 16, sp: 45, pts: 100, boss: 1 },
      garg: { f: 'animated-gifs-death-51.gif', w: 100, hp: 22, sp: 55, pts: 150, boss: 1 },
    };

    const S = { run: false, room: 'hub', hp: 5, sword: false, shards: 0, inv: 0, t0: 0, vis: true, state: {}, dir: 'right', swing: 0, hitSet: new Set(), won: false };
    const P = { x: 384, y: 400, w: 30, h: 30 };
    let ents = [], statics = [], walls = [], keys = {};

    const zel = (f, w, cls = '') => { const i = new Image(); i.src = G + f; i.className = 'zent ' + cls; i.style.width = w + 'px'; i.draggable = false; st.appendChild(i); return i; };
    const setPos = (e) => { e.el.style.transform = `translate(${(e.x - e.w / 2).toFixed(1)}px,${(e.y - e.h / 2).toFixed(1)}px)${e.flip ? ' scaleX(-1)' : ''}${e.rot ? ` rotate(${e.rot}deg)` : ''}`; };
    const add = (f, w, o) => { const m = M[f] || [w, w]; const e = Object.assign({ f, w, h: w * m[1] / m[0], x: 0, y: 0, vx: 0, vy: 0, t: 0 }, o); e.el = zel(f, w, o && o.cls); ents.push(e); setPos(e); return e; };
    const killE = (e) => { e.dead = true; e.el.remove(); };

    /* hud */
    function drawHud() {
      let h = ''; for (let i = 0; i < 5; i++) h += `<img src="${G}heart-0533.gif" width="22" height="22" style="opacity:${i < S.hp ? 1 : .22}" alt="">`;
      h += '&nbsp;'; for (let i = 0; i < 3; i++) h += `<span class="shard ${i < S.shards ? 'on' : ''}"></span>`;
      if (S.sword) h += `&nbsp;<img src="${G}mastersword-2026.png" height="26" alt="" style="width:auto">`;
      hud.innerHTML = h;
    }

    /* rooms */
    const rect = (x, y, w, h) => ({ x, y, w, h });
    function buildRoom(id, from) {
      ents.forEach((e) => e.el.remove()); ents = []; statics.forEach((s) => s.remove()); statics = []; walls = [];
      const r = ROOMS[id]; S.room = id; st.style.background = `url(assets/tex/${r.bg}) 0 0 / 192px`;
      st.querySelectorAll('.wall,.rock,.zdoor').forEach((n) => n.remove());
      const addWall = (x, y, w, h) => { walls.push(rect(x, y, w, h)); const d = document.createElement('div'); d.className = 'wall'; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; st.appendChild(d); statics.push(d); };
      const dl = r.doors.left, dr = r.doors.right, dt = r.doors.top, db = r.doors.bottom;
      // top/bottom walls with optional door gap (cols 7-8)
      if (dt) { addWall(0, 0, 7 * T, T); addWall(9 * T, 0, 7 * T, T); } else addWall(0, 0, WW, T);
      if (db) { addWall(0, HH - T, 7 * T, T); addWall(9 * T, HH - T, 7 * T, T); } else addWall(0, HH - T, WW, T);
      if (dl) { addWall(0, 0, T, 4 * T); addWall(0, 7 * T, T, 4 * T); } else addWall(0, 0, T, HH);
      if (dr) { addWall(WW - T, 0, T, 4 * T); addWall(WW - T, 7 * T, T, 4 * T); } else addWall(WW - T, 0, T, HH);
      r.rocks.forEach(([x, y, w, h]) => { walls.push(rect(x * T, y * T, w * T, h * T)); const d = document.createElement('div'); d.className = 'rock'; d.style.cssText = `left:${x * T + 2}px;top:${y * T + 2}px;width:${w * T - 4}px;height:${h * T - 4}px`; st.appendChild(d); statics.push(d); });
      // door glow
      const glow = (x, y, w, h) => { const d = document.createElement('div'); d.className = 'zdoor'; d.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:radial-gradient(ellipse,rgba(255,220,120,.55),transparent 70%);pointer-events:none`; st.appendChild(d); statics.push(d); };
      if (dl) glow(0, 4 * T, T, 3 * T); if (dr) glow(WW - T, 4 * T, T, 3 * T); if (dt) glow(7 * T, 0, 2 * T, T); if (db) glow(7 * T, HH - T, 2 * T, T);
      // pedestal
      if (id === 'hub') { const stand = has('stand-2026.png') ? 'stand-2026.png' : 'stand-1998.png'; const pe = add(stand, 120, { type: 'stand', x: 384, y: 262, cls: '' }); pe.el.style.zIndex = 2; if (!S.sword) { const sw = add('mastersword-2026.png', 34, { type: 'swordonstand', x: 384, y: 226 }); sw.el.style.zIndex = 3; } }
      // enemies for this room
      const state = S.state[id] || (S.state[id] = { dead: {}, boss: false });
      (r.en || []).forEach((spec, i) => { if (state.dead[i]) return; spawn(spec[0], spec[1] * T + T / 2, spec[2] * T + T / 2, i); });
      if (r.boss && !state.boss) spawn(r.boss[0], r.boss[1] * T + T / 2, r.boss[2] * T + T / 2, 'boss');
      // entry position
      if (from === 'left') { P.x = T + 22; P.y = 5.5 * T; } else if (from === 'right') { P.x = WW - T - 22; P.y = 5.5 * T; } else if (from === 'top') { P.x = 384; P.y = T + 22; } else if (from === 'bottom') { P.x = 384; P.y = HH - T - 22; }
      drawHud();
    }
    function spawn(kind, x, y, idx) {
      const d = ET[kind];
      return add(d.f, d.w, { type: 'enemy', kind, boss: d.boss, idx, x, y, hp: Math.round(d.hp), mhp: d.hp, sp: d.sp, pts: d.pts, dirT: 0, vx: 0, vy: 0, shotT: rnd(.8, 2.2), hurtT: 0, ph: R() * 6.28, hit: .8, state: 'move', st: rnd(1, 2.5) });
    }

    /* physics helpers */
    const hitsWall = (x, y, w, h) => walls.some((q) => x - w / 2 < q.x + q.w && x + w / 2 > q.x && y - h / 2 < q.y + q.h && y + h / 2 > q.y);
    function moveEnt(e, dx, dy) { const w = e.w * .6, h = e.h * .6; if (!hitsWall(e.x + dx, e.y, w, h)) e.x += dx; if (!hitsWall(e.x, e.y + dy, w, h)) e.y += dy; }
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const eshot = (x, y, ang, sp) => add('exclamation-points-014.gif', 20, { type: 'eshot', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, hit: .6, life: 3 });

    /* player visuals */
    const pEl = zel('hand-0033.gif', 46, ''); pEl.style.zIndex = 6;
    const swEl = zel('mastersword-2026.png', 34, ''); swEl.style.zIndex = 7; swEl.style.display = 'none'; swEl.style.transformOrigin = '50% 8%';
    function drawPlayer() {
      const rot = { right: 0, down: 90, up: -90, left: 0 }[S.dir], flip = S.dir === 'left';
      const ph = 46 * (M['hand-0033.gif'] ? M['hand-0033.gif'][1] / M['hand-0033.gif'][0] : .6);
      pEl.style.transform = `translate(${P.x - 23}px,${P.y - ph / 2}px) ${flip ? 'scaleX(-1)' : ''} rotate(${rot}deg)`;
      pEl.style.opacity = S.inv > 0 ? (Math.floor(performance.now() / 70) % 2 ? .3 : 1) : 1;
    }

    /* swing */
    function swing() {
      if (!S.sword) { snd('deny', { vol: .4 }); window.toast && window.toast('you have no sword. find the pedestal.'); return; }
      if (S.swing > 0) return; S.swing = .24; S.hitSet = new Set(); snd('sword', { vol: .4 });
      const base = { down: 0, right: -90, up: 180, left: 90 }[S.dir];
      swEl.style.display = 'block'; swEl.style.left = '0'; swEl.style.top = '0';
      const sx = P.x - 17, sy = P.y - 6;
      swEl.style.transform = `translate(${sx}px,${sy}px) rotate(${base - 80}deg)`;
      try { swEl.animate([{ transform: `translate(${sx}px,${sy}px) rotate(${base - 80}deg)` }, { transform: `translate(${sx}px,${sy}px) rotate(${base + 80}deg)` }], { duration: 220, easing: 'ease-out' }); } catch (e) {}
      setTimeout(() => { swEl.style.display = 'none'; }, 230);
    }
    const swingRect = () => { const r = 62, v = { right: [P.x + r / 2 + 6, P.y, r, 58], left: [P.x - r / 2 - 6, P.y, r, 58], up: [P.x, P.y - r / 2 - 6, 58, r], down: [P.x, P.y + r / 2 + 6, 58, r] }[S.dir]; return { x: v[0], y: v[1], w: v[2], h: v[3] }; };
    const ov2 = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;

    /* interact */
    function interact() {
      const pe = ents.find((e) => e.type === 'stand'); if (!pe || S.room !== 'hub' || dist(P, pe) > 125) return;
      if (!S.sword) {
        S.sword = true; const sw = ents.find((e) => e.type === 'swordonstand'); if (sw) killE(sw); snd('up', { vol: .6 }); snd('bonus', { vol: .5 }); drawHud();
        window.toast && window.toast('you pulled the Master Sword. (space to swing)'); window.APAFX && window.APAFX.pixelBurst(innerWidth / 2, innerHeight / 2, 30);
      } else if (S.shards >= 3) win();
      else { snd('deny', { vol: .4 }); window.toast && window.toast(`the pedestal hums. ${3 - S.shards} shard${3 - S.shards > 1 ? 's' : ''} missing.`); }
    }
    function win() {
      S.run = false; S.won = true; const secs = Math.round((performance.now() - S.t0) / 1000);
      let best = null; try { best = +localStorage.getItem('apa_ztime') || null; if (!best || secs < best) { localStorage.setItem('apa_ztime', secs); best = secs; } } catch (e) {}
      snd('up', { vol: .7 }); [0, 150, 300, 450].forEach((d) => setTimeout(() => snd('bonus', { vol: .5 }), d));
      const r = wrap.getBoundingClientRect(); window.APAFX && [0, 200, 400].forEach((d) => setTimeout(() => window.APAFX.pixelBurst(r.left + r.width / 2, r.top + r.height / 2, 40, d === 200), d));
      title.textContent = 'TRIFORCE OF ARMS'; msg.innerHTML = `the arms are united.<br>time ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · best ${Math.floor(best / 60)}:${String(best % 60).padStart(2, '0')}`; $('z-start').textContent = '▶ PLAY AGAIN'; ov.classList.remove('hide');
      document.dispatchEvent(new CustomEvent('apa:zwin'));
    }
    function die() {
      S.run = false; snd('down', { vol: .6 }); title.textContent = 'YOU DIED'; msg.innerHTML = `the hand falls.<br>shards kept: ${S.shards}/3 · try again`; $('z-start').textContent = '▶ CONTINUE'; ov.classList.remove('hide'); S.dead = true;
    }
    function start() {
      if (S.won || !S.t0) { Object.assign(S, { room: 'hub', hp: 5, sword: false, shards: 0, state: {}, won: false }); S.t0 = performance.now(); buildRoom('hub', null); P.x = 384; P.y = 400; }
      else if (S.dead) { S.hp = 5; S.dead = false; buildRoom('hub', null); P.x = 384; P.y = 400; }
      S.inv = 1.2; S.run = true; ov.classList.add('hide'); wrap.focus({ preventScroll: true }); drawHud(); snd('ui', { vol: .5 });
    }
    $('z-start').addEventListener('click', start);
    buildRoom('hub', null);

    /* input */
    const inView = () => { const r = wrap.getBoundingClientRect(); return r.bottom > innerHeight * .25 && r.top < innerHeight * .75; };
    const typing = () => /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    const GK = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd', 'e', 'W', 'A', 'S', 'D', 'E', 'j', 'J'];
    addEventListener('keydown', (e) => {
      if (!inView() || typing()) return;
      if (e.key === 'Enter' && !S.run) { start(); e.preventDefault(); return; }
      if (!S.run || !GK.includes(e.key)) return; e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'j') swing(); else if (k === 'e') interact(); else keys[k] = true;
    });
    addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    document.querySelectorAll('#z-pad [data-k]').forEach((b) => { const k = b.dataset.k.toLowerCase(); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!S.run) return; if (k === ' ') swing(); else if (k === 'e') interact(); else keys[k] = true; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { keys[k] = false; })); });
    new IntersectionObserver((es) => { S.vis = es[0].isIntersecting; }, { threshold: .05 }).observe(wrap);

    /* loop */
    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      drawPlayer();
      if (!S.run || !S.vis || document.hidden) return;
      S.inv = Math.max(0, S.inv - dt); S.swing = Math.max(0, S.swing - dt);
      let dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), dy = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (dx || dy) { if (Math.abs(dx) >= Math.abs(dy) && dx) S.dir = dx > 0 ? 'right' : 'left'; else if (dy) S.dir = dy > 0 ? 'down' : 'up'; const n = Math.hypot(dx, dy); const sp = 160 * dt; const mx = dx / n * sp, my = dy / n * sp; if (!hitsWall(P.x + mx, P.y, P.w, P.h)) P.x += mx; if (!hitsWall(P.x, P.y + my, P.w, P.h)) P.y += my; }
      // room transitions
      const r = ROOMS[S.room];
      let ex = null; if (P.x < 6) ex = 'left'; else if (P.x > WW - 6) ex = 'right'; else if (P.y < 6) ex = 'top'; else if (P.y > HH - 6) ex = 'bottom';
      if (ex && LINK[S.room][ex]) { const [to, from] = LINK[S.room][ex]; buildRoom(to, from); snd('whoosh', { vol: .3 }); return; }
      P.x = Math.max(8, Math.min(WW - 8, P.x)); P.y = Math.max(8, Math.min(HH - 8, P.y));

      const pr = { x: P.x, y: P.y, w: P.w, h: P.h }; const sr = S.swing > 0 ? swingRect() : null;
      for (const e of ents) {
        if (e.dead) continue; e.t += dt; if (e.hurtT > 0) e.hurtT -= dt;
        if (e.type === 'enemy') {
          const kd = ET[e.kind];
          if (e.hurtT > 0) { moveEnt(e, e.kx * dt * 3, e.ky * dt * 3); }
          else if (e.kind === 'bat') { e.dirT -= dt; if (e.dirT <= 0) { e.dirT = rnd(.4, 1); const a = R() < .5 ? Math.atan2(P.y - e.y, P.x - e.x) + rnd(-1, 1) : R() * 6.28; e.vx = Math.cos(a) * e.sp; e.vy = Math.sin(a) * e.sp; } moveEnt(e, e.vx * dt, e.vy * dt); }
          else if (e.kind === 'skel') { const a = Math.atan2(P.y - e.y, P.x - e.x); moveEnt(e, Math.cos(a) * e.sp * dt, Math.sin(a) * e.sp * dt); e.flip = P.x < e.x; }
          else if (e.kind === 'devil') { e.st -= dt; if (e.st <= 0) { e.st = rnd(.8, 1.4); const a = Math.atan2(P.y - e.y, P.x - e.x); e.vx = Math.cos(a) * 240; e.vy = Math.sin(a) * 240; } e.vx *= .94; e.vy *= .94; moveEnt(e, e.vx * dt, e.vy * dt); }
          else if (e.kind === 'eye') { e.shotT -= dt; if (e.shotT <= 0) { e.shotT = kd.shoot * rnd(.9, 1.3); eshot(e.x, e.y, Math.atan2(P.y - e.y, P.x - e.x), 170); } }
          else if (e.kind === 'crow') {
            if (e.state === 'move') { const a = Math.atan2(P.y - e.y, P.x - e.x) + Math.sin(e.t) * .8; moveEnt(e, Math.cos(a) * e.sp * dt, Math.sin(a) * e.sp * dt); e.st -= dt; if (e.st <= 0) { e.state = 'tel'; e.st = .7; e.el.style.filter = 'drop-shadow(0 0 10px #f00)'; snd('alarm', { vol: .2 }); } }
            else if (e.state === 'tel') { e.st -= dt; if (e.st <= 0) { e.state = 'dash'; e.st = .55; const a = Math.atan2(P.y - e.y, P.x - e.x); e.vx = Math.cos(a) * 340; e.vy = Math.sin(a) * 340; e.el.style.filter = ''; snd('pass', { vol: .4 }); } }
            else { moveEnt(e, e.vx * dt, e.vy * dt); e.st -= dt; if (e.st <= 0) { e.state = 'move'; e.st = rnd(1.4, 2.4); } }
          }
          else if (e.kind === 'skull') { const a = Math.atan2(P.y - e.y, P.x - e.x); moveEnt(e, Math.cos(a) * e.sp * dt, Math.sin(a) * e.sp * dt); e.shotT -= dt; if (e.shotT <= 0) { e.shotT = 1.8; for (let i = 0; i < 8; i++) eshot(e.x, e.y, i / 8 * 6.283 + e.t, 150); snd('shoot', { vol: .15, rate: .7 }); e.sp2 = (e.sp2 || 0) + 1; if (e.sp2 % 3 === 0) spawn('bat', e.x, e.y, 'x'); } }
          else if (e.kind === 'garg') { e.st -= dt; if (e.st <= 0) { e.st = rnd(1.8, 2.6); const a = Math.atan2(P.y - e.y, P.x - e.x); e.vx = Math.cos(a) * 280; e.vy = Math.sin(a) * 280; } e.vx *= .93; e.vy *= .93; moveEnt(e, e.vx * dt, e.vy * dt); e.shotT -= dt; if (e.shotT <= 0) { e.shotT = 1.3; const a = Math.atan2(P.y - e.y, P.x - e.x); for (let i = -2; i <= 2; i++) eshot(e.x, e.y, a + i * .24, 190); snd('shoot', { vol: .15, rate: .6 }); } }
          // sword hit
          if (sr && !S.hitSet.has(e) && ov2(sr, { x: e.x, y: e.y, w: e.w * .8, h: e.h * .8 })) {
            S.hitSet.add(e); e.hp--; e.hurtT = .22; const a = Math.atan2(e.y - P.y, e.x - P.x); e.kx = Math.cos(a) * 180; e.ky = Math.sin(a) * 180; snd('hit', { vol: .35 });
            e.el.style.filter = 'brightness(2.2)'; setTimeout(() => { if (e.el && e.state !== 'tel') e.el.style.filter = ''; }, 80);
            if (e.hp <= 0) {
              killE(e); snd('boom', { vol: .35 }); 
              const stt = S.state[S.room]; if (e.idx === 'boss') { stt.boss = true; shardDrop(e.x, e.y); } else if (typeof e.idx === 'number') stt.dead[e.idx] = true;
              if (R() < .3 && e.idx !== 'boss') add('heart-0533.gif', 24, { type: 'pickup', pk: 'heart', x: e.x, y: e.y, hit: 1 });
            }
          }
          if (!e.dead && S.inv <= 0 && ov2(pr, { x: e.x, y: e.y, w: e.w * .7, h: e.h * .7 })) hurt(e.x, e.y);
        } else if (e.type === 'eshot') { e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; if (e.life <= 0 || hitsWall(e.x, e.y, 8, 8)) killE(e); else if (S.inv <= 0 && ov2(pr, { x: e.x, y: e.y, w: 12, h: 12 })) { killE(e); hurt(e.x, e.y); } }
        else if (e.type === 'pickup') { e.y += Math.sin(e.t * 5) * .4; if (ov2(pr, { x: e.x, y: e.y, w: 30, h: 30 })) { killE(e); snd('bonus', { vol: .5 }); if (e.pk === 'heart') S.hp = Math.min(5, S.hp + 1); else if (e.pk === 'shard') { S.shards++; snd('up', { vol: .6 }); window.toast && window.toast(`triforce shard ${S.shards}/3`); } drawHud(); } }
        if (!e.dead) setPos(e);
      }
      ents = ents.filter((e) => !e.dead);
    }
    function shardDrop(x, y) { const s = document.createElement('div'); s.className = 'shard on'; s.style.cssText = 'position:absolute;left:0;top:0;width:30px;height:28px;z-index:5'; st.appendChild(s); const e = { el: s, type: 'pickup', pk: 'shard', x, y, w: 30, h: 28, t: 0, hit: 1 }; ents.push(e); s.style.transform = `translate(${x - 15}px,${y - 14}px)`; e.shardEl = true; snd('up', { vol: .5 }); }
    function hurt(fx, fy) {
      S.hp--; S.inv = 1.1; drawHud(); snd('hurt', { vol: .5 });
      const a = Math.atan2(P.y - fy, P.x - fx); if (!hitsWall(P.x + Math.cos(a) * 30, P.y, P.w, P.h)) P.x += Math.cos(a) * 30; if (!hitsWall(P.x, P.y + Math.sin(a) * 30, P.w, P.h)) P.y += Math.sin(a) * 30;
      if (S.hp <= 0) die();
    }
    requestAnimationFrame(frame); drawHud();
  }
  (window.GAME_INIT = window.GAME_INIT || {}).zelda = boot;
})();
