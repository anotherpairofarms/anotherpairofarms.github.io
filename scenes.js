/* scenes.js — Cosmos, Acid, Garden and the Forgotten Homepage. Each is a 1300px-wide composition scaled to the window.
   P(file,x,y,width,classes,href,style) places a GIF from assets/gifs; C(...) places one from assets/camsword; T(...) places text. */
(function () {
  'use strict';
  const G = 'assets/gifs/', CG = 'assets/camsword/', META = window.APA.meta, CM = (window.CAMSWORD || { meta: {} }).meta;
  const R = Math.random, SND = () => window.SND;
  const play = (n, v) => { try { window.SND.play(n, { vol: v == null ? .3 : v }); } catch (e) {} };
  const has = (f) => !!META[f];
  const geo = (m, w) => { const W = w || m[0]; return [W, Math.round(W * m[1] / m[0])]; };
  function place(src, m, x, y, w, cls, href, extra, label) {
    const [W, H] = geo(m, w), pix = Math.max(m[0], m[1]) <= 40 && W > m[0] ? ' class="px"' : '';
    const img = `<img src="${src}" width="${W}" height="${H}" alt="" loading="lazy" decoding="async"${pix}>`;
    const st = `left:${x}px;top:${y}px;${extra || ''}`;
    return href ? `<a class="it ${cls || ''}" href="${href}" style="${st}" aria-label="${label || 'link'}">${img}</a>`
      : `<span class="it ${cls || ''}" style="${st}" aria-hidden="true">${img}</span>`;
  }
  const P = (f, x, y, w, cls, href, extra, label) => (has(f) ? place(G + f, META[f], x, y, w, cls, href, extra, label) : '');
  const C = (n, x, y, w, cls, href, extra, label) => { const f = n + '.gif'; return CM[f] ? place(CG + encodeURIComponent(f), CM[f], x, y, w, cls, href, extra, label) : ''; };
  const T = (html, x, y, w, cls, style) => `<div class="tx ${cls || ''}" style="left:${x}px;top:${y}px;${w ? 'width:' + w + 'px;' : ''}${style || ''}">${html}</div>`;
  const L = (html, x, y, href, cls, style, attrs) => `<a class="tx ${cls || ''}" href="${href}" style="left:${x}px;top:${y}px;${style || ''}" ${attrs || ''}>${html}</a>`;
  const strip = (txt, y, cls, style, dur, rev) => `<div class="marquee-strip ${rev ? 'rev' : ''} ${cls || ''}" style="top:${y}px;--dur:${dur || 24}s;${style || ''}" aria-hidden="true"><span>${txt}</span></div>`;
  const row = (f, y, n, x0, gap, w, cls) => Array.from({ length: n }, (_, i) => P(f, x0 + i * gap, y, w, cls)).join('');
  const crow = (n, y, k, x0, gap, w, cls) => Array.from({ length: k }, (_, i) => C(n, x0 + i * gap, y, w, cls)).join('');

  /* ───────────── COSMOS ───────────── */
  const cosmos = () => [
    '<div class="band2"></div>', '<div class="stars" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>',
    P('32.gif', 0, 0, 1300, '', '', 'opacity:.55'),
    P('ani_gldn-sun_sml-slwr.gif', 40, 20, 150, 'spin', '', '--s:40s'),
    T('the cosmos', 250, 40, 800, 'rav', 'font-size:86px;color:#F35A21;text-shadow:4px 4px 0 #B31E9B,8px 8px 0 #000;text-align:center'),
    P('9.gif', 1030, 40, 190, 'bob', '', '--s:4s'),
    P('earth-slow-shine.gif', 1120, 210, 120),
    P('i-63512.gif', 90, 240, 110, 'spin', '', '--s:30s'),
    P('ani_traveln-thru-space_warp-speed.gif', 360, 210, 600),
    // the band's eye at the centre of the universe, things orbiting it
    `<div class="it" style="left:390px;top:300px;width:520px;height:520px" aria-hidden="true">
       <div class="it spin" style="left:0;top:0;width:520px;height:520px;--s:60s">${P('n-015.gif', 185, 0, 150)}${P('n-077.gif', 0, 220, 100)}${P('earth-slow-shine.gif', 420, 210, 100)}${P('blueparticle.png', 245, 400, 33)}</div>
       <div class="it spin rev" style="left:60px;top:60px;width:400px;height:400px;--s:24s">${P('star-3.gif', 0, 185, 30)}${P('star-2.gif', 370, 185, 30)}${P('small-gold-star.gif', 185, 0, 32)}${P('star-4.gif', 185, 370, 30)}</div>
     </div>`,
    `<button type="button" class="it eye-btn" style="left:520px;top:440px;background:none;border:0;padding:0" aria-label="blink the eye"><img src="assets/tex/logo-eye.png" width="260" height="175" alt="" style="border-radius:50%;box-shadow:0 0 40px 12px #B31E9B,0 0 0 6px #F35A21;object-fit:cover"></button>`,
    P('oz.gif', 1090, 330, 300, 'cosmic-cup'),
    P('n-050.gif', 70, 420, 230, 'bob', '', '--s:5s'),
    T('<b>time moves different out here</b>', 60, 600, 260, 'court', 'color:#14F0FF;font-size:17px;text-align:center'),
    P('i-21406.gif', 300, 330, 90),
    C('7 (1)', 1000, 590, 120, 'bob', '', '--s:6s;--d:-30px'), C('7', 1180, 70, 110, 'spin', '', '--s:80s'), C('9 (1)', 160, 40, 90, 'spin', '', '--s:50s'),
    C('19 (1)', -50, 960, 190, 'bob', '', '--s:9s'), C('16 (2)', 1190, 760, 160, 'spin', '', '--s:30s'), C('9 (3)', 760, 1250, 120, 'spin', '', '--s:70s'), C('19 (2)', 40, 1100, 90, 'spin', '', '--s:12s'),
    P('n-026.gif', 1010, 690, 230, 'huey'),
    P('nikolar-3.gif', 200, 790, 900, '', '', 'mix-blend-mode:screen'),
    P('i-78291.gif', 60, 860, 300, '', '', 'border:6px ridge #B31E9B'),
    T('the moon over the sea where the drummer sleeps', 70, 1210, 290, 'comic', 'color:#fff;font-size:16px'),
    P('i-60374.gif', 450, 1000, 420, '', '', 'border:4px solid #000;box-shadow:0 0 30px #5A14C8'),
    P('johoi5.gif', 900, 960, 330, 'zoom'),
    P('i-83299.gif', 0, 1290, 493, 'drift', '', '--s:26s'),
    P('i-78568.gif', 0, 160, 468, 'drift', '', '--s:38s;animation-delay:-12s'),
    P('n-058.gif', 1150, 1300, 140, 'spin', '', '--s:5s'),
    P('animated-gifs-yin-yang-17.gif', 540, 1290, 220),
    L('next: acid&nbsp;→', 590, 1390, '#acid', 'coop', 'font-size:30px;color:#fff;text-decoration:underline', 'data-next="acid"'),
    P('9.gif', 470, 1380, 110),
    strip('☾ ☆ ✧ another pair of arms are broadcasting from a satellite made of tape ✧ ☆ ☾ shooting stars are clickable ✧', 1450, 'court', 'color:#E8FF00;font-size:20px', 32),
  ];

  /* ───────────── ACID ───────────── */
  const smiles = ['emoji-0.gif', 'emoji-1.gif', 'emoji-2.gif', 'emoji-3.gif', 'emoji-4.gif', 'emoji-5.gif', 'emoji-6.gif', 'emoji-7.gif', 'emoji-8.gif', 'emoji-9.gif', 'smoking-0001.gif', 'smoking-0046.gif', 'i-34312.gif'];
  const acid = () => {
    let grid = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const n = r * 9 + c; grid += `<button type="button" class="it smile" data-n="${n}" style="left:${40 + c * 58}px;top:${440 + r * 58}px;background:#E8FF00;border:3px solid #111;width:52px;height:52px;border-radius:50%" aria-label="Smiley key ${n + 1}"><img class="px" src="${G}${smiles[n % smiles.length]}" width="34" height="34" alt=""></button>`; }
    return [
      P('n-094.gif', 0, 20, 1300),
      T('ACID<br>HOUSE', 60, 150, 600, 'frank', 'font-size:120px;line-height:.85;color:#E8FF00;text-shadow:6px 6px 0 #FF4FA3,12px 12px 0 #111'),
      `<span class="it spin" aria-hidden="true" style="left:820px;top:420px;width:420px;height:420px;--s:16s;border-radius:50%;background:url(assets/tex/qch50247.gif) 0 0/180px"></span>`,
      P('preston_spurlock-3.gif', 840, 510, 380, '', '', 'border-radius:50%;clip-path:circle(42%)'),
      T('<b>THE SMILEY KEYBOARD</b><br>click the faces. it plays a scale.', 40, 690, 520, 'comic', 'color:#111;background:#FF4FA3;padding:10px 14px;font-size:18px;border:3px solid #111'),
      grid,
      P('n-016.gif', 600, 440, 194, 'wob'), P('n-067.gif', 640, 600, 110, 'bob'), P('i-57850.gif', 560, 660, 69), P('n-062.gif', 760, 660, 73),
      P('n-072.gif', 60, 790, 340, 'wob'), P('n-097.gif', 470, 770, 200, 'sway'), P('n-012.gif', 690, 820, 150, 'bob', '', '--s:.5s;--d:-6px'),
      P('i-52410.gif', 850, 900, 160, 'zoom', '', 'animation-duration:.48s'), P('i-52410.gif', 1060, 900, 160, 'zoom', '', 'animation-duration:.48s;transform:scaleX(-1)'),
      P('n-103.gif', 1080, 960, 150, 'sway'), P('n-093.gif', 300, 1010, 700),
      C('15 (2)', 1090, 160, 150, 'sway'), C('15 (2)', -30, 1000, 130, 'sway', '', 'transform:scaleX(-1)'), C('14 (9)', 1180, 1010, 110, 'spin', '', '--s:7s'), C('2 (3)', 930, 650, 150, 'bob', '', '--s:2s'), C('14', 430, 330, 120, 'huey'),
      P('perfectl00p-2.gif', 50, 1140, 380, '', '', 'border:8px solid #E8FF00;outline:6px solid #FF4FA3'),
      P('polygon1993-3.gif', 470, 1140, 330, '', '', 'border:8px solid #FF4FA3'),
      P('hotregards-2.gif', 860, 1130, 380, '', '', 'border:8px solid #111;outline:6px dashed #E8FF00'),
      `<button type="button" class="it btn98 rave-btn" style="left:520px;top:1540px;font:28px var(--f-impact);padding:10px 26px;line-height:1.1">TURN THE ROOM</button>`,
      P('n-022.gif', 300, 1510, 130, 'spin', '', '--s:3s'), P('n-089.gif', 900, 1500, 80, 'sway'), P('n-106.gif', 1050, 1490, 120, 'bob'),
      P('n-068.gif', 0, 1440, 900, 'drift', '', '--s:20s'),
      strip('☺ ☺ ☺ E V E R Y B O D Y &nbsp; I N &nbsp; T H E &nbsp; P L A C E ☺ ☺ ☺ 1 2 0 B P M ☺ ☺ ☺ ACID ACID ACID ☺ ☺ ☺', 372, 'sign', 'color:#111;background:#E8FF00;font-size:30px', 14, true),
    ];
  };

  /* ───────────── GARDEN ───────────── */
  const flowers = ['flower-0001.gif', 'flower-0091.gif', 'flower-0304.gif', 'flower-0318.gif', 'flower-rose-0081.gif', 'flower-rose-0082.gif', 'flower-rose-0083.gif', 'flowers-240.gif'];
  const garden = () => {
    let bed = '';
    for (let i = 0; i < 46; i++) bed += P(flowers[i % flowers.length], (i * 29) % 1270, 1270 + ((i * 37) % 120), 44 + (i % 3) * 14, 'grow sway', '', `transition-delay:${(i % 12) * 70}ms;animation-delay:-${i % 4}s`);
    return [
      T('the digital garden', 160, 30, 980, 'joke', 'font-size:92px;color:#7DFF1A;text-align:center;text-shadow:4px 4px 0 #FF1FA8,8px 8px 0 #07020F'),
      row('flower-0318.gif', 160, 22, 30, 58, 40, 'spin'),
      P('n-054.png', 430, 230, 440),
      T('<h2 class="coop" style="color:#B31E9B;font-size:34px;margin:0 0 8px">welcome, gardener</h2><p style="margin:0 0 8px">Click anywhere in the garden to plant something. Everything here grew from a page someone forgot to delete in 1998.</p><p style="color:#008080;margin:0">Planted today: <b id="planted-n">0</b></p>', 490, 340, 320, 'comic', 'color:#111;font-size:19px;text-align:center;background:#fffdf0;padding:14px;border:3px dotted #B31E9B'),
      P('npocmo3yb-2.gif', 40, 260, 340, '', '', 'border:10px solid #fff;box-shadow:8px 8px 0 #B31E9B;transform:rotate(-4deg)'),
      P('i-28530.gif', 120, 640, 180, 'bob'), P('i-47944.gif', 940, 250, 150, 'bob', '', '--s:4s'), P('2.gif', 1100, 300, 110, 'bob', '', '--s:2.4s'), P('3.gif', 1180, 420, 90, 'bob', '', '--s:3.1s'),
      P('i-66172.gif', 920, 470, 330),
      T('do not pet the garden cat', 960, 720, 260, 'comic', 'color:#E8FF00;font-size:16px;text-align:center'),
      P('n-031.gif', 400, 740, 360, 'huey'), P('i-46242.gif', 790, 820, 110), P('i-9617.gif', 60, 860, 180, 'bob', '', '--s:.7s;--d:-4px'),
      P('i-74182.gif', 260, 920, 100, 'drift', '', '--s:40s'), P('i-71187.gif', 1050, 800, 180), P('n-032.gif', 900, 990, 140, 'bob'), P('n-025.gif', 300, 1080, 120, 'bob', '', '--s:2s'),
      P('n-021.gif', 760, 1100, 50), P('heart-0533.gif', 820, 1110, 40), P('i-12335.gif', 600, 1120, 80, 'sway'), P('n-040.gif', 1180, 1090, 90),
      P('hamster-0049.gif', 480, 1190, 50, 'drift', '', '--s:22s'), P('hamster-0064.gif', 200, 1200, 50), P('hamster-0462.gif', 1000, 1200, 50, 'bob', '', '--s:.4s;--d:-5px'),
      C('4 (4)', 1130, 640, 100, 'sway'), C('5 (6)', 20, 480, 130, 'sway'), C('18 (6)', 700, 640, 90, 'bob'), C('4 (13)', 1160, 1020, 110), C('2 (9)', 1230, 600, 50, 'bob'),
      bed,
      strip('✿ ❀ ✿ plant a flower ✿ ❀ ✿ water the hamsters ✿ ❀ ✿ the cat is fine ✿ ❀ ✿ a.p.a. was here ✿ ❀ ✿', 1400, 'comic', 'color:#062b12;background:#7DFF1A;font-size:22px', 28),
    ];
  };

  /* ───────────── FORGOTTEN HOMEPAGE ───────────── */
  const navA = (t, href, attr) => `<a class="comic" style="display:block;color:#7DFF1A;font-size:20px;padding:6px 0" href="${href}" ${attr || ''}>${t}</a>`;
  const forgotten = () => [
    `<div class="tx" style="left:150px;top:30px;width:1000px;height:110px;background:url(assets/tex/space_bg.gif);border:4px ridge #C0C0C0;text-align:center"><span class="coop" style="font-size:54px;color:#F35A21;text-shadow:3px 3px 0 #7a1b00;line-height:100px">Welcome to My Homepage!</span></div>`,
    P('earth-slow-shine.gif', 1060, 40, 90), C('14 (7)', 170, 40, 100, 'bob', '', '--s:3s'),
    P('n-024.gif', 150, 160, 1000),
    P('n-014.gif', 120, 210, 150, 'bob'),
    T('<b>Home of the</b><br>Special Thanks', 110, 450, 180, 'coop', 'color:#F35A21;font-size:24px;text-align:center'),
    `<nav class="tx" style="left:110px;top:540px;width:190px;background:#000;border:3px ridge #008080;padding:12px" aria-label="Old homepage links">${navA('About Us', '#forgotten', 'data-broken')}${navA('Photos', '#photos')}${navA('My Hobbies', '#forgotten', 'data-broken')}${navA('Cool Links', '#forgotten', 'data-broken')}${navA('Sleep', '#desktop', 'data-dream')}</nav>`,
    T('<p>This is our personal homepage. Here you can learn all about the band and our interests! Please sign our guestbook to let us know you\'ve visited. This page was last updated on <b>March 3, 1999</b>.</p><p style="color:#E8FF00">Nobody has updated it since. You may be the first visitor in a very long time.</p>', 340, 210, 520, '', 'font:21px/1.4 \'Times New Roman\',serif;color:#fff'),
    P('1998_dm.png', 340, 470, 520),
    T('<b>Best viewed in any browser.</b> Made with love and a free web host.', 340, 650, 520, 'court', 'color:#fff;font-size:18px'),
    P('n-076.gif', 900, 210, 300), P('i-3238.gif', 920, 370, 200),
    L('Sign My Guestbook', 925, 570, '#guestbook', 'btn98', 'font-size:16px'),
    C('1 (3)', 930, 640, 180), C('6 (9)', 930, 690, 260, 'blink'), C('22 (7)', 1130, 480, 120), C('37', 1120, 590, 150, 'bob', '', '--s:5s;--d:-6px'),
    P('i-8332.gif', 340, 720, 120), P('animated-gifs-email-036.gif', 480, 700, 108), C('38 (1)', 600, 700, 60), C('40 (1)', 680, 690, 66),
    P('uetn5phax57h5qvwgx7kgp5pctxeze6s.gif', 600, 770, 255),
    P('n-037.gif', 340, 800, 467), P('n-038.gif', 340, 880, 566), P('n-081.gif', 910, 640, 330), P('37.png', 860, 860, 400),
    P('floppy-disk-0106.gif', 120, 800, 64), P('floppy-disk-0003.gif', 190, 800, 64), P('television-0106.gif', 260, 800, 64),
    P('n-061.gif', 150, 900, 60), P('n-075.gif', 210, 950, 100), C('catscape-ad', 120, 880, 130), C('4 (11)', 1130, 780, 80), C('28 (4)', 1010, 960, 120),
    P('n-042.gif', 0, 1080, 1300),
    P('braindead-3.gif', 80, 1110, 360, '', '', 'border:6px inset #C0C0C0'), P('crash-stop-3.gif', 470, 1110, 360, '', '', 'border:6px inset #C0C0C0'), P('sabato-2.gif', 860, 1110, 380, '', '', 'border:6px inset #C0C0C0'),
    T('<h3 class="coop" style="margin:0 0 8px;color:#F35A21;font-size:26px">★ Special Thanks ★</h3><p style="margin:0;font-size:17px;line-height:1.35">to everybody who ever drew a GIF and left it on a free web host · to the people keeping those pages alive in the Internet Archive · to Romain Raynal for the sound effects · to our friends who put up with the noise · and to you, for scrolling this far.</p>', 80, 1290, 520, 'comic', 'color:#fff;background:rgba(0,0,0,.72);border:3px ridge #C0C0C0;padding:14px'),
    C('4 (12)', 640, 1290, 80, 'bob', '', '--s:.6s;--d:-5px'),
    P('i-47449.gif', 0, 1370, 1300), P('prepare.gif', 800, 1400, 260, 'blink'),
    L('enter the dream →', 1080, 1440, '#desktop', 'court', 'font-size:18px;color:#14F0FF', 'data-dream'),
  ];

  const DEF = {
    cosmos: { h: 1500, f: cosmos, label: 'Cosmic scene' }, acid: { h: 1640, f: acid, label: 'Acid house scene' },
    garden: { h: 1450, f: garden, label: 'Digital garden scene' }, forgotten: { h: 1500, f: forgotten, label: 'Forgotten homepage scene' },
  };
  const html = (id) => `<div class="scene" data-scene="${id}" data-h="${DEF[id].h}" role="group" aria-label="${DEF[id].label}"><div class="sstage" style="height:${DEF[id].h}px">${DEF[id].f().join('')}</div></div>`;

  /* ───────────── behaviour (runs once the page is built) ───────────── */
  function init() {
    const scenes = [...document.querySelectorAll('.scene')];
    const scale = () => {
      const w = document.documentElement.clientWidth, k = Math.max(w / 1300, 0.42);
      scenes.forEach((s) => { const st = s.firstElementChild; st.style.transform = `translateX(-50%) scale(${k})`; s.style.height = Math.ceil(s.dataset.h * k) + 'px'; s._k = k; });
    };
    scale(); addEventListener('resize', scale);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: 0.15 });
    scenes.forEach((s) => io.observe(s));
    const pos = (st, e) => { const r = st.getBoundingClientRect(), k = r.width / 1300; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
    const frag = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
    const stageOf = (id) => document.querySelector(`#${id} .sstage`);

    /* cosmos: shooting stars + the eye blinks */
    const cos = stageOf('cosmos');
    cos.addEventListener('click', (e) => {
      const eye = e.target.closest('.eye-btn');
      if (eye) { eye.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.04)' }, { transform: 'scaleY(1)' }], { duration: 420 }); play('glitch', .25); window.APAFX && window.APAFX.pixelBurst(e.clientX, e.clientY, 24, true); return; }
      if (e.target.closest('a')) return;
      const [x, y] = pos(cos, e);
      const s = frag(`<span class="it" aria-hidden="true"><img class="px" src="${G}small-gold-star.gif" width="40" height="40" alt=""></span>`);
      s.style.cssText = `left:${x}px;top:${y}px;transition:transform 1.4s cubic-bezier(.3,.1,.3,1),opacity 1.4s;z-index:5;pointer-events:none`;
      cos.appendChild(s); play('magic', .25);
      requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transform = `translate(${-300 - R() * 300}px,${200 + R() * 200}px) rotate(-720deg)`; s.style.opacity = 0; }));
      setTimeout(() => s.remove(), 1500);
    });

    /* acid: pentatonic smiley synth + turn the room */
    let ac = null; const SC = [0, 3, 5, 7, 10, 12, 15, 17, 19];
    const blip = (n) => { try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), semi = SC[n % 9] + Math.floor(n / 9) * 12 - 12;
      o.type = 'sawtooth'; o.frequency.value = 220 * Math.pow(2, semi / 12); f.type = 'lowpass'; f.Q.value = 18;
      f.frequency.setValueAtTime(3200, ac.currentTime); f.frequency.exponentialRampToValueAtTime(300, ac.currentTime + .35);
      g.gain.setValueAtTime(.16, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .4);
      o.connect(f); f.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .42);
    } catch (er) {} };
    document.querySelectorAll('.smile').forEach((b) => b.addEventListener('pointerdown', () => { blip(+b.dataset.n); b.animate([{ transform: 'scale(1.35) rotate(20deg)' }, { transform: 'none' }], { duration: 260 }); }));
    const acidEl = document.getElementById('acid');
    document.querySelector('.rave-btn').addEventListener('click', (e) => {
      const on = acidEl.classList.toggle('rave'); e.currentTarget.textContent = on ? 'LET IT SETTLE' : 'TURN THE ROOM';
      acidEl.querySelector('.sstage').style.animation = on ? 'sc-huey 5s linear infinite' : '';
      acidEl.querySelectorAll('.it:not(.smile):not(.rave-btn)').forEach((it, i) => { it.style.animation = on ? `sc-wob ${0.9 + (i % 5) * 0.2}s ease-in-out infinite alternate` : ''; });
      play(on ? 'up' : 'down', .3);
    });

    /* garden: plant on click */
    const gs = stageOf('garden'), plants = flowers.concat(['n-031.gif', 'heart-0533.gif', 'n-021.gif', 'hamster-0049.gif', 'i-21406.gif']);
    let planted = 0; const pn = document.getElementById('planted-n');
    gs.addEventListener('click', (e) => {
      if (e.target.closest('a,button') || planted >= 120) return;
      const [px, py] = pos(gs, e), f = R() < .85 ? flowers[(R() * flowers.length) | 0] : plants[(R() * plants.length) | 0];
      const w = f === 'n-031.gif' ? 140 : 40 + R() * 40, el = frag(P(f, px - w / 2, py - w, w, 'grow sway'));
      el.style.zIndex = 4; gs.appendChild(el); planted++; if (pn) pn.textContent = planted;
      requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = 'scale(1)'; }));
      play('pass', .35);
    });

    /* forgotten: broken links open error windows that multiply */
    const fs = stageOf('forgotten'); let errs = 0;
    const MSG = ['This link has moved. Nobody knows where.', 'GeoCities has closed this neighborhood.', 'The webmaster is not available.', 'File not found: hobbies.htm', 'Please upgrade to Netscape Navigator 4.0', 'Are you still there?'];
    function errWin(x, y) {
      if (errs > 14) return; errs++;
      const d = frag(`<div class="w98 win-err it" role="alertdialog" style="left:${x}px;top:${y}px;z-index:${20 + errs}"><div class="tb"><span>Error</span><button type="button" aria-label="Close">×</button></div><div class="body"><img class="px" src="${G}exclamation-points-014.gif" width="32" height="32" alt=""><span>${MSG[errs % MSG.length]}</span><div class="row"><button class="btn98" type="button">OK</button></div></div></div>`);
      fs.appendChild(d); play('deny', .3);
      d.querySelectorAll('button').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); d.remove(); if (errs < 14) { errWin(x + 30 + R() * 40, y + 30 + R() * 30); if (R() < .6) errWin(x - 60 + R() * 120, y - 80 + R() * 60); } }));
    }
    fs.addEventListener('click', (e) => { const a = e.target.closest('[data-broken]'); if (a) { e.preventDefault(); errWin(360 + R() * 300, 300 + R() * 200); } });

    /* anything that says "dream" opens the Dream program on the desktop */
    document.addEventListener('click', (e) => {
      const d = e.target.closest('[data-dream]'); if (!d) return; e.preventDefault(); e.stopPropagation();
      window.APAFX.goto('desktop'); setTimeout(() => window.APA_OS && window.APA_OS.open('dream'), 1300);
    }, true);
  }
  window.SCENES = { html, init };
})();
