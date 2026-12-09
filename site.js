/* site.js — page sections, the banner archive, and the bits that tie the site together. */
(function () {
  'use strict';
  const A = window.APA, META = A.meta, G = 'assets/gifs/', CG = 'assets/camsword/', CH = window.CHAOS, MEDIA = window.BAND_MEDIA, CM = (window.CAMSWORD || { meta: {} }).meta;
  const R = Math.random, rnd = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[(R() * a.length) | 0];
  const SOC = MEDIA.social, has = (f) => !!META[f], SOFT = new Set(A.soft || []);
  const RESERVED_GIFS = new Set([
    // Top marquee: these six banners are only used in the header rail.
    'n-002.gif', 'n-003.gif', 'n-027.gif', 'n-068.gif', 'n-103.gif', 'n-046.gif',
    // The eight animated page-break strips.
    'i-52604.gif', 'i-28787.gif', 'i-12524.gif', 'n-095.gif', 'n-108.gif',
    'n-023.gif', 'n-107.gif', 'n-010.gif',
    // Full-section animated wallpapers.
    'n-098.gif', 'scorpion_dagger-1.gif', 'ambarbecutie-3.gif', 'i-8086.gif',
    'jean_scuderi-3.gif', 'n-008.gif', 'n-094.gif', 'zu-4.gif',
    // Art already used in the handmade scenes and other fixed parts of the site.
    '32.gif', 'animated-gifs-yin-yang-17.gif', 'i-47449.gif', 'i-78568.gif', 'i-83299.gif',
    'i-85385.gif', 'n-011.gif', 'n-019.gif', 'n-037.gif', 'n-049.gif', 'n-075.gif', 'n-076.gif', 'n-038.gif', 'n-091.gif',
    'neonlines.gif', 'prepare.gif', 'uetn5phax57h5qvwgx7kgp5pctxeze6s.gif', 'animated-gifs-email-028.gif', 'n-013.gif',
    'i-41738.gif', 'animated-gifs-email-031.gif', 'n-100.gif', 'i-8332.gif', 'n-024.gif',
  ]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (f, s = 1, extra = '') => { const m = META[f] || [64, 64]; return `<img src="${G}${f}" width="${Math.round(m[0] * s)}" height="${Math.round(m[1] * s)}" loading="lazy" decoding="async" alt="" ${extra}>`; };
  const camSrc = (n) => CG + encodeURIComponent(n + '.gif');
  const cam = (n, s = 1, extra = '') => { const m = CM[n + '.gif']; return m ? `<img src="${camSrc(n)}" width="${Math.round(m[0] * s)}" height="${Math.round(m[1] * s)}" loading="lazy" decoding="async" alt="" ${extra}>` : ''; };
  const hardPool = (tags, max) => { let a = []; tags.forEach((t) => { a = a.concat(A.tags[t] || []); }); return [...new Set(a)].filter((f) => META[f] && !SOFT.has(f) && !RESERVED_GIFS.has(f) && (!max || Math.max(META[f][0], META[f][1]) <= max)); };
  const ext = (href, html, cls = '') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${html}</a>`;
  const socials = (cls = 'bigbtn') => ext(SOC.youtube, 'YOUTUBE', cls) + ext(SOC.tiktok, 'TIKTOK', cls) + ext(SOC.instagram, 'INSTAGRAM', cls);

  /* ── sections (feeds the Start menu, dock and navigation) ── */
  const SECTIONS = [
    { id: 'home', name: 'home', file: 'home.htm', icon: '9.gif', fx: 'zoom', bg: 'bg-hero', tags: 'hands,music,skull' },
    { id: 'guestbook', name: 'guestbook.exe', file: 'guestbook.exe', icon: '30.gif', bg: 'bg-band', tags: 'eyes,dark,hands,music' },
    { id: 'photos', name: 'photos & videos', file: 'photos.htm', icon: 'i-75733.gif', bg: 'bg-watch', tags: 'tv,eyes,music,mail' },
    { id: 'cosmos', name: 'cosmos', file: 'cosmos.htm', icon: 'earth-slow-shine.gif', bg: 'bg-cosmos', tags: 'space' },
    { id: 'garden', name: 'digital garden', file: 'garden.htm', icon: 'flower-0318.gif', bg: 'bg-garden', tags: 'hands,music' },
    { id: 'forgotten', name: 'my homepage', file: 'index.htm', icon: 'i-3238.gif', bg: 'bg-forgot', tags: 'mail,ui,tv' },
    { id: 'desktop', name: 'the desktop', file: 'desktop.htm', icon: 'floppy-disk-0106.gif', bg: 'bg-desk', tags: 'tv,ui,music' },
    { id: 'banners', name: 'banners', file: 'banners.htm', icon: 'i-41738.gif', bg: 'bg-banners', tags: 'banner,mail,ui' },
    { id: 'credits', name: 'credits', file: 'credits.htm', icon: 'alarm-19.gif', bg: 'bg-end', tags: 'space,skull,music' },
  ];
  SECTIONS.forEach((s) => { if (!has(s.icon)) s.icon = 'star-3.gif'; });
  window.PAGES = SECTIONS;
  const S = (id) => SECTIONS.find((s) => s.id === id);

  const cbox = (id, inner, cls = '') => `<div class="cbox ${cls}" data-tags="${S(id).tags}"><div class="chaos" aria-hidden="true"></div><div class="wrap">${inner}</div></div>`;
  const sec = (id, inner, cls = '') => { const s = S(id), opening = id === 'home' ? 'data-fx="zoom"' : ''; return `<section id="${id}" class="sec s-${id} ${cls}" ${opening} aria-label="${s.name}"><div class="sec-bg ${s.bg}"></div>${inner}</section>`; };
  const secBox = (id, inner, cls = '') => sec(id, cbox(id, inner), cls);
  const HEAD_STAMPS = CH.bag(hardPool(['music', 'ui', 'mail', 'eyes', 'banner', 'skull'], 90));
  const head = (no, title, kick, decorate = title !== 'THE DESKTOP') => `<header class="sh"><span class="no">${no}</span><h2>${title}</h2>${decorate ? `<div class="heading-stamps">${img(HEAD_STAMPS(), .9)}${img(HEAD_STAMPS(), .9)}${img(HEAD_STAMPS(), .72)}</div>` : ''}<p>${kick}</p></header>`;
  const tag = (no, name) => `<div class="scene-tag"><span class="no">${no}</span><span>${name}</span></div>`;

  function ring() {
    const pool = CH.bag(hardPool(['skull', 'dark', 'sword', 'hands', 'music', 'eyes'], 100));
    const rg = (n, R0, s) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832, x = 50 + Math.cos(a) * R0 / 6.2, y = 50 + Math.sin(a) * R0 / 6.2, f = pool(); return `<img data-dup class="px" src="${G}${f}" alt="" loading="lazy" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;width:${(s / 6.2).toFixed(2)}%;height:${(s / 6.2).toFixed(2)}%">`; }).join('');
    return `<div class="ring"><div class="r r1">${rg(22, 262, 46)}</div><div class="r r2">${rg(16, 206, 42)}</div></div>`;
  }

  

/* ── GIF page breakers: one distinct strip between each section ── */
  const STRIPS = [
    'i-52604.gif', 'i-28787.gif', 'i-12524.gif', 'n-095.gif',
    'n-108.gif', 'n-023.gif', 'n-107.gif', 'n-010.gif',
  ].filter((f) => has(f) && META[f][2] > 1 && META[f][1] <= 75);
  const stripBag = CH.bag(STRIPS);
  const sepGif = () => {
    const f = stripBag();
    const h = Math.max(34, Math.min(54, META[f][1]));
    return `<div class="sep sep-gif" aria-hidden="true" style="--sep-gif:url('${G}${f}');--sep-height:${h}px"></div>`;
  };

  /* ═════ 01. THE BAND HOMEPAGE ═════ */
  const scSrc = (i) => `https://w.soundcloud.com/player/?url=${encodeURIComponent('https://api.soundcloud.com/tracks/' + MEDIA.tracks[i].id)}&visual=true&show_artwork=true&auto_play=false`;
  const player = () => `<div class="vframe sc-win" data-t="soundcloud.exe - Now Playing">
      <div class="sc-tabs" role="tablist" aria-label="Tracks">${MEDIA.tracks.map((t, i) => `<button type="button" role="tab" class="btn sc-tab" data-track="${i}" aria-selected="${i === 0}">${i + 1}. ${esc(t.title)}</button>`).join('')}</div>
      <div class="sc-frame"><iframe id="sc-frame" title="SoundCloud player: ${esc(MEDIA.tracks[0].title)}" width="100%" height="400" scrolling="no" frameborder="0" allow="autoplay; encrypted-media" loading="lazy" src="${scSrc(0)}"></iframe></div>
      <p class="cap">▲ press play yourself. nothing here starts on its own.</p></div>`;
  const hero = () => secBox('home', `<div class="hero-grid">
    <div class="hero-l" data-keep>
      <div class="mq-line"><div class="mq fast"><div class="mq-track">${'★ WELCOME TO THE OFFICIAL WEBSITE OF ANOTHER PAIR OF ARMS ★ LOUD ★ HEAVY ★ LIVE ★ BEST VIEWED IN ANY BROWSER ★ '.repeat(6)}</div></div></div>
      <h1 class="mega"><span>ANOTHER</span><span>PAIR OF</span><span class="fill">ARMS</span></h1>
      <p class="lede" id="band-line">Another pair of arms is a emotional hardcore band formed in belize by 3 friends with nothing but free time</p>
      <div class="badges"><span>LOUD</span><span>HEAVY</span><span>LIVE</span><span class="wide">BEST VIEWED IN ANY BROWSER</span></div>
      <div class="cta-row"><a class="bigbtn red" href="#sc-frame" data-listen>LISTEN ▶</a><a class="bigbtn" href="#photos">PHOTOS &amp; VIDEOS</a></div>
      <div class="plate follow-plate" data-t="follow.lnk"><div class="follow-row">${socials()}</div></div>
      <div class="counter-plate old-counter"><span>VISITS FROM THIS BROWSER</span><span class="counter" id="local-hits" title="Stored locally in this browser"><b>0</b><b>0</b><b>0</b><b>0</b><b>0</b><b>1</b></span></div>
    </div>
    <div class="hero-r">
      <div data-keep>${player()}</div>
      <div class="hero-sub">
        <div class="plate hello" data-keep data-t="welcome.txt"><p><b>Welcome, traveler.</b> This is the official website of Another Pair of Arms. The top of the page is the normal part. Keep scrolling and it stops being normal.</p><p class="hello-note">${img('n-014.gif', .6)} (it gets stranger on purpose)</p></div>
        <div class="oldweb-shelf" data-keep data-t="links.htm - Personal Web Page">
          <div class="oldweb-title"><span>★ YOU FOUND US ★</span><img src="assets/gifs/animated-gifs-email-030.gif" width="32" height="29" alt=""></div>
          <div class="oldweb-copy">WELCOME TO OUR LITTLE CORNER OF THE INTERNET</div>
          <div class="oldweb-buttons">
            <a href="#forgotten" title="The old homepage">${cam('catscape-ad')}</a>
            <a href="#banners" title="Banner collection">${img('n-100.gif', .88)}</a>
            <a href="#photos" title="Photo archive">${cam('26 (1)')}</a>
            <a href="#guestbook" title="Sign the guestbook">${img('i-8332.gif', .62)}</a>
            <a href="#garden" title="Still under construction">${img('n-024.gif', .19)}</a>
            <a href="#banners" title="More old web buttons">${cam('29')}</a>
          </div>
          <div class="oldweb-rule"><span>BEST VIEWED WITH THE SOUND ON</span></div>
          <div class="oldweb-foot"><span>FREE WEB SPACE · NO POP-UPS · NO FRAMES</span><a href="#guestbook">SIGN THE GUESTBOOK ↗</a></div>
        </div>
      </div>
    </div>
  </div>
  ${has('n-051.gif') ? `<img class="reach rl" data-dup src="${G}n-051.gif" alt="">` : ''}${has('n-074.gif') ? `<img class="reach rr" data-dup src="${G}n-074.gif" alt="">` : ''}
  <a class="scrollcue" href="#guestbook">▼ SCROLL</a>`, 'hero');

  /* ═════ 02. GUESTBOOK ═════ */
  const NEXTY = CM['11 (5).gif'] ? `<img class="nexty-hand" id="nexty-hand" src="${camSrc('11 (5)')}" width="64" height="24" alt="">` : img('hand-0025.gif', 1.6, 'class="nexty-hand"');
  const guestbook = () => secBox('guestbook', `${head('02', 'GUESTBOOK', 'You are about to leave the normal part of the website.')}
    <div class="band-grid">
      <div class="ring-wrap"><div class="ringbox">${ring()}<img class="logo plate" id="logo" src="assets/tex/logo-eye.png" alt="another pair of arms" width="1528" height="1029"></div></div>
      <div class="stack">
        <div class="band-t" data-keep><p class="big tt-phrase">unfinished time travel business</p><p class="tt-sub">${img('i-41738.gif', .6)} sign the book. then step through.</p></div>
        <div class="plate album" data-keep data-t="album.m3u - 3 tracks"><img class="cover" src="assets/tex/logo-eye.png" alt="" width="96" height="65"><ol class="tracklist">${MEDIA.tracks.map((t, i) => `<li><button type="button" class="btn" data-load-track="${i}" aria-label="Load ${esc(t.title)} in the player">▶</button><b>${esc(t.title)}</b></li>`).join('')}</ol></div>
      </div>
    </div>
    <div class="gb-grid">
      <div class="msgwall plate" id="gb" data-keep data-t="guestbook.exe"><h3>SIGN THE GUESTBOOK</h3><label class="sr" for="gb-name">name</label><input id="gb-name" maxlength="24" placeholder="NAME / HANDLE"><label class="sr" for="gb-msg">message</label><textarea id="gb-msg" rows="3" maxlength="200" placeholder="SAY IT."></textarea><div class="wall-btns"><button type="button" class="btn hot" id="gb-sign">SIGN</button><button type="button" class="btn" id="gb-clear">CLEAR MINE</button></div><div class="wall inset" id="gb-list" aria-live="polite"></div><p class="mono dim">entries are saved in this browser only.</p></div>
      <div class="nexty-box" data-keep><button type="button" class="bigbtn red nexty" id="nexty">${NEXTY}<span>ENTER THE NEXT PAGE</span><b>→</b></button><p class="mono dim">(the next page is waiting.)</p></div>
    </div>
    <div class="warp" aria-hidden="true"><div class="mq fast"><div class="mq-track">${'◄◄ NOW LEAVING THE BAND WEBSITE ◄◄ UNFINISHED TIME TRAVEL BUSINESS ◄◄ '.repeat(10)}</div></div></div>`);

  /* ═════ 03. PHOTOS + VIDEOS ═════ */
  const yt = (v, i, big) => `<div class="vframe yt ${big ? 'big' : ''}" data-t="video_0${i + 1}.mpg - Media Player"><div class="ytbox"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}" title="Another Pair of Arms video ${i + 1}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="cap">▲ video_0${i + 1} — ${ext('https://www.youtube.com/watch?v=' + v.id, 'watch on YouTube ↗')}</p></div>`;
  const photos = () => secBox('photos', `${head('03', 'PHOTOS & VIDEOS', 'The archive. Drag the prints around. Click one to blow it up.')}
    <h3 class="sub"><span>VIDEO ARCHIVE</span></h3>
    <div class="vid-grid" data-keep><div class="vid-main">${yt(MEDIA.videos[0], 0, true)}</div><div class="vid-side">${MEDIA.videos.slice(1).map((v, i) => yt(v, i + 1)).join('')}</div></div>
    <h3 class="sub"><span>PHOTO ARCHIVE</span></h3>
    <p class="mono dim">${MEDIA.photos.length} prints · drag them · click to enlarge · arrow keys flip through the big view</p>
    <div class="desk" id="desk" data-keep>${MEDIA.photos.map((p, i) => { const x = 3 + (i % 4) * 24 + rnd(-2, 2), y = 4 + Math.floor(i / 4) * 31 + rnd(-3, 3), rot = rnd(-7, 7).toFixed(1); return `<button type="button" class="polaroid" data-i="${i}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;transform:rotate(${rot}deg);z-index:${i + 2}" aria-label="Open photo ${i + 1}"><img src="${p.local || p.src}" alt="Band photograph ${i + 1}" loading="lazy" decoding="async"><span>IMG_${String(i + 1).padStart(4, '0')}.JPG</span></button>`; }).join('')}
      <span class="deco" style="left:86%;top:4%">${img('n-021.gif', 1.4)}</span><span class="deco" style="left:2%;top:90%">${img('flower-0318.gif', 1)}</span><span class="deco" style="left:90%;top:84%">${cam('4 (13)', 1)}</span><span class="deco" style="left:46%;top:92%">${img('television-0032.gif', 1.2)}</span></div>`);

  /* ═════ 04–06. INTERACTIVE SCENES ═════ */
  const cosmos = () => sec('cosmos', tag('04', 'COSMOS') + SCENES.html('cosmos'));
  const garden = () => sec('garden', tag('05', 'DIGITAL GARDEN') + SCENES.html('garden') + cbox('garden', `<div class="info-grid" data-keep>
      <div class="plate" data-t="tourdates.txt"><h3>TOUR DATES</h3><p class="big-note">NONE ANNOUNCED</p><p>No dates have been supplied, so none are listed here. When a show is real, this is where it goes.</p><p>Follow along: ${ext(SOC.instagram, 'Instagram')} · ${ext(SOC.tiktok, 'TikTok')} · ${ext(SOC.youtube, 'YouTube')}</p></div>
      <div class="plate" data-t="booking.exe"><h3>BOOKING</h3><p>No booking email or phone number has been supplied for this site, and none is invented here.</p><p>For now the way in is a direct message on Instagram: ${ext(SOC.instagram, '@anotherpairofarms')}.</p></div>
      <div class="plate" data-t="contact.htm"><h3>CONTACT</h3><div class="follow-row">${socials()}</div><p class="mono dim">email: not supplied.</p></div></div>`, 'pgbottom'));
  const forgotten = () => sec('forgotten', tag('06', 'THE FORGOTTEN HOMEPAGE') + SCENES.html('forgotten'));

  /* ═════ 07. THE DESKTOP ═════ */
  const desktop = () => secBox('desktop', `${head('07', 'THE DESKTOP', 'Double-click GAMES. Pick one. Close it when you lose. There is a dream in there too.')}<div class="os" id="os" data-keep></div><p class="mono dim tc" style="margin-top:12px">Start → Run… understands a few words. Six secrets in here somewhere.</p>`);

  /* ═════ 08. BANNERS ═════ */
  const BLANKB = new Set(['n-042.gif', 'n-007.gif', 'n-028.gif', 'n-036.gif']);
  // Use a broad, one-off deck of horizontal animations, not the same banner tag list everywhere.
  const bannerPool = Object.entries(META)
    .filter(([f, [w, h, frames]]) => f.endsWith('.gif') && w >= 90 && h <= 180 && w / h >= 1.5 && frames > 1 && !SOFT.has(f) && !RESERVED_GIFS.has(f) && !BLANKB.has(f))
    .map(([f]) => f);

  const SOCL = [SOC.youtube, SOC.tiktok, SOC.instagram], SOCN = ['YouTube', 'TikTok', 'Instagram'];
  const bnRow = (items, dur, rev) => { const h = items.map((f, i) => `<a class="bn" href="${SOCL[i % 3]}" target="_blank" rel="noopener noreferrer" title="visit the band on ${SOCN[i % 3]}">${img(f, 1)}</a>`).join(''); return `<div class="mq bn-row"><div class="mq-track ${rev ? 'rev' : ''}" style="animation-duration:${dur}s">${h}${h.replace(/<img /g, '<img data-dup ')}</div></div>`; };
  const XFX = [['mirror', 'transform:scaleX(-1)'], ['hue-shift', 'filter:hue-rotate(140deg) saturate(2)'], ['inverted', 'filter:invert(1)']];
  const banners = () => {
    const bag = CH.bag(bannerPool);
    const rows = [0, 1, 2].map((i) => bnRow(Array.from({ length: 4 }, () => bag()), 30 + i * 7, i % 2 === 1)).join('');
    const picks = Array.from({ length: 3 }, () => bag());
    const labBg = bag();
    const oldButtons = [
      ['1 (3)', '#forgotten', 'An old homepage button'], ['1 (9)', '#cosmos', 'A small web badge'],
      ['bg (2)', '#guestbook', 'Leave a message'], ['6 (9)', '#photos', 'Open the photo archive'],
      ['11 (8)', '#garden', 'Visit the garden'], ['13 (13)', '#credits', 'Browse the credits'],
      ['15', '#home', 'Return to the homepage'], ['15 (6)', '#banners', 'The banner archive'],
      ['15 (12)', '#forgotten', 'A personal homepage'], ['16 (7)', '#cosmos', 'Go somewhere strange'],
      ['17 (5)', '#guestbook', 'Sign the guestbook'], ['21', '#photos', 'Old web photography'],
      ['25', '#garden', 'Under construction'], ['25 (3)', '#credits', 'More old web buttons'],
      ['27 (2)', '#cosmos', 'A classic web button'], ['28 (4)', '#banners', 'Back to the banner wall'],
      ['30 (4)', '#home', 'The band homepage'], ['32 (3)', '#forgotten', 'The forgotten homepage'],
      ['35 (3)', '#guestbook', 'Guestbook link'], ['42 (1)', '#photos', 'Photo archive'],
      ['54 (1)', '#garden', 'Digital garden']
    ];
    const buttonFarm = oldButtons.map(([file, href, label]) => {
      const image = cam(file, 1);
      return `<a class="retro-button" href="${href}" title="${label}">${image}</a>`;
    }).join('');
    return secBox('banners', `${head('08', 'BANNERS', '88 × 31 buttons, animated dividers, web rings and banners that should probably blink.')}
      <div class="banner-intro plate" data-keep><img src="${G}i-41738.gif" width="72" height="46" alt="" loading="lazy"><div><b>THE A.P.A. BANNER ARCHIVE</b><p>Take a button. Link back. Put it on your own homepage. That's how the old web worked.</p></div><img src="${G}animated-gifs-email-031.gif" width="32" height="32" alt="" loading="lazy"></div>
      <div class="bn-wall" data-keep>${rows}</div>
      <h3 class="sub"><span>88 × 31 BUTTON FARM</span></h3>
      <div class="retro-button-farm plate" data-keep><div class="retro-button-grid">${buttonFarm}</div><p class="mono dim">A little button collection from the attic. Some are links around this site; the band links are below.</p></div>
      <div class="bn-grid">
        <div class="plate lab" data-keep data-t="bannermaker.exe"><h3>BANNER LAB</h3>
          <div class="bn-prev" id="bn-prev" data-fx="scroll"><i class="bn-bg" id="bn-bg" style="background-image:url(${G}${labBg})"></i><span id="bn-txt">ANOTHER PAIR OF ARMS</span></div>
          <label class="sr" for="bn-in">banner text</label><input id="bn-in" maxlength="40" value="ANOTHER PAIR OF ARMS">
          <div class="bn-fx" role="group" aria-label="text effect">${['scroll', 'blink', 'rainbow', 'shake'].map((x, i) => `<button type="button" class="btn ${i ? '' : 'hot'}" data-bn-fx="${x}">${x.toUpperCase()}</button>`).join('')}<button type="button" class="btn" id="bn-rand">RANDOM GIF</button></div>
          <div class="bn-picks" role="group" aria-label="background gif">${Array.from({ length: 3 }, () => bag()).map((f) => `<button type="button" class="bn-pick" data-bn-bg="${f}" aria-label="use this background"><img src="${G}${f}" alt="" loading="lazy"></button>`).join('')}</div></div>
        <div class="plate" data-keep data-t="link_to_us.htm"><h3>LINK TO US</h3><p>Put one of these on your page and join the unofficial A.P.A. web ring.</p><div class="b88">${ext(SOC.youtube, 'YouTube', 'b88-yt')}${ext(SOC.tiktok, 'TikTok', 'b88-tt')}${ext(SOC.instagram, 'Instagram', 'b88-ig')}</div><div class="webring-box"><b>THE UNDERGROUND WEBRING</b><span>← previous site</span><a href="#home">random site</a><a href="#forgotten">next site →</a></div><p class="mono dim">best viewed at 800 × 600 · Netscape Navigator or Internet Explorer</p></div>
      </div>
      <h3 class="sub"><span>BANNER EXPERIMENTS</span></h3>
      <div class="bn-x" data-keep>${XFX.map(([n, st], i) => `<figure><div class="bn-xin"><img src="${G}${picks[i]}" alt="" loading="lazy" style="${st}"></div><figcaption>${n}</figcaption></figure>`).join('')}</div>`);
  };

  /* ═════ 09. CREDITS ═════ */
  const credits = () => {
    const pool = CH.bag(hardPool(['skull', 'dark', 'sword', 'hands', 'music', 'eyes'], 100));
    const col = () => Array.from({ length: 20 }, () => { const g = pool(), m = META[g]; return `<div>${img(g, Math.max(m[0], m[1]) <= 40 ? 2.4 : 1.1, Math.max(m[0], m[1]) <= 40 ? 'class="px"' : '')}</div>`; }).join('');
    const c = [col(), col(), col()];
    const vs = (h, d, rev) => `<div class="vscroll"><div class="vs-track ${rev ? 'rev' : ''}" style="--d:${d}s">${h}${h.replace(/<img /g, '<img data-dup ')}</div></div>`;
    const nCam = Object.keys(CM).length, nApa = Object.keys(META).length, nTex = (A.tex || []).length;
    return secBox('credits', `${head('09', 'CREDITS', 'That is the whole site. Here is who and what it is made of.')}
      <div class="end-grid"><div class="gifscroll plate" data-keep data-t="The Great GIF Scroll">${vs(c[0], 26)}${vs(c[1], 34, 1)}${vs(c[2], 22)}</div>
      <div class="credits plate" data-keep data-t="Credits.txt"><div class="credits-in">
        <h4>ANOTHER PAIR OF ARMS</h4><p>Music, photographs and videos by the band.<br>${socials('cr-link')}</p>
        <h4>THE GIFS</h4><p>Everything animated here is an original GIF file, unaltered, collected from Internet Archive collections and old GeoCities pages, many of which no longer exist. The original creators are <b>unknown</b>. The Internet Archive and the old hosts are where the files were <i>recovered from</i>; they are not the creators. Per-file source URLs were not recorded in the material supplied, so none are listed. A few filenames look like author handles (for example <code>jean_scuderi-3</code>, <code>evan_hilton-2</code>); that is a hint only and is not verified.</p>
        <p>Collections: <b>APA Web 3 set</b> (${nApa} files) · <b>Camsword set</b> (${nCam} files, duplicates and a few unsuitable images removed) · <b>background textures</b> (${nTex}).</p>
        <h4>SOUNDS</h4><p>Retro sound effects by Romain Raynal, "Retro Sounds Massive Collection", CC0 — ${ext('https://romainraynal.fr/opensounds/', 'romainraynal.fr/opensounds')}.</p>
        <h4>TYPE</h4><p>1990s system fonts (Impact, Comic Sans MS, Cooper Black, Courier New, Tahoma, Arial). Fallback faces for machines without them: Anton, Bungee, Monoton, Fascinate Inline, Comic Neue, Sniglet, VT323, under the SIL Open Font License.</p>
        <h4>INSPIRED BY</h4><p>${ext('https://cameronsworld.net/', "Cameron's World")} · GeoCities and the personal homepages of the 1990s · web rings and hit counters · Windows 95/98 · Winamp · the Internet Archive · <i>Yume Nikki</i> (Kikiyama), which the Dream program borrows its walking-through-doors feeling from · underground emo, screamo and emotional hardcore.</p>
        <p class="cr-btns"><a class="bigbtn" href="#home" data-top>▲ TOP</a></p></div></div></div>
      <div class="plate gal" id="gal" data-keep data-t="Explorer - every GIF on this site"><div class="w-tool gal-tabs" role="tablist"><button type="button" class="btn hot" data-gal="apa">APA Web 3 (${nApa})</button><button type="button" class="btn" data-gal="cam">Camsword (${nCam})</button><button type="button" class="btn" data-gal="tex">Backgrounds (${nTex})</button><span class="gal-count" id="gal-count"></span></div><div class="gal-grid inset" id="gal-grid"><p class="gal-placeholder">Choose a collection above to open the archive.</p></div></div>`);
  };

  /* ── assemble ── */
  const site = document.getElementById('site');
  const builders = [hero, guestbook, photos, cosmos, garden, forgotten, desktop, banners, credits];
  site.innerHTML = builders.map((build, i) => build() + (i < builders.length - 1 ? sepGif() : '')).join('');
  CH.dedupe(site);
  window.SCENES.init();

  /* Reveal each section once; only the opening section carries an entrance effect. */
  const revealIO = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    revealIO.unobserve(entry.target);
  }), { threshold: 0.08 });
  const sections = [...site.querySelectorAll('.sec')];
  sections.forEach((section) => revealIO.observe(section));

  /* The animated starfield is only attached while a section is near the screen. */
  const wallpaperIO = new IntersectionObserver((entries) => entries.forEach((entry) => {
    entry.target.classList.toggle('bg-awake', entry.isIntersecting);
  }), { rootMargin: '420px 0px' });
  sections.forEach((section) => wallpaperIO.observe(section));

  /* GIF decoration: every section gets its margins and gaps filled (quiet at the top of a section, louder further down) */
  const boxes = [...site.querySelectorAll('.cbox')];
  const awakeIO = new IntersectionObserver((entries) => entries.forEach((entry) => entry.target.classList.toggle('awake', entry.isIntersecting)), { rootMargin: '260px 0px' });
  boxes.forEach((box) => awakeIO.observe(box));
  const fillAll = () => { CH.reset(); boxes.forEach((box) => { if (!box.dataset.filled) { try { CH.fill(box); box.dataset.filled = '1'; } catch (error) { console.warn('GIF decoration skipped:', error); } } }); };
  let lastW = innerWidth, resizeTimer;
  const refill = () => { if (Math.abs(innerWidth - lastW) < 120) return; lastW = innerWidth; boxes.forEach((box) => { box.dataset.filled = ''; const layer = box.querySelector('.chaos'); if (layer) layer.replaceChildren(); }); fillAll(); };
  if (document.readyState === 'complete') requestAnimationFrame(fillAll);
  else addEventListener('load', () => requestAnimationFrame(fillAll), { once: true });
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(refill, 450); });

  /* A small visitor counter, saved only in this browser. */
  (function () {
    const counter = document.getElementById('local-hits'); if (!counter) return;
    let count = 1;
    try { count = +(localStorage.getItem('apa_local_hits') || 0) + 1; localStorage.setItem('apa_local_hits', String(count)); } catch (error) { count = 1; }
    counter.innerHTML = String(count).padStart(6, '0').slice(-6).split('').map((digit) => `<b>${digit}</b>`).join('');
  })();

  /* ── music: track tabs + "load in player" ── */
  const frame = document.getElementById('sc-frame');
  const loadTrack = (i) => { if (!frame) return; frame.src = scSrc(i); frame.title = 'SoundCloud player: ' + MEDIA.tracks[i].title; document.querySelectorAll('.sc-tab').forEach((b) => b.setAttribute('aria-selected', +b.dataset.track === i)); window.SND && window.SND.play('ui', { vol: .3 }); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.sc-tab'); if (t) { loadTrack(+t.dataset.track); return; }
    const l = e.target.closest('[data-load-track]'); if (l) { loadTrack(+l.dataset.loadTrack); window.APAFX.goto('home'); setTimeout(() => frame && frame.scrollIntoView({ block: 'center' }), 900); return; }
    if (e.target.closest('[data-listen]')) { e.preventDefault(); frame && frame.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });

  /* ── guestbook.exe (entries live in this browser only) ── */
  (function () {
    let saved = []; try { saved = JSON.parse(localStorage.getItem('apa_gb') || '[]'); } catch (e) {}
    const list = () => document.getElementById('gb-list');
    const store = () => { try { localStorage.setItem('apa_gb', JSON.stringify(saved)); } catch (e) {} };
    const draw = () => { const l = list(); if (!l) return; l.innerHTML = ''; const sys = document.createElement('div'); sys.className = 'sys'; sys.textContent = '— guestbook.exe v1.0 · no entries yet. be the first. —'; if (!saved.length) l.appendChild(sys);
      saved.slice().reverse().forEach((s) => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = s.n; d.appendChild(b); d.appendChild(document.createTextNode(' ' + s.m)); l.appendChild(d); }); };
    draw();
    document.addEventListener('click', (e) => {
      if (e.target.id === 'gb-clear') { saved = []; store(); draw(); return; }
      if (e.target.id !== 'gb-sign') return;
      const nm = document.getElementById('gb-name').value.trim() || 'anonymous', m = document.getElementById('gb-msg').value.trim();
      if (!m) { window.SND && window.SND.play('deny', { vol: .4 }); window.toast && window.toast('write something first.'); return; }
      saved.push({ n: nm, m }); saved = saved.slice(-30); store(); document.getElementById('gb-msg').value = ''; draw(); window.SND && window.SND.play('ui', { vol: .4 }); window.toast && window.toast('signed.');
    });
    /* the next-page button */
    document.addEventListener('click', (e) => { if (!e.target.closest('#nexty')) return; window.SND && window.SND.play('whoosh', { vol: .5 }); window.APAFX.goto('photos'); });
    document.addEventListener('click', (e) => { const n = e.target.closest('[data-next]'); if (n) { e.preventDefault(); window.APAFX.goto(n.dataset.next); } });
  })();

  /* ── photo desk: drag + lightbox ── */
  (function () {
    const desk = document.getElementById('desk'), lb = document.getElementById('lightbox'), prints = MEDIA.photos; if (!desk) return;
    desk.addEventListener('error', (e) => { const im = e.target; if (im.tagName !== 'IMG' || im.dataset.bad) return; im.dataset.bad = 1; im.removeAttribute('srcset'); im.alt = 'photo could not be loaded'; im.parentElement.classList.add('missing'); }, true);
    let z = 50, drag = null;
    desk.addEventListener('pointerdown', (e) => { const el = e.target.closest('.polaroid'); if (!el || innerWidth <= 860) return; drag = { el, x: e.clientX, y: e.clientY, l: el.offsetLeft, t: el.offsetTop, moved: false }; el.style.zIndex = ++z; el.setPointerCapture(e.pointerId); });
    desk.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) { drag.moved = true; drag.el.classList.add('drag'); } if (drag.moved) { drag.el.style.left = Math.max(-80, Math.min(desk.clientWidth - 100, drag.l + dx)) + 'px'; drag.el.style.top = Math.max(-40, Math.min(desk.clientHeight - 80, drag.t + dy)) + 'px'; } });
    const end = () => { if (!drag) return; drag.el.classList.remove('drag'); if (drag.moved) { drag.el.dataset.justDragged = 1; window.SND && window.SND.play('whoosh', { vol: .25 }); } drag = null; };
    desk.addEventListener('pointerup', end); desk.addEventListener('pointercancel', end);
    let li = 0; const li$ = (id) => document.getElementById(id);
    const show = (i) => { li = (i + prints.length) % prints.length; const p = prints[li]; li$('lb-img').src = p.local || p.src; li$('lb-img').alt = 'Band photograph ' + (li + 1); li$('lb-cap').textContent = `IMG_${String(li + 1).padStart(4, '0')}.JPG — ${li + 1} / ${prints.length}`; };
    desk.addEventListener('click', (e) => { const el = e.target.closest('.polaroid'); if (!el) return; if (el.dataset.justDragged) { delete el.dataset.justDragged; return; } show(+el.dataset.i); lb.showModal(); window.SND && window.SND.play('ui', { vol: .3 }); });
    li$('lb-x').addEventListener('click', () => lb.close()); li$('lb-prev').addEventListener('click', () => show(li - 1)); li$('lb-next').addEventListener('click', () => show(li + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(li - 1); if (e.key === 'ArrowRight') show(li + 1); });
  })();

  /* ── banner lab ── */
  (function () {
    const prev = document.getElementById('bn-prev'); if (!prev) return;
    const txt = document.getElementById('bn-txt'), bg = document.getElementById('bn-bg'), inp = document.getElementById('bn-in');
    inp.addEventListener('input', () => { txt.textContent = inp.value || ' '; });
    document.addEventListener('click', (e) => {
      const fx = e.target.closest('[data-bn-fx]'); if (fx) { prev.dataset.fx = fx.dataset.bnFx; document.querySelectorAll('[data-bn-fx]').forEach((b) => b.classList.toggle('hot', b === fx)); window.SND && window.SND.play('ui', { vol: .3 }); }
      const pk = e.target.closest('[data-bn-bg]'); if (pk) { bg.style.backgroundImage = `url(${G}${pk.dataset.bnBg})`; window.SND && window.SND.play('ui', { vol: .3 }); }
      if (e.target.closest('#bn-rand')) { bg.style.backgroundImage = `url(${G}${pick(bannerPool)})`; window.SND && window.SND.play('magic', { vol: .3 }); }
    });
  })();

  /* ── credits gallery: every GIF that ships, built when you get near it ── */
  (function () {
    const grid = document.getElementById('gal-grid'); if (!grid) return;
    const sets = { apa: Object.keys(META).sort().map((f) => [G + f, f]), cam: Object.keys(CM).sort().map((f) => [CG + encodeURIComponent(f), f]), tex: (A.tex || []).map((f) => ['assets/tex/' + f, f]) };
    const cnt = document.getElementById('gal-count'); let cur = null;
    const show = (k) => { if (cur === k) return; cur = k; grid.innerHTML = sets[k].map(([s, f]) => `<figure data-gal-open="${esc(s)}" data-name="${esc(f)}" tabindex="0"><img loading="lazy" decoding="async" src="${s}" alt="${esc(f)}"><figcaption>${esc(f)}</figcaption></figure>`).join(''); cnt.textContent = sets[k].length + ' files'; document.querySelectorAll('[data-gal]').forEach((b) => b.classList.toggle('hot', b.dataset.gal === k)); };
    document.addEventListener('click', (e) => { const t = e.target.closest('[data-gal]'); if (t) { show(t.dataset.gal); return; } const f = e.target.closest('[data-gal-open]'); if (f && window.WIN) window.WIN.dialog({ title: f.dataset.name + ' — Image Preview', html: `<div style="background:repeating-conic-gradient(#808080 0 25%,#c0c0c0 0 50%) 0 0/16px 16px;padding:12px;text-align:center"><img src="${f.dataset.galOpen}" style="max-width:100%;image-rendering:pixelated" alt="${f.dataset.name}"></div>`, buttons: ['Close'] }); });
    // The full archive is large; open a collection only when someone asks for it.
  })();

  /* ── the dock: page menu + sound ── */
  (function () {
    const menu = document.getElementById('dock-menu'), btn = document.getElementById('dock-pages');
    menu.innerHTML = SECTIONS.map((s, i) => `<li><a href="#${s.id}"><img src="${G}${s.icon}" alt=""><b>${String(i + 1).padStart(2, '0')}</b> ${s.name}</a></li>`).join('');
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); window.SND && window.SND.play('ui', { vol: .3 }); });
    document.addEventListener('click', (e) => { if (!e.target.closest('#dock')) close(); else if (e.target.closest('#dock-menu a')) setTimeout(close, 50); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  })();

  document.dispatchEvent(new Event('apa:ready'));
})();
