/* BOIS.IO · 15c-cinematic-fx.js — Grano cinematográfico de 35 mm y desenfoque de movimiento (Motion Blur)
   Reemplaza el antiguo filtro VHS con atmósfera óptica configurable desde Configuración:
   - Grano cinematográfico orgánico (overlay de textura de grano con viñeta óptica sutil).
   - Desenfoque de movimiento por reproyección de cámara en WebGL (solo cuando la cámara se mueve/gira,
     conservando MSAA nativo cuando está quieta o desactivado). */
(function (root, factory) {
  const api = factory(typeof THREE !== 'undefined' ? THREE : null);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.BOIS_FX = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (T) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // ---------- 1. Grano cinematográfico orgánico (35 mm) ----------
  const GRAIN = {
    tileUrl: null,
    timer: 0,
    stepIdx: 0,
    lastActive: null,
    lastKey: '',
    reducedMotion: null,
    fxEl: null,
    layer: null
  };

  function isReducedMotion() {
    if (GRAIN.reducedMotion !== null) return GRAIN.reducedMotion;
    try {
      GRAIN.reducedMotion = !!(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      GRAIN.reducedMotion = false;
    }
    return GRAIN.reducedMotion;
  }

  function ensureGrainTile() {
    if (GRAIN.tileUrl) return GRAIN.tileUrl;
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
    try {
      const size = 192;
      const cv = document.createElement('canvas');
      cv.width = size;
      cv.height = size;
      const ctx = cv.getContext && cv.getContext('2d');
      if (!ctx || !ctx.createImageData) return null;
      const img = ctx.createImageData(size, size);
      const data = img.data;
      // Ruido triangular centrado en gris neutro (128) para grano de haluro de plata orgánico
      let seed = 0x51a9c3;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < data.length; i += 4) {
        const tri = (rand() - rand()) * 36;
        const v = Math.max(0, Math.min(255, Math.round(128 + tri)));
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      GRAIN.tileUrl = cv.toDataURL('image/png');
      return GRAIN.tileUrl;
    } catch (_) {
      return null;
    }
  }

  function getGrainAmount() {
    if (typeof BOIS_OPT === 'object' && BOIS_OPT && Number.isFinite(BOIS_OPT.grain)) {
      return clamp(BOIS_OPT.grain, 0, 1);
    }
    return 0.25;
  }

  function getMotionBlurAmount() {
    if (typeof BOIS_OPT === 'object' && BOIS_OPT && Number.isFinite(BOIS_OPT.motionBlur)) {
      return clamp(BOIS_OPT.motionBlur, 0, 1);
    }
    return 0.35;
  }

  function stepGrain(dt, isWorldActive, isBlackout, isWakeLock) {
    if (typeof document === 'undefined' || !document.body) return false;
    const g = getGrainAmount();
    const active = !!(isWorldActive && !isBlackout && !isWakeLock && g > 0.005);
    let fxEl = GRAIN.fxEl;
    if (!fxEl || fxEl.isConnected === false) {
      fxEl = document.getElementById('filmGrainFx');
      GRAIN.fxEl = fxEl || null;
      GRAIN.layer = (fxEl && fxEl.querySelector) ? fxEl.querySelector('.filmGrainLayer') : null;
    }
    const layer = GRAIN.layer;

    if (active !== GRAIN.lastActive) {
      document.body.classList.toggle('film-grain-active', active);
      GRAIN.lastActive = active;
    }

    if (!active) return false;

    if (fxEl && fxEl.style) {
      const grainAlpha = (0.04 + g * 0.24).toFixed(3);
      const vigAlpha = (g * 0.22).toFixed(3);
      const key = grainAlpha + '|' + vigAlpha;
      if (key !== GRAIN.lastKey) {
        GRAIN.lastKey = key;
        fxEl.style.setProperty('--fg-grain', grainAlpha);
        fxEl.style.setProperty('--fg-vig', vigAlpha);
      }
    }

    if (layer) {
      if (!layer.dataset.bgReady) {
        const url = ensureGrainTile();
        if (url) {
          layer.style.backgroundImage = 'url("' + url + '")';
          layer.dataset.bgReady = '1';
        }
      }
      if (!isReducedMotion()) {
        GRAIN.timer += Math.max(0, Number(dt) || 0);
        if (GRAIN.timer >= 0.042) {
          GRAIN.timer = 0;
          GRAIN.stepIdx = (GRAIN.stepIdx + 1) & 63;
          const ox = -((GRAIN.stepIdx * 37) % 64);
          const oy = -((GRAIN.stepIdx * 53) % 64);
          layer.style.transform = 'translate3d(' + ox + 'px,' + oy + 'px,0)';
        }
      }
    }
    return true;
  }

  function syncGrain() {
    const sOn = typeof S !== 'undefined' && S && !!S.on;
    return stepGrain(0, sOn, false, false);
  }

  // ---------- 2. Desenfoque de movimiento (Camera Motion Blur) ----------
  const MB = {
    enabled: true,
    strengthOverride: null,
    supported: null,
    hasDepth: false,
    rt: null,
    rtW: 0,
    rtH: 0,
    quadScene: null,
    quadCam: null,
    quadMesh: null,
    quadGeo: null,
    quadMat: null,
    hasHistory: false,
    lastMs: 0,
    smoothMotion: 0,
    lastRenderInfo: null,
    prevViewProj: T ? new T.Matrix4() : null,
    currViewProj: T ? new T.Matrix4() : null,
    invViewProj: T ? new T.Matrix4() : null,
    prevPos: T ? new T.Vector3() : null,
    currPos: T ? new T.Vector3() : null,
    prevQuat: T ? new T.Quaternion() : null,
    currQuat: T ? new T.Quaternion() : null,
    tmpQuat: T ? new T.Quaternion() : null,
    tmpEuler: T ? new T.Euler() : null,
    sizeTmp: T ? new T.Vector2() : null
  };

  function computeMotionFactor(prevPos, currPos, prevQuat, currQuat, dt) {
    if (!prevPos || !currPos || !prevQuat || !currQuat) return { factor: 0, isCut: true };
    const safeDt = clamp(Number(dt) || 0.016, 0.004, 0.05);
    const dx = (currPos.x || 0) - (prevPos.x || 0);
    const dy = (currPos.y || 0) - (prevPos.y || 0);
    const dz = (currPos.z || 0) - (prevPos.z || 0);
    const dist = Math.hypot(dx, dy, dz);

    const dot = clamp(
      Math.abs(
        (prevQuat.x || 0) * (currQuat.x || 0) +
        (prevQuat.y || 0) * (currQuat.y || 0) +
        (prevQuat.z || 0) * (currQuat.z || 0) +
        (prevQuat.w || 1) * (currQuat.w || 1)
      ),
      0,
      1
    );
    const ang = 2 * Math.acos(dot);

    // Rechazo automático de cortes de cámara / teletransporte para evitar estelas bruscas
    if (dist > 14.0 || ang > 0.85) {
      return { factor: 0, isCut: true };
    }

    const linSpeed = dist / safeDt;
    const angSpeed = ang / safeDt;
    // Zona muerta suave: movimientos lentos o caminata normal mantienen MSAA nativo sin pase extra
    const linAmt = clamp((linSpeed - 6.8) / 18.0, 0, 1);
    const angAmt = clamp((angSpeed - 0.24) / 2.2, 0, 1);
    const factor = clamp(Math.max(angAmt, linAmt * 0.85), 0, 1);
    return { factor, isCut: false };
  }

  function shouldUseMotionBlurPass(ctx) {
    if (!ctx || ctx.enabled === false) return false;
    if (ctx.wakeLock || ctx.hidden || ctx.guideOpen || ctx.takingPhoto) return false;
    if (ctx.filmEnded || ctx.filmStage === 'blackout') return false;
    if (ctx.softwareGl || ctx.dprReduced) return false;
    if (typeof ctx.qi === 'number' && ctx.qi <= 0) return false;
    if (!Number.isFinite(ctx.setting) || ctx.setting <= 0.005) return false;
    return true;
  }

  function buildMotionBlurShader(useDepth) {
    return {
      uniforms: {
        tColor: { value: null },
        tDepth: { value: null },
        uTexel: { value: new T.Vector2(1 / 1280, 1 / 720) },
        uInvViewProj: { value: new T.Matrix4() },
        uPrevViewProj: { value: new T.Matrix4() },
        uStrength: { value: 0.35 },
        uMaxBlurPx: { value: 13.0 },
        uFallbackVel: { value: new T.Vector2(0, 0) }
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
        useDepth ? 'uniform sampler2D tDepth;' : '',
        'uniform vec2 uTexel;',
        useDepth ? 'uniform mat4 uInvViewProj;' : '',
        useDepth ? 'uniform mat4 uPrevViewProj;' : '',
        'uniform float uStrength;',
        'uniform float uMaxBlurPx;',
        'uniform vec2 uFallbackVel;',
        'varying vec2 vUv;',
        '',
        'vec3 toLin(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }',
        'vec3 toSrgb(vec3 c) { return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }',
        '',
        'void main() {',
        '  vec4 base = texture2D(tColor, vUv);',
        '  if (uStrength <= 0.003) { gl_FragColor = base; return; }',
        useDepth
          ? [
              '  float d = texture2D(tDepth, vUv).x;',
              '  vec4 ndc = vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);',
              '  vec4 worldPos = uInvViewProj * ndc;',
              '  if (abs(worldPos.w) < 0.00001) { gl_FragColor = base; return; }',
              '  worldPos /= worldPos.w;',
              '  vec4 prevClip = uPrevViewProj * worldPos;',
              '  if (prevClip.w <= 0.0001) { gl_FragColor = base; return; }',
              '  vec2 prevUv = (prevClip.xy / prevClip.w) * 0.5 + 0.5;',
              '  vec2 vel = (vUv - prevUv) * uStrength;'
            ].join('\n')
          : '  vec2 vel = uFallbackVel * uStrength;',
        '  float velPx = length(vel / max(uTexel, vec2(0.00001)));',
        '  if (velPx < 0.35) { gl_FragColor = base; return; }',
        '  if (velPx > uMaxBlurPx) vel *= (uMaxBlurPx / velPx);',
        '',
        '  vec3 acc = toLin(base.rgb) * 1.4;',
        '  float wSum = 1.4;',
        '  const int SAMPLES = 6;',
        '  for (int i = 0; i < SAMPLES; i++) {',
        '    float t = (float(i) / float(SAMPLES - 1)) * 1.0 - 0.65;',
        '    if (abs(t) < 0.05) t += 0.08;',
        '    float w = 1.0 - abs(t) * 0.55;',
        '    vec2 suv = clamp(vUv + vel * t, vec2(0.001), vec2(0.999));',
        '    acc += toLin(texture2D(tColor, suv).rgb) * w;',
        '    wSum += w;',
        '  }',
        '  gl_FragColor = vec4(toSrgb(acc / wSum), 1.0);',
        '}'
      ].join('\n'),
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    };
  }

  function checkSupport(renderer) {
    if (MB.supported !== null) return MB.supported;
    if (!T || !renderer || !renderer.capabilities || !renderer.extensions) {
      MB.supported = false;
      return false;
    }
    MB.hasDepth = !!(renderer.capabilities.isWebGL2 || renderer.extensions.get('WEBGL_depth_texture'));
    MB.supported = true;
    return true;
  }

  function ensureResources(renderer) {
    if (!checkSupport(renderer)) return false;
    renderer.getDrawingBufferSize(MB.sizeTmp);
    const w = Math.max(64, Math.round(MB.sizeTmp.x));
    const h = Math.max(64, Math.round(MB.sizeTmp.y));

    if (MB.rt && (MB.rtW !== w || MB.rtH !== h)) releaseRenderTarget();

    let uniformsDirty = false;
    if (!MB.rt) {
      let dt = null;
      if (MB.hasDepth) {
        dt = new T.DepthTexture(w, h);
        dt.format = T.DepthFormat;
        dt.type = renderer.capabilities.isWebGL2 ? T.UnsignedIntType : T.UnsignedShortType;
        dt.minFilter = T.NearestFilter;
        dt.magFilter = T.NearestFilter;
      }
      const rtOpts = {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        format: T.RGBAFormat,
        type: T.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false
      };
      if (dt) rtOpts.depthTexture = dt;
      MB.rt = new T.WebGLRenderTarget(w, h, rtOpts);
      MB.rt.texture.encoding = renderer.outputEncoding || T.sRGBEncoding;
      MB.rt.texture.generateMipmaps = false;
      MB.rtW = w;
      MB.rtH = h;
      uniformsDirty = true;
    }

    if (!MB.quadScene) {
      MB.quadScene = new T.Scene();
      MB.quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      MB.quadGeo = new T.PlaneBufferGeometry(2, 2);
      MB.quadMat = new T.ShaderMaterial(buildMotionBlurShader(MB.hasDepth));
      MB.quadMesh = new T.Mesh(MB.quadGeo, MB.quadMat);
      MB.quadMesh.frustumCulled = false;
      MB.quadScene.add(MB.quadMesh);
      uniformsDirty = true;
    }

    if (uniformsDirty) {
      MB.quadMat.uniforms.tColor.value = MB.rt.texture;
      if (MB.hasDepth && MB.quadMat.uniforms.tDepth) {
        MB.quadMat.uniforms.tDepth.value = MB.rt.depthTexture;
      }
      MB.quadMat.uniforms.uTexel.value.set(1 / Math.max(1, MB.rtW), 1 / Math.max(1, MB.rtH));
      MB.quadMat.uniforms.uMaxBlurPx.value = Math.max(8.0, Math.min(18.0, Math.round(MB.rtH * 0.016)));
    }
    return true;
  }

  function releaseRenderTarget() {
    if (!MB.rt) return;
    try {
      if (MB.rt.depthTexture && MB.rt.depthTexture.dispose) MB.rt.depthTexture.dispose();
      MB.rt.dispose();
    } catch (_) {}
    MB.rt = null;
    MB.rtW = 0;
    MB.rtH = 0;
  }

  function syncHistory(camera) {
    if (!T || !camera || !MB.prevViewProj) return;
    camera.updateMatrixWorld();
    if (camera.matrixWorldInverse) {
      MB.prevViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    }
    if (camera.getWorldPosition) camera.getWorldPosition(MB.prevPos);
    if (camera.getWorldQuaternion) camera.getWorldQuaternion(MB.prevQuat);
    MB.hasHistory = true;
    MB.smoothMotion = 0;
    MB.lastRenderInfo = null;
  }

  function resetMotionHistory() {
    MB.hasHistory = false;
    MB.smoothMotion = 0;
    MB.lastMs = 0;
    MB.lastRenderInfo = null;
  }

  function gatherRuntimeContext() {
    const setting = MB.strengthOverride !== null ? MB.strengthOverride : getMotionBlurAmount();
    return {
      enabled: MB.enabled,
      setting,
      filmOn: false,
      filmStage: '',
      filmEnded: false,
      wakeLock: false,
      guideOpen: !!(typeof window !== 'undefined' && window.__boisGuideOverlayOpen),
      hidden: !!(typeof document !== 'undefined' && document.hidden),
      takingPhoto: !!(typeof shot !== 'undefined' && shot) || !!(typeof window !== 'undefined' && window.__boisCamFinder && window.__boisCamFinder.on),
      qi: typeof qi === 'number' ? qi : 2,
      dprReduced: typeof dpr === 'number' && typeof dprMax === 'number' && dpr < dprMax,
      softwareGl: !!(typeof window !== 'undefined' && window.__boisIsSoftwareGl)
    };
  }

  function render(renderer, worldScene, camera) {
    if (!T || !renderer || !worldScene || !camera) return false;
    const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const dt = MB.lastMs ? clamp((now - MB.lastMs) * 0.001, 0.004, 0.05) : 0.016;
    MB.lastMs = now;

    const ctx = gatherRuntimeContext();
    if (!shouldUseMotionBlurPass(ctx)) {
      if (!ctx.enabled || ctx.setting <= 0.005 || ctx.qi <= 0 || ctx.dprReduced || ctx.softwareGl) {
        if (MB.hasHistory) resetMotionHistory();
        else { MB.smoothMotion = 0; MB.lastRenderInfo = null; }
        if (ctx.setting <= 0.005 || ctx.qi <= 0 || ctx.dprReduced) releaseRenderTarget();
        else if (!ctx.enabled || ctx.softwareGl) releaseRenderTarget();
      } else {
        MB.smoothMotion = 0;
        MB.lastRenderInfo = null;
        syncHistory(camera);
      }
      return false;
    }

    camera.updateMatrixWorld();
    MB.currViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    camera.getWorldPosition(MB.currPos);
    camera.getWorldQuaternion(MB.currQuat);

    if (!MB.hasHistory) {
      syncHistory(camera);
      MB.lastRenderInfo = null;
      return false;
    }

    const motion = computeMotionFactor(MB.prevPos, MB.currPos, MB.prevQuat, MB.currQuat, dt);
    if (motion.isCut) {
      syncHistory(camera);
      MB.lastRenderInfo = null;
      return false;
    }

    const kSmooth = 1 - Math.exp(-(motion.factor > MB.smoothMotion ? 16.0 : 12.0) * dt);
    MB.smoothMotion += (motion.factor - MB.smoothMotion) * kSmooth;
    if (MB.smoothMotion < 0.012) {
      MB.smoothMotion = 0;
      MB.prevViewProj.copy(MB.currViewProj);
      MB.prevPos.copy(MB.currPos);
      MB.prevQuat.copy(MB.currQuat);
      MB.lastRenderInfo = null;
      return false;
    }

    if (!ensureResources(renderer)) {
      MB.prevViewProj.copy(MB.currViewProj);
      MB.prevPos.copy(MB.currPos);
      MB.prevQuat.copy(MB.currQuat);
      MB.lastRenderInfo = null;
      return false;
    }

    const prevTarget = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(MB.rt);
      renderer.clear();
      renderer.render(worldScene, camera);

      const ri = renderer.info && renderer.info.render;
      MB.lastRenderInfo = ri ? {
        calls: (ri.calls || 0) + 1,
        triangles: (ri.triangles || 0) + 2,
        points: ri.points || 0,
        lines: ri.lines || 0
      } : null;

      MB.invViewProj.copy(MB.currViewProj).invert();
      const u = MB.quadMat.uniforms;
      u.uInvViewProj.value.copy(MB.invViewProj);
      u.uPrevViewProj.value.copy(MB.prevViewProj);
      u.uStrength.value = ctx.setting * 0.55 * clamp(MB.smoothMotion * 1.15, 0, 1);

      if (!MB.hasDepth && u.uFallbackVel) {
        const qInv = (MB.tmpQuat || (MB.tmpQuat = new T.Quaternion())).copy(MB.prevQuat).invert().multiply(MB.currQuat);
        const eul = (MB.tmpEuler || (MB.tmpEuler = new T.Euler())).setFromQuaternion(qInv, 'YXZ');
        u.uFallbackVel.value.set(clamp(-eul.y * 0.28, -0.04, 0.04), clamp(eul.x * 0.28, -0.04, 0.04));
      }

      renderer.setRenderTarget(prevTarget);
      renderer.render(MB.quadScene, MB.quadCam);

      MB.prevViewProj.copy(MB.currViewProj);
      MB.prevPos.copy(MB.currPos);
      MB.prevQuat.copy(MB.currQuat);
      return true;
    } catch (err) {
      MB.lastRenderInfo = null;
      try { renderer.setRenderTarget(prevTarget); } catch (_) {}
      MB.supported = false;
      if (typeof __bw === 'function') __bw('15c-cinematic-fx#render', err);
      return false;
    }
  }

  function resize() {
    if (MB.rt) {
      MB.rtW = 0;
      MB.rtH = 0;
    }
    resetMotionHistory();
  }

  function dispose() {
    releaseRenderTarget();
    if (MB.quadGeo) { try { MB.quadGeo.dispose(); } catch (_) {} MB.quadGeo = null; }
    if (MB.quadMat) { try { MB.quadMat.dispose(); } catch (_) {} MB.quadMat = null; }
    MB.quadMesh = null;
    MB.quadScene = null;
    MB.quadCam = null;
    resetMotionHistory();
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.remove('film-grain-active');
    }
    GRAIN.lastActive = null;
    GRAIN.lastKey = '';
    GRAIN.fxEl = null;
    GRAIN.layer = null;
  }

  if (typeof window !== 'undefined' && typeof window.__boisRegisterDisposable === 'function') {
    window.__boisRegisterDisposable(dispose);
  }

  function warmup(renderer) {
    if (!renderer || !MB.enabled) return false;
    const sw = !!(typeof window !== 'undefined' && window.__boisIsSoftwareGl);
    const q = typeof qi === 'number' ? qi : 2;
    if (sw || q <= 0 || getMotionBlurAmount() <= 0.005) return false;
    if (!ensureResources(renderer)) return false;
    if (typeof renderer.compile === 'function' && MB.quadScene && MB.quadCam) {
      try { renderer.compile(MB.quadScene, MB.quadCam); } catch (_) {}
    }
    return true;
  }

  return {
    computeMotionFactor,
    shouldUseMotionBlurPass,
    stepGrain,
    syncGrain,
    syncHistory,
    resetMotionHistory,
    render,
    resize,
    warmup,
    dispose,
    setMotionBlur: (v) => {
      const n = Number(v);
      if (Number.isFinite(n)) MB.strengthOverride = clamp(n, 0, 1);
      if (MB.strengthOverride !== null && MB.strengthOverride <= 0.005) {
        MB.smoothMotion = 0;
        MB.lastRenderInfo = null;
      }
    },
    setEnabled: (v) => {
      MB.enabled = !!v;
      if (!MB.enabled) resetMotionHistory();
    },
    getLastRenderInfo: () => MB.lastRenderInfo,
    getState: () => ({
      grain: getGrainAmount(),
      grainActive: !!GRAIN.lastActive,
      motionBlur: MB.strengthOverride !== null ? MB.strengthOverride : getMotionBlurAmount(),
      smoothMotion: Number(MB.smoothMotion.toFixed(4)),
      supported: MB.supported,
      hasDepth: MB.hasDepth,
      hasRenderTarget: !!MB.rt
    })
  };
});
