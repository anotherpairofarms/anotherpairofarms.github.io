/* fx.js — pixel transitions, hover/click chaos, living header, map, museum */
(function () {
  'use strict';
  const A = window.APA, G = 'assets/gifs/', M = A.meta, SND = window.SND;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0];
  const SOFTSET = new Set(A.soft || []);
  const SPR = Object.keys(M).filter((f) => Math.max(M[f][0], M[f][1]) <= 100 && !/^(blueparticle|n-054)/.test(f) && !SOFTSET.has(f));
  const PAL = ['#ff00ff', '#00ffff', '#ffff00', '#ff3030', '#30ff60', '#ffffff', '#7a5cff', '#ff9a00'];
  const $ = (s, r) => (r || document).querySelector(s);
  const PAGES = window.PAGES || [];
  const play = (n, o) => SND.play(n, Object.assign({ vol: .35 }, o));

  /* ───────── sfx toggle ───────── */
  const sndBtn = $('#snd');
  const lab = () => { if (sndBtn) sndBtn.textContent = SND.state.site ? '🔊' : '🔇'; };
  lab(); document.addEventListener('apa:snd', lab);
  if (sndBtn) sndBtn.addEventListener('click', () => { SND.setSite(!SND.state.site); play('ui', { vol: .4 }); });

  /* ───────── pixel engine ───────── */
  const parse = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); return m ? [+m[1], +m[2], +m[3]] : [20, 10, 30]; };
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const orderFor = (mode, cols, rows) => {
    const idx = [], key = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x; idx.push(i);
      key[i] = mode === 'diag' ? x + y + R() * 3 : mode === 'rows' ? y + R() * .9 : mode === 'radial' ? Math.hypot(x - cols / 2, y - rows * .15) + R() * 2 : R();
    }
    return idx.sort((a, b) => key[a] - key[b]);
  };
  const sweep = (ctx, order, cols, size, ms, fill, colorOf, done) => {
    const N = order.length; let p = 0; const t0 = performance.now();
    const cell = (i) => { const x = (i % cols) * size, y = ((i / cols) | 0) * size; if (fill) { ctx.fillStyle = colorOf(i); ctx.fillRect(x, y, size, size); } else ctx.clearRect(x, y, size, size); };
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms), target = Math.floor(N * ease(t));
      for (; p < target; p++) cell(order[p]);
      if (t < 1) requestAnimationFrame(step); else { while (p < N) cell(order[p++]); done && done(); }
    };
    requestAnimationFrame(step);
  };
  const shade = (base) => () => { const r = R(); if (r < .62) { const k = rnd(.15, .55); return `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; } if (r < .86) return pick(PAL); return r < .93 ? '#fff' : '#000'; };

  function pixelReveal(sec, mode) {
    if (reduce || window.APA_NOPIXEL) return;
    const w = sec.clientWidth, h = Math.min(sec.clientHeight, 3000); if (!w || !h) return;
    const size = w < 700 ? 22 : 32, cols = Math.ceil(w / size), rows = Math.ceil(h / size);
    const c = document.createElement('canvas'); c.width = cols * size; c.height = rows * size; c.className = 'pixcov'; c.style.width = c.width + 'px'; c.style.height = c.height + 'px';
    const ctx = c.getContext('2d'), sh = shade(parse(getComputedStyle(sec).getPropertyValue('--a') ? [30, 10, 50] : [20, 10, 30]));
    for (let i = 0; i < cols * rows; i++) { ctx.fillStyle = sh(); ctx.fillRect((i % cols) * size, ((i / cols) | 0) * size, size, size); }
    sec.appendChild(c);
    sweep(ctx, orderFor(mode, cols, rows), cols, size, 1000, false, null, () => c.remove());
  }

  let busy = false;
  function jump(go) {
    if (reduce || window.APA_NOPIXEL) { go(); return; }
    if (busy) return; busy = true;
    document.dispatchEvent(new CustomEvent('apa:jump', { detail: { start: true, target: window.__jt || '' } }));
    const w = innerWidth, h = innerHeight, size = w < 700 ? 40 : 48, cols = Math.ceil(w / size), rows = Math.ceil(h / size);
    const c = document.createElement('canvas'); c.width = cols * size; c.height = rows * size; c.className = 'pixjump'; document.body.appendChild(c);
    const ctx = c.getContext('2d'), pal = shade([10, 0, 30]), cc = []; for (let i = 0; i < cols * rows; i++) cc[i] = pal();
    play('dash', { vol: .4 });
    sweep(ctx, orderFor(pick(['random', 'diag', 'radial', 'rows']), cols, rows), cols, size, 300, true, (i) => cc[i], () => {
      go(); play('whoosh', { vol: .3 });
      setTimeout(() => sweep(ctx, orderFor(pick(['random', 'diag', 'radial']), cols, rows), cols, size, 520, false, null, () => { c.remove(); busy = false; document.dispatchEvent(new CustomEvent('apa:jump', { detail: { start: false } })); }), 60);
    });
  }
  const scrollToEl = (el) => () => { const y = el === 0 ? 0 : el.getBoundingClientRect().top + scrollY - 4; scrollTo({ top: y, behavior: 'instant' }); };
  const goto = (id) => { const el = id === 0 ? 0 : document.getElementById(id); if (el === null) return; const p = (window.PAGES || []).find((q) => q.id === (id === 0 ? 'home' : id)); window.__jt = p ? p.file : ''; jump(scrollToEl(el)); };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-top]')) { e.preventDefault(); goto(0); return; }
    const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.dicon')) return;
    const id = a.getAttribute('href').slice(1); if (!id) return;
    const el = document.getElementById(id); if (!el) return;
    e.preventDefault(); const dlg = a.closest('dialog'); if (dlg) dlg.close(); goto(id);
  }, true);

  /* ───────── effects ───────── */
  const anim = (el, kf, ms, easing) => { if (reduce) return; try { return el.animate(kf, { duration: ms, easing: easing || 'ease-in-out' }); } catch (e) {} };
  const stream = $('#site');
  function pixelBurst(x, y, n = 30, ring = false) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div'); d.className = 'pxp'; const s = Math.round(rnd(5, 11));
      d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${pick(PAL)}`; document.body.appendChild(d);
      const a = ring ? (i / n) * 6.283 : R() * 6.283, dist = ring ? 90 : rnd(30, 150), dx = Math.cos(a) * dist, dy = Math.sin(a) * dist + (ring ? 0 : rnd(10, 60));
      const an = anim(d, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rnd(-180, 180)}deg)`, opacity: 0 }], rnd(500, 950), 'cubic-bezier(.2,.7,.3,1)');
      if (an) an.onfinish = () => d.remove(); else d.remove();
    }
    play(pick(['coin', 'hit', 'bonus']), { vol: .3 });
  }
  function gifRain(n = 9) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const f = pick(SPR), m = M[f], sc = Math.max(m[0], m[1]) <= 40 ? 2 : 1;
      const im = new Image(); im.src = G + f; im.className = 'rain'; im.style.cssText = `left:${rnd(1, 94)}vw;width:${m[0] * sc}px;top:-90px`; document.body.appendChild(im);
      const an = anim(im, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${innerHeight + 140}px) rotate(${rnd(-360, 360)}deg)` }], rnd(1300, 2400), 'cubic-bezier(.4,0,.8,.6)');
      if (an) an.onfinish = () => im.remove(); else im.remove();
    }
    play('whoosh', { vol: .3 });
  }
  const shakePage = () => { anim(stream, [{ translate: '0 0' }, { translate: '-9px 4px' }, { translate: '8px -5px' }, { translate: '-6px -3px' }, { translate: '4px 5px' }, { translate: '0 0' }], 420, 'steps(6)'); play('rocks', { vol: .4 }); };
  const invertFlash = () => { anim(stream, [{ filter: 'invert(0)' }, { filter: 'invert(1) hue-rotate(180deg)' }, { filter: 'invert(0)' }, { filter: 'invert(1)' }, { filter: 'invert(0)' }], 420, 'steps(5)'); play('glitch', { vol: .4 }); };
  function rainbowSweep() { if (reduce) return; const d = document.createElement('div'); d.className = 'rbsweep'; document.body.appendChild(d); const an = anim(d, [{ transform: 'translateX(-40vw)' }, { transform: 'translateX(140vw)' }], 800, 'steps(14)'); if (an) an.onfinish = () => d.remove(); else d.remove(); play('magic', { vol: .4 }); }
  function shipStrike(y) {
    if (reduce) return;
    const s = new Image(); s.src = G + '9.gif'; s.className = 'strike'; const yy = Math.max(100, Math.min(innerHeight - 70, y - 30)); s.style.cssText = `top:${yy}px;left:-130px;width:100px`; document.body.appendChild(s);
    const t0 = performance.now(), dur = 1100, an = anim(s, [{ transform: 'translateX(0)' }, { transform: `translateX(${innerWidth + 260}px)` }], dur, 'cubic-bezier(.5,0,.9,.5)');
    const iv = setInterval(() => { const p = (performance.now() - t0) / dur; pixelBurst(Math.max(0, -140 + (innerWidth + 260) * Math.pow(Math.min(1, p), 1.9)), yy + 30 + rnd(-10, 10), 2); }, 50);
    play('pass', { vol: .5 });
    if (an) an.onfinish = () => { clearInterval(iv); s.remove(); }; else { clearInterval(iv); s.remove(); }
  }
  function flyAway(im) {
    const r = im.getBoundingClientRect(); if (!r.width) return;
    const c = im.cloneNode(); c.className = (im.className || '') + ' clone'; c.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:2100;pointer-events:none;max-width:none`; document.body.appendChild(c); im.style.visibility = 'hidden';
    const an = anim(c, [{ transform: 'translate(0,0) rotate(0) scale(1)' }, { transform: `translate(${rnd(-1, 1) * innerWidth}px,${-r.top - 200}px) rotate(${rnd(-720, 720)}deg) scale(.4)` }], 900, 'cubic-bezier(.3,0,.8,.4)');
    const back = () => { c.remove(); im.style.visibility = ''; anim(im, [{ scale: 0 }, { scale: 1.3 }, { scale: 1 }], 450, 'ease-out'); };
    if (an) an.onfinish = back; else back(); play('jump', { vol: .4 });
  }
  function popBig(im) {
    const r = im.getBoundingClientRect(); if (!r.width) return;
    const c = im.cloneNode(); c.className = (im.className || '') + ' clone px'; c.style.cssText = `position:fixed;left:${innerWidth / 2 - r.width / 2}px;top:${innerHeight / 2 - r.height / 2}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:2100;pointer-events:none;max-width:none;image-rendering:pixelated`; document.body.appendChild(c);
    const an = anim(c, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(4.5)', opacity: .95, offset: .55 }, { transform: 'scale(7)', opacity: 0 }], 850, 'cubic-bezier(.2,.8,.2,1)');
    if (an) an.onfinish = () => c.remove(); else c.remove(); play('stun', { vol: .4 });
  }
  const spinShrink = (im) => { anim(im, [{ scale: 1, rotate: '0deg' }, { scale: 0, rotate: '540deg', offset: .5 }, { scale: 1, rotate: '720deg' }], 900); play('up', { vol: .4 }); };
  function pixelate(im) {
    if (reduce) return;
    const r = im.getBoundingClientRect(), op = im.offsetParent; if (!r.width || !op || !im.naturalWidth) return;
    const c = document.createElement('canvas'); c.className = 'pixcanvas'; c.width = Math.max(2, Math.round(r.width)); c.height = Math.max(2, Math.round(r.height));
    const cs = getComputedStyle(im); c.style.cssText = `position:absolute;left:${im.offsetLeft}px;top:${im.offsetTop}px;width:${im.offsetWidth}px;height:${im.offsetHeight}px;transform:${cs.transform === 'none' ? '' : cs.transform};filter:${cs.filter === 'none' ? '' : cs.filter};image-rendering:pixelated;pointer-events:none;z-index:3`;
    op.appendChild(c); im.style.visibility = 'hidden';
    const ctx = c.getContext('2d'), tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
    const draw = (blocks) => { const sw = Math.max(2, blocks), sh = Math.max(2, Math.round(c.height * sw / c.width)); tmp.width = sw; tmp.height = sh; tctx.imageSmoothingEnabled = false; try { tctx.drawImage(im, 0, 0, sw, sh); } catch (e) {} ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(tmp, 0, 0, sw, sh, 0, 0, c.width, c.height); };
    const seq = [5, 8, 12, 18, 28]; let i = 0; const tick = () => { if (i >= seq.length) { c.remove(); im.style.visibility = ''; return; } draw(seq[i++]); setTimeout(tick, 95); }; tick(); play('glitch', { vol: .25 });
  }

  /* hover chaos */
  const cool = new WeakMap();
  const HOV = [
    (im) => anim(im, [{ rotate: '0deg' }, { rotate: '-18deg' }, { rotate: '18deg' }, { rotate: '-10deg' }, { rotate: '0deg' }], 520),
    (im) => anim(im, [{ translate: '0 0' }, { translate: '0 -24px' }, { translate: '0 0' }, { translate: '0 -10px' }, { translate: '0 0' }], 620, 'ease-out'),
    (im) => anim(im, [{ rotate: '0deg' }, { rotate: '360deg' }], 700),
    (im) => anim(im, [{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], 520),
    (im) => anim(im, [{ filter: 'hue-rotate(0deg) saturate(1)' }, { filter: 'hue-rotate(360deg) saturate(3)' }], 900, 'linear'),
    (im) => pixelate(im), (im) => pixelate(im),
    (im) => anim(im, [{ translate: '0 0' }, { translate: '5px -4px' }, { translate: '-6px 3px' }, { translate: '4px 5px' }, { translate: '-3px -5px' }, { translate: '0 0' }], 420, 'steps(6)'),
    (im) => anim(im, [{ scale: '1 1' }, { scale: '-1 1' }, { scale: '1 1' }], 650),
    (im) => anim(im, [{ scale: '1 1' }, { scale: '1.3 .6' }, { scale: '.7 1.3' }, { scale: '1 1' }], 560),
  ];
  const spriteOf = (t) => { const im = t.closest && t.closest('main img'); return im && !im.closest('#stage, #zstage, #nstage, video, .logo, .os, .mosaic, .ring, .reach, .vscroll') ? im : null; };
  document.addEventListener('mouseover', (e) => {
    const t = e.target, n = performance.now();
    const L = t.closest && t.closest('.ttl .w span');
    if (L) { if ((cool.get(L) || 0) > n) return; cool.set(L, n + 500); anim(L, [{ translate: '0 0' }, { translate: '0 -.35em', color: pick(PAL) }, { translate: '0 0' }], 500, 'ease-out'); return; }
    const im = spriteOf(t); if (!im || im.matches('.walker')) return;
    if ((cool.get(im) || 0) > n) return; cool.set(im, n + 1000); pick(HOV)(im);
  });

  /* click chaos */
  const CLK = [
    (e) => pixelBurst(e.clientX, e.clientY, 36),
    (e) => { pixelBurst(e.clientX, e.clientY, 24); gifRain(10); },
    () => shakePage(), () => invertFlash(),
    (e, im) => flyAway(im), (e, im) => popBig(im), (e, im) => spinShrink(im),
    (e) => shipStrike(e.clientY), () => rainbowSweep(),
    (e, im) => { pixelate(im); pixelBurst(e.clientX, e.clientY, 18); },
    (e) => { pixelBurst(e.clientX, e.clientY, 28, true); gifRain(5); },
  ];
  let lastClk = 0;
  document.addEventListener('click', (e) => {
    if (busy || e.target.closest('#stage, #zwrap, #nstage, #garden .sstage, #desk, .scene .smile, iframe, video, input, textarea, dialog, #snd, .tpad, .os, .dlg, #top, .btn:not(.big):not(.hot), .bigbtn, .cta, [data-act]')) return;
    const n = performance.now(); if (n - lastClk < 260) return; lastClk = n;
    const L = e.target.closest('.ttl .w span');
    if (L) { pixelBurst(e.clientX, e.clientY, 22); anim(L, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -1em', rotate: '540deg' }, { translate: '0 0', rotate: '720deg' }], 800); return; }
    const im = spriteOf(e.target);
    if (im) { if (im.matches('.walker')) { pixelBurst(e.clientX, e.clientY, 30); im.remove(); return; } pick(CLK)(e, im); return; }
    if (e.target.closest('main') && !e.target.closest('a, button, .scene')) { pixelBurst(e.clientX, e.clientY, 26, true); if (R() < .22) gifRain(4); else if (R() < .1) shipStrike(e.clientY); }
  });
  // shop buttons & jukebox: tiny comedic responses
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'cart') { play('deny', { vol: .5 }); anim(a, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], 300, 'steps(4)'); window.toast && window.toast('sold out. everything is sold out. dm us on instagram.'); }
    if (a.dataset.act === 'track') { play('deny', { vol: .4 }); window.toast && window.toast('no audio yet. the silence is the first track.'); }
  });

  /* ───────── cursor sparkle ───────── */
  if (!reduce && matchMedia('(hover: hover)').matches) {
    const TR = ['small-gold-star.gif', 'small-yellow-star.gif', 'star-2.gif', 'star-3.gif', 'star-4.gif', 'flowers-240.gif', 'heart-0567.gif'].filter((f) => M[f]);
    let lx = 0, ly = 0, last = 0;
    addEventListener('mousemove', (e) => {
      const n = performance.now(); if (n - last < 55 || Math.hypot(e.clientX - lx, e.clientY - ly) < 20) return; last = n; lx = e.clientX; ly = e.clientY;
      const f = pick(TR), i = new Image(); i.src = G + f; i.className = 'trail'; i.style.cssText = `position:fixed;z-index:1000;pointer-events:none;image-rendering:pixelated;left:${lx - 12}px;top:${ly - 12}px;width:${M[f][0] * 1.2}px`; document.body.appendChild(i);
      const an = anim(i, [{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${rnd(-14, 14)}px,${rnd(18, 46)}px) scale(.4) rotate(120deg)` }], 900, 'ease-out'); if (an) an.onfinish = () => i.remove(); else i.remove();
    });
  }

  /* ───────── toast ───────── */
  window.toast = (msg) => { const c = $('#toasts'); if (!c) return; const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; c.appendChild(t); setTimeout(() => t.remove(), 4300); while (c.children.length > 3) c.firstChild.remove(); };

  /* ───────── living header ───────── */
  const stream2 = stream;
  document.addEventListener('apa:brand', () => { if (reduce) return; stream2.classList.add('glitching'); pixelBurst(innerWidth / 2, 120, 40); play('glitch', { vol: .5 }); setTimeout(() => stream2.classList.remove('glitching'), 650); });
  const progI = $('#prog i'), navs = [...document.querySelectorAll('#nav a')];
  let secs = [], ticking = false, curIdx = -1;
  const refresh = () => { secs = [...document.querySelectorAll('#site > .sec')]; update(); };
  function update() {
    ticking = false; if (!secs.length) return;
    const max = document.documentElement.scrollHeight - innerHeight; if (progI) progI.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0).toFixed(2) + '%';
    const y = scrollY + innerHeight * .4; let cur = 0; for (let i = 0; i < secs.length; i++) { if (secs[i].offsetTop <= y) cur = i; else break; }
    if (cur !== curIdx) { curIdx = cur; const id = secs[cur].id; navs.forEach((a) => a.classList.toggle('cur', a.getAttribute('href') === '#' + id)); document.dispatchEvent(new CustomEvent('apa:page', { detail: PAGES[cur] })); }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', refresh); refresh(); setTimeout(refresh, 800);

  /* ───────── map + museum dialogs ───────── */
  const mu = $('#museum'); let built = false;
  const openMuseum = () => {
    if (!built) { built = true; const files = Object.keys(M).sort(); $('.grid', mu).innerHTML = files.map((f) => `<figure><img loading="lazy" decoding="async" src="${G}${f}" alt=""><figcaption>${f}</figcaption></figure>`).join('') + A.tex.map((f) => `<figure><img loading="lazy" decoding="async" src="assets/tex/${f}" alt=""><figcaption>tex/${f}</figcaption></figure>`).join(''); $('#m-count', mu).textContent = files.length + ' sprites + ' + A.tex.length + ' textures'; }
    mu.showModal();
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-museum]')) { e.preventDefault(); openMuseum(); }
    const cl = e.target.closest('[data-close]'); if (cl) { const dg = cl.closest('dialog'); if (dg) dg.close(); }
    const bg = e.target.closest('[data-mbg]'); if (bg) mu.style.setProperty('--mbg', bg.dataset.mbg);
  });

  window.APAFX = { pixelReveal, pixelBurst, jump, gifRain, shakePage, invertFlash, rainbowSweep, shipStrike, goto };
})();
