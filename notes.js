/* notes.js — CATCH THE NOTES. we have no music. so you make it. */
(function () {
  'use strict';
  const G = 'assets/gifs/', M = window.APA.meta, SND = window.SND;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0];
  const has = (f) => !!M[f];
  function boot() {
    const stage = document.getElementById('nstage'); if (!stage || stage.dataset.ready) return; stage.dataset.ready = 1;
    const $ = (id) => document.getElementById(id);
    const ov = $('n-ov'), title = $('n-title'), msg = $('n-msg'), elScore = $('n-score'), elLives = $('n-lives'), elCombo = $('n-combo'), muteBtn = $('n-mute');
    const snd = (n, o) => SND.play(n, Object.assign({ game: true, vol: .35 }, o));
    const lab = () => { muteBtn.textContent = SND.state.game ? '🔊 sound' : '🔇 muted'; }; lab();
    muteBtn.addEventListener('click', () => { SND.setGame(!SND.state.game); lab(); }); document.addEventListener('apa:snd', lab);
    let W = stage.clientWidth, H = stage.clientHeight; const size = () => { W = stage.clientWidth; H = stage.clientHeight; }; addEventListener('resize', size);
    const NOTES = ['8.gif', 'imus09.gif', 'n-056.gif', 'n-063.gif', 'n-105.gif', 'musical-instrument-0033.gif'].filter(has);
    const BAD = ['30.gif', 'i-7101.gif', 'alarm-19.gif', 'star-devil-0008.gif'].filter(has);
    const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
    const S = { run: false, score: 0, lives: 3, combo: 1, streak: 0, time: 0, spawnT: 1, gold: 0, vis: true, hi: +(ls.get('apa_nhi') || 0), step: 0 };
    let items = [], keys = {}, tx = null; const P = { x: 200, w: 76, h: 100 };
    const hand = new Image(); hand.src = G + (has('n-051.gif') ? 'n-051.gif' : 'hand-0033.gif'); hand.className = 'zent'; hand.style.width = P.w + 'px'; hand.style.zIndex = 6; hand.style.imageRendering = 'auto'; stage.appendChild(hand);
    P.h = P.w * (M[has('n-051.gif') ? 'n-051.gif' : 'hand-0033.gif'][1] / M[has('n-051.gif') ? 'n-051.gif' : 'hand-0033.gif'][0]);
    const drawHud = () => { elScore.textContent = S.score; elCombo.textContent = 'x' + S.combo + (S.gold > 0 ? ' ★' : ''); elLives.innerHTML = Array.from({ length: 3 }, (_, i) => `<img src="${G}heart-0533.gif" width="20" height="20" style="opacity:${i < S.lives ? 1 : .2};vertical-align:middle" alt="">`).join(' '); };
    const spawn = () => {
      const bad = R() < Math.min(.42, .16 + S.time / 160), gold = !bad && R() < .06;
      const f = bad ? pick(BAD) : gold ? 'small-gold-star.gif' : pick(NOTES); if (!has(f)) return;
      const m = M[f], w = Math.max(m[0], m[1]) <= 40 ? 40 : Math.min(m[0], 62), h = w * m[1] / m[0];
      const el = new Image(); el.src = G + f; el.className = 'zent'; el.style.width = w + 'px'; el.style.imageRendering = Math.max(m[0], m[1]) <= 40 ? 'pixelated' : 'auto'; stage.appendChild(el);
      items.push({ el, x: rnd(w, W - w), y: -h, w, h, bad, gold, vy: rnd(120, 170) + S.time * 4.5, rot: rnd(-1, 1), sway: rnd(0, 6.28) });
    };
    function gameOver() {
      S.run = false; snd('down', { vol: .6 }); const nh = S.score > S.hi; if (nh) { S.hi = S.score; ls.set('apa_nhi', S.hi); }
      title.textContent = nh ? 'NEW HIGH SCORE!' : 'SONG OVER'; msg.innerHTML = `score ${S.score} · best ${S.hi}<br>you played ${S.step} notes. that's a song.`; $('n-start').textContent = '▶ PLAY AGAIN'; ov.classList.remove('hide');
      document.dispatchEvent(new CustomEvent('apa:gameover', { detail: { game: 'notes', score: S.score } }));
    }
    function start() { items.forEach((i) => i.el.remove()); items = []; size(); Object.assign(S, { run: true, score: 0, lives: 3, combo: 1, streak: 0, time: 0, spawnT: .6, gold: 0, step: 0 }); P.x = W / 2; tx = null; drawHud(); ov.classList.add('hide'); stage.focus({ preventScroll: true }); snd('up', { vol: .4 }); }
    $('n-start').addEventListener('click', start);
    const typing = () => /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    const inView = () => { const r = stage.getBoundingClientRect(); return r.bottom > innerHeight * .25 && r.top < innerHeight * .75; };
    addEventListener('keydown', (e) => { if (!inView() || typing()) return; if (e.key === 'Enter' && !S.run) { start(); e.preventDefault(); return; } if (!S.run) return; if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) { keys[e.key.toLowerCase()] = true; e.preventDefault(); } });
    addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
    const setT = (e) => { const r = stage.getBoundingClientRect(); tx = Math.max(P.w / 2, Math.min(W - P.w / 2, e.clientX - r.left)); };
    stage.addEventListener('pointermove', (e) => { if (S.run) setT(e); }); stage.addEventListener('pointerdown', (e) => { if (S.run) { stage.setPointerCapture(e.pointerId); setT(e); } });
    new IntersectionObserver((es) => { S.vis = es[0].isIntersecting; }, { threshold: .05 }).observe(stage);
    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!stage.clientHeight) return; size();
      const hy = H - P.h + 6; hand.style.transform = `translate(${P.x - P.w / 2}px,${hy}px)`;
      if (!S.run || !S.vis || document.hidden) return;
      S.time += dt; S.gold = Math.max(0, S.gold - dt);
      const dx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (dx) { P.x += dx * 520 * dt; tx = null; } else if (tx != null) P.x += (tx - P.x) * Math.min(1, dt * 14);
      P.x = Math.max(P.w / 2, Math.min(W - P.w / 2, P.x));
      S.spawnT -= dt; if (S.spawnT <= 0) { S.spawnT = Math.max(.32, .9 - S.time / 70); spawn(); if (S.time > 25 && R() < .3) spawn(); }
      for (const it of items) {
        it.y += it.vy * dt; it.x += Math.sin(S.time * 2 + it.sway) * 18 * dt; it.rot += dt * (it.bad ? 3 : 1);
        it.el.style.transform = `translate(${it.x - it.w / 2}px,${it.y}px) rotate(${Math.sin(it.rot) * 14}deg)`;
        const catchY = H - P.h * .75;
        if (it.y + it.h > catchY && it.y < H - P.h * .3 && Math.abs(it.x - P.x) < P.w / 2 + 6) {
          it.dead = true; it.el.remove();
          if (it.bad) { S.lives--; S.combo = 1; S.streak = 0; snd('hurt', { vol: .5 }); drawHud(); if (S.lives <= 0) { gameOver(); return; } }
          else {
            S.streak++; S.combo = Math.min(8, 1 + Math.floor(S.streak / 4)); S.score += 10 * S.combo * (S.gold > 0 ? 2 : 1) * (it.gold ? 5 : 1); if (it.gold) { S.gold = 6; snd('bonus', { vol: .5 }); }
            S.step = (S.step + pick([1, 1, 2, -1, 2])) ; const idx = ((S.step % SCALE.length) + SCALE.length) % SCALE.length; SND.tone(262 * Math.pow(2, SCALE[idx] / 12), .28, 'triangle', .09); drawHud();
          }
        } else if (it.y > H + 10) { it.dead = true; it.el.remove(); if (!it.bad) { if (S.combo > 1 || S.streak) snd('deny', { vol: .12, gap: 200 }); S.combo = 1; S.streak = 0; drawHud(); } }
      }
      items = items.filter((i) => !i.dead);
    }
    requestAnimationFrame(frame); drawHud();
  }
  (window.GAME_INIT = window.GAME_INIT || {}).notes = boot;
})();
