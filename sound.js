/* sound.js — tiny sfx manager. samples: Romain Raynal "Retro Sounds Massive Collection" (CC0), converted to mp3 */
(function () {
  'use strict';
  const MAP = (window.APA && window.APA.sfx) || {};
  const R = Math.random;
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const state = { site: LS.get('apa_snd') === '1', game: LS.get('apa_gsnd') !== '0' };
  const bank = {}, last = {};

  function make(name, i) {
    const a = new Audio('assets/sfx/' + name + i + '.mp3'); a.preload = 'auto'; return a;
  }
  function get(name) {
    if (!MAP[name]) return null;
    if (!bank[name]) { bank[name] = []; for (let i = 1; i <= MAP[name]; i++) bank[name].push({ base: make(name, i), pool: [] }); }
    return bank[name];
  }
  // kind: 'site' (header toggle) or 'game' (per-cabinet toggle)
  function play(name, o) {
    o = o || {};
    const kind = o.game ? 'game' : 'site';
    if (!state[kind]) return;
    const b = get(name); if (!b) return;
    const now = performance.now(); if (now - (last[name] || 0) < (o.gap == null ? 40 : o.gap)) return; last[name] = now;
    const v = b[(R() * b.length) | 0];
    let a = v.pool.find((x) => x.paused || x.ended);
    if (!a) { if (v.pool.length >= 4) return; a = v.base.cloneNode(); v.pool.push(a); }
    a.volume = Math.max(0, Math.min(1, o.vol == null ? .5 : o.vol)); a.playbackRate = o.rate || 1;
    try { a.currentTime = 0; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  const loops = {};
  function loop(name, vol) {
    if (!state.game) return; const b = get(name); if (!b) return;
    if (!loops[name]) { loops[name] = b[0].base.cloneNode(); loops[name].loop = true; }
    loops[name].volume = vol == null ? .25 : vol; try { const p = loops[name].play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  }
  function stop(name) { const a = loops[name]; if (a) { a.pause(); a.currentTime = 0; } }
  // tonal blip for the notes game: pentatonic synth
  let ac = null;
  function tone(freq, d, type, vol) {
    if (!state.game) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || .08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + (d || .25));
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (d || .25));
    } catch (e) {}
  }
  window.SND = {
    play, loop, stop, tone, state,
    setSite(v) { state.site = !!v; LS.set('apa_snd', v ? '1' : '0'); document.dispatchEvent(new Event('apa:snd')); },
    setGame(v) { state.game = !!v; LS.set('apa_gsnd', v ? '1' : '0'); if (!v) Object.keys(loops).forEach(stop); document.dispatchEvent(new Event('apa:snd')); },
  };
})();
