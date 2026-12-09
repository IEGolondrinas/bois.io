/* Escena del menú: sincronización limpia de versión, modo desarrollador y acceso directo a la isla */
(() => {
 function syncMenuMeta() {
  const menuVer = document.getElementById('menuVer');
  if (menuVer) {
   const isDev = typeof window !== 'undefined' && !!window.BOIS_DEV;
   const ver = (typeof window !== 'undefined' && window.BOIS_VERSION) || 'v191';
   menuVer.textContent = isDev ? ver + ' · BOIS Telemetry y modo desarrollador' : ver + ' · Isla libre';
  }
 }

 window.__boisSyncMenuMeta = syncMenuMeta;
 syncMenuMeta();

 const menuVerEl = document.getElementById('menuVer');
 if (menuVerEl && typeof menuVerEl.addEventListener === 'function') {
  let devClicks = 0, devTimer = 0;
  menuVerEl.addEventListener('click', () => {
   devClicks++;
   if (devTimer && typeof clearTimeout === 'function') clearTimeout(devTimer);
   if (devClicks >= 5) {
    devClicks = 0;
    try {
     const next = localStorage.getItem('bois_dev') !== '1';
     if (next) localStorage.setItem('bois_dev', '1');
     else localStorage.removeItem('bois_dev');
     menuVerEl.textContent = next ? 'Modo desarrollador activado · recargando…' : 'Modo desarrollador desactivado · recargando…';
     if (typeof setTimeout === 'function' && typeof location !== 'undefined' && typeof location.reload === 'function') {
      setTimeout(() => { try { location.reload(); } catch (_) {} }, 450);
     }
    } catch (_) {}
    return;
   }
   if (typeof setTimeout === 'function') {
    devTimer = setTimeout(() => { devClicks = 0; devTimer = 0; }, 2500);
   }
  });
 }

 const ov = document.getElementById('ov');
 if (!ov) return;
 if (document.body && document.body.dataset && !document.body.dataset.state) document.body.dataset.state = 'title';

 const goBtn = document.getElementById('go');
 if (goBtn) {
  goBtn.addEventListener('pointerenter', () => { ov.dataset.hover = 'play'; });
  goBtn.addEventListener('pointerleave', () => { if (ov.dataset.hover === 'play') delete ov.dataset.hover; });
  goBtn.addEventListener('focus', () => { ov.dataset.hover = 'play'; });
  goBtn.addEventListener('blur', () => { if (ov.dataset.hover === 'play') delete ov.dataset.hover; });
 }

 document.addEventListener('keydown', e => {
  if (e.repeat || (e.code !== 'Enter' && e.code !== 'Space')) return;
  if (ov.style.display === 'none') return;
  const layer = document.getElementById('menuModalLayer');
  if (layer && layer.classList.contains('open')) return;
  const go = document.getElementById('go');
  if (!go || go.disabled) return;
  const ae = document.activeElement;
  if (ae && ae !== document.body && ae !== go && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(ae.tagName)) return;
  e.preventDefault();
  go.click();
 });

 if (typeof location !== 'undefined' && location.search && location.search.indexOf('autostart=1') !== -1) {
  const go = document.getElementById('go');
  const tryAuto = () => { if (go && !go.disabled && ov.style.display !== 'none') go.click(); };
  if (go) {
   tryAuto();
   if (typeof MutationObserver === 'function' && go.disabled) {
    const obs = new MutationObserver(() => { if (!go.disabled) { obs.disconnect(); tryAuto(); } });
    obs.observe(go, { attributes: true, attributeFilter: ['disabled'] });
   }
  }
 }

 const visible = () => ov.style.display !== 'none' && !document.hidden;
 if (typeof MutationObserver === 'function') {
  new MutationObserver(() => {
   if (visible()) syncMenuMeta();
  }).observe(ov, { attributes: true, attributeFilter: ['style', 'class'] });
 }
})();
