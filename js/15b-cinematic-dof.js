/* BOIS.IO · 15b-cinematic-dof.js — Profundidad de campo (Depth of Field) cinematográfica suave
   Se activa con transición exponencial al acercar la vista o en encuadres cercanos,
   manteniendo al sujeto en cuadro nítido con bokeh óptico sin halos. */
(function (root, factory) {
  const api = factory(typeof THREE !== 'undefined' ? THREE : null);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.BOIS_DOF = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (T) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function linearizeDepth(depthSample, near, far) {
    const n = near > 0 ? near : 0.1;
    const f = far > n ? far : 2600;
    if (depthSample >= 0.99999) return f;
    const ndcZ = clamp(depthSample, 0, 1) * 2 - 1;
    const denom = f + n - ndcZ * (f - n);
    return denom > 1e-6 ? (2 * n * f) / denom : f;
  }

  /**
   * Calcula el Círculo de Confusión (CoC) con signo [-1, 1]:
   * - Zona muerta nítida alrededor de focusDistM para mantener al personaje 100% enfocado.
   * - Transición suave hacia bokeh en primer plano (< 0) y fondo (> 0).
   */
  function computeCircleOfConfusion(depthM, focusDistM, focusRangeM, strength) {
    const d = Math.max(0.05, Number(depthM) || 0.05);
    const f = Math.max(0.5, Number(focusDistM) || 4.0);
    const halfRange = Math.max(0.45, Number(focusRangeM) || 1.6);
    const str = clamp(Number(strength) || 0, 0, 1);
    if (str <= 0.001) return 0;

    const delta = d - f;
    const absDelta = Math.abs(delta);
    const dead = delta < 0 ? halfRange * 0.65 : halfRange;
    if (absDelta <= dead) return 0;

    const excess = absDelta - dead;
    const norm = delta < 0
      ? excess / Math.max(0.45, f * 0.55)
      : excess / Math.max(2.0, f * 1.15 + 2.2);
    const signed = Math.sign(delta) * clamp(norm / (1 + norm * 0.45), 0, 1);
    return signed * str;
  }

  function dist3(a, b) {
    if (!a || !b) return 0;
    return Math.hypot((a.x || 0) - (b.x || 0), (a.y || 0) - (b.y || 0), (a.z || 0) - (b.z || 0));
  }

  function isInFrontOfCam(camPos, camForward, targetPos, minDot) {
    if (!camPos || !camForward || !targetPos) return false;
    const dx = (targetPos.x || 0) - (camPos.x || 0);
    const dy = (targetPos.y || 0) - (camPos.y || 0);
    const dz = (targetPos.z || 0) - (camPos.z || 0);
    const d = Math.hypot(dx, dy, dz);
    if (d < 0.25) return false;
    const dot = (dx * (camForward.x || 0) + dy * (camForward.y || 0) + dz * (camForward.z || 0)) / d;
    return dot >= (minDot != null ? minDot : 0.62);
  }

  function isPortraitShot(shotId) {
    if (!shotId || typeof shotId !== 'string') return false;
    return /katherin|two_shot|choice|puppy|swanbox|bench_book|golondrinas|valeria|camera|notebook|desk|kat_reply|mirror|locker|phone|steven|footprints|steering|laptop|icfes_board|pool_sky|pool_silence|sanctuary|tall_window|suecos|prof_note|headlights/i.test(shotId);
  }

  function isWideVistaShot(shotId) {
    if (!shotId || typeof shotId !== 'string') return false;
    return /horizon|wide|lake_view|bridge_sea|train_fade|alone|lago_orilla_amplio/i.test(shotId);
  }

  function shouldUseDofPass(ctx) {
    if (!ctx || ctx.enabled === false) return false;
    if (ctx.wakeLock || ctx.hidden || ctx.guideOpen) return false;
    if (!ctx.filmOn && !ctx.cinOn) return false;
    if (ctx.forceDof) return true;
    if (ctx.filmOn && (ctx.filmEnded || ctx.filmStage === 'blackout')) return false;
    if (ctx.softwareGl) return false;
    if (typeof ctx.qi === 'number' && ctx.qi <= 0) return false;
    return true;
  }

  function computeDofRenderScale(ctx) {
    if (!shouldUseDofPass(ctx)) return 0;
    if (ctx && typeof ctx.qi === 'number' && ctx.qi === 1) return 0.78;
    return 1.0;
  }

  /**
   * Determina si el DoF cinematográfico debe estar activo y a qué distancia/apertura enfocar.
   */
  function resolveDofTarget(ctx) {
    const out = {
      eligible: false,
      focusDist: 4.5,
      focusRange: 1.8,
      strength: 0.78,
      source: 'none'
    };
    if (!ctx || ctx.enabled === false) return out;
    if (ctx.wakeLock || ctx.hidden || ctx.guideOpen) return out;

    const camPos = ctx.camPos;
    const filmOn = !!ctx.filmOn;
    const cinOn = !!ctx.cinOn;
    if (!filmOn && !cinOn) return out;
    if (filmOn && (ctx.filmEnded || ctx.filmStage === 'blackout') && !ctx.forceDof) return out;

    out.eligible = true;

    if (ctx.dofTargetOverride && camPos) {
      const shotId = String(ctx.filmShotId || '');
      const isClosePage = /notebook|katherin_note|desk_receive/i.test(shotId);
      const isLagoWide = shotId === 'lago_orilla_amplio';
      const isLagoWater = shotId === 'lago_reflejo_cielo' || shotId === 'lago_agua_a_pantalla';
      const isLagoEpigrafe = shotId === 'lago_sentado_epigrafe';
      const minD = isClosePage ? 0.35 : 0.7;
      const d = clamp(dist3(camPos, ctx.dofTargetOverride), minD, 90);
      out.focusDist = d;
      if (isLagoWide) {
        out.focusRange = clamp(d * 0.68, 4.5, 22.0);
        out.strength = 0.28;
      } else if (isLagoWater) {
        out.focusRange = clamp(d * 0.48, 2.2, 10.5);
        out.strength = 0.48;
      } else if (isLagoEpigrafe) {
        out.focusRange = clamp(d * 0.42, 1.4, 5.5);
        out.strength = 0.72;
      } else {
        out.focusRange = isClosePage ? clamp(d * 0.48, 0.75, 4.0) : clamp(d * 0.36, 0.9, 6.0);
        out.strength = isClosePage ? 0.64 : (shotId === 'salon_julian_gaze' ? 0.80 : 0.84);
      }
      out.source = 'override';
      return out;
    }

    if (filmOn) {
      const shotId = String(ctx.filmShotId || '');
      let d = 6.0;
      if (ctx.katherinVisible && ctx.katherinPos && camPos && (!ctx.filmStage || ctx.filmStage === 'park') && /katherin|two_shot|choice|swanbox/i.test(shotId)) {
        d = clamp(dist3(camPos, ctx.katherinPos), 0.9, 65);
        out.source = 'film_katherin';
      } else if (ctx.puppyVisible && ctx.puppyPos && camPos && shotId === 'park_puppy') {
        d = clamp(dist3(camPos, ctx.puppyPos), 0.85, 24);
        out.source = 'film_puppy';
      } else if (ctx.filmLook && camPos) {
        d = clamp(dist3(camPos, ctx.filmLook), 0.85, 160);
        out.source = 'film_look';
      }
      out.focusDist = d;
      if (isPortraitShot(shotId)) {
        out.focusRange = clamp(d * 0.34, 0.85, 4.2);
        out.strength = d <= 10 ? 0.88 : (d <= 22 ? 0.70 : 0.45);
      } else if (isWideVistaShot(shotId) || d > 24) {
        out.focusRange = clamp(d * 0.55, 3.2, 26);
        out.strength = d > 40 ? 0.24 : 0.36;
      } else {
        out.focusRange = clamp(d * 0.42, 1.2, 7.5);
        out.strength = 0.68;
      }
      return out;
    }

    // Modo enfoque de objetivo en mundo abierto
    if (ctx.cinTarget && camPos) {
      const d = clamp(dist3(camPos, ctx.cinTarget), 0.75, 45);
      out.focusDist = d;
      out.focusRange = clamp(d * 0.36, 0.9, 4.8);
      out.strength = d <= 14 ? 0.86 : 0.62;
      out.source = 'cin_target';
      return out;
    }

    if (ctx.katherinVisible && ctx.katherinPos && camPos && isInFrontOfCam(camPos, ctx.camForward, ctx.katherinPos, 0.58)) {
      const d = dist3(camPos, ctx.katherinPos);
      if (d <= 28) {
        out.focusDist = clamp(d, 0.85, 28);
        out.focusRange = clamp(out.focusDist * 0.36, 0.9, 4.5);
        out.strength = 0.84;
        out.source = 'dialogue_katherin';
        return out;
      }
    }

    if (ctx.puppyVisible && ctx.puppyPos && camPos && isInFrontOfCam(camPos, ctx.camForward, ctx.puppyPos, 0.62)) {
      const d = dist3(camPos, ctx.puppyPos);
      if (d <= 12) {
        out.focusDist = clamp(d, 0.7, 12);
        out.focusRange = clamp(out.focusDist * 0.34, 0.7, 3.0);
        out.strength = 0.80;
        out.source = 'dialogue_puppy';
        return out;
      }
    }

    out.focusDist = 5.5;
    out.focusRange = 2.6;
    out.strength = 0.52;
    out.source = 'cin_fallback';
    return out;
  }

  function stepDofState(st, target, dt) {
    const stepDt = clamp(Number(dt) || 0.016, 0.001, 0.05);
    const goalAmt = target && target.eligible ? 1 : 0;
    const prevAmt = clamp(Number(st.amount) || 0, 0, 1);
    const kAmt = 1 - Math.exp(-(goalAmt > prevAmt ? 4.8 : 6.2) * stepDt);
    let nextAmt = prevAmt + (goalAmt - prevAmt) * kAmt;
    if (goalAmt === 0 && nextAmt < 0.003) nextAmt = 0;
    if (goalAmt === 1 && nextAmt > 0.997) nextAmt = 1;

    const kFocus = prevAmt < 0.02 && goalAmt > 0
      ? 1
      : 1 - Math.exp(-5.4 * stepDt);

    const tgtDist = target && Number.isFinite(target.focusDist) ? target.focusDist : st.focusDist;
    const tgtRange = target && Number.isFinite(target.focusRange) ? target.focusRange : st.focusRange;
    const tgtStr = target && Number.isFinite(target.strength) ? target.strength : st.strength;

    return {
      amount: nextAmt,
      focusDist: (st.focusDist || tgtDist) + (tgtDist - (st.focusDist || tgtDist)) * kFocus,
      focusRange: (st.focusRange || tgtRange) + (tgtRange - (st.focusRange || tgtRange)) * kFocus,
      strength: (st.strength != null ? st.strength : tgtStr) + (tgtStr - (st.strength != null ? st.strength : tgtStr)) * kFocus,
      source: target ? target.source : 'none'
    };
  }

  // ---------- Motor WebGL (un RenderTarget con DepthTexture + shader bokeh bilateral)
  const STATE = {
    enabled: true,
    amount: 0,
    focusDist: 4.5,
    focusRange: 1.8,
    strength: 0.78,
    source: 'none',
    lastMs: 0,
    supported: null,
    rt: null,
    rtW: 0,
    rtH: 0,
    quadScene: null,
    quadCam: null,
    quadMesh: null,
    quadGeo: null,
    quadMat: null,
    lastRenderInfo: null
  };

  const _camPosTmp = T ? new T.Vector3() : null;
  const _camFwdTmp = T ? new T.Vector3() : null;
  const _katPosTmp = { x: 0, y: 0, z: 0 };
  const _pupPosTmp = { x: 0, y: 0, z: 0 };
  const _sizeTmp = T ? new T.Vector2() : null;

  function checkSupport(renderer) {
    if (STATE.supported !== null) return STATE.supported;
    if (!T || !renderer || !renderer.capabilities || !renderer.extensions) {
      STATE.supported = false;
      return false;
    }
    const ok = !!(renderer.capabilities.isWebGL2 || renderer.extensions.get('WEBGL_depth_texture'));
    STATE.supported = ok;
    return ok;
  }

  function buildQuadShader(isLowCost) {
    const taps = isLowCost ? 12 : 16;
    return {
      uniforms: {
        tColor: { value: null },
        tDepth: { value: null },
        uTexel: { value: new T.Vector2(1 / 1280, 1 / 720) },
        uCameraNear: { value: 0.1 },
        uCameraFar: { value: 2600 },
        uFocusDist: { value: 4.5 },
        uFocusRange: { value: 1.8 },
        uStrength: { value: 0.78 },
        uAmount: { value: 0.0 },
        uMaxBlurPx: { value: isLowCost ? 5.2 : 6.0 }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  gl_Position = vec4(position.xy, 0.0, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D tColor;',
        'uniform sampler2D tDepth;',
        'uniform vec2 uTexel;',
        'uniform float uCameraNear;',
        'uniform float uCameraFar;',
        'uniform float uFocusDist;',
        'uniform float uFocusRange;',
        'uniform float uStrength;',
        'uniform float uAmount;',
        'uniform float uMaxBlurPx;',
        'varying vec2 vUv;',
        '',
        'float readViewDepth(vec2 uv) {',
        '  float d = texture2D(tDepth, uv).x;',
        '  if (d >= 0.99999) return uCameraFar;',
        '  float ndc = d * 2.0 - 1.0;',
        '  return (2.0 * uCameraNear * uCameraFar) / max(0.0001, (uCameraFar + uCameraNear - ndc * (uCameraFar - uCameraNear)));',
        '}',
        '',
        'float calcSignedCoc(float viewD) {',
        '  float delta = viewD - uFocusDist;',
        '  float absD = abs(delta);',
        '  float dead = delta < 0.0 ? uFocusRange * 0.65 : uFocusRange;',
        '  if (absD <= dead) return 0.0;',
        '  float excess = absD - dead;',
        '  float denom = delta < 0.0 ? max(0.45, uFocusDist * 0.55) : max(2.0, uFocusDist * 1.15 + 2.2);',
        '  float norm = excess / denom;',
        '  return sign(delta) * clamp(norm / (1.0 + norm * 0.45), 0.0, 1.0) * uStrength;',
        '}',
        '',
        'vec3 toLin(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }',
        'vec3 toSrgb(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }',
        '',
        'void main() {',
        '  vec4 baseSample = texture2D(tColor, vUv);',
        '  float cDepth = readViewDepth(vUv);',
        '  float cCoc = calcSignedCoc(cDepth);',
        '  float absCenter = abs(cCoc);',
        '  if (uAmount <= 0.002) { gl_FragColor = baseSample; return; }',
        '',
        '  vec3 linCenter = toLin(baseSample.rgb);',
        '  vec3 acc = linCenter;',
        '  float wSum = 1.0;',
        '  float maxRad = uMaxBlurPx * uAmount * uStrength;',
        '  const float GOLDEN = 2.39996323;',
        '  for (int i = 0; i < ' + taps + '; i++) {',
        '    float fi = float(i);',
        '    float r = sqrt((fi + 0.5) / ' + taps + '.0) * maxRad;',
        '    float ang = fi * GOLDEN;',
        '    vec2 ofs = vec2(cos(ang), sin(ang)) * r * uTexel;',
        '    vec2 suv = clamp(vUv + ofs, vec2(0.001), vec2(0.999));',
        '    float sDepth = readViewDepth(suv);',
        '    float sCoc = calcSignedCoc(sDepth);',
        '    float sampleRadius = abs(sCoc);',
        '    // Bloquea el sangrado del fondo desenfocado sobre un personaje nítido en primer plano',
        '    float w = 1.0;',
        '    if (absCenter < 0.08) {',
        '      if (sDepth > cDepth + 0.35) w = 0.0;',
        '      else w = sampleRadius;',
        '    } else {',
        '      w = (sDepth < cDepth - 0.35 && sampleRadius < 0.1) ? 0.14 : max(0.08, sampleRadius);',
        '    }',
        '    if (w > 0.001) {',
        '      vec3 sCol = toLin(texture2D(tColor, suv).rgb);',
        '      float lum = dot(sCol, vec3(0.2126, 0.7152, 0.0722));',
        '      float bokehHighlight = 1.0 + smoothstep(0.68, 1.0, lum) * 0.45 * sampleRadius;',
        '      w *= bokehHighlight;',
        '      acc += sCol * w;',
        '      wSum += w;',
        '    }',
        '  }',
        '  vec3 blurred = toSrgb(acc / max(wSum, 0.0001));',
        '  float mixK = clamp(absCenter * uAmount * 1.15, 0.0, 1.0);',
        '  gl_FragColor = vec4(mix(baseSample.rgb, blurred, mixK), 1.0);',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    };
  }

  function ensureResources(renderer, scaleOverride) {
    if (!checkSupport(renderer)) return false;
    renderer.getDrawingBufferSize(_sizeTmp);
    const scale = (typeof scaleOverride === 'number' && scaleOverride > 0)
      ? scaleOverride
      : ((typeof window !== 'undefined' && window.__boisIsSoftwareGl) ? 0.78 : 1.0);
    const w = Math.max(64, Math.round(_sizeTmp.x * scale));
    const h = Math.max(64, Math.round(_sizeTmp.y * scale));

    if (STATE.rt && (STATE.rtW !== w || STATE.rtH !== h)) {
      try {
        if (STATE.rt.depthTexture && STATE.rt.depthTexture.dispose) STATE.rt.depthTexture.dispose();
        STATE.rt.dispose();
      } catch (_) {}
      STATE.rt = null;
      STATE.rtW = 0;
      STATE.rtH = 0;
    }

    if (!STATE.rt) {
      const dt = new T.DepthTexture(w, h);
      dt.format = T.DepthFormat;
      dt.type = renderer.capabilities.isWebGL2 ? T.UnsignedIntType : T.UnsignedShortType;
      dt.minFilter = T.NearestFilter;
      dt.magFilter = T.NearestFilter;

      STATE.rt = new T.WebGLRenderTarget(w, h, {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        format: T.RGBAFormat,
        type: T.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false,
        depthTexture: dt
      });
      STATE.rt.texture.encoding = renderer.outputEncoding || T.sRGBEncoding;
      STATE.rt.texture.generateMipmaps = false;
      STATE.rtW = w;
      STATE.rtH = h;
    }

    const isLowCostNow = !!(typeof window !== 'undefined' && (window.__boisIsSoftwareGl || (typeof qi === 'number' && qi <= 1)));
    if (!STATE.quadScene) {
      STATE.quadScene = new T.Scene();
      STATE.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      STATE.quadGeo = new T.PlaneBufferGeometry(2, 2);
      STATE.quadMat = new T.ShaderMaterial(buildQuadShader(isLowCostNow));
      STATE.quadMesh = new T.Mesh(STATE.quadGeo, STATE.quadMat);
      STATE.quadMesh.frustumCulled = false;
      STATE.quadScene.add(STATE.quadMesh);
    }

    STATE.quadMat.uniforms.tColor.value = STATE.rt.texture;
    STATE.quadMat.uniforms.tDepth.value = STATE.rt.depthTexture;
    STATE.quadMat.uniforms.uTexel.value.set(1 / Math.max(1, STATE.rtW), 1 / Math.max(1, STATE.rtH));
    STATE.quadMat.uniforms.uMaxBlurPx.value = Math.max(5.0, Math.min(isLowCostNow ? 8.5 : 13.5, Math.round(STATE.rtH * 0.0125)));
    return true;
  }

  function gatherRuntimeContext(camera) {
    if (camera && _camPosTmp && _camFwdTmp) {
      camera.getWorldPosition(_camPosTmp);
      camera.getWorldDirection(_camFwdTmp);
    }

    return {
      enabled: STATE.enabled,
      cinOn: false,
      cinTarget: null,
      filmOn: false,
      filmShotId: '',
      filmStage: '',
      filmEnded: false,
      filmLook: null,
      camPos: _camPosTmp,
      camForward: _camFwdTmp,
      katherinVisible: false,
      katherinPos: null,
      puppyVisible: false,
      puppyPos: null,
      wakeLock: false,
      guideOpen: !!(typeof window !== 'undefined' && window.__boisGuideOverlayOpen),
      hidden: !!(typeof document !== 'undefined' && document.hidden),
      qi: typeof qi === 'number' ? qi : 2,
      softwareGl: !!(typeof window !== 'undefined' && window.__boisIsSoftwareGl),
      forceDof: !!(typeof window !== 'undefined' && window.__boisForceDof),
      dofTargetOverride: typeof window !== 'undefined' ? (window.__boisDofTarget || null) : null
    };
  }

  function releaseRenderTarget() {
    if (!STATE.rt) return;
    try {
      if (STATE.rt.depthTexture && STATE.rt.depthTexture.dispose) STATE.rt.depthTexture.dispose();
      STATE.rt.dispose();
    } catch (_) {}
    STATE.rt = null;
    STATE.rtW = 0;
    STATE.rtH = 0;
  }

  function update(camera, dt, ctxOpt) {
    const ctx = ctxOpt || gatherRuntimeContext(camera);
    if (!shouldUseDofPass(ctx)) {
      STATE.amount = 0;
      STATE.source = 'none';
      if ((!ctx.filmOn && !ctx.cinOn) || ctx.filmEnded) {
        releaseRenderTarget();
      }
      return STATE;
    }
    const target = resolveDofTarget(ctx);
    const next = stepDofState(STATE, target, dt);
    STATE.amount = next.amount;
    STATE.focusDist = next.focusDist;
    STATE.focusRange = next.focusRange;
    STATE.strength = next.strength;
    STATE.source = next.source;
    return STATE;
  }

  function render(renderer, worldScene, camera) {
    if (!renderer || !worldScene || !camera) return false;
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const dt = STATE.lastMs ? clamp((now - STATE.lastMs) * 0.001, 0.004, 0.05) : 0.016;
    STATE.lastMs = now;

    const ctx = gatherRuntimeContext(camera);
    update(camera, dt, ctx);
    if (STATE.amount <= 0.003 || !STATE.enabled) {
      STATE.lastRenderInfo = null;
      return false;
    }
    const scale = computeDofRenderScale(ctx);
    if (scale <= 0 || !ensureResources(renderer, scale)) {
      STATE.lastRenderInfo = null;
      return false;
    }

    const prevTarget = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(STATE.rt);
      renderer.clear();
      renderer.render(worldScene, camera);

      const ri = renderer.info && renderer.info.render;
      STATE.lastRenderInfo = ri ? {
        calls: (ri.calls || 0) + 1,
        triangles: (ri.triangles || 0) + 2,
        points: ri.points || 0,
        lines: ri.lines || 0
      } : null;

      const u = STATE.quadMat.uniforms;
      u.uCameraNear.value = camera.near || 0.1;
      u.uCameraFar.value = camera.far || 2600;
      u.uFocusDist.value = STATE.focusDist;
      u.uFocusRange.value = STATE.focusRange;
      u.uStrength.value = STATE.strength;
      u.uAmount.value = STATE.amount;

      renderer.setRenderTarget(prevTarget);
      renderer.render(STATE.quadScene, STATE.quadCam);
      return true;
    } catch (err) {
      STATE.lastRenderInfo = null;
      try { renderer.setRenderTarget(prevTarget); } catch (_) {}
      STATE.supported = false;
      if (typeof __bw === 'function') __bw('15b-cinematic-dof#render', err);
      return false;
    }
  }

  function resize() {
    if (STATE.rt) {
      STATE.rtW = 0;
      STATE.rtH = 0;
    }
  }

  function dispose() {
    if (STATE.rt) {
      try {
        if (STATE.rt.depthTexture && STATE.rt.depthTexture.dispose) STATE.rt.depthTexture.dispose();
        STATE.rt.dispose();
      } catch (_) {}
      STATE.rt = null;
    }
    if (STATE.quadGeo) { try { STATE.quadGeo.dispose(); } catch (_) {} STATE.quadGeo = null; }
    if (STATE.quadMat) { try { STATE.quadMat.dispose(); } catch (_) {} STATE.quadMat = null; }
    STATE.quadMesh = null;
    STATE.quadScene = null;
    STATE.quadCam = null;
    STATE.rtW = 0;
    STATE.rtH = 0;
    STATE.amount = 0;
    STATE.lastMs = 0;
    STATE.lastRenderInfo = null;
  }

  if (typeof window !== 'undefined' && typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(dispose);
  }

  function warmup(renderer) {
    if (!renderer || !STATE.enabled) return false;
    const sw = !!(typeof window !== 'undefined' && window.__boisIsSoftwareGl);
    const q = typeof qi === 'number' ? qi : 2;
    if (sw || q <= 0) return false;
    const scale = q === 1 ? 0.78 : 1.0;
    if (!ensureResources(renderer, scale)) return false;
    if (typeof renderer.compile === 'function' && STATE.quadScene && STATE.quadCam) {
      try { renderer.compile(STATE.quadScene, STATE.quadCam); } catch (_) {}
    }
    if (typeof renderer.setRenderTarget === 'function' && typeof renderer.render === 'function' && typeof THREE !== 'undefined' && typeof THREE.WebGLRenderTarget === 'function') {
      const prevTarget = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null;
      let tmpRt = null;
      try {
        renderer.setRenderTarget(STATE.rt);
        renderer.clear?.();
        tmpRt = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false, stencilBuffer: false });
        const u = STATE.quadMat && STATE.quadMat.uniforms;
        if (u) {
          u.uCameraNear.value = 0.1;
          u.uCameraFar.value = 80;
          u.uFocusDist.value = 4.0;
          u.uFocusRange.value = 2.5;
          u.uStrength.value = 0.4;
          u.uAmount.value = 0.05;
        }
        renderer.setRenderTarget(tmpRt);
        renderer.render(STATE.quadScene, STATE.quadCam);
        if (u) u.uAmount.value = 0;
      } catch (_) {
      } finally {
        try { renderer.setRenderTarget(prevTarget); } catch (_) {}
        try { tmpRt && tmpRt.dispose && tmpRt.dispose(); } catch (_) {}
      }
    }
    return true;
  }

  return {
    linearizeDepth,
    computeCircleOfConfusion,
    shouldUseDofPass,
    computeDofRenderScale,
    resolveDofTarget,
    stepDofState,
    update,
    render,
    resize,
    warmup,
    dispose,
    setEnabled: (v) => { STATE.enabled = !!v; if (!STATE.enabled) { STATE.amount = 0; STATE.lastRenderInfo = null; } },
    getLastRenderInfo: () => STATE.lastRenderInfo,
    getState: () => ({
      enabled: STATE.enabled,
      active: STATE.amount > 0.005,
      amount: Number(STATE.amount.toFixed(4)),
      focusDist: Number(STATE.focusDist.toFixed(3)),
      focusRange: Number(STATE.focusRange.toFixed(3)),
      strength: Number(STATE.strength.toFixed(3)),
      source: STATE.source,
      supported: STATE.supported,
      hasRenderTarget: !!STATE.rt
    })
  };
});
