import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Sky and water shaders expose LOD uniforms and water horizon blend synced from setQ', () => {
  const skySrc = read('js/09-sky.js');
  assert.match(skySrc, /uCloudQ:\{value:1\}/);
  assert.match(skySrc, /if\(uCloudQ>\.5&&y>-0\.01\)/);
  assert.match(skySrc, /uWaterLowQ:\{value:window\.__boisIsSoftwareGl\?1:0\}/);
  assert.match(skySrc, /if\(uWaterLowQ<\.5&&wdist<110\.\)wg\+=wDet\(/);
  assert.match(skySrc, /float wHorFade=smoothstep\(420\.,1150\.,wdist\)\*wFront;/);

  const qSrc = read('js/17-quality.js');
  assert.match(qSrc, /sky\.material\.uniforms\.uCloudQ\.value=lowShader/);
  assert.match(qSrc, /waterMat\.userData\.waterShader\.uniforms\.uWaterLowQ\.value=lowShader\?0:1/);

  // Test setQ toggling uCloudQ and uWaterLowQ in a minimal sandbox
  const ctx = {
    THREE: {
      Frustum: function () {},
      Matrix4: function () {},
      Clock: function () {},
    },
    devicePixelRatio: 2,
    touch: false,
    navigator: { hardwareConcurrency: 8 },
    window: { __boisIsSoftwareGl: false },
    dpr: 1,
    dprMax: 1,
    resize: () => {},
    showMsg: () => {},
    spU: { uHQ: { value: 0 } },
    scene: { fog: { density: 0 }, traverse: () => {} },
    sky: { material: { uniforms: { uCloudQ: { value: 1 } } } },
    waterMat: { userData: { waterShader: { uniforms: { uWaterLowQ: { value: 0 } } } } },
    sun: { castShadow: true, shadow: { mapSize: { x: 1024, set() {} }, map: null } },
    R: { setPixelRatio: () => {}, shadowMap: { enabled: true, needsUpdate: false } },
  };
  vm.createContext(ctx);
  vm.runInContext(qSrc + '; this.setQ = setQ;', ctx);

  ctx.setQ(0, false); // Baja
  assert.equal(ctx.sky.material.uniforms.uCloudQ.value, 0);
  assert.equal(ctx.waterMat.userData.waterShader.uniforms.uWaterLowQ.value, 1);

  ctx.setQ(2, false); // Alta
  assert.equal(ctx.sky.material.uniforms.uCloudQ.value, 1);
  assert.equal(ctx.waterMat.userData.waterShader.uniforms.uWaterLowQ.value, 0);
});

test('sunTreeOcclusion performs fast sphere-distance reject before dot projection and excludes far chunks', () => {
  const shSrc = read('js/36f-shinkai.js');
  assert.match(shSrc, /const maxR = maxT \+ sr, d2 = ocx \* ocx \+ ocy \* ocy \+ ocz \* ocz;\s*if \(d2 > maxR \* maxR\) continue;/);

  const start = shSrc.indexOf('// <sun-occlusion>');
  const end = shSrc.indexOf('// </sun-occlusion>');
  const snippet = shSrc.slice(start, end);

  let geometryAccessCount = 0;
  const farChunk = {
    s: { center: { x: 300, y: 0, z: 300 }, radius: 10 },
    m: {
      get geometry() { geometryAccessCount++; return null; },
      instanceMatrix: { array: new Float32Array(16) },
    },
  };
  const ctx = { Math, treeChunks: [farChunk] };
  vm.createContext(ctx);
  vm.runInContext(snippet + '; this.sunTreeOcclusion = sunTreeOcclusion;', ctx);

  const res = ctx.sunTreeOcclusion(0, 2, 0, 0, 0.2, 1, 95);
  assert.equal(res, 0);
  assert.equal(geometryAccessCount, 0, 'Far tree chunk should be skipped before accessing instance geometry');
});

test('21-main-loop-config throttles stationary shadow map refreshes without starving moving scenes', () => {
  const loopSrc = read('js/21-main-loop-config.js');
  let rafCbs = [];
  let timers = [];
  let shadowUpdates = 0;
  const shadowMap = {
    enabled: true,
    _needs: false,
    get needsUpdate() { return this._needs; },
    set needsUpdate(v) { if (v) shadowUpdates++; this._needs = v; },
  };
  const ctx = {
    window: {
      __boisIsSoftwareGl: false,
      __boisHasStartedGame: true,
      __boisUpdateMinimap: () => {},
      __boisCamFinderClose: () => {},
    },
    document: { hidden: false, body: { dataset: {}, classList: { toggle() {} } }, addEventListener() {} },
    addEventListener: () => {},
    requestAnimationFrame: (fn) => { rafCbs.push(fn); return rafCbs.length; },
    cancelAnimationFrame: () => {},
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: () => {},
    setInterval: () => 1,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => '{}', setItem: () => {} },
    cl: { getDelta: () => 0.05 }, // matches clamped frame dt
    S: { on: true, x: 10, y: 2, z: 10, vy: 0, yaw: 0, pitch: 0, fly: false, sw: false },
    AP: { lock: true },
    PR: { on: false },
    CAR: { on: false },
    CIN: { on: false },
    TM: { mode: 1 },
    trT: 1,
    AU: { ctx: null, on: true },
    MU: { on: true },
    QS: [{ sh: 1, td: 100 }, { sh: 1, td: 160 }, { sh: 1, td: 200 }, { sh: 1, td: 240 }],
    qi: 1, // shTick = 0.28
    SENS: 0.0022,
    BOIS_OPT: { vol: 1, bob: true, invY: false },
    dpr: 1, dprMax: 1, fa: 0, fc: 0, fps: 60, __fpsLowTime: 0, __fpsHighTime: 0,
    idleRendered: false, touch: false, uw: false, bobT: 0, bobA: 0, WL: 1.4, PC: null,
    sky: { position: { copy() {} } },
    water: { position: { x: 0, z: 0 } },
    waterMat: { userData: {} },
    WX: { upd() {} },
    sun: { castShadow: true, userData: {}, position: { set() {} }, target: { position: { set() {} }, updateMatrixWorld() {} } },
    cam: {
      position: { x: 10, y: 3.7, z: 10, set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
      rotation: { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; } },
      updateMatrixWorld() {}, matrixWorld: {}, matrixWorldInverse: { copy() { return this; }, invert() {} }, projectionMatrix: {},
    },
    PM: { multiplyMatrices() {} },
    FR: { setFromProjectionMatrix() {} },
    treeChunks: [],
    R: { shadowMap },
    shot: false, shotDl: false, msgT: 0, keys: {}, jumpQ: false, jv: { x: 0, y: 0 },
    setQ: () => {}, setUW: () => {}, camFx: () => {}, skyFrame: () => {},
    updateForestMood: () => {}, worldPolishFrame: () => {}, lifeFrame: () => {},
    fauna: () => {}, animateAwakeItems: () => {}, animatePhotos: () => {},
    grass: () => {}, worldLife: () => {}, drawWorld: () => {}, auUpd: () => {}, musTick: () => {},
    carUiFrame: () => {}, checkCarNearby: () => {}, checkPhotos: () => {},
    JSON, Math, Number, Array, Object,
  };
  ctx.globalThis = ctx;
  ctx.$ = () => null;
  vm.createContext(ctx);
  vm.runInContext(read('js/21a-frame-scheduler.js'), ctx);
  vm.runInContext(read('js/21b-frame-lifecycle.js'), ctx);
  vm.runInContext(loopSrc + '; this.frame = frame; this.PERF = PERF;', ctx);
  ctx.TM.mode = 1;

  // Frame 1 initializes __boisLastInSubZone -> ignore initial warmup flag, then run 5 stationary frames to hit shTick=0.28
  ctx.frame();
  shadowUpdates = 0;
  for (let i = 0; i < 5; i++) ctx.frame();
  assert.equal(shadowUpdates, 1, 'First shadow window after start updates shadow map');

  // Next 12 frames (0.60s) while completely stationary must skip redundant shadow redraw (< 1.25s cap)
  for (let i = 0; i < 12; i++) ctx.frame();
  assert.equal(shadowUpdates, 1, 'Stationary camera skips redundant shTick shadow redraw before 1.25s cap');

  // Moving the camera past threshold triggers immediate shadow redraw on next frame
  ctx.S.x = 12;
  ctx.frame();
  assert.equal(shadowUpdates, 2, 'Moving player triggers shadow redraw immediately after stationary skip');
});

test('Weather storm sprites, forest dust, park swans, and logs skip wasted per-frame work', () => {
  const wx = read('js/12-weather.js');
  assert.match(wx, /if\(stormVis\)\{stormWasVis=true;/);
  assert.match(wx, /if\(!subOff&&waterMat\.userData\.waterShader\)/);

  const light = read('js/10-lighting-time.js');
  assert.match(light, /if\(\(typeof qi!=='undefined'&&qi===0\)\|\|window\.__boisIsSoftwareGl\)\{forestMood\.visible=false;forestBirds\(dt\);return\}/);

  const park = read('js/13-park-fireflies-rainbow.js');
  assert.equal(/swanGroup\.children\.forEach/.test(park), false, 'park swans update should avoid swanGroup.children.forEach closure per frame');

  const wp = read('js/36d-world-polish.js');
  assert.equal(/new THREE\.Vector3\(Math\.cos\(a\)/.test(wp), false, 'world-polish log loop should reuse _logDir');

  const tel = read('js/37c-telemetry.js');
  assert.match(tel, /idleTo:0/);
  assert.match(tel, /clearTimeout\(_rt\.idleTo\)/);
});
