/* arcade.js — SPACE ARMS. one life. five bosses. not fair on purpose. */
(function () {
  'use strict';
  const G = 'assets/gifs/', M = window.APA.meta, SND = window.SND;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0];
  const has = (f) => !!M[f];

  function boot() {
    const stage = document.getElementById('stage'); if (!stage || stage.dataset.ready) return; stage.dataset.ready = 1;
    const $ = (id) => document.getElementById(id);
    const ov = $('g-ov'), title = $('g-title'), msg = $('g-msg'), elScore = $('g-score'), elHi = $('g-hi'), elLives = $('g-lives'), bossBar = $('g-boss'), bossName = $('g-bossname'), warn = $('g-warn'), muteBtn = $('g-mute');
    let W = stage.clientWidth, H = stage.clientHeight;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; }; addEventListener('resize', size);
    const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
    const pad = (n) => String(n).padStart(6, '0');
    const snd = (n, o) => SND.play(n, Object.assign({ game: true, vol: .35 }, o));
    const lab = () => { muteBtn.textContent = SND.state.game ? '🔊 sound' : '🔇 muted'; }; lab();
    muteBtn.addEventListener('click', () => { SND.setGame(!SND.state.game); lab(); }); document.addEventListener('apa:snd', lab);

    const S = { run: false, over: false, score: 0, time: 0, spawnT: 1, formT: 8, cool: 0, power: 0, inv: 0, shield: 0, bombs: 1, vis: true, hi: +(ls.get('apa_hi2') || 0), boss: null, bossIdx: 0, nextBoss: 38, bossWait: 0, loops: 0, kills: 0 };
    let ents = []; elHi.textContent = pad(S.hi);
    const mk = (f, w, cls = '') => { const i = new Image(); i.src = G + f; i.className = 'ent ' + cls; i.style.width = w + 'px'; i.draggable = false; stage.appendChild(i); return i; };
    const place = (e) => { e.el.style.transform = `translate(${(e.x - e.w / 2).toFixed(1)}px,${(e.y - e.h / 2).toFixed(1)}px)${e.rot ? ` rotate(${e.rot}deg)` : ''}`; };
    const ent = (f, w, o) => { const m = M[f] || [w, w]; const h = w * m[1] / m[0]; const e = Object.assign({ f, w, h, x: 0, y: 0, vx: 0, vy: 0, hp: 1, t: 0, hit: .7 }, o); e.el = mk(f, w, o && o.cls); ents.push(e); place(e); return e; };
    const kill = (e) => { e.dead = true; e.el.remove(); };
    const P = { x: 90, y: 0, w: 84, h: 57 };
    const ship = mk('9.gif', 84, 'ship'); ship.style.zIndex = 10;
    const shieldEl = document.createElement('div'); shieldEl.className = 'pshield'; shieldEl.style.display = 'none'; stage.appendChild(shieldEl);

    const drawHud = () => { elLives.innerHTML = `<span title="shield">🛡 ×${S.shield}</span> <span title="bombs (B)">💣 ×${S.bombs}</span>${S.power > 0 ? ' <span>⚡</span>' : ''}`; };

    const EN = {
      eye: { f: 'i-57850.gif', w: 58, hp: 1, pts: 10, mv: 'sine', shoot: 2.6 },
      crow: { f: 'i-7101.gif', w: 92, hp: 2, pts: 20, mv: 'dive' },
      bat: { f: 'animated-gifs-death-13.gif', w: 80, hp: 1, pts: 15, mv: 'sine2' },
      cross: { f: 'animated-gifs-religion-19.gif', w: 46, hp: 3, pts: 30, mv: 'fast' },
      skull: { f: '30.gif', w: 48, hp: 2, pts: 25, mv: 'sine', shoot: 3, spread: 3 },
      tv: { f: 'i-22619.gif', w: 46, hp: 1, pts: 10, mv: 'straight' },
      devil: { f: 'devil-cute-0561.gif', w: 38, hp: 1, pts: 5, mv: 'swarm' },
      pent: { f: 'star-devil-0008.gif', w: 36, hp: 1, pts: 5, mv: 'swarm' },
    };
    const SINGLES = ['eye', 'crow', 'bat', 'cross', 'skull', 'tv'];
    const BOSSES = [
      { name: 'THE GARGOYLE', f: 'animated-gifs-death-51.gif', w: 150, hp: 70, pat: 'gargoyle' },
      { name: 'CROSS OF SKULLS', f: 'i-70985.gif', w: 110, hp: 90, pat: 'spiral' },
      { name: 'THE WATCHERS', f: has('n-016.gif') ? 'n-016.gif' : 'i-57850.gif', w: 190, hp: 110, pat: 'beams' },
      { name: 'CROW KING', f: 'i-7101.gif', w: 210, hp: 130, pat: 'charge' },
      { name: 'THE HAND', f: has('n-051.gif') ? 'n-051.gif' : 'hand-0033.gif', w: 150, hp: 160, pat: 'slam' },
    ];

    const diff = () => Math.min(1.6, S.time / 70);
    const spawnEnemy = (kind, y, extra) => {
      const d = EN[kind], sp = 1 + diff() * .75;
      return ent(d.f, d.w, Object.assign({ type: 'enemy', kind, mv: d.mv, hp: d.hp, pts: d.pts, shoot: d.shoot, spread: d.spread, shotT: rnd(.6, d.shoot || 3), x: W + 60, y: y == null ? rnd(60, H - 60) : y, vx: -(d.mv === 'fast' ? rnd(260, 340) : rnd(100, 170)) * sp, ph: R() * 6.28 }, extra));
    };
    const formation = () => {
      const k = pick(['line', 'vee', 'wall', 'snake']), sp = 1 + diff() * .6;
      if (k === 'line') { const y = rnd(80, H - 160), kind = pick(['devil', 'pent']); for (let i = 0; i < 6; i++) spawnEnemy(kind, y + (i % 2) * 26, { x: W + 60 + i * 40, vx: -170 * sp, mv: 'swarm' }); }
      else if (k === 'vee') { const y = rnd(140, H - 140); for (let i = 0; i < 7; i++) { const o = Math.abs(i - 3); spawnEnemy('bat', y + (i - 3) * 34, { x: W + 60 + o * 46, vx: -190 * sp, mv: 'straight' }); } }
      else if (k === 'wall') { const gap = Math.floor(rnd(1, 8)), n = Math.ceil(H / 52); for (let i = 0; i < n; i++) { if (Math.abs(i - gap) <= 1) continue; spawnEnemy('tv', 30 + i * 52, { vx: -(210 + S.time) * .95, mv: 'straight', hp: 1 }); } snd('whoosh', { vol: .3 }); }
      else { const y = rnd(120, H - 120); for (let i = 0; i < 8; i++) spawnEnemy('eye', y, { x: W + 60 + i * 55, vx: -150 * sp, mv: 'snake', ph: i * .7, y0: y, shoot: 0 }); }
    };
    const eshot = (x, y, ang, sp) => ent('exclamation-points-014.gif', 22, { type: 'ebullet', x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, hit: .75 });
    const aimAt = (x, y) => Math.atan2(P.y - y, P.x - x);
    const dropAt = (x, y) => {
      if (R() > .14) return;
      const k = pick(['shield', 'sword', 'bomb', 'star', 'star']);
      const f = { shield: 'heart-0533.gif', sword: 'mastersword-2026.png', bomb: 'alarm-19.gif', star: 'small-gold-star.gif' }[k];
      ent(f, k === 'sword' ? 26 : 32, { type: 'pickup', pk: k, x, y, vx: -80, vy: 0, hit: 1 });
    };
    const boom = (x, y, s = 1) => { const e = ent('ani_gldn-sun_sml-slwr.gif', 59 * s, { type: 'fx', x, y, life: .6 }); snd('boom', { vol: .3 }); return e; };
    const shoot = () => {
      const angs = S.power > 0 ? [-.2, 0, .2] : [0];
      angs.forEach((a) => ent('blueparticle.png', 14, { type: 'bullet', cls: 'bullet', x: P.x + 50, y: P.y + 4, vx: 680 * Math.cos(a), vy: 680 * Math.sin(a), rot: 90, hit: 1, bw: 46, bh: 12 }));
      snd('shoot', { vol: .15, gap: 70 });
    };
    const overlap = (a, b) => { const aw = (a.bw || a.w) * a.hit, ah = (a.bh || a.h) * a.hit, bw = (b.bw || b.w) * b.hit, bh = (b.bh || b.h) * b.hit; return Math.abs(a.x - b.x) < (aw + bw) / 2 && Math.abs(a.y - b.y) < (ah + bh) / 2; };
    const addScore = (n) => { S.score += n; elScore.textContent = pad(S.score); };

    function bomb() {
      if (!S.run || S.bombs <= 0) return; S.bombs--; drawHud(); snd('magic', { vol: .6 });
      const f = document.createElement('div'); f.className = 'bombflash'; stage.appendChild(f); setTimeout(() => f.remove(), 500);
      ents.forEach((e) => { if (e.dead) return; if (e.type === 'ebullet') { kill(e); addScore(1); } else if (e.type === 'enemy') { if (e.boss) damageBoss(e, 14); else { kill(e); addScore(e.pts); boom(e.x, e.y); } } });
    }
    function hurt() {
      if (S.inv > 0) return;
      if (S.shield > 0) { S.shield--; S.inv = 1.4; drawHud(); snd('shield', { vol: .6 }); ent('alarm-19.gif', 50, { type: 'fx', x: P.x, y: P.y, life: .4 }); return; }
      snd('hurt', { vol: .7 }); boom(P.x, P.y, 2); gameOver();
    }
    function damageBoss(b, n) {
      b.hp -= n; bossBar.firstElementChild.nextElementSibling.style.width = Math.max(0, b.hp / b.mhp * 100) + '%';
      b.el.style.filter = 'brightness(2)'; setTimeout(() => { if (b.el) b.el.style.filter = ''; }, 60); snd('hit', { vol: .25, gap: 90 });
      if (b.hp <= 0) bossDead(b);
    }
    function bossDead(b) {
      kill(b); S.boss = null; bossBar.style.display = 'none'; addScore(1000 * (S.bossIdx + 1)); snd('alarm'); SND.stop('alarm');
      for (let i = 0; i < 8; i++) setTimeout(() => { if (S.run) boom(b.x + rnd(-70, 70), b.y + rnd(-80, 80), 1.5); }, i * 130);
      ents.forEach((e) => { if (e.type === 'ebullet' || (e.type === 'enemy' && !e.boss)) { kill(e); } });
      ent('heart-0533.gif', 34, { type: 'pickup', pk: 'shield', x: b.x, y: b.y, vx: -60, vy: 0, hit: 1 });
      ent('alarm-19.gif', 34, { type: 'pickup', pk: 'bomb', x: b.x, y: b.y + 40, vx: -60, vy: 0, hit: 1 });
      snd('up', { vol: .6 }); S.bossIdx++; if (S.bossIdx >= BOSSES.length) { S.bossIdx = 0; S.loops++; }
      S.nextBoss = S.time + 26; S.formT = 6;
    }
    function startBoss() {
      const d = BOSSES[S.bossIdx], mult = Math.pow(1.35, S.loops);
      warn.style.display = 'block'; SND.loop('alarm', .18); S.bossWait = 2.2; S.pending = d; S.pendMult = mult;
      bossName.textContent = d.name + (S.loops ? ' +' + S.loops : '');
    }
    function spawnBossNow() {
      const d = S.pending, hp = Math.round(d.hp * S.pendMult);
      warn.style.display = 'none'; SND.stop('alarm');
      S.boss = ent(d.f, d.w, { type: 'enemy', kind: 'boss', boss: true, pat: d.pat, hp, mhp: hp, pts: 0, x: W + d.w, y: H / 2, hit: .78, shotT: 1.4, st: 0, a: 0, phase: 'idle', pt: 1 });
      bossBar.style.display = 'block'; bossBar.firstElementChild.nextElementSibling.style.width = '100%'; snd('stun', { vol: .6 });
    }
    function beamEl(cls, css) { const d = document.createElement('div'); d.className = 'beam ' + cls; d.style.cssText = css; stage.appendChild(d); return d; }
    const beams = [];
    function bossAI(b, dt) {
      const sp = 1 + S.loops * .2;
      if (b.x > W - 135 && b.phase === 'idle' && b.pat !== 'charge') { b.x += -140 * dt; }
      b.shotT -= dt;
      if (b.pat === 'gargoyle') {
        if (b.x <= W - 135) b.y = H / 2 + Math.sin(b.t * 1.2) * (H / 2 - 100);
        if (b.shotT <= 0 && b.x <= W - 135) { b.shotT = 1 / sp; const a = aimAt(b.x, b.y); for (let i = -2; i <= 2; i++) eshot(b.x - 60, b.y, a + i * .2, 240 * sp); b.cnt = (b.cnt || 0) + 1; if (b.cnt % 5 === 0) for (let i = 0; i < 14; i++) eshot(b.x - 40, b.y, i / 14 * 6.283, 170); snd('shoot', { vol: .12, rate: .6, gap: 200 }); }
      } else if (b.pat === 'spiral') {
        if (b.x <= W - 135) b.y = H / 2 + Math.sin(b.t * .8) * (H / 2 - 120);
        b.a += dt * 3.2; b.sp = (b.sp || 0) - dt;
        if (b.sp <= 0 && b.x <= W - 135) { b.sp = .085 / sp; for (let k = 0; k < 2; k++) eshot(b.x - 30, b.y, b.a + k * Math.PI, 185 * sp); }
        b.mt = (b.mt || 5) - dt; if (b.mt <= 0 && b.x <= W - 135) { b.mt = 6; for (let i = 0; i < 3; i++) spawnEnemy('skull', H * (.25 + i * .25), { x: W + 40, shoot: 2.2 }); snd('whoosh', { vol: .3 }); }
      } else if (b.pat === 'beams') {
        if (b.x <= W - 140) b.y += (P.y - b.y) * dt * 1.2;
        b.pt -= dt;
        if (b.phase === 'idle' && b.pt <= 0 && b.x <= W - 140) { b.phase = 'tel'; b.pt = .95 / sp; b.ty = P.y; b.beam = beamEl('tel', `left:0;right:0;top:${b.ty - 3}px;height:6px`); snd('stun', { vol: .4 }); }
        else if (b.phase === 'tel' && b.pt <= 0) { b.phase = 'fire'; b.pt = .55; b.beam.className = 'beam'; b.beam.style.top = (b.ty - 14) + 'px'; b.beam.style.height = '28px'; b.beam.style.opacity = 1; beams.push({ el: b.beam, x0: 0, y0: b.ty - 14, w: W, h: 28, life: .55 }); snd('fire', { vol: .5 }); b.beam = null; }
        else if (b.phase === 'fire' && b.pt <= 0) { b.phase = 'idle'; b.pt = 1.9 / sp; }
        if (b.shotT <= 0 && b.x <= W - 140) { b.shotT = 1.5 / sp; const a = aimAt(b.x, b.y); [-.35, 0, .35].forEach((o) => eshot(b.x - 70, b.y, a + o, 230)); }
      } else if (b.pat === 'charge') {
        if (b.phase === 'idle') { if (b.x > W - 150) b.x -= 160 * dt; b.y += (P.y - b.y) * dt * 1.5; b.pt -= dt; if (b.pt <= 0 && b.x <= W - 150) { b.phase = 'aim'; b.pt = .8 / sp; b.ty = P.y; b.el.style.filter = 'drop-shadow(0 0 12px #f00)'; snd('alarm', { vol: .3 }); } if (b.shotT <= 0 && b.x <= W - 150) { b.shotT = 1.3 / sp; const a = aimAt(b.x, b.y); for (let i = -1; i <= 1; i++) eshot(b.x - 80, b.y, a + i * .28, 220); } }
        else if (b.phase === 'aim') { b.y += (b.ty - b.y) * dt * 8; b.pt -= dt; if (b.pt <= 0) { b.phase = 'dash'; b.el.style.filter = ''; snd('pass', { vol: .6 }); } }
        else if (b.phase === 'dash') { b.x -= 780 * sp * dt; if (b.x < -b.w) { b.phase = 'back'; for (let i = 0; i < 10; i++) eshot(60, rnd(40, H - 40), 0 + rnd(-.1, .1), 260); } }
        else if (b.phase === 'back') { b.x += 340 * dt; if (b.x >= W - 150) { b.x = W - 150; b.phase = 'idle'; b.pt = 1.4 / sp; } }
      } else if (b.pat === 'slam') {
        if (b.phase === 'idle') { if (b.x <= W - 135) b.y += (P.y - b.y) * dt * .9; b.pt -= dt; if (b.shotT <= 0 && b.x <= W - 135) { b.shotT = 1.5 / sp; const a = aimAt(b.x, b.y); for (let i = -2; i <= 2; i++) eshot(b.x - 60, b.y, a + i * .22, 230); } if (b.pt <= 0 && b.x <= W - 135) { b.phase = 'tel'; b.pt = .9 / sp; b.tx = Math.max(100, Math.min(W - 180, P.x + rnd(-60, 160))); b.beam = beamEl('tel v', `top:0;bottom:0;left:${b.tx - 55}px;width:110px`); snd('stun', { vol: .4 }); } }
        else if (b.phase === 'tel') { b.pt -= 0; if ((b.pt -= dt) <= 0) { b.phase = 'slam'; b.pt = .45; b.beam.className = 'beam v'; b.beam.style.opacity = 1; beams.push({ el: b.beam, x0: b.tx - 55, y0: 0, w: 110, h: H, life: .45 }); b.beam = null; snd('rocks', { vol: .6 }); snd('boom', { vol: .4 }); } }
        else if (b.phase === 'slam') { b.pt -= dt; if (b.pt <= 0) { b.phase = 'idle'; b.pt = 1.6 / sp; } }
      }
      b.y = Math.max(b.h / 2, Math.min(H - b.h / 2, b.y));
    }

    function gameOver() {
      S.run = false; S.over = true; SND.stop('alarm'); warn.style.display = 'none'; bossBar.style.display = 'none';
      snd('down', { vol: .6 });
      const newHi = S.score > S.hi; if (newHi) { S.hi = S.score; ls.set('apa_hi2', S.hi); elHi.textContent = pad(S.hi); }
      title.textContent = newHi ? 'NEW HIGH SCORE!' : 'YOU DIED';
      msg.innerHTML = `score ${pad(S.score)} · survived ${Math.round(S.time)}s · bosses beaten ${S.bossIdx + S.loops * BOSSES.length}<br>one life. that was the deal.`;
      $('g-start').textContent = '▶ INSERT COIN'; ov.classList.remove('hide');
      document.dispatchEvent(new CustomEvent('apa:gameover', { detail: { game: 'space', score: S.score } }));
    }
    function reset() {
      ents.forEach((e) => e.el.remove()); ents = []; beams.forEach((b) => b.el.remove()); beams.length = 0;
      const eggs = ls.get('apa_eggs_all') === '1';
      Object.assign(S, { score: 0, time: 0, spawnT: 1, formT: 8, cool: 0, power: 0, inv: 1.5, shield: eggs ? 2 : 0, bombs: 1, boss: null, bossIdx: 0, nextBoss: 38, bossWait: 0, loops: 0, over: false, pending: null });
      size(); P.x = 90; P.y = H / 2; P.tx = null; elScore.textContent = pad(0); drawHud(); bossBar.style.display = 'none'; warn.style.display = 'none';
    }
    function start() { reset(); S.run = true; ov.classList.add('hide'); stage.focus({ preventScroll: true }); snd('up', { vol: .5 }); }
    $('g-start').addEventListener('click', start);
    $('g-bomb') && $('g-bomb').addEventListener('click', bomb);

    /* input */
    const keys = {}; const inView = () => { const r = stage.getBoundingClientRect(); return r.bottom > innerHeight * .25 && r.top < innerHeight * .75; };
    const GK = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd', 'b', 'W', 'A', 'S', 'D', 'B'];
    const typing = () => /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    addEventListener('keydown', (e) => {
      if ((e.key === 'm' || e.key === 'M') && inView()) { SND.setGame(!SND.state.game); lab(); }
      if (e.key === 'Enter' && !S.run && inView() && !typing()) { start(); e.preventDefault(); return; }
      if (GK.includes(e.key) && S.run && inView() && !typing()) { if (e.key.toLowerCase() === 'b') { bomb(); } else keys[e.key.toLowerCase()] = true; e.preventDefault(); }
    });
    addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    let ptr = false; const setT = (e) => { const r = stage.getBoundingClientRect(); P.tx = Math.max(40, Math.min(W - 40, e.clientX - r.left)); P.ty = Math.max(30, Math.min(H - 30, e.clientY - r.top)); };
    stage.addEventListener('pointerdown', (e) => { if (!S.run) return; ptr = true; stage.setPointerCapture(e.pointerId); setT(e); });
    stage.addEventListener('pointermove', (e) => { if (S.run && ptr) setT(e); });
    ['pointerup', 'pointercancel'].forEach((ev) => stage.addEventListener(ev, () => { ptr = false; P.tx = null; }));
    new IntersectionObserver((es) => { S.vis = es[0].isIntersecting; }, { threshold: .05 }).observe(stage);

    /* loop */
    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!S.run || !S.vis || document.hidden) return;
      S.time += dt; S.inv = Math.max(0, S.inv - dt); S.power = Math.max(0, S.power - dt); S.cool -= dt;
      const sp = 340; let dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), dy = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
      if (dx && dy) { dx *= .707; dy *= .707; } P.x += dx * sp * dt; P.y += dy * sp * dt;
      if (P.tx != null) { P.x += (P.tx - P.x) * Math.min(1, dt * 9); P.y += (P.ty - P.y) * Math.min(1, dt * 9); }
      P.x = Math.max(P.w / 2, Math.min(W * .72, P.x)); P.y = Math.max(P.h / 2 + 26, Math.min(H - P.h / 2, P.y));
      ship.style.transform = `translate(${P.x - P.w / 2}px,${P.y - P.h / 2}px)`; ship.style.opacity = S.inv > 0 ? (Math.floor(S.time * 14) % 2 ? .3 : 1) : 1; ship.style.filter = S.power > 0 ? 'drop-shadow(0 0 8px #0ff) hue-rotate(60deg)' : 'none';
      shieldEl.style.display = S.shield > 0 ? 'block' : 'none'; shieldEl.style.transform = `translate(${P.x - 34}px,${P.y - 34}px)`;
      if ((keys[' '] || keys.space || ptr) && S.cool <= 0) { shoot(); S.cool = S.power > 0 ? .1 : .17; }

      // spawning (gets nastier over time)
      if (!S.boss && !S.pending) {
        S.spawnT -= dt; S.formT -= dt;
        if (S.spawnT <= 0) { S.spawnT = Math.max(.28, rnd(.5, 1.0) * (1 - diff() * .45)); const pool = S.time < 12 ? ['eye', 'tv', 'bat'] : S.time < 25 ? ['eye', 'bat', 'crow', 'tv', 'cross'] : SINGLES; spawnEnemy(pick(pool)); if (diff() > .5 && R() < .35) spawnEnemy(pick(pool)); }
        if (S.formT <= 0) { S.formT = Math.max(3.5, 8 - diff() * 3); formation(); }
        if (S.time >= S.nextBoss) startBoss();
      }
      if (S.pending) { S.bossWait -= dt; if (S.bossWait <= 0) { spawnBossNow(); S.pending = null; } }

      for (const e of ents) {
        if (e.dead) continue; e.t += dt;
        if (e.type === 'bullet') { e.x += e.vx * dt; e.y += e.vy * dt; if (e.x > W + 60 || e.y < -20 || e.y > H + 20) kill(e); }
        else if (e.type === 'ebullet') { e.x += e.vx * dt; e.y += e.vy * dt; if (e.x < -40 || e.x > W + 40 || e.y < -40 || e.y > H + 40) kill(e); }
        else if (e.type === 'pickup') { e.x += e.vx * dt; e.y += Math.sin(e.t * 4) * 30 * dt; e.rot = Math.sin(e.t * 5) * 12; if (e.x < -40) kill(e); }
        else if (e.type === 'fx') { e.life -= dt; if (e.life <= 0) kill(e); }
        else if (e.type === 'enemy') {
          if (e.boss) bossAI(e, dt);
          else {
            e.x += e.vx * dt;
            if (e.mv === 'sine') e.y += Math.sin(e.t * 3 + e.ph) * 130 * dt; else if (e.mv === 'sine2') e.y += Math.sin(e.t * 5 + e.ph) * 210 * dt;
            else if (e.mv === 'dive') e.y += (P.y - e.y) * dt * 1.8; else if (e.mv === 'swarm') e.y += Math.sin(e.t * 5 + e.ph) * 60 * dt;
            else if (e.mv === 'snake') e.y = e.y0 + Math.sin(e.t * 3 + e.ph) * 90;
            e.y = Math.max(30, Math.min(H - 20, e.y));
            if (e.shoot && S.time > 14 && e.x < W - 40 && e.x > P.x + 120) { e.shotT -= dt; if (e.shotT <= 0) { e.shotT = e.shoot * rnd(.8, 1.3) * (1 - diff() * .3); const a = aimAt(e.x, e.y); if (e.spread) for (let i = -1; i <= 1; i++) eshot(e.x - 20, e.y, a + i * .26, 210); else eshot(e.x - 20, e.y, a, 230); } }
            if (e.x < -80) kill(e);
          }
        }
        if (!e.dead) place(e);
      }
      for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; b.life -= dt; if (b.life <= 0) { b.el.remove(); beams.splice(i, 1); continue; } if (S.inv <= 0 && P.x + 20 > b.x0 && P.x - 20 < b.x0 + b.w && P.y + 14 > b.y0 && P.y - 14 < b.y0 + b.h) hurt(); }

      const pl = { x: P.x, y: P.y, w: P.w, h: P.h, hit: .42 };
      for (const e of ents) {
        if (e.dead) continue;
        if (e.type === 'bullet') {
          for (const t of ents) {
            if (t.dead || t.type !== 'enemy' || !overlap(e, t)) continue;
            kill(e);
            if (t.boss) { damageBoss(t, 1); break; }
            t.hp--; if (t.hp <= 0) { kill(t); S.kills++; addScore(t.pts); boom(t.x, t.y); dropAt(t.x, t.y); } else snd('hit', { vol: .15, gap: 90 });
            break;
          }
        } else if (e.type === 'enemy' || e.type === 'ebullet') {
          if (overlap(pl, e)) { if (e.type === 'ebullet') kill(e); else if (!e.boss) { kill(e); boom(e.x, e.y); } hurt(); if (S.over) return; }
        } else if (e.type === 'pickup') {
          if (overlap(pl, Object.assign({}, e, { hit: 1.7 }))) {
            kill(e); snd('bonus', { vol: .45 });
            if (e.pk === 'shield') S.shield = Math.min(2, S.shield + 1); else if (e.pk === 'sword') S.power = 9; else if (e.pk === 'bomb') S.bombs = Math.min(3, S.bombs + 1); else addScore(50);
            drawHud();
          }
        }
      }
      ents = ents.filter((e) => !e.dead);
    }
    requestAnimationFrame(frame); drawHud();
    P.y = H / 2; ship.style.transform = `translate(${P.x - P.w / 2}px,${P.y - P.h / 2}px)`;
    addEventListener('load', () => { size(); if (!S.run) { P.y = H / 2; ship.style.transform = `translate(${P.x - P.w / 2}px,${P.y - P.h / 2}px)`; } });
  }
  (window.GAME_INIT = window.GAME_INIT || {}).space = boot;
})();
