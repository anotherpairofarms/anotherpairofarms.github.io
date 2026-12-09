/* dream.js — a small Yume Nikki-style dream. a nexus of doors, four looping worlds, four effects.
   worlds wrap around at the edges, like the real thing: walk far enough and you come back. */
(function () {
  'use strict';
  const G = '../assets/gifs/', T = '../assets/tex/', META = window.APA.meta, SND = window.SND, LS = window.APA_LS;
  const $ = (id) => document.getElementById(id);
  const view = $('view'), bg = $('bg'), entsEl = $('ents'), me = $('me'), fx = $('fx');
  const VW = 960, VH = 600;
  const R = Math.random;

  /* effects: collect one in each world */
  const EFFECTS = {
    eye: { name: 'Eye', icon: 'n-062.gif', desc: 'See what is hiding.' },
    arms: { name: 'Arms', icon: 'n-074.gif', desc: 'Another pair of arms. Walk faster.' },
    tv: { name: 'Antenna', icon: 'television-0032.gif', desc: 'Pick up the band from far away.' },
    wings: { name: 'Wings', icon: 'n-025.gif', desc: 'Float a little above the floor.' },
  };
  const ORDER = ['eye', 'arms', 'tv', 'wings'];
  let got = {}; try { got = JSON.parse(LS.get('apa_fx', '{}')); } catch (e) {}
  let active = null;

  /* worlds. size = wrap period. ents: [gif, x, y, width, opts] */
  const WORLDS = {
    nexus: {
      name: 'the doors', bg: `url(${T}736.gif)`, size: [1100, 800], start: [550, 420], wrap: false,
      ents: [
        ['n-084.gif', 330, 250, 96, { door: 'eyes', label: 'eyes' }],
        ['n-041.gif', 470, 240, 96, { door: 'hands', label: 'hands' }],
        ['i-75733.gif', 610, 250, 110, { door: 'static', label: 'static' }],
        ['animated-gifs-religion-19.gif', 760, 240, 84, { door: 'chapel', label: 'chapel' }],
        ['n-059.gif', 540, 560, 70, { say: 'The bed. You could wake up, if you wanted to.' }],
        ['i-174.gif', 200, 300, 25, { say: '…' }],
        ['i-174.gif', 900, 300, 25, { say: '…' }],
        ['neonlines.gif', 300, 160, 504, { deco: true }],
        ['n-052.gif', 860, 600, 51, { hidden: true, say: 'A note in very small handwriting: "four effects open the red door."' }],
      ],
    },
    eyes: {
      name: 'eye garden', bg: `url(${T}094.gif)`, size: [2000, 1500], start: [1000, 760], back: [1000, 860],
      ents: [
        ['n-016.gif', 400, 300, 194, { wander: 40, say: 'The eyes follow you, but only when you are not looking.' }],
        ['johoi5.gif', 1300, 260, 260, { say: 'It blinks in a rhythm. 4/4. Someone counted it in.' }],
        ['n-067.gif', 700, 1100, 72, { wander: 120, say: 'blink' }],
        ['i-57850.gif', 1600, 900, 69, { wander: 150, say: 'blink blink' }],
        ['n-011.gif', 200, 1200, 144, { say: 'Two eyes on a stick, waiting for a face.' }],
        ['n-091.gif', 1100, 1250, 220, { say: 'Hands over eyes. Peekaboo forever.' }],
        ['n-062.gif', 1750, 330, 73, { effect: 'eye', label: '?' }],
        ['i-60374.gif', 900, 500, 220, { deco: true }],
        ['n-035.gif', 260, 700, 95, { hidden: true, say: 'A hole in the world. Something on the other side is humming the bass line.' }],
      ],
    },
    hands: {
      name: 'hand field', bg: `url(${T}777.gif)`, size: [2200, 1600], start: [1100, 800],
      ents: [
        ['n-051.gif', 300, 260, 160, { say: 'A hand waving goodbye. It has been waving since 1998.' }],
        ['n-031.gif', 1500, 300, 260, { say: 'Praying hands holding a rose. They will not let go of it.' }],
        ['n-057.gif', 900, 1100, 110, { wander: 60, say: 'It wants to clap but it is only one hand.' }],
        ['n-049.gif', 600, 700, 240, { say: 'Two fingers almost touching.' }],
        ['n-087.gif', 1800, 1200, 121, { say: 'This one is hurt. It still plays.' }],
        ['n-074.gif', 1950, 700, 100, { effect: 'arms', label: '?' }],
        ['n-086.gif', 1200, 600, 100, { wander: 200, say: 'hello' }],
        ['n-065.gif', 300, 1300, 150, { wander: 80, say: 'It points the way you just came from.' }],
        ['2people.png', 1300, 1300, 200, { hidden: true, say: 'Two people, four arms. Not enough for a band.' }],
      ],
    },
    static: {
      name: 'static room', bg: `url(${T}736.gif)`, bgSize: '320px', size: [1800, 1400], start: [900, 700], filter: 'grayscale(1) contrast(1.4)',
      ents: [
        ['i-8332.gif', 300, 300, 130, { say: 'Channel 3. Just a test pattern of a drummer.' }],
        ['television-0106.gif', 1200, 400, 96, { say: 'This TV is showing you, from behind.' }],
        ['i-22619.gif', 500, 1000, 80, { wander: 100, say: 'bzzt' }],
        ['n-041.gif', 1500, 1100, 111, { say: 'An empty screen. It is waiting for the band to come on.' }],
        ['television-0032.gif', 1650, 250, 64, { effect: 'tv', label: '?' }],
        ['i-85385.gif', 900, 200, 160, { say: 'A satellite dish pointed at nothing.' }],
        ['n-019.gif', 700, 600, 236, { deco: true }],
        ['n-076.gif', 200, 650, 260, { hidden: true, say: '"Now determining your current configuration." It has been loading for 26 years.' }],
      ],
    },
    chapel: {
      name: 'chapel under water', bg: `url(${T}064.gif)`, size: [2000, 1500], start: [1000, 1200], filter: 'hue-rotate(160deg) saturate(.7)',
      ents: [
        ['i-66.gif', 700, 500, 90, { say: 'The nun is humming. You know the song. You don\'t know how.' }],
        ['n-001.gif', 1300, 400, 98, { wander: 30, say: 'A skeleton keeping time with one finger.' }],
        ['animated-gifs-religion-06.gif', 1000, 300, 90, { say: 'A cross, spinning slowly underwater.' }],
        ['animated-gifs-skulls-36.gif', 300, 200, 70, { say: 'Hanging skull. It says nothing.' }],
        ['animated-gifs-skulls-35.gif', 1700, 200, 70, { say: 'The other hanging skull also says nothing.' }],
        ['n-070.gif', 1000, 900, 50, { say: 'A candle that stays lit under water.' }],
        ['n-025.gif', 1000, 120, 100, { effect: 'wings', label: '?' }],
        ['n-071.gif', 400, 1100, 80, { wander: 120, say: 'a choir boy with no choir' }],
        ['animated-gifs-death-51.gif', 1600, 1000, 144, { hidden: true, say: 'Death is just standing here, nodding to the beat.' }],
      ],
    },
  };
  // a red door appears in the nexus once all four effects are held
  const RED = ['n-084.gif', 540, 120, 110, { door: 'red', label: 'the red door', red: true }];

  let world = null, W = 0, H = 0, ents = [], P = { x: 0, y: 0, dir: 1 }, keys = {}, busy = false, running = false;
  const fade = document.createElement('div'); fade.className = 'fade'; view.appendChild(fade);

  function sizeOf(f, w) { const m = META[f] || [64, 64]; return [w, Math.round(w * m[1] / m[0])]; }
  function enter(id, at) {
    world = WORLDS[id]; world.id = id; [W, H] = world.size;
    bg.style.backgroundImage = world.bg; bg.style.backgroundSize = world.bgSize || ''; bg.style.filter = world.filter || '';
    entsEl.innerHTML = ''; ents = [];
    const list = world.ents.concat(id === 'nexus' && ORDER.every((k) => got[k]) ? [RED] : []).concat(id !== 'nexus' ? [['n-084.gif', world.start[0] - 40, world.start[1] + 60, 80, { door: 'nexus', label: 'back' }]] : []);
    list.forEach(([f, x, y, w, o]) => {
      if (o.effect && got[o.effect]) return;
      const [ew, eh] = sizeOf(f, w);
      const el = document.createElement('div'); el.className = 'ent' + (o.label ? ' label' : '') + (o.hidden ? ' hidden' : '');
      if (o.label) el.dataset.label = o.label;
      if (w > 1) el.innerHTML = `<img src="${G}${f}" width="${ew}" height="${eh}" alt=""${o.red ? ' style="filter:sepia(1) saturate(8) hue-rotate(-30deg)"' : ''}>`;
      entsEl.appendChild(el);
      ents.push({ el, x, y, w: ew, h: eh, o, hx: x, hy: y, t: R() * 9 });
    });
    const s = at || world.start; P.x = s[0]; P.y = s[1];
    $('where').textContent = world.name;
    $('hint').textContent = id === 'nexus' ? (ORDER.every((k) => got[k]) ? 'A red door has opened.' : `${ORDER.filter((k) => got[k]).length} of 4 effects. Four doors. Something waits in each.`) : 'Walk off any edge and you come back the other side.';
    applyEffect();
  }
  function travel(id, at) {
    if (busy) return; busy = true; fade.classList.add('on'); SND.play('whoosh2', .3);
    setTimeout(() => { enter(id, at); fade.classList.remove('on'); busy = false; }, 480);
  }
  function say(t, ms) { const m = $('msg'); m.textContent = t; m.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => m.classList.remove('on'), ms || 3200); }

  /* wrapped distance */
  const wrapD = (d, L) => { if (world.wrap === false) return d; d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; };
  function near() {
    let best = null, bd = 1e9;
    ents.forEach((e) => {
      if (e.o.deco || (e.o.hidden && active !== 'eye')) return;
      const dx = wrapD(e.x + e.w / 2 - P.x, W), dy = wrapD(e.y + e.h / 2 - P.y, H), d = Math.hypot(dx, dy) - Math.max(e.w, e.h) / 2;
      if (d < bd) { bd = d; best = e; }
    });
    return bd < 60 ? best : null;
  }
  function act() {
    if (!running) return;
    const e = near(); if (!e) return;
    const o = e.o;
    if (o.door === 'red') { say('You open the red door and wake up.', 2200); busy = true; fade.classList.add('on'); setTimeout(() => { busy = false; fade.classList.remove('on'); try { parent.postMessage({ apa: 'dream-close' }, location.origin); } catch (er) {} }, 1800); return; }
    if (o.door) { travel(o.door, o.door === 'nexus' ? WORLDS.nexus.start : null); SND.play('ui4', .3); return; }
    if (o.effect) {
      got[o.effect] = 1; LS.set('apa_fx', JSON.stringify(got)); e.el.remove(); ents = ents.filter((x) => x !== e);
      say(`You got the ${EFFECTS[o.effect].name} effect. ${EFFECTS[o.effect].desc}`, 4200); SND.play('bonus2', .4); renderFx(); return;
    }
    if (o.say) { say(o.say); SND.play('ui5', .2); }
  }

  /* effect HUD */
  const fxList = $('effects');
  function renderFx() {
    fxList.innerHTML = ORDER.map((k, i) => {
      const e = EFFECTS[k], h = !!got[k];
      return `<li class="${h ? '' : 'none'}"><button class="btn98" data-fx="${k}" ${h ? '' : 'disabled'} aria-pressed="${active === k}"><img src="${G}${e.icon}" alt=""><span>${i + 1}. ${h ? e.name : '???'}</span></button></li>`;
    }).join('');
  }
  fxList.addEventListener('click', (e) => { const b = e.target.closest('[data-fx]'); if (b) toggleFx(b.dataset.fx); });
  function toggleFx(k) { if (!got[k]) return; active = active === k ? null : k; applyEffect(); renderFx(); SND.play('magic2', .3); view.focus(); }
  function applyEffect() {
    view.classList.toggle('eye-on', active === 'eye');
    fx.className = 'fx' + (active === 'tv' ? ' static' : '');
    me.src = G + (active === 'arms' ? 'n-074.gif' : active === 'wings' ? 'n-025.gif' : 'n-064.gif');
    if (active === 'tv' && world) say('…a station from very far away. Nothing but static, then a trace of the band.');
  }

  /* input */
  const K = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (K[k]) { keys[K[k]] = true; e.preventDefault(); }
    else if (k === 'enter' || k === ' ' || k === 'z') { if (!running) start(); else act(); e.preventDefault(); }
    else if (/^[1-4]$/.test(k)) toggleFx(ORDER[+k - 1]);
  });
  addEventListener('keyup', (e) => { const k = K[e.key.toLowerCase()]; if (k) keys[k] = false; });
  document.querySelectorAll('.pad button').forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (k === 'act') { running ? act() : start(); } else keys[k] = true; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => { if (k !== 'act') keys[k] = false; }));
  });
  // tap to walk toward a spot
  let tapT = null;
  view.addEventListener('pointerdown', (e) => {
    if (!running || e.target.closest('button')) return;
    const r = view.getBoundingClientRect(), k = r.width / VW;
    tapT = { x: P.x + ((e.clientX - r.left) / k - VW / 2), y: P.y + ((e.clientY - r.top) / k - VH / 2) };
  });
  $('b-nexus').addEventListener('click', () => { if (running) travel('nexus'); view.focus(); });

  function start() { $('title').classList.add('gone'); running = true; view.focus(); SND.play('up2', .3); }
  $('t-go').addEventListener('click', start);

  /* scale the view to fit small screens */
  function fit() { const avail = Math.min(innerWidth - 36, 960), k = avail / VW; view.style.transform = k < 1 ? `scale(${k})` : ''; view.style.transformOrigin = '0 0'; view.style.marginBottom = k < 1 ? `${-(1 - k) * VH}px` : ''; view.style.marginRight = k < 1 ? `${-(1 - k) * VW}px` : ''; }
  fit(); addEventListener('resize', fit);

  /* loop */
  let last = performance.now(), walkT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!world || document.hidden) return;
    let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (!dx && !dy && tapT) { const tx = tapT.x - P.x, ty = tapT.y - P.y, d = Math.hypot(tx, ty); if (d < 8) tapT = null; else { dx = tx / d; dy = ty / d; } }
    else if (dx || dy) tapT = null;
    if (running && !busy && (dx || dy)) {
      const l = Math.hypot(dx, dy) || 1, sp = active === 'arms' ? 300 : 170;
      P.x += dx / l * sp * dt; P.y += dy / l * sp * dt; if (dx) P.dir = dx > 0 ? 1 : -1; walkT += dt;
      if (world.wrap === false) { P.x = Math.max(40, Math.min(W - 40, P.x)); P.y = Math.max(60, Math.min(H - 40, P.y)); }
      else { P.x = (P.x + W) % W; P.y = (P.y + H) % H; }
    }
    // camera = player (wrapping worlds) or clamped (nexus)
    let cx = P.x, cy = P.y;
    if (world.wrap === false) { cx = Math.max(VW / 2, Math.min(W - VW / 2, P.x)); cy = Math.max(VH / 2, Math.min(H - VH / 2, P.y)); if (W < VW) cx = W / 2; if (H < VH) cy = H / 2; }
    bg.style.backgroundPosition = `${-cx}px ${-cy}px`;
    const bobY = active === 'wings' ? Math.sin(now / 300) * 6 - 14 : (dx || dy) ? Math.abs(Math.sin(walkT * 12)) * -3 : 0;
    me.style.transform = `translate(${P.x - cx + VW / 2 - 32}px,${P.y - cy + VH / 2 - 56 + bobY}px) scaleX(${P.dir})`;
    ents.forEach((e) => {
      if (e.o.wander) { e.t += dt * 0.5; e.x = e.hx + Math.sin(e.t) * e.o.wander; e.y = e.hy + Math.cos(e.t * 0.7) * e.o.wander * 0.5; }
      const sx = wrapD(e.x - cx, W) + VW / 2, sy = wrapD(e.y - cy, H) + VH / 2;
      e.el.style.transform = `translate(${sx}px,${sy}px)`;
      e.el.style.zIndex = Math.round(sy + e.h);
    });
    me.style.zIndex = Math.round(VH / 2 + 10 + (P.y - cy));
  }

  renderFx();
  enter('nexus');
  requestAnimationFrame(frame);
})();
