/* BOIS.IO · 36i-lore.js — Archivo Bois: lore implícito y vestigios físicos opcionales por toda la isla */
(() => {
  const LORE_KEY = 'bois_lore_notes';
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const bx = typeof BEACH !== 'undefined' && Array.isArray(BEACH) ? BEACH[0] : 420;
  const bz = typeof BEACH !== 'undefined' && Array.isArray(BEACH) ? BEACH[1] : -380;

  const ITEMS = [
    {
      id: 'playa_barcaza',
      num: '01',
      title: 'Manifiesto de muelle · Última barcaza',
      zone: 'Playa del regreso',
      date: 'Oct. 2025 · Costa sureste',
      hint: 'Cerca de la arena donde empieza el camino junto al mar.',
      realm: 'island',
      x: bx,
      z: bz,
      body: 'La barcaza de las cinco zarpó antes de que bajara la niebla sobre el canal. Dejamos las boyas encendidas y el cupé turquesa estacionado junto a la arena con las llaves puestas, por si alguien regresaba sin avisar.\n\nNingún tripulante quiso borrar las marcas de neumáticos de la orilla; decían que la isla parecía más viva cuando creía que aún quedaba gente esperándola.'
    },
    {
      id: 'cartelera_ciudad',
      num: '02',
      title: 'Nota del rotulista · Fachadas vivas',
      zone: 'Plaza central',
      date: 'Oct. 2025 · Cartelera sur',
      hint: 'Junto a la cartelera en la plaza al sur de las torres.',
      realm: 'island',
      x: -13.0,
      z: 42.5,
      body: 'Preguntaste por qué las sesenta casas, las pizzerías y las pequeñas enfermerías encienden sus ventanas cada anochecer si ya no atiende nadie en los mostradores.\n\nEl reloj astronómico de las torres sigue cerrando los circuitos al caer el sol. No fue decorado para engañar a nadie: Mateo insistió en que un valle completamente a oscuras olvida su propia forma.'
    },
    {
      id: 'parqueadero_f29',
      num: '03',
      title: 'Comprobante #004 · Frecuencia 29',
      zone: 'Parqueadero',
      date: 'Oct. 2025 · Nivel de acceso',
      hint: 'A un costado del estacionamiento de cuatro niveles.',
      realm: 'island',
      x: 52.0,
      z: 40.0,
      body: 'Turno cerrado. Subí a revisar el cupé antes de bajar al embarcadero, pero el transmisor de bolsillo ya repetía en bucle sobre los 29 MHz.\n\nSi sintonizas la radio del auto en Frecuencia 29, el repetidor de la torre todavía contesta con la grabación ambiental que dejamos para probar la acústica de la costa.'
    },
    {
      id: 'torres_calibracion',
      num: '04',
      title: 'Parte técnico · Haces de calibración',
      zone: 'Torres gemelas',
      date: 'Nov. 2025 · Diapasón norte',
      hint: 'Entre las bases de las dos torres de vidrio.',
      realm: 'island',
      x: -18.0,
      z: -32.0,
      body: 'Las dos torres gemelas no fueron levantadas como oficinas, sino como diapasones huecos frente al mar. Por dentro siguen limpias y reflejan el cielo; de noche proyectan sus haces hacia lo alto para sincronizar la bruma, el ciclo del viento y la deriva del reloj solar.\n\nQuien cruza la pasarela de vidrio dice escuchar el lago aunque arriba reine el silencio.'
    },
    {
      id: 'hangar_carga',
      num: '05',
      title: 'Inventario de cierre · Almacén verde',
      zone: 'Hangar del este',
      date: 'Nov. 2025 · Portón oeste',
      hint: 'Frente al portón oeste del gran almacén verde.',
      realm: 'island',
      x: 336.0,
      z: 372.0,
      body: 'Último traslado completado antes de sellar el acceso de servicio. Todo el azulejo blanco y las luminarias frías se bajaron a la galería excavada bajo el lago central; el ingeniero sostuvo que el agua quieta conservaba mejor los ecos que el pinar.\n\nAl margen del inventario alguien anotó a lápiz: «El tren de diciembre volvió a cruzar el bosque de noche. No figura en los planos de obra».'
    },
    {
      id: 'cumbre_meteo',
      num: '06',
      title: 'Bitácora de altura · Ciclo estacional',
      zone: 'La Cumbre',
      date: 'Nov. 2025 · Mirador alto',
      hint: 'En lo alto del sendero, al pie del mirador de La Cumbre.',
      realm: 'island',
      x: -175.0,
      z: -280.0,
      body: 'Desde la torre de madera se mide todo el valle: verano y octubre alternan sin esperar al calendario, y después de cada tormenta el arcoíris vuelve a tenderse exactamente sobre el mismo arco de nubes.\n\nNo es un fallo del registro atmosférico; alguien calibró la isla para conservar únicamente los días que valía la pena mirar despacio.'
    },
    {
      id: 'puente_despedida',
      num: '07',
      title: 'Boleto doblado · Baranda del puente',
      zone: 'El Puente',
      date: 'Nov. 2025 · Mitad del tramo',
      hint: 'Junto a la baranda, hacia la mitad del puente sobre el mar.',
      realm: 'island',
      x: 102.33,
      z: -172.18,
      body: 'Crucé el puente a pie al atardecer, cuando las farolas del borde todavía tardaban unos minutos en encenderse.\n\nA mitad del tramo miré atrás: las torres brillaban en silencio, la línea amarilla del asfalto seguía intacta y el viento movía los pinos como si el proyecto acabara de empezar. Preferí dejar la cámara en la mochila.'
    },
    {
      id: 'cisnes_banca',
      num: '08',
      title: 'Postal sin enviar · Orilla del lago',
      zone: 'Parque de los Cisnes',
      date: '2026 · Banca del cerezo',
      hint: 'Junto a la banca y el cerezo frente a los cisnes del lago.',
      realm: 'island',
      dynamicPark: true,
      x: -15.0,
      z: -55.0,
      body: 'Exneyder: dejamos tu placa junto al cerezo porque fuiste el primero en caminar la orilla sin prisa mientras los demás solo medían distancias.\n\nSi te sientas en la banca frente a los cisnes y dejas pasar un atardecer entero, entiendes por qué nadie apagó la isla al marcharse: no era un ensayo de clima, sino un lugar donde quedarse quieto un rato.'
    },
    {
      id: 'graderias_diciembre',
      num: '09',
      title: 'Programa arrugado · Noche de diciembre',
      zone: 'Graderías del sur',
      date: 'Dic. 2025 · Gradas al bosque',
      hint: 'Al pie de las graderías en el extremo sur de la isla.',
      realm: 'island',
      x: -17.5,
      z: 400.0,
      body: 'La última noche que nos reunimos aquí abajo corrió una brisa helada desde el pinar. Alguien aseguró haber oído un silbato de vapor cruzando los árboles detrás de las gradas, con vagones iluminados en color vino que se desvanecieron antes de alcanzar los senderos.\n\nCuando fuimos a buscar las vías con linternas, solo encontramos agujas de pino intactas y farolillos tibios.'
    },
    {
      id: 'poolrooms_nucleo',
      num: '10',
      title: 'Tabla clínica impermeable · Nivel 37',
      zone: 'Poolrooms · Santuario',
      date: 'Subsuelo · Galería bajo el lago',
      hint: 'En lo profundo de los Poolrooms, frente al altar del santuario final.',
      realm: 'poolrooms',
      x: 36.0,
      y: -300.0,
      z: -13.6,
      body: 'Dra. Valeria — Última nota antes de apagar los reflectores centrales: las cinco palabras del santuario nunca fueron una prueba ni una contraseña.\n\nQuienes bajamos hasta aquí comprendimos que el agua quieta amplifica la memoria del valle. Cuando vuelvas a subir hacia la orilla, la isla seguirá ahí arriba: abierta, silenciosa y tuya para recorrerla sin horario.'
    }
  ];

  const VALID_IDS = new Set(ITEMS.map(it => it.id));

  function sanitizeFound(raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!Array.isArray(parsed)) return [];
      const out = [];
      const seen = new Set();
      for (const id of parsed) {
        if (typeof id === 'string' && VALID_IDS.has(id) && !seen.has(id)) {
          seen.add(id);
          out.push(id);
        }
      }
      return out;
    } catch (e) {
      return [];
    }
  }

  let foundIds = [];
  try {
    foundIds = sanitizeFound(localStorage.getItem(LORE_KEY));
  } catch (e) {
    foundIds = [];
  }
  const foundSet = new Set(foundIds);

  function saveFound() {
    if (typeof window !== 'undefined' && window.__boisResetting) return;
    try {
      localStorage.setItem(LORE_KEY, JSON.stringify(ITEMS.filter(it => foundSet.has(it.id)).map(it => it.id)));
    } catch (e) {
      typeof __bw === 'function' && __bw('36i-lore#save', e);
    }
  }

  if (typeof window !== 'undefined') {
    window.__boisSanitizeLoreNotes = raw => sanitizeFound(raw);
    window.__boisLoreCount = () => foundSet.size;
    window.__boisLoreItems = () => ITEMS.map(it => ({
      id: it.id,
      num: it.num,
      title: it.title,
      zone: it.zone,
      realm: it.realm,
      x: it.x,
      z: it.z,
      found: foundSet.has(it.id)
    }));
  }

  // ---------- Ajuste dinámico del vestigio junto a la banca del Parque de los Cisnes ----------
  function syncDynamicParkCoord() {
    const bench = (typeof window !== 'undefined' && window.__boisParkBench) || (typeof arSpots !== 'undefined' && arSpots[0]) || null;
    if (!bench) return;
    const it = ITEMS.find(q => q.dynamicPark);
    if (!it) return;
    const rx = Math.cos(bench.a), rz = -Math.sin(bench.a);
    const fx = Math.sin(bench.a), fz = Math.cos(bench.a);
    const cx = +(bench.x + rx * 2.05 - fx * 0.25).toFixed(2);
    const cz = +(bench.z + rz * 2.05 - fz * 0.25).toFixed(2);
    it.x = cx;
    it.z = cz;
  }
  syncDynamicParkCoord();

  // ---------- Estilos y DOM del aviso y visor de archivo ----------
  const loreStyle = document.createElement('style');
  loreStyle.textContent = `
#lorePrompt{position:fixed;left:50%;bottom:max(76px,calc(env(safe-area-inset-bottom) + 58px));transform:translate(-50%,6px);z-index:8;padding:7px 14px;background:rgba(12,17,21,.90);border:1px solid rgba(226,204,154,.36);color:#f3ebd8;font:12px/1.3 Georgia,serif;letter-spacing:.4px;pointer-events:auto;cursor:pointer;opacity:0;transition:opacity .22s ease,transform .22s ease}
#lorePrompt.on{opacity:1;transform:translate(-50%,0)}
#lorePrompt:not(.on){pointer-events:none}
body.cam-finder-active #lorePrompt{opacity:0!important;pointer-events:none!important}
#loreModal{position:fixed;inset:0;z-index:16;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,8,11,.84);touch-action:auto}
#loreModal.open{display:flex}
#loreCard{width:min(540px,95vw);max-height:min(84vh,720px);overflow:auto;background:#141b1e;border:1px solid rgba(225,212,178,.28);padding:24px 26px;color:#efe9da;box-shadow:0 20px 70px rgba(0,0,0,.62);touch-action:pan-y}
.loreTopRow{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
.loreTag{font:600 10.5px/1.2 ui-monospace,Consolas,monospace;letter-spacing:1.4px;text-transform:uppercase;color:#d6b87c}
.loreCloseBtn{padding:5px 10px;background:transparent;color:#c9c2b1;border:1px solid rgba(255,255,255,.22);font:11px system-ui,sans-serif;cursor:pointer}
.loreCloseBtn:hover{background:rgba(255,255,255,.08)}
#loreTitle{margin:0 0 4px;font:400 22px/1.25 Georgia,serif;color:#f5efe1}
#loreMeta{margin:0 0 16px;font:12px/1.4 system-ui,sans-serif;color:#9da7a1}
#loreBody{font:14.5px/1.72 Georgia,serif;color:#ded8c8;white-space:pre-line;border-top:1px solid rgba(255,255,255,.12);padding-top:14px}
.loreFootRow{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:12px;border-top:1px solid rgba(255,255,255,.10);font:11.5px system-ui,sans-serif;color:#9ca7a1}
.loreFootRow button{padding:6px 12px;background:rgba(255,255,255,.05);border:1px solid rgba(225,212,178,.28);color:#e9e1cf;font:11px system-ui,sans-serif;cursor:pointer}
.loreFootRow button:hover{background:rgba(255,255,255,.12)}
.loreArchiveGrid{display:grid;gap:8px;margin-top:10px}
.loreArchiveBtn{width:100%;text-align:left;padding:9px 11px;background:rgba(255,255,255,.035);border:1px solid rgba(225,212,178,.2);color:#eee6d4;font:12.5px/1.4 Georgia,serif;cursor:pointer;display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.loreArchiveBtn:hover{background:rgba(255,255,255,.09)}
.loreArchiveBtn small{font:11px system-ui,sans-serif;color:#9aa7a2;white-space:nowrap}
.loreArchivePending{padding:7px 10px;border:1px dashed rgba(255,255,255,.12);color:#8d9792;font:12px/1.45 system-ui,sans-serif}
@media(max-width:600px){#loreCard{padding:18px}}
`;
  document.head.appendChild(loreStyle);

  const lorePrompt = document.createElement('div');
  lorePrompt.id = 'lorePrompt';
  lorePrompt.setAttribute?.('aria-hidden', 'true');
  lorePrompt.textContent = 'E · examinar vestigio';
  document.body.appendChild(lorePrompt);

  const loreModal = document.createElement('div');
  loreModal.id = 'loreModal';
  loreModal.setAttribute?.('role', 'dialog');
  loreModal.setAttribute?.('aria-modal', 'true');
  loreModal.setAttribute?.('aria-hidden', 'true');
  loreModal.innerHTML =
    '<article id="loreCard">' +
    '<div class="loreTopRow"><span class="loreTag" id="loreTag">ARCHIVO BOIS</span><button type="button" class="loreCloseBtn" id="loreClose">CERRAR · ESC</button></div>' +
    '<h2 id="loreTitle"></h2>' +
    '<p id="loreMeta"></p>' +
    '<div id="loreBody"></div>' +
    '<div class="loreFootRow"><span id="loreCountFoot"></span><span><button type="button" id="loreOpenJournal">VER ARCHIVO EN GUÍA · J</button></span></div>' +
    '</article>';
  document.body.appendChild(loreModal);

  let modalOpen = false;
  let nearItem = null;
  let promptVisible = false;
  let promptText = '';
  let returnToJournalOnClose = false;
  let radioHintShown = false;

  if (typeof window !== 'undefined') window.__boisLoreModalOpen = () => modalOpen;

  function setPrompt(show, text) {
    if (show !== promptVisible) {
      promptVisible = show;
      lorePrompt.classList.toggle('on', show);
      lorePrompt.setAttribute?.('aria-hidden', show ? 'false' : 'true');
    }
    if (show && text && text !== promptText) {
      promptText = text;
      lorePrompt.textContent = text;
    }
  }

  function openLoreModal(item, fromJournal) {
    if (!item) return false;
    returnToJournalOnClose = !!fromJournal;
    const isNew = !foundSet.has(item.id);
    if (isNew) {
      foundSet.add(item.id);
      saveFound();
      if (typeof window.__boisMarkBackupDirty === 'function') window.__boisMarkBackupDirty();
      if (typeof auHit === 'function' && typeof AU !== 'undefined' && AU && AU.on) {
        auHit(660, 0.14, 0.045, 'sine');
      }
      refreshMarkerColors();
    }

    const tagEl = document.getElementById('loreTag');
    const titleEl = document.getElementById('loreTitle');
    const metaEl = document.getElementById('loreMeta');
    const bodyEl = document.getElementById('loreBody');
    const countEl = document.getElementById('loreCountFoot');

    if (tagEl) tagEl.textContent = 'ARCHIVO BOIS · REGISTRO ' + item.num + ' / ' + String(ITEMS.length).padStart(2, '0');
    if (titleEl) titleEl.textContent = item.title;
    if (metaEl) metaEl.textContent = item.zone + ' · ' + item.date + (isNew ? ' · Nuevo registro' : '');
    if (bodyEl) bodyEl.textContent = item.body;
    if (countEl) countEl.textContent = foundSet.size + ' de ' + ITEMS.length + ' fragmentos reunidos';

    modalOpen = true;
    setPrompt(false);
    window.__boisGuideOverlayOpen = true;
    if (document.pointerLockElement) {
      window.__boisGuideIgnoreNextUnlock = true;
      document.exitPointerLock?.();
    }
    loreModal.classList.add('open');
    loreModal.setAttribute?.('aria-hidden', 'false');
    return true;
  }

  function closeLoreModal(skipRelock) {
    if (!modalOpen) return;
    modalOpen = false;
    loreModal.classList.remove('open');
    loreModal.setAttribute?.('aria-hidden', 'true');
    const reopenJournal = returnToJournalOnClose;
    returnToJournalOnClose = false;

    if (reopenJournal && typeof bgOpen === 'function') {
      bgOpen('journal');
      return;
    }

    const otherOpen = typeof window.__boisIsOverlayOpen === 'function' ? !!window.__boisIsOverlayOpen() : false;
    window.__boisGuideOverlayOpen = otherOpen;
    if (!otherOpen && !skipRelock) {
      window.__boisRequestFrame?.();
      if (typeof S !== 'undefined' && S.on && !(typeof touch !== 'undefined' && touch)) {
        document.getElementById('c')?.requestPointerLock?.();
      }
    }
  }

  // ---------- Prop 3D ligero para la isla (#1–#9) y Poolrooms (#10) ----------
  const islandGroup = typeof THREE !== 'undefined' && THREE.Group ? new THREE.Group() : null;
  let poolGroup = null;
  let poolAttached = false;
  const markerById = new Map();
  const ownedGeos = [];
  const ownedMats = [];

  function trackGeo(g) { if (g) ownedGeos.push(g); return g; }
  function trackMat(m) { if (m) ownedMats.push(m); return m; }

  function buildMarkerProp(item, isPool) {
    if (typeof THREE === 'undefined' || !THREE.Group || !THREE.BoxGeometry || !THREE.MeshStandardMaterial) return null;
    const g = new THREE.Group();
    const isTouch = typeof touch !== 'undefined' && !!touch;
    const found = foundSet.has(item.id);

    const postMat = trackMat(new THREE.MeshStandardMaterial({
      color: isPool ? 0xcfdadd : 0x4d3724,
      roughness: isPool ? 0.35 : 0.88,
      metalness: isPool ? 0.65 : 0.06
    }));
    const boxMat = trackMat(new THREE.MeshStandardMaterial({
      color: isPool ? 0xe9eef0 : 0x7a5c3a,
      roughness: 0.72,
      metalness: 0.14
    }));
    const paperMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xf4ebd6,
      emissive: 0x3a2d18,
      emissiveIntensity: found ? 0.08 : 0.25,
      roughness: 0.9
    }));
    const sealMat = trackMat(new THREE.MeshStandardMaterial({
      color: found ? 0x6ea696 : 0xe3b868,
      emissive: found ? 0x26483f : 0xc78932,
      emissiveIntensity: found ? 0.35 : 0.95,
      roughness: 0.3
    }));

    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.92, 0.11)), postMat);
    post.position.y = 0.46;
    post.castShadow = !isTouch && !isPool;

    const desk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.07, 0.34)), boxMat);
    desk.position.set(0, 0.93, 0);
    desk.rotation.x = 0.24;
    desk.castShadow = !isTouch && !isPool;

    const page = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.025, 0.23)), paperMat);
    page.position.set(0, 0.972, 0);
    page.rotation.x = 0.24;

    const seal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.032, 0.065)), sealMat);
    seal.position.set(0.11, 0.985, 0.05);
    seal.rotation.x = 0.24;

    g.add(post, desk, page, seal);
    g.userData = { item, paperMat, sealMat };
    markerById.set(item.id, g);
    return g;
  }

  function refreshMarkerColors() {
    for (const [id, grp] of markerById.entries()) {
      const u = grp && grp.userData;
      if (!u) continue;
      const found = foundSet.has(id);
      if (u.paperMat) u.paperMat.emissiveIntensity = found ? 0.08 : 0.25;
      if (u.sealMat) {
        u.sealMat.color?.setHex?.(found ? 0x6ea696 : 0xe3b868);
        u.sealMat.emissive?.setHex?.(found ? 0x26483f : 0xc78932);
        u.sealMat.emissiveIntensity = found ? 0.35 : 0.95;
      }
    }
  }

  if (islandGroup && typeof scene !== 'undefined' && scene && typeof scene.add === 'function') {
    for (const it of ITEMS) {
      if (it.realm !== 'island') continue;
      const prop = buildMarkerProp(it, false);
      if (!prop) continue;
      const gy = typeof ground === 'function' ? ground(it.x, it.z, 300) : (typeof hAt === 'function' ? hAt(it.x, it.z) : 2);
      const y = Number.isFinite(gy) ? gy : 2;
      it.y = y;
      prop.position.set(it.x, y, it.z);
      prop.rotation.y = (ITEMS.indexOf(it) * 1.17) % (Math.PI * 2);
      prop.updateMatrixWorld?.(true);
      islandGroup.add(prop);
    }
    scene.add(islandGroup);
  }

  function ensurePoolPropAttached() {
    if (poolAttached) return;
    if (typeof PR === 'undefined' || !PR || !PR.scene || !PR.built) return;
    const poolItem = ITEMS.find(it => it.realm === 'poolrooms');
    if (!poolItem) return;
    const prop = buildMarkerProp(poolItem, true);
    if (!prop) { poolAttached = true; return; }
    poolGroup = new THREE.Group();
    prop.position.set(poolItem.x, poolItem.y, poolItem.z);
    prop.rotation.y = Math.PI;
    poolGroup.add(prop);
    PR.scene.add(poolGroup);
    poolAttached = true;
  }

  // ---------- Detección de cercanía + resonancia sutil en Frecuencia 29 ----------
  function findNearestItem() {
    if (typeof S === 'undefined' || !S || !S.on) return null;
    if (typeof CAR !== 'undefined' && CAR && CAR.on) return null;
    if (S.ladder || S.fly) return null;
    const inPool = typeof PR !== 'undefined' && PR && PR.on;
    let best = null, bestD2 = 12.25; // 3.5 m
    for (const it of ITEMS) {
      if (inPool ? it.realm !== 'poolrooms' : it.realm !== 'island') continue;
      const dx = S.x - it.x, dz = S.z - it.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > bestD2) continue;
      const iy = Number.isFinite(it.y) ? it.y : S.y;
      if (Math.abs(S.y - iy) > 2.8) continue;
      bestD2 = d2;
      best = it;
    }
    return best;
  }

  function loreTick() {
    if (typeof S === 'undefined' || !S || !S.on || modalOpen || window.__boisGuideOverlayOpen) {
      nearItem = null;
      setPrompt(false);
      return;
    }
    const inPool = typeof PR !== 'undefined' && PR && PR.on;
    if (inPool) ensurePoolPropAttached();
    if (islandGroup) islandGroup.visible = !inPool;

    if (!radioHintShown && typeof CAR !== 'undefined' && CAR && CAR.on && CAR.radio === 4 && !inPool) {
      const nt = (typeof PC !== 'undefined' && PC && PC.night) || 0;
      const nearTower = Math.hypot(S.x + 18, S.z + 20) < 75;
      const nearHangar = Math.hypot(S.x - 375, S.z - 372) < 85;
      if (nt > 0.4 && (nearTower || nearHangar)) {
        radioHintShown = true;
        typeof showMsg === 'function' && showMsg('◉ Frecuencia 29 · la señal vibra junto a esta estructura');
      }
    }

    const carNear = typeof CAR !== 'undefined' && CAR && CAR.near;
    if (carNear || (typeof CAR !== 'undefined' && CAR && CAR.on)) {
      nearItem = null;
      setPrompt(false);
      return;
    }

    const near = findNearestItem();
    nearItem = near;
    if (!near) {
      setPrompt(false);
      return;
    }
    const label = foundSet.has(near.id)
      ? ('E · releer registro ' + near.num)
      : ('E · examinar vestigio (' + near.zone + ')');
    setPrompt(true, label);
  }

  function loreInteract() {
    if (modalOpen) {
      closeLoreModal(false);
      return true;
    }
    const near = nearItem || findNearestItem();
    if (!near) return false;
    return openLoreModal(near, false);
  }

  function loreJournalHTML() {
    let cards = '';
    for (const it of ITEMS) {
      if (foundSet.has(it.id)) {
        cards += '<button type="button" class="loreArchiveBtn" data-lore="' + esc(it.id) + '">' +
          '<span><strong>' + esc(it.num) + '</strong> · ' + esc(it.title) + '</span>' +
          '<small>' + esc(it.zone) + '</small></button>';
      } else {
        cards += '<div class="loreArchivePending"><strong>' + esc(it.num) + '</strong> · Vestigio sin examinar — <em>' + esc(it.hint) + '</em></div>';
      }
    }
    return '<div class="bgBlock"><strong>Archivo de la isla (' + foundSet.size + ' / ' + ITEMS.length + ')</strong>' +
      '<p class="bgMuted">Fragmentos olvidados en los rincones de la isla y bajo el lago. Examina cualquier vestigio cercano con E para guardarlo aquí.</p>' +
      '<div class="loreArchiveGrid">' + cards + '</div></div>';
  }

  function loreOpenById(id, fromJournal) {
    const it = ITEMS.find(q => q.id === id);
    if (!it || !foundSet.has(it.id)) return false;
    const opened = openLoreModal(it, fromJournal);
    if (opened && fromJournal && typeof bgClose === 'function') {
      bgClose('journal');
    }
    return opened;
  }

  if (typeof window !== 'undefined') {
    window.__boisLoreTick = loreTick;
    window.__boisLoreInteract = loreInteract;
    window.__boisLoreJournalHTML = loreJournalHTML;
    window.__boisLoreOpenById = loreOpenById;
  }

  const onPromptClick = e => {
    e.stopPropagation();
    loreInteract();
  };
  const onCloseClick = () => closeLoreModal(false);
  const onModalBackdropClick = e => {
    if (e.target === loreModal) closeLoreModal(false);
  };
  const onOpenJournalClick = () => {
    returnToJournalOnClose = false;
    modalOpen = false;
    loreModal.classList.remove('open');
    loreModal.setAttribute?.('aria-hidden', 'true');
    if (typeof bgOpen === 'function') {
      bgOpen('journal');
    } else {
      window.__boisGuideOverlayOpen = typeof window.__boisIsOverlayOpen === 'function' ? !!window.__boisIsOverlayOpen() : false;
    }
  };
  const onDocKeydown = e => {
    if (!modalOpen || e.repeat) return;
    if (e.code === 'Escape' || e.code === 'KeyE') {
      e.preventDefault();
      e.stopImmediatePropagation?.();
      closeLoreModal(false);
    }
  };

  lorePrompt.addEventListener('click', onPromptClick);
  document.getElementById('loreClose')?.addEventListener('click', onCloseClick);
  document.getElementById('loreOpenJournal')?.addEventListener('click', onOpenJournalClick);
  loreModal.addEventListener('click', onModalBackdropClick);
  document.addEventListener('keydown', onDocKeydown, true);

  let disposed = false;
  window.__boisLoreDispose = function () {
    if (disposed) return;
    disposed = true;
    closeLoreModal(true);
    try {
      lorePrompt.removeEventListener?.('click', onPromptClick);
      document.getElementById('loreClose')?.removeEventListener?.('click', onCloseClick);
      document.getElementById('loreOpenJournal')?.removeEventListener?.('click', onOpenJournalClick);
      loreModal.removeEventListener?.('click', onModalBackdropClick);
      document.removeEventListener?.('keydown', onDocKeydown, true);
    } catch (_) {}
    if (islandGroup && islandGroup.parent) islandGroup.parent.remove(islandGroup);
    if (poolGroup && poolGroup.parent) poolGroup.parent.remove(poolGroup);
    for (const g of ownedGeos) try { g?.dispose?.(); } catch (_) {}
    for (const m of ownedMats) try { m?.dispose?.(); } catch (_) {}
    ownedGeos.length = 0;
    ownedMats.length = 0;
    markerById.clear();
    lorePrompt.remove?.();
    loreModal.remove?.();
    loreStyle.remove?.();
  };
  if (typeof window !== 'undefined' && typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(window.__boisLoreDispose);
  }
})();
