/* chaos.js — decides where the gifs go.
   rule 1: the main content of a page (anything with [data-keep]) is NEVER covered.
   rule 2: the top of a page is tidy — mirrored pairs, lots of air.
   rule 3: the further down you go, the denser, tilted, layered and louder it gets.
   rule 4: any gif that appears twice on the site is mirrored or recoloured. */
(function () {
  'use strict';
  const A = window.APA, G = 'assets/gifs/';
  /* Camsword GIFs join the pool under a 'cam/' prefix */
  const CAMM = {}, CAMSRC = (window.CAMSWORD || { meta: {} }).meta; Object.keys(CAMSRC).forEach((f) => { CAMM['cam/' + f] = CAMSRC[f]; });
  const META = Object.assign({}, A.meta, CAMM);
  const SRC = (f) => (f.indexOf('cam/') === 0 ? 'assets/camsword/' + encodeURIComponent(f.slice(4)) : G + f);
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), pick = (a) => a[(R() * a.length) | 0], ri = (a, b) => Math.floor(rnd(a, b + 1));
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => t * t * (3 - 2 * t);
  const SKIP = /^(blueparticle|n-054|mastersword|stand-)/;
  const SOFT = new Set(A.soft || []);
  const ALL = Object.keys(META).filter((f) => !SKIP.test(f) && !SOFT.has(f));
  const bag = (arr) => { let q = []; return () => { if (!q.length) q = arr.slice().sort(() => R() - .5); return q.pop(); }; };
  const kindOf = (f) => { const m = META[f], mx = Math.max(m[0], m[1]); return m[0] / m[1] >= 3.5 && m[0] >= 150 ? 'wide' : mx <= 40 ? 'tiny' : mx <= 100 ? 'small' : mx <= 220 ? 'med' : 'large'; };
  const BASE = { tiny: [2, 3.2], small: [1.1, 1.8], med: [.8, 1.2], large: [.38, .78], wide: [.5, .85] };
  const chaosAt = (t) => smooth(clamp((t - .2) / .8, 0, 1));

  /* ── repeats get a twist ── */
  const BANNERS = new Set(A.tags.banner || []);
  const seen = {};
  const TEXTY = /email|mail|uetn|prepare|musicians-0008|i-8332|1998_dm|i-75733|i-66527|^37\.png|i-52604|i-28787|neonlines|i-12524|i-83299|perfectl00p|^n-(002|003|007|008|010|013|017|024|027|028|029|034|036|037|038|039|042|046|047|048|053|068|072|081|093|094|095|096|098|099|100|104|108)\.gif/;
  const VARS = ['m', 'h1', 'm h2', 'sp', 'inv', 'gray', 'h2', 'm sp', 'post'];
  function dedupe(root) {
    root.querySelectorAll('img').forEach((im) => {
      if (im.hasAttribute('data-dup') || im.classList.contains('walker')) return;
      if (BANNERS.has((/assets\/gifs\/([^/?"]+)/.exec(im.getAttribute('src') || '') || [])[1])) return; // text banners are meant to repeat
      const m = /assets\/gifs\/([^/?"]+)/.exec(im.getAttribute('src') || ''); if (!m) return;
      const f = m[1], n = (seen[f] = (seen[f] || 0) + 1); if (n === 1) return;
      let v = VARS[(n - 2) % VARS.length];
      if (TEXTY.test(f)) v = v.replace(/\bm\b\s?/, '').trim() || 'h1';
      v.split(' ').forEach((c) => im.classList.add('v-' + c));
    });
  }

  const BLEND = new Set(['i-8086.gif', 'i-60374.gif', 'joecappa-2.gif', 'i-80520.gif']);
  function poolFor(tags) {
    let arr = []; tags.forEach((t) => { arr = arr.concat(A.tags[t] || []); });
    arr = arr.filter((f) => META[f] && !SKIP.test(f));
    return arr.length >= 6 ? arr : ALL;
  }

  function fill(page) {
    const layer = page.querySelector('.chaos'); if (!layer) return;
    // measure with offsets, not bounding rects: entrance animations (flip/zoom/slide) distort getBoundingClientRect
    const W = page.offsetWidth, H = page.offsetHeight;
    if (W < 200 || H < 300) return;
    const mobile = W < 700;
    const rel = (el) => { let x = 0, y = 0, n = el; while (n && n !== page) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    const keeps = [...page.querySelectorAll('[data-keep]')].map((e) => { const r = rel(e); return { x: r.x - 16, y: r.y - 16, w: r.w + 32, h: r.h + 32 }; });
    const tags = (page.dataset.tags || '').split(',').filter(Boolean);
    const themed = bag(poolFor(tags)), any = bag(ALL);
    const draw = () => (R() < .74 ? themed() : any());
    const placed = [], out = [];
    // A loose composition grid gives each section a visual rhythm. GIFs still
    // vary in size, tilt and overlap, but their centres follow deliberate rails.
    const railCount = mobile ? 4 : Math.max(6, Math.min(8, Math.round(W / 175)));
    const cellW = W / railCount;
    const rails = Array.from({ length: railCount }, (_, i) => (i + .5) * cellW);
    const railOrder = [];
    for (let i = 0; i < railCount; i++) railOrder.push(i % 2 === 0 ? i / 2 : railCount - 1 - Math.floor(i / 2));
    const bandUses = new Map();
    const sectionId = page.closest('.sec')?.id || page.dataset.tags || '';
    const bandOffset = [...String(sectionId)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % railCount;
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

    function make(f, cx, cy, s, rot, c) {
      const m = META[f]; const w = m[0] * s, h = m[1] * s, k = kindOf(f);
      const cr = Math.abs(Math.cos(rot * Math.PI / 180)), sr = Math.abs(Math.sin(rot * Math.PI / 180));
      const bw = w * cr + h * sr, bh = h * cr + w * sr;
      return { f, k, cx, cy, w, h, rot, c, box: { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh } };
    }
    function ok(it) {
      const a = it.box;
      if (a.x < -20 || a.y < 6 || a.x + a.w > W + 20 || a.y + a.h > H + 40) return false;
      if (keeps.some((k) => hit(a, k))) return false;
      const c = it.c, allow = c < .3 ? 0 : lerp(0, .8, (c - .3) / .7);
      const pad = c < .5 ? 18 : 0, ea = { x: a.x - pad / 2, y: a.y - pad / 2, w: a.w + pad, h: a.h + pad };
      let ov = 0; for (const p of placed) if (hit(ea, p.box)) { ov += inter(a, p.box) / (a.w * a.h); if (ov > allow) return false; if (c < .3) return false; }
      return true;
    }
    function commit(it) { placed.push(it); out.push(it); }
    function tryPlace(y0, y1, c) {
      const band = Math.floor(y0 / step);
      const used = bandUses.get(band) || 0;
      for (let t = 0; t < 26; t++) {
        const f = draw(), k = kindOf(f), b = BASE[k];
        let s = rnd(b[0], b[1]) * lerp(1, 1.5, c) * (mobile ? .8 : 1);
        const mw = META[f][0] * s, mh = META[f][1] * s;
        const capW = W * (k === 'wide' ? .62 : .3), capH = lerp(150, 300, c);
        s *= Math.min(1, capW / mw, capH / mh);
        const slot = railOrder[(band + bandOffset + used + t) % railCount];
        const jitter = cellW * lerp(.07, .23, c);
        const cx = clamp(rails[slot] + rnd(-jitter, jitter), 10, W - 10);
        const cy = clamp((y0 + y1) / 2 + rnd(-step * .25, step * .25), y0 + 8, y1 - 8);
        // Alternating lean reads like a hand-built collage, not confetti.
        const lean = (band + slot + bandOffset) % 2 ? -1 : 1;
        const rot = lean * rnd(0, lerp(1.5, 25, c)) * (k === 'wide' ? .5 : 1);
        const it = make(f, cx, cy, s, rot, c);
        if (!ok(it)) continue;
        commit(it);
        bandUses.set(band, used + 1);
        // At the quiet top, mirror a restrained pair across the same visual axis.
        if (c < .16 && !mobile) {
          const tw = make(f, W - cx, cy, s, -rot, c);
          if (ok(tw)) commit(tw);
        }
        return true;
      }
      return false;
    }

    // Corners establish the composition before the looser bands are filled.
    const corner = (x, y, c) => {
      const cand = poolFor(tags).filter((g) => { const k = kindOf(g); return k === 'tiny' || k === 'small' || k === 'med'; });
      const f = pick(cand.length ? cand : ALL), m = META[f];
      const s = Math.min(rnd(...BASE[kindOf(f)]) * (mobile ? .8 : 1), 88 / Math.max(m[0], m[1]));
      const it = make(f, x + m[0] * s / 2, y + m[1] * s / 2, s, rnd(-6, 6), c);
      if (!keeps.some((k2) => hit(it.box, k2))) commit(it);
      return it;
    };
    const tl = corner(26, 20, 0);
    if (!mobile) { const f = tl.f, s = tl.w / META[f][0]; const tr = make(f, W - tl.cx, tl.cy, s, -tl.rot, 0); if (!keeps.some((k2) => hit(tr.box, k2))) commit(tr); } else corner(W - 100, 20, 0);
    corner(26, H - 120, 1); corner(W - 110, H - 120, 1);

    // band by band, quiet → loud
    const step = mobile ? 140 : 110; let total = 0; const CAP = mobile ? 60 : 130;
    for (let y = 70; y < H - 10 && total < CAP; y += step) {
      const c = chaosAt((y + step / 2) / H);
      const per = lerp(90000, 11000, c) / (mobile ? 1.2 : 1);
      const n = Math.min(9, Math.max(c < .1 ? 1 : 0, Math.round((W * step) / per)));
      for (let i = 0; i < n; i++) { if (tryPlace(y, y + step, c)) total++; }
    }

    // draw
    const html = out.map((it, i) => {
      const f = it.f, m = META[f], px = Math.max(m[0], m[1]) <= 40, c = it.c;
      const sq = Math.abs(it.w - it.h) < Math.max(it.w, it.h) * .2 && Math.max(it.w, it.h) <= 130;
      const pool = c < .3 ? ['a-float', 'a-pulse', 'a-sway', '', ''] : c < .65 ? ['a-float', 'a-pulse', 'a-sway', 'a-bob', 'a-drift', '', ''] : ['a-bob', 'a-drift', 'a-pulse', 'a-sway', sq ? 'a-spin' : 'a-sway', sq ? 'a-spinf' : 'a-bob', ''];
      const an = pick(sq || c < .3 ? pool : pool.filter((x) => !/spin/.test(x)));
      const z = c < .4 ? 1 : ri(1, 4);
      return `<div class="cs ${px ? 'px' : ''} ${BLEND.has(f) ? 'blend' : ''}" style="left:${(it.cx - it.w / 2).toFixed(1)}px;top:${(it.cy - it.h / 2).toFixed(1)}px;width:${it.w.toFixed(1)}px;--r:${it.rot.toFixed(1)}deg;z-index:${z}"><div class="${an}"><img src="${SRC(f)}" width="${m[0]}" height="${m[1]}" loading="lazy" decoding="async" alt=""></div></div>`;
    }).join('');
    (window.__fills = window.__fills || []).push([page.id, Math.round(W), Math.round(H), keeps.length, out.length]);
    layer.innerHTML = html; dedupe(layer);
  }

  window.CHAOS = { fill, dedupe, poolFor, kindOf, ALL, bag };
})();
