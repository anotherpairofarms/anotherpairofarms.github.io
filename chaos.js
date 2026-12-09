/* The loose GIF decoration around each section. */
(() => {
  'use strict';

  const apa = window.APA;
  const gifPath = 'assets/gifs/';
  const camPath = 'assets/camsword/';
  const meta = { ...apa.meta };
  const soft = new Set(apa.soft || []);
  const seen = Object.create(null);
  const usedDecor = new Set();
  const reservedAssets = new Set();

  Object.entries((window.CAMSWORD || { meta: {} }).meta).forEach(([name, size]) => {
    meta[`cam/${name}`] = size;
  });

  // These are better kept in their original pages than scattered as decoration.
  const skip = new Set([
    'i-8086.gif',
    // Header rail, section wallpapers and the GIF page-break strips are one-use artwork.
    'n-002.gif', 'n-003.gif', 'n-027.gif', 'n-068.gif', 'n-103.gif', 'n-046.gif',
    'i-52604.gif', 'i-28787.gif', 'i-12524.gif', 'n-095.gif', 'n-108.gif', 'n-023.gif', 'n-107.gif', 'n-010.gif',
    'n-098.gif', 'scorpion_dagger-1.gif', 'ambarbecutie-3.gif', 'i-8086.gif', 'jean_scuderi-3.gif', 'n-008.gif', 'n-094.gif', 'zu-4.gif', 'n-038.gif', 'n-091.gif',
    // The banner archive has its own deck; do not scatter these elsewhere.
    'ani_traveln-thru-space_warp-speed.gif', 'animated-gifs-dragons-33.gif', 'animated-gifs-religion-09.gif',
    'i-52410.gif', 'i-91983.gif', 'n-006.gif', 'n-020.gif', 'n-029.gif', 'n-030.gif',
    'n-033.gif', 'n-034.gif', 'n-047.gif', 'n-048.gif', 'n-053.gif', 'n-072.gif',
    'n-082.gif', 'n-093.gif', 'n-096.gif', 'n-099.gif', 'n-104.gif', 'n-017.gif',
    '32.gif', 'animated-gifs-yin-yang-17.gif', 'i-47449.gif', 'i-78568.gif', 'i-83299.gif', 'i-85385.gif', 'n-011.gif', 'n-019.gif', 'n-037.gif', 'n-049.gif', 'n-075.gif', 'n-076.gif', 'neonlines.gif', 'prepare.gif', 'uetn5phax57h5qvwgx7kgp5pctxeze6s.gif', 'animated-gifs-email-028.gif', 'n-013.gif',
    'i-41738.gif', 'animated-gifs-email-031.gif', 'n-100.gif', 'i-8332.gif', 'n-024.gif',
    'blueparticle.png',
    'n-054.png',
    'mastersword-1998.png',
    'mastersword-2026.png',
    'stand-1998.png',
    'stand-2026.png',
    'cam/8 (3).gif', 'cam/8 (4).gif', 'cam/27 (1).gif', 'cam/30 (2).gif', 'cam/32 (2).gif', 'cam/9.gif',
    'cam/9 (7).gif',
    'cam/1 (3).gif', 'cam/1 (9).gif', 'cam/bg (2).gif', 'cam/6 (9).gif',
    'cam/11 (8).gif', 'cam/13 (13).gif', 'cam/15.gif', 'cam/15 (6).gif',
    'cam/15 (12).gif', 'cam/16 (7).gif', 'cam/17 (5).gif', 'cam/21.gif',
    'cam/25.gif', 'cam/25 (3).gif', 'cam/27 (2).gif', 'cam/28 (4).gif',
    'cam/30 (4).gif', 'cam/32 (3).gif', 'cam/35 (3).gif', 'cam/42 (1).gif', 'cam/54 (1).gif',
    'james_thatcher-2.gif',
    'sabato-2.gif',
    'maria_victoria-2.gif',
    'crash-stop-3.gif',
    'preston_spurlock-3.gif',
    'joecappa-2.gif',
    'mjkahn-1.gif',
    'evan_hilton-2.gif',
    'perfectl00p-2.gif',
    'wdv-3.gif',
  ]);

  // Banners are placed by hand (rows, walls, section decorations). They are never
  // scattered as loose decoration, so anything banner-shaped is kept out of the random pool.
  const isBanner = (file) => { const m = meta[file]; return !!m && m[0] / m[1] >= 2.2 && m[0] >= 150; };
  const files = Object.keys(meta).filter((file) =>
    !skip.has(file) && !soft.has(file) && !isBanner(file) && !/^(blueparticle|n-054|mastersword|stand-)/.test(file)
  );
  const bannerPool = [];
  const blendFiles = new Set(['i-60374.gif', 'i-80520.gif']);
  const bannerText = /email|mail|uetn|prepare|musicians-0008|i-8332|1998_dm|i-75733|i-66527|^37\.png|i-52604|i-28787|neonlines|i-12524|i-83299|perfectl00p|^n-(002|003|007|008|010|013|017|024|027|028|029|034|036|037|038|039|042|046|047|048|053|068|072|081|093|094|095|096|098|099|100|104|108)\.gif/;

  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const between = (random, min, max) => min + random() * (max - min);

  function randomFor(name) {
    let seed = 2166136261;
    for (const char of name) {
      seed ^= char.charCodeAt(0);
      seed = Math.imul(seed, 16777619);
    }
    return () => {
      seed += 0x6D2B79F5;
      let value = seed;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sizeKind(file) {
    const [w, h] = meta[file];
    const longest = Math.max(w, h);
    if (w / h >= 3.5 && w >= 150) return 'wide';
    if (longest <= 40) return 'tiny';
    if (longest <= 100) return 'small';
    if (longest <= 220) return 'medium';
    return 'large';
  }

  function scaleFor(file, random, mobile) {
    const sizes = {
      tiny: [1.05, 1.9],
      small: [.78, 1.28],
      medium: [.52, .88],
      large: [.30, .52],
      wide: [.42, .72],
    };
    const [w, h] = meta[file];
    const scale = between(random, ...sizes[sizeKind(file)]) * (mobile ? .82 : 1);
    return Math.min(scale, 220 / Math.max(w, h));
  }

  function sourceFor(file) {
    return file.startsWith('cam/')
      ? camPath + encodeURIComponent(file.slice(4))
      : gifPath + file;
  }

  function bag(items) {
    let shuffled = [];
    return () => {
      if (!shuffled.length) {
        shuffled = items.slice();
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
      }
      return shuffled.pop();
    };
  }

  function poolFor(tags) {
    const matching = [];
    tags.forEach((tag) => matching.push(...(apa.tags[tag] || [])));
    return [...new Set(matching)].filter((file) => meta[file] && !skip.has(file) && !soft.has(file) && !isBanner(file) && !reservedAssets.has(file) && !usedDecor.has(file));
  }

  function dedupe() {
    // Kept for older calls; GIF uniqueness is handled once by gif-curator.js.
  }

  function fill(box) {
    if (!box || box.closest('#desktop') || box.closest('[data-nochaos]') || box.hasAttribute('data-nochaos')) return;
    const layer = box.querySelector('.chaos');
    if (!layer) return;

    const width = box.clientWidth;
    const height = box.clientHeight;
    if (width < 240 || height < 300) return;

    const mobile = width < 700;
    const section = box.closest('.sec');
    const name = section?.id || box.dataset.tags || 'page';
    const random = randomFor(name);
    const tags = (box.dataset.tags || '').split(',').filter(Boolean);
    const themed = poolFor(tags);
    const pool = themed.length ? themed : files;
    const pick = (items) => items[Math.floor(random() * items.length)];
    const boxRect = box.getBoundingClientRect();
    const keepNodes = [...new Set(box.querySelectorAll(
      '[data-keep], h1, h2, h3, h4, p, li, button, a, label, input, textarea, select, pre, blockquote, table, .plate, .vframe, .slot, .sh, .sub, .scene-tag, .bn-wall, .bn-grid, .oldweb-shelf, .counter-plate, .badges'
    ))].filter((el) => {
      if (!el.getClientRects().length) return false;
      if (el.matches('a, button, label, li, p, h1, h2, h3, h4, pre, blockquote')) return !!el.textContent.trim();
      return true;
    });
    const keep = keepNodes.map((el) => {
      const rect = el.getBoundingClientRect();
      const x = rect.left - boxRect.left;
      const y = rect.top - boxRect.top;
      return { x: x - 16, y: y - 16, right: x + rect.width + 16, bottom: y + rect.height + 16 };
    });

    // Text can live inside generic wrappers, badges and old-web widgets. Measure
    // its actual line boxes so a decorative GIF never gets tucked underneath it.
    const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent || parent.closest('.chaos, script, style, noscript, svg')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const range = document.createRange();
    let textNode;
    while ((textNode = walker.nextNode())) {
      range.selectNodeContents(textNode);
      for (const rect of range.getClientRects()) {
        if (!rect.width || !rect.height) continue;
        const x = rect.left - boxRect.left, y = rect.top - boxRect.top;
        keep.push({ x: x - 12, y: y - 10, right: x + rect.width + 12, bottom: y + rect.height + 10 });
      }
    }

    const columns = mobile ? 4 : 7;
    const rows = Math.ceil(height / (mobile ? 245 : 220));
    const cell = width / columns;
    const placed = [];
    const pieces = [];
    const limit = mobile ? 6 : Math.min(14, rows * 2);

    function clearSpot(x, y, w, h) {
      const rect = { x, y, right: x + w, bottom: y + h };
      const hits = (other) => rect.x < other.right && rect.right > other.x && rect.y < other.bottom && rect.bottom > other.y;
      if (keep.some(hits)) return false;
      return !placed.some((other) => hits({ x: other.x - 12, y: other.y - 12, right: other.right + 12, bottom: other.bottom + 12 }));
    }

    // Work down the page in loose rows. The columns keep the mess from turning into noise.
    for (let row = 0; row < rows && pieces.length < limit; row++) {
      const count = mobile ? (row % 2 ? 4 : 3) : (row % 3 === 1 ? 6 : 5);
      const order = Array.from({ length: columns }, (_, i) => i);
      if (row % 2) order.reverse();

      for (let i = 0; i < count && pieces.length < limit; i++) {
        const col = order[(i * 2 + row) % columns];
        const chooseFresh = (items) => {
          const fresh = items.filter((file) => !usedDecor.has(file) && !reservedAssets.has(file));
          const source = fresh.length ? fresh : files.filter((file) => !usedDecor.has(file) && !reservedAssets.has(file));
          if (!source.length) return null;
          const file = pick(source);
          usedDecor.add(file);
          return file;
        };
        const file = random() < .4 && bannerPool.length ? chooseFresh(bannerPool) : (random() < .16 ? chooseFresh(files) : chooseFresh(pool));
        if (!file || !meta[file]) continue;
        const [originalW, originalH] = meta[file];
        const scale = scaleFor(file, random, mobile);
        const w = originalW * scale;
        const h = originalH * scale;
        const jitterX = between(random, -cell * .16, cell * .16);
        const x = clamp(col * cell + (cell - w) / 2 + jitterX, 4, width - w - 4);
        const y = row * (height / rows) + between(random, 12, Math.max(14, height / rows - h - 12));
        if (y + h > height || !clearSpot(x, y, w, h)) continue;

        const tilt = between(random, -3, 3);
        const float = false;
        const item = { file, x, y, w, h };
        placed.push({ x, y, right: x + w, bottom: y + h });
        const pixel = Math.max(originalW, originalH) <= 40 ? ' px' : '';
        const blend = blendFiles.has(file) ? ' blend' : '';
        pieces.push(`<div class="cs${pixel}${blend}" style="left:${x}px;top:${y}px;width:${w}px;--r:${tilt.toFixed(1)}deg"><div${float ? ' class="a-float"' : ''}><img src="${sourceFor(file)}" width="${originalW}" height="${originalH}" loading="lazy" decoding="async" alt=""></div></div>`);
      }
    }

    layer.innerHTML = pieces.join('');
  }

  window.CHAOS = { fill, dedupe, poolFor, kindOf: sizeKind, ALL: files, bag, reserve: (items) => items.forEach((file) => reservedAssets.add(file)), reset: () => usedDecor.clear() };
})();
