/* common.js (dream edition) — sound + storage helpers for the Dream program. Sound follows the site-wide switch in the parent page. */
(function () {
  'use strict';
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const cache = {};
  const on = () => { try { if (parent !== window && parent.SND && parent.SND.state) return !!parent.SND.state.site; } catch (e) {} return LS.get('apa_snd', '0') === '1'; };
  window.APA_LS = LS;
  window.SND = { play(name, vol) {
    if (!on()) return; let a = cache[name]; if (!a) { a = cache[name] = new Audio('../assets/sfx/' + name + '.mp3'); a.preload = 'auto'; }
    const c = a.paused ? a : a.cloneNode(); c.volume = vol == null ? .4 : vol; try { c.currentTime = 0; const p = c.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  } };
})();
