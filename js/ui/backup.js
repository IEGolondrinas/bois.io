/* BOIS.IO · ui/backup.js — Copia de seguridad del progreso en la isla
   Exportar: descarga bois_progreso_AAAA-MM-DD.json con los ajustes, lo explorado, las fotos, los puntos y la posición.
   Importar: valida el archivo, lo guarda y recarga el juego. Claves en BK_KEYS. */
(() => {
 const BK_KEYS = [
  'bois_cfg',
  'bois_explored',
  'bois_pos',
  'bois_car_pos',
  'bois_dev_points',
  'bois_user_photos',
  'bois_lore_notes',
  'bois_backup_meta'
 ];

 const bkJ = v => { try { return JSON.parse(v); } catch (e) { return undefined; } };
 const bkPoints = a => (Array.isArray(a) ? a : [])
  .filter(p => p && typeof p === 'object' && !Array.isArray(p) && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.abs(p.x) <= 520 && Math.abs(p.z) <= 520)
  .slice(0, 500)
  .map(p => ({
   name: String(typeof p.name === 'string' ? p.name : '').slice(0, 48),
   x: p.x,
   y: Number.isFinite(p.y) ? p.y : 0,
   z: p.z,
   yaw: Number.isFinite(p.yaw) ? p.yaw : 0,
   date: typeof p.date === 'string' ? p.date.slice(0, 40) : ''
  }));
 const bkUserPhotos = a => (Array.isArray(a) ? a : [])
  .filter(p => p && typeof p === 'object' && !Array.isArray(p) && typeof p.img === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.img) && p.img.length < 450000)
  .slice(0, 30)
  .map(p => ({
   id: String(typeof p.id === 'string' ? p.id : '').slice(0, 40),
   img: p.img,
   place: String(typeof p.place === 'string' ? p.place : 'En la isla').slice(0, 80),
   mood: String(typeof p.mood === 'string' ? p.mood : '').slice(0, 60),
   date: String(typeof p.date === 'string' ? p.date : '').slice(0, 48),
   ts: Number.isFinite(p.ts) ? p.ts : 0,
   note: String(typeof p.note === 'string' ? p.note : '').slice(0, 120)
  }));
 const bkMeta = o => ({
   dirty: !!(o && o.dirty),
   lastExport: (o && Number.isFinite(o.lastExport)) ? o.lastExport : 0
  });
  const bkLoreNotes = a => {
   if (!Array.isArray(a)) return [];
   const out = [], seen = new Set();
   for (const id of a) {
    if (typeof id === 'string' && /^[a-z0-9_]{1,32}$/.test(id) && !seen.has(id)) {
     seen.add(id);
     out.push(id);
     if (out.length >= 16) break;
    }
   }
   return out;
  };
  window.__bkPoints = bkPoints;

 const bkOk = {
  bois_cfg: v => {
   const o = bkJ(v);
   return !!o && typeof o === 'object' && !Array.isArray(o)
    && (o.mu === undefined || typeof o.mu === 'boolean')
    && (o.au === undefined || typeof o.au === 'boolean')
    && (o.ms === undefined || typeof o.ms === 'boolean')
    && (o.q === undefined || (Number.isInteger(o.q) && o.q >= 0 && o.q <= 9))
    && (o.s === undefined || (Number.isFinite(o.s) && o.s > 0 && o.s < 10))
    && (o.v === undefined || (Number.isFinite(o.v) && o.v >= 0 && o.v <= 1))
    && (o.hb === undefined || typeof o.hb === 'boolean')
    && (o.iy === undefined || typeof o.iy === 'boolean')
    && (o.fg === undefined || (Number.isFinite(o.fg) && o.fg >= 0 && o.fg <= 1))
    && (o.mb === undefined || (Number.isFinite(o.mb) && o.mb >= 0 && o.mb <= 1))
    && (o.bl === undefined || (Number.isFinite(o.bl) && o.bl >= 0 && o.bl <= 1))
    && (o.ca === undefined || (Number.isFinite(o.ca) && o.ca >= 0 && o.ca <= 1))
    && (o.cf === undefined || (Number.isInteger(o.cf) && o.cf >= 0 && o.cf <= 4));
  },
  bois_pos: v => {
   const o = bkJ(v);
   return !!o && Number.isFinite(o.x) && Number.isFinite(o.z) && Math.abs(o.x) <= 520 && Math.abs(o.z) <= 520 && (o.yaw === undefined || Number.isFinite(o.yaw));
  },
  bois_car_pos: v => {
   const o = bkJ(v);
   return !!o && Number.isFinite(o.x) && Number.isFinite(o.z) && Math.abs(o.x) <= 520 && Math.abs(o.z) <= 520 && (o.yaw === undefined || Number.isFinite(o.yaw));
  },
  bois_explored: v => /^[01]{2500}$/.test(v),
  bois_dev_points: v => Array.isArray(bkJ(v)),
  bois_user_photos: v => Array.isArray(bkJ(v)),
  bois_lore_notes: v => Array.isArray(bkJ(v)),
  bois_backup_meta: v => {
   const o = bkJ(v);
   return !!o && typeof o === 'object' && !Array.isArray(o)
    && (o.dirty === undefined || typeof o.dirty === 'boolean')
    && (o.lastExport === undefined || Number.isFinite(o.lastExport));
  }
 };

 const bkClean = d => {
  const out = {};
  for (const k of BK_KEYS) {
   const lim = k === 'bois_user_photos' ? 6e6 : 2e6;
   if (typeof d[k] === 'string' && d[k].length < lim && bkOk[k](d[k])) {
    out[k] = k === 'bois_dev_points'
     ? JSON.stringify(bkPoints(bkJ(d[k])))
     : k === 'bois_user_photos'
     ? JSON.stringify(bkUserPhotos(bkJ(d[k])))
     : k === 'bois_lore_notes'
     ? JSON.stringify(bkLoreNotes(bkJ(d[k])))
     : k === 'bois_backup_meta'
     ? JSON.stringify(bkMeta(bkJ(d[k])))
     : d[k];
   }
  }
  return out;
 };
 window.__bkClean = bkClean;

 const hasData = o => !!(o && (o.bois_cfg || o.bois_explored || o.bois_pos || o.bois_car_pos || o.bois_dev_points || o.bois_user_photos || (typeof o.bois_lore_notes === 'string' && o.bois_lore_notes !== '[]')));

 const readMeta = () => {
  try {
   const raw = localStorage.getItem('bois_backup_meta');
   const o = raw ? JSON.parse(raw) : null;
   return (o && typeof o === 'object' && !Array.isArray(o)) ? o : { dirty: false, lastExport: 0 };
  } catch (_) {
   return { dirty: false, lastExport: 0 };
  }
 };
 const writeMeta = meta => {
  try { localStorage.setItem('bois_backup_meta', JSON.stringify(meta)); } catch (_) {}
 };
 window.__boisMarkBackupDirty = () => {
  const m = readMeta();
  if (!m.dirty) writeMeta({ dirty: true, lastExport: Number(m.lastExport) || 0 });
 };
 window.__boisMarkBackupClean = () => {
  writeMeta({ dirty: false, lastExport: Date.now() });
 };
 window.__boisBackupReminderHTML = () => {
  const m = readMeta();
  if (!m.dirty) return '';
  return '<div class="bgBlock"><strong>Copia de seguridad</strong><p class="bgMuted">Has hecho capturas o cambios recientes. Puedes exportar una copia en Configuración desde el menú principal.</p></div>';
 };

 const $ = id => document.getElementById(id), msg = t => { const m = $('bkMsg'); if (m) m.textContent = t; };
 const ex = $('bkExport'), im = $('bkImport'), fi = $('bkFile');
 if (!ex || !im || !fi) return;
 let pendingImport = null, pendingTimer = 0, cancelBtn = null;
 const defaultMsg = 'Guarda tu progreso en un archivo, por si se borran los datos del navegador.';
 const resetPending = restoreText => {
  if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = 0; }
  pendingImport = null;
  im.textContent = 'Importar';
  if (cancelBtn && cancelBtn.parentNode) cancelBtn.parentNode.removeChild(cancelBtn);
  cancelBtn = null;
  if (restoreText) msg(defaultMsg);
 };
 const applyImport = ok => {
  resetPending(false);
  for (const k of BK_KEYS) {
   if (typeof ok[k] === 'string') localStorage.setItem(k, ok[k]);
   else localStorage.removeItem(k);
  }
  msg('Progreso importado. Recargando…');
  setTimeout(() => location.reload(), 600);
 };
 window.__boisCancelBackupImport = () => resetPending(true);

 ex.addEventListener('click', () => {
  resetPending(false);
  try {
   const data = {};
   for (const k of BK_KEYS) {
    const v = localStorage.getItem(k);
    if (v !== null) data[k] = v;
   }
   if (!hasData(data)) {
    msg('Todavía no hay progreso que guardar.');
    return;
   }
   const blob = new Blob([JSON.stringify({ juego: 'BOIS.IO', version: 2, fecha: new Date().toISOString(), datos: data })], { type: 'application/json' });
   const a = document.createElement('a');
   a.href = URL.createObjectURL(blob);
   a.download = 'bois_progreso_' + new Date().toISOString().slice(0, 10) + '.json';
   document.body.appendChild(a);
   a.click();
   a.remove();
   setTimeout(() => URL.revokeObjectURL(a.href), 4000);
   window.__boisMarkBackupClean?.();
   msg('Progreso exportado.');
  } catch (e) {
   msg('No se pudo exportar.');
   console.warn('Copia de seguridad:', e);
  }
 });

 im.addEventListener('click', () => {
  if (pendingImport) { applyImport(pendingImport); return; }
  fi.click();
 });

 fi.addEventListener('change', () => {
  const f = fi.files && fi.files[0];
  fi.value = '';
  if (!f) return;
  const r = new FileReader();
  r.onerror = () => msg('No se pudo leer el archivo.');
  r.onload = () => {
   try {
    const o = JSON.parse(r.result);
    if (!o || o.juego !== 'BOIS.IO' || !o.datos || typeof o.datos !== 'object') throw 0;
    const ok = bkClean(o.datos);
    if (!hasData(ok)) throw 0;
    resetPending(false);
    pendingImport = ok;
    im.textContent = 'Confirmar';
    if (im.parentNode && typeof document.createElement === 'function') {
     cancelBtn = document.createElement('button');
     cancelBtn.type = 'button';
     cancelBtn.id = 'bkCancel';
     cancelBtn.className = 'settingToggle';
     cancelBtn.textContent = 'Cancelar';
     cancelBtn.addEventListener('click', () => resetPending(true));
     im.parentNode.appendChild(cancelBtn);
    }
    msg('Esto reemplazará tu progreso actual por el del archivo. Pulsa «Confirmar» para continuar.');
    pendingTimer = setTimeout(() => resetPending(true), 12000);
   } catch (e) {
    resetPending(false);
    msg('Ese archivo no es una copia válida de BOIS.IO.');
   }
  };
  r.readAsText(f);
 });
})();
