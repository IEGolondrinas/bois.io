import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const THREE = require(path.join(ROOT, 'vendor', 'three.min.js'));

test('04b-buildings-lore returns rotated facade angle from createComFrame and passes it to addNightPool', () => {
  const src = read('js/04b-buildings-lore.js');
  assert.match(src, /const createComFrame=\(cx,cz,side\)=>\{[\s\S]*?const ang=Math\.atan2\(fx,fz\);[\s\S]*?return\{g,cx,cz,floorY,fx,fz,rx,rz,ang,toWorld\};/);
  assert.match(src, /addNightPool\(fx0,fy0\+\.05,fz0,9\.5,5\.8,cf\.ang,col\)/);

  // Runtime check on DIRS & rotation math
  const fnStart = src.indexOf('const DIRS={E:[1,0]');
  const fnEnd = src.indexOf('const measureStorefront=', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart);
  const ctx = {
    THREE,
    Math,
    hAt: () => 4,
    groundAt: () => 4.2,
  };
  vm.createContext(ctx);
  vm.runInContext(src.slice(fnStart, fnEnd) + ';globalThis.__createComFrame=createComFrame;', ctx);

  for (const [side, expFx, expFz] of [['E', 1, 0], ['W', -1, 0], ['S', 0, 1], ['N', 0, -1]]) {
    const cf = ctx.__createComFrame(10, -20, side);
    assert.equal(cf.ang, Math.atan2(expFx, expFz));
    assert.equal(cf.g.rotation.y, cf.ang);
  }
});

test('18-poolrooms caps shadow spotlights to KS, warms up shadowMap during 24x24 render, and disposes cleanly', () => {
  const src = read('js/18-poolrooms.js');
  assert.match(src, /K=touch\?3:6,KS=touch\?2:3;/);
  assert.match(src, /l\.castShadow=i<KS;/);
  assert.match(src, /P\.L\[idx\]\.l\.castShadow=P\.shOn&&idx<KS/);
  assert.match(src, /function warmupRender\(\)\{[\s\S]*R\.shadowMap\.autoUpdate=false;R\.shadowMap\.needsUpdate=true[\s\S]*savedLights\.length/);

  const disposables = [];
  const winListeners = {};
  const removedEls = [];
  const docBody = {
    children: [],
    appendChild(el) { this.children.push(el); el.remove = () => { removedEls.push(el); }; },
  };
  let renderCalls = 0;
  let shadowRendered = false;
  const ctx = {
    THREE,
    Math, Number, Object, Array, Float32Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Set, Map, Promise, performance,
    setTimeout, clearTimeout,
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    window: { __boisRegisterDisposable: (fn) => disposables.push(fn) },
    document: {
      hidden: false,
      body: docBody,
      createElement() {
        return {
          width: 64, height: 64, style: {},
          setAttribute() {},
          getContext() {
            return {
              fillStyle: '', strokeStyle: '', lineWidth: 1,
              fillRect() {}, strokeRect() {}, beginPath() {}, arc() {}, fill() {},
              createRadialGradient() { return { addColorStop() {} }; },
            };
          },
        };
      },
      getElementById: () => null,
    },
    addEventListener(ev, fn) { (winListeners[ev] ||= []).push(fn); },
    removeEventListener(ev, fn) {
      if (winListeners[ev]) winListeners[ev] = winListeners[ev].filter(f => f !== fn);
    },
    touch: false,
    WL: 1.4,
    S: { on: true, x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, sw: false, fly: false, crouch: false },
    AU: { ctx: null, on: false, nb: null },
    cam: (() => { const c = new THREE.PerspectiveCamera(60, 1.5, 0.1, 2600); c.position.set(0, 5, 0); return c; })(),
    R: {
      shadowMap: { enabled: true, autoUpdate: true, needsUpdate: false },
      info: { memory: { geometries: 0, textures: 0 }, programs: [] },
      compile() {},
      setRenderTarget() {},
      render() {
        renderCalls++;
        if (ctx.R.shadowMap.needsUpdate) shadowRendered = true;
      },
    },
    keys: {},
    jv: { x: 0, y: 0 },
    jumpQ: false,
    auHit() {},
    showMsg() {},
    ground: () => 2,
    hAt: () => 2,
    lin: (r, g, b) => new THREE.Color(r, g, b),
    tileSet: () => { const t = new THREE.Texture(); return { map: t, bump: t, rough: t }; },
    wallSet: () => { const t = new THREE.Texture(); return { map: t, bump: t, rough: t }; },
    ceilSet: () => { const t = new THREE.Texture(); return { map: t, bump: t }; },
    signAtlas: () => new THREE.Texture(),
    rippleTex: () => new THREE.Texture(),
    causticTex: () => new THREE.Texture(),
    shaftTex: () => new THREE.Texture(),
    getTex: () => ({ sanctuarySteleTex: () => new THREE.Texture() }),
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src + ';globalThis.__PR=PR;', ctx);

  // Run priority preload + warmup
  return ctx.__PR.preload({ priority: true }).then(() => {
    assert.ok(ctx.__PR.built, 'PR should be built after preload');
    assert.equal(ctx.__PR.L.length, 6);
    const casters = ctx.__PR.L.filter((x) => x.l.castShadow).length;
    assert.equal(casters, 3, 'Only KS=3 spotlights should cast shadows on desktop');
    assert.ok(renderCalls >= 1 && shadowRendered, 'warmupRender should trigger a shadowMap update during preload');
    assert.equal(ctx.R.shadowMap.autoUpdate, true, 'shadowMap.autoUpdate should be restored after warmup');

    // Dispose via registered handler and verify idempotency
    assert.equal(disposables.length, 1);
    disposables[0]();
    disposables[0]();
    assert.equal(ctx.__PR.scene, null);
    assert.equal(ctx.__PR.built, false);
    assert.equal(ctx.__PR.L.length, 0);
    assert.equal(removedEls.length, 2, 'Poolrooms fade & exit DOM elements should be removed on dispose');
    assert.equal((winListeners.keydown || []).length, 0, 'Poolrooms keydown listener should be removed on dispose');
  });
});

test('36h-night-train batches smoke into 1 Points and wisps into 1 InstancedMesh, omits build spam, and disposes idempotently', () => {
  const src = read('js/36h-night-train.js');
  assert.equal(/console\.log\(\s*['"]\[BOIS\] vía secreta/.test(src), false, 'stepTrackBuild must not log unconditionally');

  const scene = new THREE.Scene();
  const disposables = [];
  const RD = class extends Date { constructor(...a) { a.length ? super(...a) : super(2026, 11, 10); } };
  const logs = [];
  const ctx = {
    THREE, scene, WL: 1.4,
    S: { on: true, x: 0, z: 0 }, CIN: { on: false }, PR: { on: false },
    AU: { on: false, ctx: null },
    auHit() {}, showMsg() {},
    hAt: (x, z) => (x > 250 ? 0 : 5 + 3 * Math.sin(x / 80) + 2 * Math.cos(z / 60)),
    Date: RD,
    console: { log: (...a) => logs.push(a.join(' ')), warn: () => {}, info: () => {} },
    Math, setTimeout, clearTimeout,
    window: { __boisRegisterDisposable: (fn) => disposables.push(fn) },
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);

  ctx.window.__boisTren('demo');
  let t = 0;
  for (let i = 0; i < 40; i++) {
    t += 0.1;
    ctx.BOIS_LIFE({ night: 1, dusk: 0 }, t);
  }
  assert.equal(logs.length, 0, 'Train construction must not spam console.log');

  const ptsObjs = scene.children.filter((o) => o.isPoints);
  const instMeshes = scene.children.filter((o) => o.isInstancedMesh);
  assert.equal(ptsObjs.length, 1, 'Smoke must be batched into exactly 1 THREE.Points object');
  assert.equal(instMeshes.length, 1, 'Wisps must be batched into exactly 1 THREE.InstancedMesh object');
  assert.equal(ptsObjs[0].visible, true, 'Smoke points should become visible when train runs');

  // Poolrooms hiding must hide smokePts & wispMesh
  ctx.PR.on = true;
  t += 0.1;
  ctx.BOIS_LIFE({ night: 1, dusk: 0 }, t);
  assert.equal(ptsObjs[0].visible, false);
  assert.equal(instMeshes[0].visible, false);

  // Dispose idempotently
  assert.equal(disposables.length, 1);
  disposables[0]();
  disposables[0]();
  assert.equal(scene.children.length, 0, 'All train objects (track, train, smokePts, wispMesh) must be removed on dispose');
});

test('28-car-radio and 28-car-physics batch tire smoke into 1 THREE.Points and dispose idempotently', () => {
  const radioSrc = read('js/28-car-radio.js');
  const physSrc = read('js/28-car-physics.js');

  const initStart = radioSrc.indexOf('function carInitFx()');
  const initEnd = radioSrc.indexOf('function updateCarLights()', initStart);
  const dispStart = radioSrc.indexOf('let __carDisposed = false;');
  assert.ok(initStart > 0 && initEnd > initStart && dispStart > initEnd);

  const stepStart = physSrc.indexOf('function carFxStep(');
  const stepEnd = physSrc.indexOf('function carCamera(', stepStart);
  assert.ok(stepStart > 0 && stepEnd > stepStart);

  const scene = new THREE.Scene();
  const disposables = [];
  const ctx = {
    THREE, scene, Math, Number, Float32Array,
    CAR: { g: new THREE.Group(), yaw: 0, vx: 0, vz: 0, slip: 0.9, air: false },
    carForward: () => ({ x: -Math.sin(ctx.CAR.yaw || 0), z: -Math.cos(ctx.CAR.yaw || 0) }),
    carWheelWorld: (_wi, out) => { out[0] = 1; out[1] = 2; return out; },
    __cwh: [0.5, 0.5, 0.5, 0.5],
    __cwwTmp: [0, 0],
    window: { __boisRegisterDisposable: (fn) => disposables.push(fn) },
    document: {
      createElement() {
        return {
          width: 64, height: 64,
          getContext() {
            return {
              fillStyle: '', fillRect() {},
              createRadialGradient() { return { addColorStop() {} }; },
            };
          },
        };
      },
      getElementById: () => null,
    },
  };
  scene.add(ctx.CAR.g);
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(
    radioSrc.slice(initStart, initEnd) + '\n' +
    physSrc.slice(stepStart, stepEnd) + '\n' +
    radioSrc.slice(dispStart),
    ctx,
  );

  ctx.carInitFx();
  const sprites = scene.children.filter((o) => o.isSprite);
  const points = scene.children.filter((o) => o.isPoints);
  assert.equal(sprites.length, 0, 'Must not allocate 20 individual Sprite draw calls');
  assert.equal(points.length, 1, 'Must allocate 1 batched THREE.Points for exhaust/skid smoke');
  assert.equal(points[0].visible, false);

  // Step while drifting on dry road
  ctx.carFxStep(0.05, true, 12, 0, 1.5, { water: false, wet: 0, sand: false, trail: false });
  assert.equal(points[0].visible, true, 'Smoke points should activate when particles emit');
  assert.ok(ctx.CAR.smoke.al.some((a) => a > 0));

  // Expire particles
  for (let i = 0; i < 40; i++) {
    ctx.CAR.slip = 0;
    ctx.carFxStep(0.05, false, 0, 0, 0, { water: false, wet: 0, sand: false, trail: false });
  }
  assert.equal(points[0].visible, false, 'Smoke points should hide when no particles are active');

  assert.equal(disposables.length, 1);
  disposables[0]();
  disposables[0]();
  assert.equal(ctx.CAR.smoke, null);
  assert.equal(ctx.CAR.skid, null);
  assert.equal(ctx.CAR.g, null);
  assert.equal(scene.children.length, 0);
});

test('20-life-bridge-towers merges liftGrp with shared ring/disc geometries and disposes LIFE, bridge, towers, skywalk & lifts', () => {
  const src = read('js/20-life-bridge-towers.js');
  assert.match(src, /padRingGeo\.userData=\{shared:true\}/);
  assert.match(src, /padDiscGeo\.userData=\{shared:true\}/);
  assert.match(src, /window\.__boisMergeStaticGroup\?\.\(liftGrp\)/);

  const scene = new THREE.Scene();
  const disposables = [];
  const mergedGroups = [];
  const byId = new Map();
  const makeEl = (tag = 'div', id = '') => ({
    tagName: String(tag).toUpperCase(),
    id,
    width: 256, height: 256,
    style: {}, textContent: '',
    setAttribute() {},
    appendChild(c) { if (c && c.id) byId.set(c.id, c); return c; },
    remove() { byId.delete(this.id); },
  });
  const ctx = {
    THREE, scene, Math, Number, Object, Array, Set, Map,
    Float32Array, Uint16Array, Uint32Array,
    touch: false,
    WL: 1.4, S: { on: true, x: 0, y: 5, z: 0, vy: 0, fly: false, sw: false, crouch: false, ladder: null },
    PC: { night: 0, dusk: 0 }, PR: { on: false }, CAR: { on: false }, AU: { on: false, ctx: null },
    SKY: { ov: 0 }, WIN: { u: { value: 0 }, t: { value: 0 }, upd: null },
    LADDERS: [], arSpots: [{ x: 0, z: 0 }],
    cam: new THREE.PerspectiveCamera(60, 1.5, 0.1, 1000),
    sunTex: new THREE.Texture(),
    document: {
      body: makeEl('body'),
      createElement: (tag) => makeEl(tag),
      getElementById: (id) => byId.get(id) || null,
    },
    window: {
      __boisRegisterDisposable: (fn) => disposables.push(fn),
      __boisMergeStaticGroup: (g) => { mergedGroups.push(g); },
      __boisAddBlockBox() {},
      __boisClearBlockBoxes() {},
      __boisSetSurface() {},
      __boisTowerLiftPrompt: null,
    },
    ground: () => 4.5,
    hAt: () => 4.5,
    onGround: () => true,
    showMsg() {},
    showLore() {},
    __bw() {},
    auHit() {},
    addBoxCol() {},
    canvasTex: () => new THREE.Texture(),
    __mkCanvTex: () => new THREE.Texture(),
    merge: (arr) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
      void arr;
      return g;
    },
    lin: (r, g, b) => new THREE.Color(r, g, b),
    _twrPos: { tx: -38, tz: -16.88, ty: 4.5 },
    _twrPosE: { tx: 3, tz: -16.25, ty: 4.5 },
  };
  Object.assign(ctx.window, { __boisRegisterDisposable: ctx.window.__boisRegisterDisposable, __boisMergeStaticGroup: ctx.window.__boisMergeStaticGroup, __boisAddBlockBox: ctx.window.__boisAddBlockBox });
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);

  // Trigger LIFE creation & warmup before disposal to verify full LIFE cleanup too
  ctx.window.__boisWarmupLife?.();

  assert.ok(mergedGroups.length >= 2, 'Bridge, towers/skywalk, and liftGrp should be passed to __boisMergeStaticGroup');
  assert.ok(scene.children.length >= 5, 'LIFE, bridge, towers, skywalk, and lift groups should be in scene');
  assert.ok(disposables.length >= 1, 'Cleanups should register on __boisRegisterDisposable');

  ctx.window.__boisTowerLiftDispose();
  ctx.window.__boisTowerLiftDispose();
  for (const fn of disposables) fn();
  assert.equal(scene.children.length, 0, 'All life/bridge/tower/skywalk/lift objects must be removed from scene after dispose');
});

test('All audited scene modules register __boisRegisterDisposable, 36d gates console.info behind BOIS_DEV, and .gitignore ignores dist and aistudio artifacts', () => {
  const modulesWithDisposables = [
    'js/04-buildings.js',
    'js/06-vegetation.js',
    'js/09-sky.js',
    'js/10-lighting-time.js',
    'js/14-grass.js',
    'js/16-water-life-aurora.js',
    'js/18-poolrooms.js',
    'js/20-life-bridge-towers.js',
    'js/28-car-radio.js',
    'js/36-flocks-boats-fish.js',
    'js/36d-world-polish.js',
    'js/36h-night-train.js',
  ];
  for (const rel of modulesWithDisposables) {
    assert.match(read(rel), /__boisRegisterDisposable/, `${rel} must register cleanup on __boisRegisterDisposable`);
  }

  const wpSrc = read('js/36d-world-polish.js');
  assert.match(wpSrc, /window\.BOIS_DEV\)\s*console\.info\(['"]BOIS\.IO · entorno añadido['"]/);

  const gi = read('.gitignore');
  assert.match(gi, /(^|\n)dist\/(\n|$)/);
  assert.match(gi, /(^|\n)public\/assets\/aistudio\/(\n|$)/);
});
