import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('15c-cinematic-fx caches #filmGrainFx DOM lookup, invalidates on dispose/disconnect, and syncs static uniforms only on creation', () => {
  let getByIdCalls = 0;
  let queryCalls = 0;
  const styleProps = new Map();
  const layerEl = {
    dataset: {},
    style: {},
  };
  const fxEl = {
    isConnected: true,
    style: {
      setProperty(k, v) { styleProps.set(k, v); },
    },
    querySelector(sel) {
      if (sel === '.filmGrainLayer') queryCalls++;
      return layerEl;
    },
  };
  const ctx = {
    THREE: {
      Euler: function () { return {}; },
      Vector2: function () { return { set() {} }; },
      Vector3: function () { return { set() {}, copy() {} }; },
      Quaternion: function () { return { set() {}, copy() {} }; },
      Matrix4: function () { return { multiplyMatrices() { return this; }, copy() { return this; }, invert() { return this; } }; },
    },
    window: { __boisIsSoftwareGl: false },
    document: {
      hidden: false,
      body: { classList: { toggle() {}, remove() {} } },
      getElementById(id) {
        if (id === 'filmGrainFx') {
          getByIdCalls++;
          return fxEl;
        }
        return null;
      },
      createElement() {
        return { width: 0, height: 0, getContext: () => null };
      },
    },
    BOIS_OPT: { grain: 0.3, motionBlur: 0 },
    matchMedia: () => ({ matches: false }),
    Math, Number, Object, Array, performance,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/15c-cinematic-fx.js'), ctx);

  assert.equal(ctx.BOIS_FX.stepGrain(0.05, true, false, false), true);
  assert.equal(ctx.BOIS_FX.stepGrain(0.05, true, false, false), true);
  assert.equal(ctx.BOIS_FX.stepGrain(0.05, true, false, false), true);
  assert.equal(getByIdCalls, 1, 'Repeated stepGrain calls should reuse cached #filmGrainFx element');
  assert.equal(queryCalls, 1, 'Repeated stepGrain calls should reuse cached .filmGrainLayer element');

  fxEl.isConnected = false;
  ctx.BOIS_FX.stepGrain(0.05, true, false, false);
  assert.equal(getByIdCalls, 2, 'Disconnected cached node should trigger fresh lookup');

  fxEl.isConnected = true;
  ctx.BOIS_FX.dispose();
  ctx.BOIS_FX.stepGrain(0.05, true, false, false);
  assert.equal(getByIdCalls, 3, 'dispose() must clear cached #filmGrainFx references');

  const fxSrc = read('js/15c-cinematic-fx.js');
  assert.match(fxSrc, /let uniformsDirty = false;/);
  assert.match(fxSrc, /if \(uniformsDirty\)/);
  assert.match(fxSrc, /else if \(!ctx\.enabled \|\| ctx\.softwareGl\) releaseRenderTarget\(\);/);
});

test('Rendering & allocation optimizations across sky, grass, weather, terrain, flocks, tree chunks, and shore life', () => {
  const skySrc = read('js/09-sky.js');
  assert.match(skySrc, /float az2=max\(az,0\.\);/);
  assert.match(skySrc, /vec3 wSkyAmb\(\)/);
  assert.match(skySrc, /vec3 wSA=wSkyAmb\(\);/);

  const grassSrc = read('js/14-grass.js');
  assert.match(grassSrc, /\(2\*GR\+1\)\*\*2-4/);
  assert.match(grassSrc, /if\(p\.m\.visible!==v\)p\.m\.visible=v;/);
  assert.match(grassSrc, /if\(p\.m\.count!==cnt\)p\.m\.count=cnt/);
  assert.equal(/vec3 sd=normalize\(uSunDir\)/.test(grassSrc), false);

  const flocksSrc = read('js/36-flocks-boats-fish.js');
  assert.match(flocksSrc, /if\(flockVisOk\)\{/);
  assert.match(flocksSrc, /d2<78400/);

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /\(FR\.intersectsSphere\(c\.s\)&&d2<tdLim\)\|\|\(shLim>0&&d2<shLim\)/);
  assert.match(loopSrc, /if\(c\.m\.visible!==vis\)c\.m\.visible=vis/);

  const wxSrc = read('js/12-weather.js');
  assert.match(wxSrc, /if\(rainL\.visible\)\{[\s\S]*camP\.copy\(cam\.position\)/);
  assert.match(wxSrc, /else\s*camInit=false/);

  const terrainMatSrc = read('js/02-terrain-material.js');
  assert.match(terrainMatSrc, /const im=x\.createImageData\(w,h\)/);
  assert.match(terrainMatSrc, /x\.putImageData\(im,0,0\)/);

  const shoreSrc = read('js/33-shore-life.js');
  assert.match(shoreSrc, /dx\*dx\+dz\*dz<30\.25/);
  const lakeSrc = read('js/34-lake-postcard.js');
  assert.match(lakeSrc, /dx\s*\*\s*dx\s*\+\s*dz\s*\*\s*dz\s*<\s*196/);
});

test('28-car-radio activates headlights at dusk and in low-visibility weather, plus balanced emissives', () => {
  const carSrc = read('js/28-car-radio.js');
  const fnStart = carSrc.indexOf('function updateCarLights()');
  const fnEnd = carSrc.indexOf('const CAR_FOOTPRINT', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart);
  const snippet = carSrc.slice(fnStart, fnEnd);

  const l0 = { intensity: 0 };
  const l1 = { intensity: 0 };
  const ctx = {
    CAR: {
      g: {},
      on: false,
      lights: [l0, l1],
      headMat: { emissiveIntensity: 0 },
      tailMat: { emissiveIntensity: 0 },
    },
    PC: { night: 0, dusk: 0 },
    tod: 0,
    WX: { st: { fog: 0, sc: 0, rain: 0 } },
    updateCarGlassMode() {},
  };
  vm.createContext(ctx);
  vm.runInContext(snippet, ctx);

  // Clear midday: headlights off
  ctx.updateCarLights();
  assert.equal(l0.intensity, 0);
  assert.equal(ctx.CAR.headMat.emissiveIntensity, 0.75);

  // Dusk/dawn: moderate low beam
  ctx.PC.dusk = 0.65;
  ctx.updateCarLights();
  assert.equal(l0.intensity, 1.45);
  assert.equal(ctx.CAR.headMat.emissiveIntensity, 1.35);

  // Daytime dense fog / storm: moderate low beam
  ctx.PC.dusk = 0;
  ctx.WX.st.fog = 0.6;
  ctx.updateCarLights();
  assert.equal(l1.intensity, 1.45);

  // Night: full beam
  ctx.WX.st.fog = 0;
  ctx.PC.night = 0.85;
  ctx.updateCarLights();
  assert.equal(l0.intensity, 2.5);
  assert.equal(ctx.CAR.headMat.emissiveIntensity, 1.75);
});

test('36f-shinkai guards sun glare depth projection and 10-lighting-time tints dust by dusk/night', () => {
  const shinkaiSrc = read('js/36f-shinkai.js');
  assert.match(shinkaiSrc, /if\s*\(v\.z\s*<\s*1\)/);
  assert.match(shinkaiSrc, /1\s*\+\s*dusk\s*\*\s*0\.14/);

  const lightSrc = read('js/10-lighting-time.js');
  assert.match(lightSrc, /if\(Math\.abs\(dustMat\.opacity-op\)>\.002\)dustMat\.opacity=op/);
  assert.match(lightSrc, /dustMat\.color\.setRGB\(/);
});

test('26-guide-map exposes accurate exploration percentage and car distance readout', () => {
  const mapSrc = read('js/26-guide-map.js');
  assert.match(mapSrc, /id="bgMapPct"/);
  assert.match(mapSrc, /window\.__boisExplorePct=bgExplorePct/);
  assert.match(mapSrc, /TRAER EL AUTO CERCA/);

  const fnStart = mapSrc.indexOf('function bgExplorePct()');
  const fnEnd = mapSrc.indexOf('function bgFlushExplored()', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart);
  const ctx = {
    BGM: { exp: new Uint8Array(2500) },
    window: {},
    Math,
  };
  vm.createContext(ctx);
  vm.runInContext(mapSrc.slice(fnStart, fnEnd), ctx);

  assert.equal(ctx.window.__boisExplorePct(), 0);
  for (let i = 0; i < 625; i++) ctx.BGM.exp[i] = 1;
  assert.equal(ctx.window.__boisExplorePct(), 25);
});

test('24-camera-album and 28-car-physics UI/HUD improvements are wired', () => {
  const camSrc = read('js/24-camera-album.js');
  assert.match(camSrc, /id="cfPips"/);
  assert.match(camSrc, /role',\s*'dialog'/);
  assert.match(camSrc, /aria-modal',\s*'true'/);
  assert.match(camSrc, /:focus-visible/);

  const physSrc = read('js/28-car-physics.js');
  assert.match(physSrc, /CAR\.radio !== __carLastRadio \|\| __carRadioT <= 0/);

  const cssSrc = read('css/main.css');
  assert.match(cssSrc, /\.modalClose:focus-visible/);
  assert.match(cssSrc, /#gtaMinimap:focus-visible/);
  assert.match(cssSrc, /prefers-reduced-motion:\s*reduce/);
});

test('Settings modal supports two-step safe reset to defaults via #menuResetDefaults', () => {
  const html = read('index.html');
  assert.match(html, /id="menuResetDefaults"/);
  assert.equal(/id="resetProgress"/i.test(html), false);

  const elements = new Map();
  const makeEl = (id, init = {}) => {
    const el = Object.assign({
      id,
      value: '',
      textContent: '',
      classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
      listeners: {},
      setAttribute() {},
      addEventListener(ev, fn) { (this.listeners[ev] ||= []).push(fn); },
      removeEventListener(ev, fn) {
        if (this.listeners[ev]) this.listeners[ev] = this.listeners[ev].filter(f => f !== fn);
      },
      focus() {},
    }, init);
    elements.set(id, el);
    return el;
  };

  makeEl('menuModalLayer', { querySelectorAll: () => [], querySelector: () => null });
  makeEl('settingsModal');
  makeEl('creditsModal');
  makeEl('exitModal');
  const resetBtn = makeEl('menuResetDefaults', { textContent: 'Restablecer' });
  const grain = makeEl('menuGrain', { value: '0.9' });
  const grainVal = makeEl('menuGrainVal');
  const mb = makeEl('menuMotionBlur', { value: '0.9' });
  const mbVal = makeEl('menuMotionBlurVal');
  const sens = makeEl('menuSens', { value: '0.005' });
  const vol = makeEl('menuVol', { value: '0.2' });

  const winListeners = {};
  const savedCalls = [];
  const msgs = [];
  const ctx = {
    window: {
      __boisIsSoftwareGl: false,
      addEventListener(ev, fn) { (winListeners[ev] ||= []).push(fn); },
      removeEventListener() {},
      __saveBoisCfg() { savedCalls.push(true); },
      BOIS_SCORE: { on: false },
      BOIS_FX: { syncGrain() {}, setMotionBlur(v) { ctx._mbSet = v; } },
    },
    document: {
      activeElement: null,
      getElementById: (id) => elements.get(id) || null,
      addEventListener() {},
      removeEventListener() {},
    },
    navigator: { hardwareConcurrency: 8 },
    SENS: 0.005,
    qi: 0,
    touch: false,
    BOIS_OPT: { vol: 0.2, bob: false, invY: true, grain: 0.9, motionBlur: 0.9 },
    MU: { on: false },
    AU: { on: false },
    WX: { st: { mode: 3 }, setMode(m) { this.st.mode = m; } },
    setQ(q) { ctx.qi = q; },
    boisSetVol(v) { ctx.BOIS_OPT.vol = v; },
    showMsg(m) { msgs.push(m); },
    setTimeout: () => 42,
    clearTimeout() {},
    Number, String, Object, Array, Math,
  };
  vm.createContext(ctx);
  vm.runInContext(read('js/ui/menu-modals.js'), ctx);
  assert.ok(winListeners.load?.length === 1);
  winListeners.load[0]();

  // First click arms confirmation without wiping user settings
  resetBtn.listeners.click[0]();
  assert.equal(resetBtn.textContent, '¿Confirmar?');
  assert.equal(ctx.BOIS_OPT.grain, 0.9);

  // Second click restores defaults
  resetBtn.listeners.click[0]();
  assert.equal(resetBtn.textContent, 'Restablecer');
  assert.equal(ctx.BOIS_OPT.grain, 0.25);
  assert.equal(ctx.BOIS_OPT.motionBlur, 0.35);
  assert.equal(ctx.BOIS_OPT.bob, true);
  assert.equal(ctx.BOIS_OPT.invY, false);
  assert.equal(ctx.BOIS_OPT.vol, 1);
  assert.equal(ctx.SENS, 0.0022);
  assert.equal(ctx.MU.on, true);
  assert.equal(ctx.AU.on, true);
  assert.equal(ctx.window.BOIS_SCORE.on, true);
  assert.equal(ctx.qi, 2);
  assert.equal(ctx.WX.st.mode, 0);
  assert.equal(grain.value, '0.25');
  assert.equal(grainVal.textContent, '25%');
  assert.equal(mb.value, '0.35');
  assert.equal(mbVal.textContent, '35%');
  assert.equal(sens.value, '0.0022');
  assert.equal(vol.value, '1');
  assert.ok(savedCalls.length >= 1);
  assert.ok(msgs[0].includes('restablecidos'));
});
