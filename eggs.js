/* eggs.js — six secrets, a DOS prompt, a Run box, a console API, and an idle screensaver */
(function () {
  'use strict';
  const A = window.APA, G = 'assets/gifs/', M = A.meta, SND = window.SND, FX = window.APAFX || {};
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0];
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const NAMES = { konami: 'the old code', arms: 'say the word', eye: 'the eye blinked', counter: 'the hand points back', terminal: 'the secret file', saver: 'doing nothing' };
  let found = []; try { found = JSON.parse(ls.get('apa_eggs') || '[]'); } catch (e) {}
  const toast = (m) => window.toast && window.toast(m);
  const IG = 'https://www.instagram.com/anotherpairofarms/?hl=en';
  const draw = () => { const n = found.length; const e = document.getElementById('eggs'); if (e) e.textContent = `🥚 ${n}/6`; const c = document.getElementById('egg-count'); if (c) c.textContent = n; const s = document.getElementById('egg-sys'); if (s) s.textContent = `${n} of 6 found`; };
  function find(id) {
    if (found.includes(id)) return false;
    found.push(id); ls.set('apa_eggs', JSON.stringify(found)); draw();
    SND.play('bonus', { vol: .6 }); toast(`🥚 secret ${found.length}/6: ${NAMES[id]}`);
    if (found.length >= 6) { ls.set('apa_eggs_all', '1'); setTimeout(() => { window.WIN && window.WIN.dialog({ title: 'Congratulations!', html: '<b>You found all 6 secrets.</b><br><br>The basement door is open. Nothing is behind it yet.<br>But SPACE ARMS now starts you with 2 shields.<br><small>(that is the reward. we are broke.)</small>', icon: 'info' }); SND.play('up', { vol: .7 }); FX.gifRain && FX.gifRain(26); FX.pixelBurst && FX.pixelBurst(innerWidth / 2, innerHeight / 2, 60, true); }, 900); }
    return true;
  }
  draw();

  /* effects shared by the keyboard secrets, the DOS prompt and the console */
  function armMode() { document.body.classList.add('armmode'); FX.gifRain && FX.gifRain(30); SND.play('magic', { vol: .6 }); toast('ARM MODE ACTIVATED (12s)'); setTimeout(() => document.body.classList.remove('armmode'), 12000); find('konami'); }
  function handsRise() {
    const hands = (A.tags.hands || []).filter((f) => M[f] && M[f][1] <= 262);
    for (let i = 0; i < 9; i++) {
      const f = pick(hands), m = M[f], w = Math.min(m[0], 130) * rnd(.9, 1.3), im = new Image(); im.src = G + f; im.className = 'rain'; im.style.cssText = `left:${(i / 9) * 92 + rnd(0, 4)}vw;bottom:0;top:auto;width:${w}px;transform-origin:50% 100%;z-index:2100`; document.body.appendChild(im);
      const up = rnd(w * .5, w * 1.1); try { const a = im.animate([{ transform: 'translateY(110%)' }, { transform: `translateY(${-up * .1}px) rotate(${rnd(-12, 12)}deg)`, offset: .25 }, { transform: `translateY(${-up * .1}px) rotate(${rnd(-12, 12)}deg)`, offset: .75 }, { transform: 'translateY(110%)' }], { duration: rnd(2200, 3200), delay: i * 90, easing: 'ease-in-out' }); a.onfinish = () => im.remove(); } catch (e) { im.remove(); }
    }
    SND.play('whoosh', { vol: .5 }); find('arms');
  }

  /* 1. konami code → ARM MODE      2. type "arms" → hands rise */
  const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let kbuf = [], tbuf = '';
  addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kbuf.push(k); kbuf = kbuf.slice(-10); if (kbuf.join() === KON.join()) { kbuf = []; armMode(); }
    if (e.key.length === 1) { tbuf = (tbuf + e.key.toLowerCase()).slice(-5); if (tbuf.endsWith('arms')) { tbuf = ''; handsRise(); } }
  });
  /* 3. click the eye 7×      4. click the pointing hand 5× */
  let eyeClicks = 0, eyeT;
  document.addEventListener('click', (e) => {
    const lg = e.target.closest('#logo'); if (lg) {
      eyeClicks++; clearTimeout(eyeT); eyeT = setTimeout(() => { eyeClicks = 0; }, 2500);
      try { lg.animate([{ filter: 'none' }, { filter: 'invert(1) contrast(2)' }, { filter: 'none' }], { duration: 160 }); } catch (er) {} SND.play('glitch', { vol: .3 });
      if (eyeClicks >= 7) { eyeClicks = 0; try { lg.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.05)' }, { transform: 'scaleY(1)' }], { duration: 500 }); } catch (er) {} find('eye'); }
    }
    const ct = e.target.closest('#nexty-hand'); if (ct) {
      ct._c = (ct._c || 0) + 1; clearTimeout(ct._t); ct._t = setTimeout(() => { ct._c = 0; }, 2500); SND.play('ui', { vol: .3 });
      if (ct._c >= 5) { ct._c = 0; try { ct.animate([{ transform: 'scaleX(-1) rotate(0)' }, { transform: 'scaleX(1) rotate(360deg)' }, { transform: 'scaleX(-1) rotate(720deg)' }], { duration: 900 }); } catch (er) {} find('counter'); }
    }
    const eg = e.target.closest('#eggs'); if (eg) toast(found.length ? 'found: ' + found.map((f) => NAMES[f]).join(' · ') : 'no secrets found yet. there are 6.');
  });

  /* 5. the secret file (type secret.txt at the DOS prompt) — and the shared command interpreter */
  const FILES = { 'readme.txt': 'another pair of arms.\nthree people. one room.\nthere are 6 secrets. you have found ' + '%N%' + '.', 'secret.txt': null, 'door.sys': '%DOOR%', 'arms.exe': 'MZ\u0090\u0000 this program cannot be read as text.\n(run it instead.)', 'gifs.dll': 'binary file. 288 gifs. do not open.' };
  const DOOR = () => (found.length >= 6 ? 'the door is OPEN. nothing is behind it. yet.\n(space arms now starts you with 2 shields.)' : `the door is locked. it wants 6 secrets. ${found.length}/6 found.`);
  const goPage = (id) => { FX.goto && FX.goto(id); };
  const PAGEIDS = () => (window.PAGES || []).map((p) => p.id);
  function run(cmdline, src) {
    const raw = (cmdline || '').trim(); if (!raw) return '';
    const [c0, ...rest] = raw.split(/\s+/), c = c0.toLowerCase(), arg = rest.join(' ').toLowerCase();
    switch (c) {
      case 'help': case '?': return 'COMMANDS:\n  DIR            list files\n  TYPE <file>    read a file\n  ARMS           run arms.exe\n  KONAMI         the old code\n  RAIN           it rains gifs\n  HANDS          hands rise\n  EGGS           secrets found\n  DOOR           check the door\n  GOTO <page>    ' + PAGEIDS().join(' ') + '\n  VER  DATE  TIME  WHOAMI  PING  IG  CLS  EXIT';
      case 'dir': case 'ls': return ' Volume in drive C is BASEMENT\n Directory of C:\\BASEMENT\n\nREADME   TXT       121  11-08-98\nSECRET   TXT        ??  ??-??-??\nARMS     EXE   655,360  11-08-98\nDOOR     SYS         1  11-08-98\nGIFS     DLL 12,582,912  11-08-98\n        5 file(s)   13,238,394 bytes';
      case 'type': case 'cat': {
        const f = arg.replace(/^c:\\basement\\/, '');
        if (f === 'secret.txt') { const first = find('terminal'); return 'the arms were here first.\nyou found the secret file.\n' + (first ? '(a secret. 🥚)' : '(you already knew.)'); }
        if (f in FILES) { const t = FILES[f]; return String(t).replace('%N%', found.length).replace('%DOOR%', DOOR()); }
        return f ? `File not found - ${f.toUpperCase()}` : 'Required parameter missing'; }
      case 'arms': case 'arms.exe': handsRise(); return 'loading arms.exe ... ok';
      case 'run': return arg ? run(arg, src) : 'Required parameter missing';
      case 'konami': armMode(); return 'up up down down left right left right b a';
      case 'rain': case 'matrix': case 'hack': FX.gifRain && FX.gifRain(30); return 'it is raining gifs.';
      case 'hands': handsRise(); return 'hands.';
      case 'eggs': return found.length ? 'secrets found:\n  ' + found.map((f) => NAMES[f]).join('\n  ') + `\n${found.length}/6` : '0/6 secrets found.';
      case 'door': return DOOR();
      case 'ver': return 'A.P.A. DOS [Version 6.22]';
      case 'date': return 'Current date is ' + new Date().toDateString();
      case 'time': return 'Current time is ' + new Date().toLocaleTimeString();
      case 'whoami': return 'a hand.';
      case 'ping': return 'Pinging instagram.com with 32 bytes of data:\nReply from 31.13.0.1: bytes=32 time=1ms TTL=118\nReply from 31.13.0.1: bytes=32 time=1ms TTL=118';
      case 'ig': case 'instagram': window.open(IG, '_blank', 'noopener'); return 'opening instagram...';
      case 'exit': goPage('end'); return 'goodbye.';
      case 'goto': case 'cd': case 'start': { const id = arg.replace(/\.htm$/, '').replace(/^\\|\//, ''); if (PAGEIDS().includes(id)) { goPage(id); return 'opening ' + id + '...'; } return arg ? 'Invalid directory' : 'C:\\BASEMENT'; }
      case 'basement': goPage('basement'); return 'down we go.';
      case 'format': return 'Formatting...\nFormat complete. 0 arms lost.';
      case 'sudo': return 'nice try.';
      case 'del': case 'rm': case 'deltree': return 'Access denied. (the arms are read-only)';
      case 'cls': case 'clear': return '\u0000CLS';
      default:
        if (PAGEIDS().includes(c)) { goPage(c); return 'opening ' + c + '...'; }
        return src === 'run' ? null : 'Bad command or file name';
    }
  }
  window.APA_RUN = run;
  // the DOS prompt
  window.APA_DOS_INIT = function () {
    if (window.__dosInit) return; window.__dosInit = true;
    const out = document.getElementById('dos-out'), inp = document.getElementById('dos-input'), box = document.getElementById('dos'); if (!out || !inp) return;
    const hist = []; let hi = 0;
    const say = (t, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; out.appendChild(d); box.scrollTop = box.scrollHeight; };
    say('A.P.A. DOS [Version 6.22]\n(C) Copyright another pair of arms 1998.\n\nthe door is locked. type HELP.\n', 'c-hi');
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const v = inp.value; say('C:\\BASEMENT>' + v); inp.value = ''; if (v.trim()) { hist.push(v); hi = hist.length; const r = run(v, 'dos'); if (r === '\u0000CLS') out.innerHTML = ''; else if (r) say(r + '\n'); else say('Bad command or file name\n', 'c-er'); } SND.play('ui', { vol: .2 }); }
      else if (e.key === 'ArrowUp') { if (hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi] || ''; e.preventDefault(); } } else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
      e.stopPropagation();
    });
    box.addEventListener('click', () => inp.focus({ preventScroll: true }));
  };

  /* 6. idle screensaver — after seven minutes with no mouse, key, click, scroll or touch, the cosmos takes over.
        one timer, re-armed from the last-activity timestamp (no clearTimeout churn); one canvas + a few floating GIFs. */
  const IDLE = 7 * 60 * 1000;
  const saver = document.getElementById('saver'); let lastAct = Date.now(), idleT = 0, saverOn = false, raf = 0;
  const SPACE = (A.tags.space || []).concat(['n-050.gif', 'n-026.gif', 'earth-slow-shine.gif', 'i-21406.gif', 'n-058.gif', 'oz.gif']).filter((f) => M[f]);
  function startSaver() {
    if (saverOn) return; saverOn = true; saver.classList.add('on'); saver.innerHTML = '';
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; saver.appendChild(cv);
    const ctx = cv.getContext('2d'); let w = cv.width = innerWidth, h = cv.height = innerHeight;
    const stars = Array.from({ length: 260 }, () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: rnd(.05, 1) }));
    const slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? .25 : 1;
    const items = []; const pool = SPACE.length ? SPACE : Object.keys(M);
    for (let i = 0; i < 9; i++) { const f = pick(pool), m = M[f], sc = Math.max(m[0], m[1]) <= 40 ? 2.5 : (Math.max(m[0], m[1]) > 200 ? .8 : 1.3), im = new Image(); im.src = G + f; im.style.cssText = `position:absolute;left:0;top:0;width:${Math.round(m[0] * sc)}px;opacity:.9;will-change:transform`; saver.appendChild(im); items.push({ el: im, x: rnd(0, w), y: rnd(0, h), vx: rnd(-30, 30) * slow, vy: rnd(-22, 22) * slow, r: rnd(0, 360), vr: rnd(-12, 12) * slow }); }
    const t = document.createElement('div'); t.textContent = 'time moves different out here'; t.style.cssText = "position:absolute;left:0;right:0;bottom:9vh;text-align:center;font:italic 900 clamp(1.3rem,4vw,2.6rem) 'Comic Sans MS','Comic Neue',cursive;color:#14f0ff;text-shadow:3px 3px 0 #b31e9b,6px 6px 0 #000"; saver.appendChild(t);
    let last = performance.now();
    const loop = (now) => { if (!saverOn) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
      ctx.fillStyle = 'rgba(8,2,22,.35)'; ctx.fillRect(0, 0, w, h);
      for (const s of stars) { s.z -= dt * .09 * slow; if (s.z <= .02) { s.x = rnd(-1, 1); s.y = rnd(-1, 1); s.z = 1; } const k = 1 / s.z, sx = w / 2 + s.x * k * w * .09, sy = h / 2 + s.y * k * h * .09, r = Math.min(3, .4 + k * .06); ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, r, r); }
      for (const it of items) { it.x += it.vx * dt; it.y += it.vy * dt; it.r += it.vr * dt; if (it.x < -150) it.x = w + 100; if (it.x > w + 150) it.x = -100; if (it.y < -150) it.y = h + 100; if (it.y > h + 150) it.y = -100; it.el.style.transform = `translate(${it.x}px,${it.y}px) rotate(${it.r}deg)`; }
      raf = requestAnimationFrame(loop); };
    ctx.fillStyle = '#080216'; ctx.fillRect(0, 0, w, h); raf = requestAnimationFrame(loop); SND.play('chaos', { vol: .12 }); find('saver');
  }
  function stopSaver() { if (!saverOn) return; saverOn = false; saver.classList.remove('on'); saver.innerHTML = ''; cancelAnimationFrame(raf); }
  const poke = () => { lastAct = Date.now(); if (saverOn) stopSaver(); };
  const tick = () => { const left = IDLE - (Date.now() - lastAct); if (left <= 0) { startSaver(); idleT = setTimeout(tick, IDLE); } else idleT = setTimeout(tick, left); };
  ['mousemove', 'keydown', 'scroll', 'touchstart', 'touchmove', 'pointerdown', 'click', 'wheel'].forEach((ev) => addEventListener(ev, poke, { passive: true, capture: true })); idleT = setTimeout(tick, IDLE);
  window.APA_SAVER = { idleMs: IDLE, active: () => saverOn };
  document.addEventListener('apa:saver', () => { startSaver(); });

  /* console love for developers */
  const art = '\n   (      )\n  (  O  O  )   another pair of arms\n   (  __  )    Windows 98 · 15 pages · 3 games · 6 secrets\n';
  try { console.log('%c' + art, 'color:#ff3df2;font:12px monospace'); console.log('%cyou opened devtools. type %capa.help()%c — the arms are watching.', 'color:#27f3ff', 'color:#ffd23f;font-weight:bold', 'color:#27f3ff'); } catch (e) {}
  window.apa = {
    help() { return ['apa.run("help")  — talk to the DOS prompt from here', 'apa.rain()       — gif rain', 'apa.hands()      — hands rise from below', 'apa.konami()     — ARM MODE', 'apa.eggs()       — secrets found', 'apa.page(n)      — go to page n (1-15)', 'apa.mirror()     — mirror every gif on the page', 'apa.reset()      — forget your secrets'].join('\n'); },
    run(c) { return run(c, 'console'); }, rain() { FX.gifRain && FX.gifRain(30); }, hands() { handsRise(); }, konami() { armMode(); },
    eggs() { return found.map((f) => NAMES[f]); }, page(n) { const p = (window.PAGES || [])[n - 1]; if (p) FX.goto && FX.goto(p.id); },
    mirror() { document.querySelectorAll('.pg img').forEach((i) => i.classList.toggle('v-m')); },
    reset() { found = []; ls.set('apa_eggs', '[]'); ls.set('apa_eggs_all', '0'); draw(); return 'forgotten.'; },
  };
})();
