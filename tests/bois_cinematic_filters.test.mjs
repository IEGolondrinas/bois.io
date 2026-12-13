import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function makeMockThree() {
  class Vec2 {
    constructor(x = 0, y = 0) { this.x = x; this.y = y; }
    set(x, y) { this.x = x; this.y = y; return this; }
  }
  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  }
  class Quat {
    constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; }
    invert() { return this; }
    multiply() { return this; }
  }
  class Mat4 {
    constructor() { this.elements = new Float32Array(16); }
    multiplyMatrices() { return this; }
    copy() { return this; }
    invert() { return this; }
  }
  class Euler {
    constructor() { this.x = 0; this.y = 0; this.z = 0; }
    setFromQuaternion() { return this; }
  }
  const disposals = { rt: 0, depth: 0 };
  return {
    disposals,
    THREE: {
      Vector2: Vec2,
      Vector3: Vec3,
      Quaternion: Quat,
      Matrix4: Mat4,
      Euler,
      DepthFormat: 1026,
      UnsignedIntType: 1014,
      UnsignedShortType: 1012,
      NearestFilter: 1003,
      LinearFilter: 1006,
      RGBAFormat: 1023,
      UnsignedByteType: 1009,
      sRGBEncoding: 3001,
      DepthTexture: function (w, h) {
        return {
          width: w,
          height: h,
          dispose() { disposals.depth++; }
        };
      },
      WebGLRenderTarget: function (w, h, opts) {
        return {
          width: w,
          height: h,
          texture: { encoding: 0, generateMipmaps: true },
          depthTexture: opts && opts.depthTexture ? opts.depthTexture : null,
          dispose() { disposals.rt++; }
        };
      },
      Scene: function () {
        return { children: [], add(o) { this.children.push(o); } };
      },
      OrthographicCamera: function () { return {}; },
      PlaneBufferGeometry: function () { return { dispose() {} }; },
      ShaderMaterial: function (def) {
        return Object.assign({ dispose() {} }, def);
      },
      Mesh: function (g, m) {
        return { geometry: g, material: m, frustumCulled: true };
      }
    }
  };
}

test('Settings HTML and BOIS_OPT defaults expose bloom, chromatic aberration, and color filters', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="menuBloom"'));
  assert.ok(html.includes('id="menuBloomVal"'));
  assert.ok(html.includes('id="menuChromatic"'));
  assert.ok(html.includes('id="menuChromaticVal"'));
  assert.ok(html.includes('id="menuColorFilter"'));
  for (let i = 0; i <= 4; i++) {
    assert.ok(html.includes(`<option value="${i}">`), `menuColorFilter should include option ${i}`);
  }

  const audioFile = read('js/07-audio-discovery.js');
  assert.match(audioFile, /bloom:\s*\.45,\s*chromatic:\s*\.15,\s*colorFilter:\s*0/);
});

test('15c-cinematic-fx renders optical filters without motion-blur matrix math and adapts bloom to dusk/Poolrooms', () => {
  const { THREE, disposals } = makeMockThree();
  let matrixCalls = 0;
  let quadMat = null;
  let activeRt = null;
  const renderedTargets = [];

  const origMat4 = THREE.Matrix4;
  THREE.Matrix4 = function () {
    const m = new origMat4();
    m.multiplyMatrices = () => { matrixCalls++; return m; };
    return m;
  };
  const origShaderMat = THREE.ShaderMaterial;
  THREE.ShaderMaterial = function (def) {
    quadMat = new origShaderMat(def);
    return quadMat;
  };

  const ctx = {
    THREE,
    window: { __boisIsSoftwareGl: false },
    document: { hidden: false },
    qi: 2,
    dpr: 1,
    dprMax: 1,
    PR: { on: false },
    PC: { dusk: 0.9, night: 0.1, sc: [1.0, 0.55, 0.3] },
    BOIS_OPT: { motionBlur: 0, grain: 0, bloom: 0.65, chromatic: 0.25, colorFilter: 2 },
    Math, Number, Object, Array, performance
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/15c-cinematic-fx.js'), ctx);

  const renderer = {
    capabilities: { isWebGL2: true },
    extensions: { get: () => null },
    outputEncoding: 3001,
    info: { render: { calls: 10, triangles: 240, points: 0, lines: 0 } },
    getDrawingBufferSize(v) { v.set(1280, 720); },
    getRenderTarget() { return activeRt; },
    setRenderTarget(rt) { activeRt = rt; },
    clear() {},
    render(sc) { renderedTargets.push(activeRt ? 'rt' : 'screen:' + (sc === quadMat || sc.children?.length === 1 ? 'quad' : 'world')); }
  };
  const cam = {
    projectionMatrix: {},
    matrixWorldInverse: {},
    updateMatrixWorld() { matrixCalls++; },
    getWorldPosition() {},
    getWorldQuaternion() {}
  };

  // Renders optical pass even when motionBlur = 0, skipping camera matrix math
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), true);
  assert.equal(matrixCalls, 0);
  assert.ok(quadMat);
  assert.match(quadMat.fragmentShader, /bloomTap/);
  assert.match(quadMat.fragmentShader, /applyColorFilter/);
  assert.equal(quadMat.uniforms.uStrength.value, 0);
  assert.equal(quadMat.uniforms.uBloom.value, 0.65);
  assert.equal(quadMat.uniforms.uChromatic.value, 0.25);
  assert.equal(quadMat.uniforms.uFilter.value, 2);
  assert.equal(quadMat.uniforms.uDusk.value, 0.9);
  assert.equal(quadMat.uniforms.uNight.value, 0.1);
  assert.ok(Math.abs(quadMat.uniforms.uSunColor.value.y - 0.55) < 1e-6);

  // Inside Poolrooms (PR.on = true), dusk/night tinting drops to 0 cleanly
  ctx.PR.on = true;
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), true);
  assert.equal(quadMat.uniforms.uDusk.value, 0);
  assert.equal(quadMat.uniforms.uNight.value, 0);

  // Quality 0, photo capture, and reduced DPR skip the post-FX pass cleanly
  ctx.qi = 0;
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), false);
  assert.equal(disposals.rt, 1, 'disabling via quality 0 releases render target');
  ctx.qi = 2;

  ctx.shot = true;
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), false);
  ctx.shot = false;

  ctx.dpr = 0.75;
  ctx.dprMax = 1;
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), false);
  ctx.dpr = 1;

  // Setters clamp bounds and turning all optical filters off restores MSAA pass
  ctx.BOIS_FX.setBloom(2.5);
  ctx.BOIS_FX.setChromatic(-0.5);
  ctx.BOIS_FX.setColorFilter(99);
  let st = ctx.BOIS_FX.getState();
  assert.equal(st.bloom, 1);
  assert.equal(st.chromatic, 0);
  assert.equal(st.colorFilter, 4);

  ctx.BOIS_FX.setBloom(0);
  ctx.BOIS_FX.setChromatic(0);
  ctx.BOIS_FX.setColorFilter(0);
  assert.equal(ctx.BOIS_FX.render(renderer, { id: 'world' }, cam), false);
  st = ctx.BOIS_FX.getState();
  assert.equal(st.hasRenderTarget, false);
});

test('21-main-loop-config persists and backup validator validates bl, ca, and cf', () => {
  const loop = read('js/21-main-loop-config.js');
  assert.match(loop, /bl:BOIS_OPT\.bloom,ca:BOIS_OPT\.chromatic,cf:BOIS_OPT\.colorFilter/);
  assert.match(loop, /BOIS_OPT\.bloom=c\.bl/);
  assert.match(loop, /BOIS_OPT\.chromatic=c\.ca/);
  assert.match(loop, /BOIS_OPT\.colorFilter=c\.cf/);

  const sb = { window: {}, document: { getElementById: () => null } };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/ui/backup.js'), sb);
  const clean = sb.window.__bkClean;
  const baseStory = JSON.stringify({ flags: {} });

  const ok = clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, bl: 0.75, ca: 0.3, cf: 4 }) });
  assert.ok(ok.bois_cfg);

  assert.equal(clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, bl: 1.5 }) }).bois_cfg, undefined);
  assert.equal(clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, ca: -0.1 }) }).bois_cfg, undefined);
  assert.equal(clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, cf: 5 }) }).bois_cfg, undefined);
  assert.equal(clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, cf: 1.5 }) }).bois_cfg, undefined);
});

test('menu-modals wires menuBloom, menuChromatic, menuColorFilter, and menuResetDefaults', () => {
  const listeners = new Map();
  const makeEl = (id, init = {}) => {
    const el = Object.assign({
      id,
      value: '',
      textContent: '',
      classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
      setAttribute() {},
      addEventListener(ev, fn) {
        if (!listeners.has(id)) listeners.set(id, {});
        listeners.get(id)[ev] = fn;
      },
      removeEventListener() {}
    }, init);
    return el;
  };
  const els = {
    menuModalLayer: makeEl('menuModalLayer', { querySelectorAll: () => [], querySelector: () => null }),
    menuBloom: makeEl('menuBloom', { value: '0.45' }),
    menuBloomVal: makeEl('menuBloomVal'),
    menuChromatic: makeEl('menuChromatic', { value: '0.15' }),
    menuChromaticVal: makeEl('menuChromaticVal'),
    menuColorFilter: makeEl('menuColorFilter', { value: '0' }),
    menuResetDefaults: makeEl('menuResetDefaults', { textContent: 'Restablecer' }),
    menuQuality: makeEl('menuQuality'),
    menuSens: makeEl('menuSens'),
    menuWeather: makeEl('menuWeather'),
    menuVol: makeEl('menuVol'),
    menuBob: makeEl('menuBob'),
    menuInvY: makeEl('menuInvY'),
    menuSound: makeEl('menuSound'),
    menuMusic: makeEl('menuMusic'),
    menuNature: makeEl('menuNature')
  };
  const fxCalls = [];
  let saved = 0;
  const ctx = {
    document: {
      getElementById: (id) => els[id] || null,
      addEventListener(ev, fn) {
        if (!listeners.has('document')) listeners.set('document', {});
        listeners.get('document')[ev] = fn;
      },
      removeEventListener() {}
    },
    window: {
      addEventListener(ev, fn) {
        if (!listeners.has('window')) listeners.set('window', {});
        listeners.get('window')[ev] = fn;
      },
      removeEventListener() {},
      __boisIsSoftwareGl: false,
      __saveBoisCfg() { saved++; },
      BOIS_FX: {
        syncGrain() {},
        setMotionBlur(v) { fxCalls.push(['mb', v]); },
        setBloom(v) { fxCalls.push(['bl', v]); },
        setChromatic(v) { fxCalls.push(['ca', v]); },
        setColorFilter(v) { fxCalls.push(['cf', v]); }
      }
    },
    navigator: { hardwareConcurrency: 8 },
    SENS: 0.0022,
    qi: 2,
    BOIS_OPT: { vol: 1, bob: true, invY: false, grain: 0.25, motionBlur: 0.35, bloom: 0.45, chromatic: 0.15, colorFilter: 0 },
    MU: { on: true },
    AU: { on: true },
    WX: { st: { mode: 0 }, names: ['Automático'], setMode() { return 0; } },
    boisSetVol() {},
    setQ() {},
    showMsg() {},
    setTimeout, clearTimeout, Math, Number, String
  };
  ctx.window.BOIS_SCORE = { on: true };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/ui/menu-modals.js'), ctx);

  // Trigger window load to initialize modals
  listeners.get('window').load();
  assert.equal(els.menuBloomVal.textContent, '45%');
  assert.equal(els.menuChromaticVal.textContent, '15%');
  assert.equal(els.menuColorFilter.value, '0');

  // Update bloom, chromatic, and colorFilter controls
  els.menuBloom.value = '0.85';
  listeners.get('menuBloom').input();
  assert.equal(ctx.BOIS_OPT.bloom, 0.85);
  assert.equal(els.menuBloomVal.textContent, '85%');

  els.menuChromatic.value = '0';
  listeners.get('menuChromatic').input();
  assert.equal(ctx.BOIS_OPT.chromatic, 0);
  assert.equal(els.menuChromaticVal.textContent, 'Apagado');

  els.menuColorFilter.value = '3';
  listeners.get('menuColorFilter').change();
  assert.equal(ctx.BOIS_OPT.colorFilter, 3);
  assert.ok(saved >= 3);
  assert.deepEqual(fxCalls.slice(-3), [['bl', 0.85], ['ca', 0], ['cf', 3]]);

  // Two-click reset restores default bloom (0.45), chromatic (0.15), colorFilter (0)
  listeners.get('menuResetDefaults').click();
  assert.equal(els.menuResetDefaults.textContent, '¿Confirmar?');
  listeners.get('menuResetDefaults').click();
  assert.equal(ctx.BOIS_OPT.bloom, 0.45);
  assert.equal(ctx.BOIS_OPT.chromatic, 0.15);
  assert.equal(ctx.BOIS_OPT.colorFilter, 0);
  assert.equal(els.menuBloomVal.textContent, '45%');
  assert.equal(els.menuChromaticVal.textContent, '15%');
  assert.equal(els.menuColorFilter.value, '0');
});
