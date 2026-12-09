/* A.P.A. GIF curator.
   A collected GIF gets one place on the page. The tiled textures and starfield
   are wallpaper, so they remain a separate repeating background system. */
(() => {
  'use strict';
  const APA = window.APA || {};
  const CAM = (window.CAMSWORD || {}).meta || {};
  const GIFS = APA.meta || {};
  const tags = APA.tags || {};
  const used = new Set();
  const sourceKeys = new Set();
  const entries = [];
  const tagMap = new Map();
  const seenImages = new WeakMap();
  const seenBackgrounds = new WeakMap();

  // Some files in the two recovered collections are byte-for-byte the same.
  // Treat those aliases as one artwork, not as two different GIFs.
  const sameArtwork = new Map([
    ['gif/n-002.gif', 'alias/n-002'], ['gif/n-003.gif', 'alias/n-002'],
    ['gif/32.gif', 'alias/32'], ['cam/32 (2).gif', 'alias/32'],
    ['gif/27.gif', 'alias/27'], ['cam/27 (1).gif', 'alias/27'],
    ['gif/8.gif', 'alias/8'], ['cam/8 (4).gif', 'alias/8'],
    ['gif/30.gif', 'alias/30'], ['cam/30 (2).gif', 'alias/30'],
    ['gif/9.gif', 'alias/9'], ['cam/9.gif', 'alias/9']
  ]);
  const identity = (key) => sameArtwork.get(key) || key;
  const chaosReservations = () => {
    const all = new Set(sourceKeys);
    sameArtwork.forEach((group, key) => { if (used.has(group)) all.add(key); });
    return [...all].map((key) => key.replace(/^gif\//, '').replace(/^cam\//, 'cam/'));
  };

  // Cursor artwork is part of the interface chrome, not a loose collage asset.
  const designOnly = [
    'gif/hand-0025.gif', 'gif/hand-0033.gif', 'gif/9.gif'
  ];

  Object.entries(tags).forEach(([tag, files]) => files.forEach((file) => {
    if (!tagMap.has(file)) tagMap.set(file, new Set());
    tagMap.get(file).add(tag);
  }));

  function family(name) {
    const n = name.toLowerCase();
    if (/^flower|^flowers/.test(n)) return 'flower';
    if (/^heart/.test(n)) return 'heart';
    if (/^star|^small-.*star/.test(n)) return 'star';
    if (/^hand/.test(n)) return 'hand';
    if (/^floppy/.test(n)) return 'floppy';
    if (/^television|^tv/.test(n)) return 'television';
    if (/^animated-gifs-email|^mail/.test(n)) return 'mail';
    if (/^animated-gifs-skulls|^skull/.test(n)) return 'skull';
    if (/^animated-gifs-guitars|^animated-gifs-musical|^music|^imus|^musical/.test(n)) return 'music';
    if (/^n-\d+/.test(n)) return 'net-art';
    if (/^i-\d+/.test(n)) return 'archive-art';
    return 'other';
  }

  Object.entries(GIFS).forEach(([file, meta]) => {
    if (file.endsWith('.gif')) entries.push({ key: `gif/${file}`, file, path: `assets/gifs/${encodeURI(file)}`, meta, tags: tagMap.get(file) || new Set(), family: family(file) });
  });
  Object.entries(CAM).forEach(([file, meta]) => {
    if (file.endsWith('.gif')) entries.push({ key: `cam/${file}`, file, path: `assets/camsword/${encodeURIComponent(file)}`, meta, tags: new Set(), family: family(file) });
  });
  const byKey = new Map(entries.map((item) => [item.key, item]));

  function keyFromURL(raw) {
    if (!raw) return null;
    let path = String(raw).trim();
    const urlPart = path.match(/url\(\s*(['\"]?)(.*?)\1\s*\)/i);
    if (urlPart) path = urlPart[2];
    try { path = decodeURIComponent(new URL(path, location.href).pathname); }
    catch (error) { path = decodeURIComponent(path.split(/[?#]/, 1)[0]); }
    const gifAt = path.lastIndexOf('/assets/gifs/');
    const camAt = path.lastIndexOf('/assets/camsword/');
    if (gifAt >= 0) return `gif/${path.slice(gifAt + 13)}`;
    if (camAt >= 0) return `cam/${path.slice(camAt + 17)}`;
    return null;
  }

  function isExcluded(img) {
    return !!img.closest('#museum, #lightbox, #gal-grid, .stage, #nstage, [data-gif-repeat], .rain, .strike, .chaos');
  }

  function score(original, candidate) {
    const [ow, oh] = original.meta, [cw, ch] = candidate.meta;
    const ratio = Math.abs(Math.log((cw / ch) / (ow / oh)));
    const size = Math.abs(Math.log((cw * ch) / (ow * oh)));
    let tagMatch = 0;
    original.tags.forEach((tag) => { if (candidate.tags.has(tag)) tagMatch++; });
    let value = ratio * 16 + size * 2.4 - tagMatch * 28;
    if (original.family !== 'other' && original.family === candidate.family) value -= 24;
    if (original.key.startsWith('cam/') === candidate.key.startsWith('cam/')) value -= 2;
    if (candidate.file.startsWith('emoji-')) value += 30;
    return value;
  }

  function replacement(original) {
    const available = entries.filter((item) => !used.has(identity(item.key)) && item.key !== original.key);
    if (!available.length) return null;
    available.sort((a, b) => score(original, a) - score(original, b) || a.file.localeCompare(b.file));
    return available[0];
  }

  function remember(key) {
    if (!key || !byKey.has(key)) return false;
    const id = identity(key);
    if (used.has(id)) return false;
    used.add(id);
    sourceKeys.add(key);
    return true;
  }

  function replaceImage(img, original) {
    const next = replacement(original);
    if (!next) {
      console.warn('A.P.A. ran out of unique GIF artwork for:', original.key);
      return;
    }
    const width = Number(img.getAttribute('width')) || original.meta[0];
    img.setAttribute('src', next.path);
    img.setAttribute('width', String(width));
    img.setAttribute('height', String(Math.max(1, Math.round(width * next.meta[1] / next.meta[0]))));
    img.dataset.originalGif = original.key;
    img.dataset.uniqueGif = next.key;
    img.dataset.apaCuratedSrc = next.path;
    seenImages.set(img, next.path);
    used.add(identity(next.key));
    sourceKeys.add(next.key);
  }

  function reserveImage(img) {
    if (!img || isExcluded(img)) return;
    const raw = img.getAttribute('src');
    if (!raw || seenImages.get(img) === raw || img.dataset.apaCuratedSrc === raw) return;
    seenImages.set(img, raw);
    const key = keyFromURL(raw);
    if (!key || !byKey.has(key)) return;
    const original = byKey.get(key);
    if (!remember(key)) replaceImage(img, original);
    else img.dataset.apaCuratedSrc = raw;
  }

  function replaceBackground(el, original) {
    const next = replacement(original);
    if (!next) {
      console.warn('A.P.A. ran out of unique GIF artwork for background:', original.key);
      return;
    }
    const raw = el.getAttribute('style') || '';
    const currentPath = original.path;
    const encodedPath = currentPath.replaceAll(' ', '%20');
    if (raw.includes(currentPath) || raw.includes(encodedPath)) {
      el.setAttribute('style', raw.replace(currentPath, next.path).replace(encodedPath, next.path));
    } else {
      el.style.backgroundImage = `url("${next.path}")`;
    }
    el.dataset.apaBgGif = next.path;
    seenBackgrounds.set(el, next.key);
    used.add(identity(next.key));
    sourceKeys.add(next.key);
  }

  function reserveBackground(el) {
    if (!el || el.closest('.chaos, #museum, #lightbox, #gal-grid, .stage, #nstage')) return;
    const inlineStyle = el.getAttribute('style') || '';
    if (!inlineStyle.includes('assets/gifs/') && !inlineStyle.includes('assets/camsword/')) return;
    const key = keyFromURL(inlineStyle);
    if (!key || !byKey.has(key) || seenBackgrounds.get(el) === key) return;
    seenBackgrounds.set(el, key);
    const original = byKey.get(key);
    if (!remember(key)) replaceBackground(el, original);
  }

  // Banners and framing GIFs that were placed by hand carry data-banner. They claim their
  // artwork before anything else is allocated, so the curator never swaps them for something else.
  function claimBanner(img) {
    const raw = img.getAttribute('src'), key = keyFromURL(raw);
    if (!key || !byKey.has(key)) return;
    remember(key);
    seenImages.set(img, raw);
    img.dataset.apaCuratedSrc = raw;
  }

  function reserveDesign() {
    document.querySelectorAll('img[data-banner]').forEach(claimBanner);
    designOnly.forEach(remember);
    document.querySelectorAll('img').forEach(reserveImage);
    document.querySelectorAll('[style]').forEach(reserveBackground);
  }

  function reserveNode(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches('img[data-banner]')) claimBanner(node);
    node.querySelectorAll?.('img[data-banner]').forEach(claimBanner);
    if (node.matches('img')) reserveImage(node);
    node.querySelectorAll?.('img').forEach(reserveImage);
    reserveBackground(node);
    if (node.hasAttribute?.('style')) reserveBackground(node);
    node.querySelectorAll?.('[style]').forEach(reserveBackground);
  }

  function start() {
    reserveDesign();
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === 'childList') record.addedNodes.forEach(reserveNode);
        else if (record.type === 'attributes') {
          if (record.attributeName === 'src') reserveImage(record.target);
          if (record.attributeName === 'style') reserveBackground(record.target);
        }
      });
      window.CHAOS?.reserve(chaosReservations());
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] });
    window.CHAOS?.reserve(chaosReservations());
    window.APA_GIF_CURATOR = {
      used,
      total: entries.length,
      reserveAsset(raw) {
        const key = keyFromURL(raw);
        if (!key || !byKey.has(key)) return false;
        const fresh = remember(key);
        window.CHAOS?.reserve(chaosReservations());
        return fresh;
      }
    };
  }

  // site.js has already assembled the page at this point; run before its
  // load-time collage pass so those decorations know what is spoken for.
  start();
})();
