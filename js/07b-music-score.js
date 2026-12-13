/* BOIS.IO · 07b-music-score.js — Banda sonora real en MP3 de piano acústico adaptativo
   Reproduce pistas reales de piano grabadas en MP3 (`public/assets/music/*.mp3`) con fundido
   cruzado suave (dual-deck HTML5 Audio) según el tono feliz, nostálgico, tenso o triste de
   cada escena de la película y cada zona/hora de la isla. Cero osciladores Web Audio para música. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.BOIS_SCORE = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function canAutoInitAudioContext(opts) {
    if (opts && opts.fromGesture) return true;
    if (typeof navigator === 'undefined' || !navigator || !navigator.userActivation) return true;
    return !!navigator.userActivation.hasBeenActive;
  }

  /**
   * 9 composiciones reales de piano acústico en MP3 (+ quietud de menú)
   * mapeadas al arco emocional (momentos felices, nostálgicos, tensos, tristes y de paz).
   */
  const THEME_CATALOG = {
    menu_stillness: {
      id: 'menu_stillness',
      title: 'Brisa en el alba',
      mood: 'sereno',
      mp3: 'public/assets/music/brisa_en_el_alba.mp3',
      baseVolume: 0.34
    },
    dawn: {
      id: 'dawn',
      title: 'Alba en la orilla',
      mood: 'contemplativo',
      mp3: 'public/assets/music/la_orilla_dormida.mp3',
      baseVolume: 0.48
    },
    nostalgia: {
      id: 'nostalgia',
      title: 'Tardes de décimo',
      mood: 'feliz_nostalgico',
      mp3: 'public/assets/music/tardes_de_octubre.mp3',
      baseVolume: 0.50
    },
    tension: {
      id: 'tension',
      title: 'Dos horas en silencio',
      mood: 'ansioso_triste',
      mp3: 'public/assets/music/dos_horas_en_silencio.mp3',
      baseVolume: 0.46
    },
    poolrooms: {
      id: 'poolrooms',
      title: 'Eco de cerámica',
      mood: 'soledad_triste',
      mp3: 'public/assets/music/eco_de_ceramica.mp3',
      baseVolume: 0.48
    },
    towers: {
      id: 'towers',
      title: 'Dos ventanas bajo la lluvia',
      mood: 'melancolia_lluvia',
      mp3: 'public/assets/music/dos_ventanas_bajo_la_lluvia.mp3',
      baseVolume: 0.48
    },
    night_train: {
      id: 'night_train',
      title: 'Tren de medianoche',
      mood: 'nocturno',
      mp3: 'public/assets/music/tren_de_medianoche.mp3',
      baseVolume: 0.48
    },
    hope: {
      id: 'hope',
      title: 'Aprendiendo a vivir',
      mood: 'feliz_esperanza',
      mp3: 'public/assets/music/aprendiendo_a_vivir.mp3',
      baseVolume: 0.52
    },
    farewell: {
      id: 'farewell',
      title: 'Lo que queda en la banca',
      mood: 'despedida_paz',
      mp3: 'public/assets/music/lo_que_queda_en_la_banca.mp3',
      baseVolume: 0.50
    }
  };

  /**
   * Selección pura del tema de piano según el estado emocional de la película o la isla.
   */
  function selectScoreTheme(ctx) {
    if (!ctx || typeof ctx !== 'object') return 'dawn';
    if (ctx.silenced || ctx.sfx === 'silence' || ctx.theme === 'silence') return 'silence';
    if (ctx.filmOn) {
      if (ctx.theme && THEME_CATALOG[ctx.theme]) return ctx.theme;
      if (ctx.stage === 'habitacion') return 'dawn';
      if (ctx.stage === 'salon') return 'nostalgia';
      return 'dawn';
    }
    if (ctx.menuOpen) return 'menu_stillness';
    if (ctx.inPoolrooms) return 'poolrooms';
    if (ctx.inCh6) return 'towers';
    if (ctx.nightTrainNear) return 'night_train';
    if (ctx.nearPark) return 'nostalgia';
    if (ctx.rainbowActive) return 'hope';
    if (ctx.rain >= 0.52) return 'towers';
    if (ctx.night >= 0.62) return 'night_train';
    if (ctx.sunset >= 0.42) return 'farewell';
    return 'dawn';
  }

  const CROSSFADE_SEC = 2.0;
  const SILENCE_FADE_SEC = 0.65;
  const FREE_ROAM_DWELL_SEC = 4.0;

  // Transiciones suaves pero contenidas (1.5–2.2s) para que dos pianos solistas
  // no se superpongan ni choquen armónicamente durante varios segundos.
  const CROSSFADE_BY_THEME = Object.freeze({
    menu_stillness: 2.1,
    dawn: 2.0,
    nostalgia: 1.8,
    tension: 1.5,
    poolrooms: 2.2,
    towers: 2.0,
    night_train: 2.0,
    hope: 1.9,
    farewell: 2.2
  });

  function getCrossfadeDuration(themeId) {
    const d = CROSSFADE_BY_THEME[themeId];
    return Number.isFinite(d) && d > 0 ? d : CROSSFADE_SEC;
  }

  /**
   * Curva de potencia constante (Hermite S-curve + seno/coseno):
   * garantiza sin^2 + cos^2 === 1 en el cruce y pendiente 0 al inicio y final.
   */
  function crossfadeCurve(p) {
    const x = Math.max(0, Math.min(1, Number(p) || 0));
    const s = x * x * (3 - 2 * x);
    return Math.sin(s * Math.PI * 0.5);
  }

  function advanceDeckFade(cur, goal, dt, durationSec) {
    const c = Math.max(0, Math.min(1, Number(cur) || 0));
    const g = Math.max(0, Math.min(1, Number(goal) || 0));
    const step = Math.max(0, Number(dt) || 0) / Math.max(0.05, Number(durationSec) || CROSSFADE_SEC);
    return c < g ? Math.min(g, c + step) : Math.max(g, c - step);
  }

  /**
   * Ajusta suavemente el nivel de música durante una pantalla de transición entre escenas:
   * - Si cambia de canción ('out'), lleva la pista saliente a reposo antes del nuevo tema.
   * - Si conserva el mismo tema ('out'), respira bajando suavemente y retoma en 'in'.
   */
  function computeTransitionDuckFactor(baseDuck, transitionPhase, sameTheme) {
    const b = Math.max(0, Number(baseDuck) || 0);
    if (!transitionPhase || b <= 0) return b;
    if (transitionPhase === 'out') {
      return sameTheme ? Math.min(b, 0.55) : 0;
    }
    return b;
  }

  /**
   * Calcula la atenuación limpia según pausa, silencio dramático, radio, agua o transición.
   */
  function computeDuckFactor(st) {
    if (!st || !st.musicOn || !st.audioOn || st.hidden) return 0;
    if (st.paused || st.silenced) return 0;
    if (st.carRadioPlaying) return 0;
    let base = 1.0;
    if (st.underwater) base = 0.42;
    else if (st.themeId === 'menu_stillness') base = 0.65;
    if (typeof st.sfxDuck === 'number' && Number.isFinite(st.sfxDuck)) {
      base *= Math.max(0, Math.min(1, st.sfxDuck));
    }
    if (typeof st.storyDuck === 'number' && Number.isFinite(st.storyDuck)) {
      base *= Math.max(0, Math.min(1, st.storyDuck));
    }
    return computeTransitionDuckFactor(base, st.transitionPhase, st.transitionSameTheme);
  }

  const M = {
    on: true,
    themeId: 'menu_stillness',
    manualSilenced: false,
    filmContext: null,
    sfxDuck: 1,
    sfxDuckUntilMs: 0,
    iv: 0,
    unlocked: false,
    allowAutoplayAudio: false,
    decks: [null, null, null],
    activeDeck: 0,
    deckSrc: ['', '', ''],
    deckBase: [0.48, 0.48, 0.48],
    deckFade: [0, 0, 0],
    deckWait: [0, 0, 0],
    deckVol: [0, 0, 0],
    duckEnv: null,
    lastTickMs: 0,
    themeAgeSec: 99,
    wasFilmOn: false,
    unsubs: []
  };

  function getMasterVol() {
    try {
      if (typeof boisVolGain === 'function') return Math.max(0, Math.min(1, boisVolGain()));
    } catch (_) {}
    return 1;
  }

  function createDeckAudio(src) {
    if (typeof Audio !== 'function') return null;
    try {
      const a = new Audio(window.__boisAssetUrl?window.__boisAssetUrl(src):src);
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0;
      return a;
    } catch (_) {
      return null;
    }
  }

  function pickCrossfadeSlot() {
    // 1) Usar primero slots aún sin inicializar en [0, 1] para mantener 2 decks en uso normal
    for (let i = 0; i < 2; i++) {
      if (!M.decks[i]) return i;
    }
    // 2) Reutilizar deck inactivo ya detenido/silenciado en [0, 1]
    for (let i = 0; i < 2; i++) {
      if (i !== M.activeDeck && (M.decks[i].paused || M.deckFade[i] <= 0.01)) return i;
    }
    // 3) Si se cambia rápido mientras ambos decks están cruzándose, usar 3er slot auxiliar
    if (!M.decks[2] || (2 !== M.activeDeck && (M.decks[2].paused || M.deckFade[2] <= 0.01))) return 2;
    // 4) Respaldo: elegir el inactivo con menor volumen de fundido
    let quietest = -1;
    let minFade = 2;
    for (let i = 0; i < M.decks.length; i++) {
      if (i !== M.activeDeck && M.deckFade[i] < minFade) {
        minFade = M.deckFade[i];
        quietest = i;
      }
    }
    return quietest >= 0 ? quietest : 0;
  }

  function ensureDeckForTheme(src, baseVolume) {
    // Si esta pieza ya está cargada o aún desvaneciéndose en un deck, retomarla suavemente sin reiniciar
    for (let i = 0; i < M.decks.length; i++) {
      if (M.decks[i] && M.deckSrc[i] === src) {
        M.activeDeck = i;
        M.deckBase[i] = baseVolume;
        M.deckWait[i] = 0;
        return M.decks[i];
      }
    }
    const nextIdx = pickCrossfadeSlot();
    if (M.decks[nextIdx]) {
      try {
        M.decks[nextIdx].pause();
        M.decks[nextIdx].src = window.__boisAssetUrl?window.__boisAssetUrl(src):src;
        M.decks[nextIdx].currentTime = 0;
        M.decks[nextIdx].volume = 0;
      } catch (_) {}
    } else {
      M.decks[nextIdx] = createDeckAudio(src);
    }
    M.deckSrc[nextIdx] = src;
    M.deckBase[nextIdx] = baseVolume;
    M.deckFade[nextIdx] = 0;
    M.deckWait[nextIdx] = 0;
    M.deckVol[nextIdx] = 0;
    M.activeDeck = nextIdx;
    return M.decks[nextIdx];
  }

  function gatherRuntimeContext() {
    if (M.filmContext && M.filmContext.filmOn) return M.filmContext;
    const player = typeof S === 'object' && S !== null ? S : null;
    const menuEl = typeof document !== 'undefined' ? document.getElementById('ov') : null;
    const menuOpen = !!(menuEl && menuEl.style.display !== 'none' && !(player && player.on));
    const inPoolrooms = !!(typeof PR !== 'undefined' && PR && PR.on);
    const pc = typeof PC !== 'undefined' && PC ? PC : { night: 0, sunset: 0 };
    const wx = typeof WX !== 'undefined' && WX && WX.st ? WX.st : { rain: 0 };

    let nearPark = false;
    try {
      const bench = typeof window !== 'undefined' ? (window.__boisParkBench || (typeof arSpots !== 'undefined' && arSpots[0]) || null) : null;
      if (player && bench) {
        const dPark = Math.hypot(player.x - bench.x, player.z - bench.z);
        nearPark = dPark < (M.themeId === 'nostalgia' ? 68 : 48);
      }
    } catch (_) {}

    let nightTrainNear = false;
    try {
      if (typeof window !== 'undefined' && typeof window.__boisTrenInfo === 'function') {
        const ti = window.__boisTrenInfo();
        if (ti && (ti.active || ti.mode === 'run') && ti.loco && player) {
          const dTrain = Math.hypot(player.x - ti.loco.x, player.z - ti.loco.z);
          nightTrainNear = dTrain < (M.themeId === 'night_train' ? 116 : 88);
        }
      }
    } catch (_) {}

    const carObj = typeof CAR !== 'undefined' ? CAR : null;
    const carRadioAudible = (typeof window !== 'undefined' && typeof window.__boisCarRadioAudible === 'function')
      ? !!window.__boisCarRadioAudible()
      : !!(carObj && carObj.on && carObj.radio > 0);
    const paused = !!(typeof window !== 'undefined' && window.__boisGuideOverlayOpen);

    const todVal = typeof tod === 'number' ? tod : -1;
    const rawSunset = Number.isFinite(pc.sunset)
      ? pc.sunset
      : ((pc.dusk || 0) * (todVal === 1 ? 1 : (todVal === 3 ? 0 : ((pc.night || 0) < 0.2 ? 0.85 : 0))));

    return {
      filmOn: false,
      menuOpen,
      inPoolrooms,
      inCh6: false,
      nearPark,
      nightTrainNear,
      rainbowActive: !!(typeof window !== 'undefined' && window.__boisRainbowOn),
      rain: wx.rain || 0,
      night: pc.night || 0,
      sunset: rawSunset,
      silenced: M.manualSilenced,
      paused,
      carRadioPlaying: !!(carObj && carObj.on && carObj.radio > 0) || carRadioAudible,
      underwater: typeof uw !== 'undefined' ? !!uw : false
    };
  }

  function resolveFreeRoamTiming(ctx, candidate) {
    if (!ctx || ctx.filmOn || candidate === 'silence') return candidate;
    if (ctx.menuOpen || ctx.inPoolrooms || ctx.inCh6) return candidate;
    if (candidate === M.themeId) return candidate;

    // Histéresis atmosférica para que clima/hora no reboten en el umbral
    if (M.themeId === 'towers' && ctx.rain >= 0.25) return 'towers';
    if (M.themeId === 'night_train' && ctx.night >= 0.40) return 'night_train';
    if (M.themeId === 'farewell' && ctx.sunset >= 0.22) return 'farewell';

    // Si acaba de entrar una pista ambiental en paseo libre o sigue un crossfade activo, esperar a que asiente
    const isHardContext = M.themeId === 'menu_stillness' || M.themeId === 'poolrooms' || M.themeId === 'towers';
    const hasCrossfading = M.decks.some((d, i) => i !== M.activeDeck && d && !d.paused && M.deckFade[i] > 0.02);
    if (!isHardContext && (M.themeAgeSec < FREE_ROAM_DWELL_SEC || hasCrossfading)) {
      return M.themeId;
    }
    return candidate;
  }

  function setTheme(nextId) {
    if (nextId === 'silence') return;
    if (!THEME_CATALOG[nextId]) nextId = 'dawn';
    if (nextId !== M.themeId) {
      M.themeId = nextId;
      M.themeAgeSec = 0;
    }
  }

  function scheduleLoop() {
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const dt = M.lastTickMs ? Math.min(0.08, Math.max(0.016, (now - M.lastTickMs) * 0.001)) : 0.04;
    M.lastTickMs = now;
    M.themeAgeSec += dt;

    const ctx = gatherRuntimeContext();
    let desired = selectScoreTheme(ctx);
    if (!ctx.filmOn && M.wasFilmOn) {
      M.themeAgeSec = FREE_ROAM_DWELL_SEC + 1;
    }
    M.wasFilmOn = !!ctx.filmOn;
    if (!ctx.filmOn) {
      desired = resolveFreeRoamTiming(ctx, desired);
    }

    if (M.sfxDuckUntilMs && now >= M.sfxDuckUntilMs) {
      M.sfxDuck = 1;
      M.sfxDuckUntilMs = 0;
    }
    const activeSfxDuck = (M.sfxDuckUntilMs && now < M.sfxDuckUntilMs) ? M.sfxDuck : 1;

    const duck = computeDuckFactor({
      musicOn: M.on,
      audioOn: typeof AU !== 'undefined' ? !!AU.on : true,
      hidden: typeof document !== 'undefined' ? !!document.hidden : false,
      paused: !!ctx.paused,
      silenced: desired === 'silence' || !!M.manualSilenced,
      carRadioPlaying: !!ctx.carRadioPlaying,
      underwater: !!ctx.underwater,
      themeId: desired,
      sfxDuck: activeSfxDuck,
      storyDuck: typeof ctx.duckMusic === 'number' ? ctx.duckMusic : 1,
      transitionPhase: ctx.transitionPhase || null,
      transitionSameTheme: !!ctx.transitionSameTheme
    });

    if (typeof window !== 'undefined' && typeof window.__boisStopCarRadio === 'function') {
      const playerOn = typeof S === 'object' && S !== null && !!S.on;
      if (!ctx.carRadioPlaying || !playerOn || ctx.paused || (typeof document !== 'undefined' && document.hidden)) {
        window.__boisStopCarRadio();
      }
    }

    if (desired !== 'silence') {
      setTheme(desired);
    }

    if (M.duckEnv === null) M.duckEnv = duck;
    let envDur = duck < M.duckEnv ? (duck === 0 ? SILENCE_FADE_SEC : 0.75) : 0.95;
    if (ctx.transitionPhase === 'out') {
      envDur = ctx.transitionSameTheme ? 0.52 : 0.72;
    } else if (ctx.transitionPhase === 'in') {
      envDur = ctx.transitionSameTheme ? 0.85 : 1.15;
    }
    M.duckEnv = advanceDeckFade(M.duckEnv, duck, dt, envDur);

    const theme = THEME_CATALOG[M.themeId] || THEME_CATALOG.dawn;
    const masterVol = getMasterVol();
    const wantPlay = duck > 0.002 && M.unlocked;

    let incomingReady = true;
    if (wantPlay && typeof Audio === 'function') {
      const prevActive = M.activeDeck;
      const activeAudio = ensureDeckForTheme(theme.mp3, theme.baseVolume);
      const cleanBridgeHandoff = M.activeDeck !== prevActive && (M.duckEnv <= 0.002 || (ctx.transitionPhase === 'in' && M.duckEnv <= 0.08));
      if (cleanBridgeHandoff) {
        // Si estábamos en silencio total (pausa, radio, silencio dramático o puente entre escenas),
        // limpiar cualquier resto previo antes de entrar con el nuevo tema.
        for (let i = 0; i < M.decks.length; i++) {
          if (i !== M.activeDeck) {
            M.deckFade[i] = 0;
            M.deckVol[i] = 0;
            if (M.decks[i] && !M.decks[i].paused) {
              try { M.decks[i].pause(); M.decks[i].volume = 0; } catch (_) {}
            }
          }
        }
      }
      if (activeAudio) {
        if (activeAudio.paused && (M.allowAutoplayAudio || canAutoInitAudioContext())) {
          try {
            const p = activeAudio.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch (_) {}
        }
        // Esperar brevemente si el nuevo MP3 apenas está cargando para no dejar vacío entre piezas
        if (typeof activeAudio.readyState === 'number' && activeAudio.readyState < 2 && M.deckWait[M.activeDeck] < 0.85) {
          M.deckWait[M.activeDeck] += dt;
          incomingReady = false;
        }
      }
    }

    const fadeDur = getCrossfadeDuration(M.themeId);
    // Contar decks salientes aún audibles para acelerar secundarios si se salta rápido
    let outgoingAudibleCount = 0;
    for (let i = 0; i < M.decks.length; i++) {
      if (i !== M.activeDeck && M.decks[i] && !M.decks[i].paused && M.deckFade[i] > 0.01) {
        outgoingAudibleCount++;
      }
    }

    // Crossfade limpio y sin apilamiento de 3 pistas
    for (let i = 0; i < M.decks.length; i++) {
      const a = M.decks[i];
      if (!a) continue;
      if (i === M.activeDeck) {
        if (wantPlay && incomingReady) {
          M.deckFade[i] = advanceDeckFade(M.deckFade[i], 1, dt, fadeDur);
        }
      } else {
        // Los decks salientes siguen bajando hacia 0 salvo mientras la nueva pista aún carga;
        // si hay >1 pista saliente a la vez, la más débil se limpia rápido (0.45s) para no superponerse.
        if (!wantPlay || incomingReady) {
          const outDur = outgoingAudibleCount > 1 && M.deckFade[i] < 0.65 ? 0.45 : fadeDur / 1.25;
          M.deckFade[i] = advanceDeckFade(M.deckFade[i], 0, dt, outDur);
        }
      }
      const env = crossfadeCurve(M.deckFade[i]);
      const vol = Math.max(0, Math.min(1, env * (M.deckBase[i] || theme.baseVolume) * M.duckEnv * masterVol));
      M.deckVol[i] = vol;
      try {
        a.volume = vol;
        const fadedOutDeck = i !== M.activeDeck && M.deckFade[i] <= 0.001 && vol <= 0.001;
        const silencedAll = duck <= 0.001 && M.duckEnv <= 0.001 && vol <= 0.001;
        if (silencedAll && i !== M.activeDeck) {
          M.deckFade[i] = 0;
          M.deckVol[i] = 0;
        }
        if ((fadedOutDeck || silencedAll) && !a.paused) {
          a.pause();
        }
      } catch (_) {}
    }
  }

  function unlockAndStart(opts) {
    M.unlocked = true;
    const canAudio = canAutoInitAudioContext(opts);
    if (canAudio) M.allowAutoplayAudio = true;
    try {
      if (canAudio) {
        if (typeof auInit === 'function') auInit();
        if (typeof AU !== 'undefined' && AU && AU.ctx && AU.ctx.state === 'suspended') {
          AU.ctx.resume().catch(() => {});
        }
      }
      if (!M.iv && typeof setInterval === 'function') {
        M.iv = setInterval(scheduleLoop, 40);
      }
      scheduleLoop();
    } catch (_) {}
  }

  if (typeof document !== 'undefined' && typeof addEventListener === 'function') {
    const onGesture = () => {
      const cur = M.decks[M.activeDeck];
      const needsWebAudio = typeof AU !== 'undefined' && AU && (!AU.ctx || AU.ctx.state === 'suspended');
      if (M.unlocked && M.allowAutoplayAudio && M.iv && cur && !cur.paused && !needsWebAudio) return;
      unlockAndStart({ fromGesture: true });
    };
    addEventListener('pointerdown', onGesture, { passive: true });
    addEventListener('keydown', onGesture, { passive: true });
    M.unsubs.push(() => {
      try { removeEventListener('pointerdown', onGesture); } catch (_) {}
      try { removeEventListener('keydown', onGesture); } catch (_) {}
    });

    const onKey = (e) => {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.code === 'KeyK' && !e.repeat) {
        setEnabled(!M.on);
        if (typeof window !== 'undefined' && typeof window.__saveBoisCfg === 'function') window.__saveBoisCfg();
        if (typeof showMsg === 'function') showMsg(M.on ? 'Música de fondo activada' : 'Música de fondo silenciada');
      }
    };
    addEventListener('keydown', onKey);
    M.unsubs.push(() => { try { removeEventListener('keydown', onKey); } catch (_) {} });
  }

  if (typeof window !== 'undefined') {
    window.__boisVolHooks = window.__boisVolHooks || [];
    const onVolChange = () => scheduleLoop();
    window.__boisVolHooks.push(onVolChange);
    M.unsubs.push(() => {
      if (Array.isArray(window.__boisVolHooks)) {
        window.__boisVolHooks = window.__boisVolHooks.filter((fn) => fn !== onVolChange);
      }
    });
  }

  function syncFilm(ctx) {
    M.filmContext = ctx ? Object.assign({ filmOn: true }, ctx) : null;
    M.manualSilenced = !!(ctx && (ctx.silenced || ctx.sfx === 'silence'));
    if (!ctx) {
      M.sfxDuck = 1;
      M.sfxDuckUntilMs = 0;
    }
    if (ctx && ctx.filmOn) unlockAndStart();
    else scheduleLoop();
  }

  function setSfxDuck(factor, durationMs) {
    const f = typeof factor === 'number' && Number.isFinite(factor) ? Math.max(0, Math.min(1, factor)) : 1;
    const ms = typeof durationMs === 'number' && Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
    if (f >= 0.999 || ms <= 0) {
      M.sfxDuck = 1;
      M.sfxDuckUntilMs = 0;
    } else {
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
      M.sfxDuck = f;
      M.sfxDuckUntilMs = now + ms;
    }
    scheduleLoop();
  }

  function setSilenced(silenced) {
    M.manualSilenced = !!silenced;
    scheduleLoop();
  }

  function setEnabled(enabled) {
    M.on = !!enabled;
    if (typeof window !== 'undefined' && typeof window.__boisSyncScoreUI === 'function') {
      try { window.__boisSyncScoreUI(); } catch (_) {}
    }
    scheduleLoop();
  }

  function tick() {
    if (!M.iv && typeof setInterval === 'function' && M.unlocked) {
      M.iv = setInterval(scheduleLoop, 40);
    }
    scheduleLoop();
  }

  function dispose() {
    if (M.iv && typeof clearInterval === 'function') {
      clearInterval(M.iv);
      M.iv = 0;
    }
    while (M.unsubs.length) {
      try { M.unsubs.pop()(); } catch (_) {}
    }
    for (let i = 0; i < M.decks.length; i++) {
      if (M.decks[i]) {
        try {
          M.decks[i].pause();
          M.decks[i].removeAttribute?.('src');
          M.decks[i].load?.();
        } catch (_) {}
        M.decks[i] = null;
      }
      M.deckSrc[i] = '';
      M.deckBase[i] = 0.48;
      M.deckFade[i] = 0;
      M.deckWait[i] = 0;
      M.deckVol[i] = 0;
    }
    M.duckEnv = null;
    M.filmContext = null;
    M.sfxDuck = 1;
    M.sfxDuckUntilMs = 0;
  }

  if (typeof window !== 'undefined' && typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(dispose);
  }

  return {
    THEME_CATALOG,
    CROSSFADE_SEC,
    CROSSFADE_BY_THEME,
    getCrossfadeDuration,
    midiToFreq,
    canAutoInitAudioContext,
    selectScoreTheme,
    computeTransitionDuckFactor,
    computeDuckFactor,
    crossfadeCurve,
    advanceDeckFade,
    get on() { return M.on; },
    set on(v) { setEnabled(v); },
    get themeId() { return M.themeId; },
    getState: () => {
      const a = M.decks[M.activeDeck];
      const theme = THEME_CATALOG[M.themeId] || THEME_CATALOG.dawn;
      const activeCount = M.decks.filter((d, i) => d && !d.paused && (M.deckFade[i] > 0.005 || M.deckVol[i] > 0.0005)).length;
      const isPlaying = M.decks.some((d, i) => d && !d.paused && ((M.deckVol[i] || 0) > 0.0001 || (i === M.activeDeck && M.deckFade[i] > 0)));
      return {
        on: M.on,
        themeId: M.themeId,
        title: theme.title || '',
        mood: theme.mood || '',
        mp3: theme.mp3 || '',
        silenced: M.manualSilenced,
        sfxDuck: M.sfxDuck,
        transitionPhase: (M.filmContext && M.filmContext.transitionPhase) || null,
        hasAudioGraph: !!a,
        playing: isPlaying,
        crossfading: activeCount > 1,
        activeDeck: M.activeDeck,
        activeFade: Number((M.deckFade[M.activeDeck] || 0).toFixed(4)),
        deckVolumes: M.decks.map((d, i) => (d && !d.paused ? Number((M.deckVol[i] || 0).toFixed(4)) : 0))
      };
    },
    syncFilm,
    setSfxDuck,
    setSilenced,
    setEnabled,
    unlockAndStart,
    tick,
    dispose
  };
});
