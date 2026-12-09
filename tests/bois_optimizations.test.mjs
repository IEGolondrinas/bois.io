import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('CSS hides .mBadge[hidden] and omits live-WebGL backdrop-filter on HUDs', () => {
  const css = read('css/main.css');
  assert.match(css, /\.mBadge\[hidden\]\s*\{\s*display:\s*none;\s*\}/);

  const liveOverlaySelectors = [
    '#carHud',
    '#carPrompt',
    '#tb',
    '.mBadge',
    '.mNav button',
    '#controlsPanel',
  ];
  for (const sel of liveOverlaySelectors) {
    const idx = css.indexOf(sel);
    assert.notEqual(idx, -1, `Missing selector ${sel}`);
    const block = css.slice(idx, css.indexOf('}', idx) + 1);
    assert.equal(/backdrop-filter\s*:/.test(block), false, `${sel} should not use backdrop-filter`);
  }

  for (const file of [
    'js/26-guide-map.js',
    'js/11-player-input.js',
    'js/37b-debug.js',
    'js/08-fauna-journal.js',
  ]) {
    assert.equal(/backdrop-filter/.test(read(file)), false, `${file} should not use backdrop-filter`);
  }
});

test('lerpP mutates existing color arrays in place without per-frame allocation', () => {
  const src = read('js/10-lighting-time.js');
  const match = src.match(/function lerpP\(o,a,b,e\)\{[\s\S]*?\n\}/) || src.match(/function lerpP\(o,a,b,e\)\{[^\n]+\}/);
  assert.ok(match, 'lerpP function not found');
  const ctx = {};
  vm.runInNewContext(match[0], ctx);

  const dirRef = [0, 0, 0];
  const out = { si: 0, dir: dirRef, n: 'old' };
  const a = { si: 1, dir: [0, 1, 0], n: 'A' };
  const b = { si: 3, dir: [1, 0, 1], n: 'B' };

  ctx.lerpP(out, a, b, 0.5);
  assert.equal(out.dir, dirRef, 'lerpP should reuse existing array reference');
  assert.equal(out.si, 2);
  assert.deepEqual(out.dir, [0.5, 0.5, 0.5]);
  assert.equal(out.n, 'B');
});

test('Weather thunder and frog croaks guard against paused/hidden/muted playback', () => {
  const weather = read('js/12-weather.js');
  assert.match(weather, /if\(AU\.ctx&&AU\.on&&S\.on&&!PR\.on&&!document\.hidden\)/);

  const fauna = read('js/08-fauna-journal.js');
  assert.match(fauna, /AU\.on&&S\.on&&!PR\.on&&!document\.hidden/);
});

test('carStep skips carEvaluateSpot when angular delta dYaw is negligible', () => {
  const carSrc = read('js/28-car-physics.js');
  assert.match(carSrc, /const dYaw = rn \* h, nextYaw = CAR\.yaw \+ dYaw;\s*if \(Math\.abs\(dYaw\) >= 1e-5\)/);
  assert.match(carSrc, /function carWheelWorld\(i, out\)/);
});

test('__boisComputeInstBounds computes accurate world boundingSphere and skips zero-scale instances', () => {
  const src = read('js/01-core-renderer.js');
  const start = src.indexOf('window.__boisComputeInstBounds=function');
  const end = src.indexOf('// Agrupa y fusiona mallas', start);
  assert.ok(start >= 0 && end > start, '__boisComputeInstBounds block not found');
  const fnSrc = src.slice(start, end);

  const Vec3 = function (x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; };
  const Sphere = function (center, radius) { this.center = center; this.radius = radius; };
  const ctx = { window: {}, THREE: { Vector3: Vec3, Sphere } };
  vm.runInNewContext(fnSrc, ctx);

  const arr = new Float32Array(3 * 16);
  // Instance 0 at (100, 10, 50) scale 2
  arr.set([2, 0, 0, 0,  0, 2, 0, 0,  0, 0, 2, 0,  100, 10, 50, 1], 0);
  // Instance 1 at (140, 20, 90) scale 1
  arr.set([1, 0, 0, 0,  0, 1, 0, 0,  0, 0, 1, 0,  140, 20, 90, 1], 16);
  // Instance 2 hidden (zero scale) at (-999, -999, -999)
  arr.set([0, 0, 0, 0,  0, 0, 0, 0,  0, 0, 0, 0,  -999, -999, -999, 1], 32);

  const im = {
    count: 3,
    frustumCulled: false,
    geometry: { boundingSphere: { center: new Vec3(0, 1, 0), radius: 1.5 } },
    instanceMatrix: { array: arr },
  };
  ctx.window.__boisComputeInstBounds(im);
  assert.equal(im.frustumCulled, true);
  assert.ok(im.boundingSphere.center.x > 110 && im.boundingSphere.center.x < 130, 'center.x should reflect world instances, ignoring hidden zero-scale');
  assert.ok(im.boundingSphere.center.y > 10 && im.boundingSphere.center.y < 25, 'center.y should use arr[o+13]');
  assert.ok(im.boundingSphere.center.z > 60 && im.boundingSphere.center.z < 80, 'center.z should reflect world instances');
  assert.ok(im.boundingSphere.radius > 28 && im.boundingSphere.radius < 45, 'radius must enclose scaled bounding spheres');
});

test('Shinkai glare throttles sun occlusion, main loop stabilizes DPR and isolates Poolrooms subzone', () => {
  const shSrc = read('js/36f-shinkai.js');
  assert.match(shSrc, /lastOccT/);
  assert.match(shSrc, /nowT\s*-\s*lastOccT\s*>=\s*70/);

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /if\s*\(rawDt\s*<=\s*\.14\)/);
  assert.match(loopSrc, /__fpsLowTime\s*>=\s*6/);
  assert.match(loopSrc, /__fpsHighTime\s*>=\s*18/);
  assert.match(loopSrc, /window\.__boisDprCooldown\s*=\s*20/);
  assert.match(loopSrc, /const inSubZone\s*=\s*PR\.on/);
  assert.match(loopSrc, /if\s*\(!uw\s*&&\s*!inSubZone\s*&&\s*PERF\.shadow\s*>=\s*shTick\s*\+\s*shBudgetBoost\)/);

  const wxSrc = read('js/12-weather.js');
  assert.match(wxSrc, /const subOff\s*=\s*uw\s*\|\|\s*PR\.on/);
});

test('Menu skips 3D warmup/render before start while keeping tighter tree bounds and shadow limits', () => {
  const bootSrc = read('js/37-boot.js');
  assert.equal(/WebGLRenderTarget\(16,\s*16/.test(bootSrc), false, 'boot must not run 3D beach WebGLRenderTarget warmup');
  assert.equal(/R\.compile\(scene,\s*cam\)/.test(bootSrc), false, 'boot must not compile 3D beach scene on the menu');

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /!idleRendered\s*&&\s*window\.__boisHasStartedGame/);
  assert.match(loopSrc, /tdLim\s*=\s*Math\.max\(165,\s*QS\[qi\]\.td\s*\+\s*tdExtra\)\s*\*\*\s*2/);
  assert.match(loopSrc, /shLim\s*=\s*R\.shadowMap\.enabled\s*\?\s*\(perfReduced\s*\?\s*8100\s*:\s*12100\)\s*:\s*0/);
});

test('Night train deduplicates geometries/materials across cars and Poolrooms splits background GPU warmup', () => {
  const trnSrc = read('js/36h-night-train.js');
  assert.match(trnSrc, /const geoCache=\{\},matCache=\{\}/);
  assert.match(trnSrc, /function stepPrep\(\)/);
  assert.match(trnSrc, /G\.name='nightTrainTrack'/);
  assert.match(trnSrc, /T\.name='nightTrain'/);

  const prSrc = read('js/18-poolrooms.js');
  assert.match(prSrc, /function warmupCompile\(\)/);
  assert.match(prSrc, /function warmupRender\(\)/);
  assert.match(prSrc, /loadMark\('gpu_compile'/);
});

test('Reclassifies legacy Tree building/tower/windmill meshes into solid architectural groups with collision and remodeling', () => {
  const bldSrc = read('js/04-buildings.js');
  const colSrc = read('js/05-collision.js');
  const terSrc = read('js/03-terrain-heights.js');
  const wxSrc = read('js/12-weather.js');

  assert.equal(/G\.name==='Tree'/.test(terSrc), false, 'terrain height pinning must not skip Tree structures');
  assert.equal(/\[\s*'Tree'/.test(wxSrc), false, 'autumn weather must not tint buildings via Tree material');

  class Vec3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
  class Matrix4 { clone() { return new Matrix4(); } compose() { return this; } }
  class Obj3D {
    constructor() { this.position = new Vec3(); this.rotation = { x: 0, y: 0, z: 0, set() {} }; this.scale = new Vec3(1, 1, 1); this.matrix = new Matrix4(); this.children = []; this.userData = {}; }
    add(...a) { this.children.push(...a); }
    updateMatrix() {}
  }
  class BufferAttr { constructor(array, itemSize, normalized) { this.array = array; this.itemSize = itemSize; this.normalized = !!normalized; } }
  class BufferGeo { constructor() { this.attributes = {}; this.index = null; } setAttribute(k, v) { this.attributes[k] = v; } setIndex(i) { this.index = i; } }
  class Mesh extends Obj3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } }
  class InstMesh extends Mesh { constructor(g, m, c) { super(g, m); this.count = c; this.instanceMatrix = { needsUpdate: false }; } setMatrixAt() {} }
  class Sphere { constructor(c, r) { this.center = c; this.radius = r; } }
  const THREE = {
    BufferAttribute: BufferAttr, BufferGeometry: BufferGeo, Mesh, InstancedMesh: InstMesh,
    BoxGeometry: BufferGeo, PlaneGeometry: BufferGeo, Group: Obj3D, Object3D: Obj3D,
    Vector3: Vec3, Color: function () {}, Sphere,
    MeshStandardMaterial: function (o) { return Object.assign({}, o); },
    MeshBasicMaterial: function (o) { return Object.assign({}, o); },
    DoubleSide: 2, ClampToEdgeWrapping: 1001,
  };
  const added = [];
  const ctx = {
    THREE, window: {}, scene: { add(m) { added.push(m); } },
    lin: (r, g, b) => ({ r, g, b }), canvasTex: () => ({}), hAt: () => 0,
    AB: [], AP: {}, atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  };
  vm.runInNewContext(read('data/mesh-data.js') + ';this.META=META;this.B64=B64;', ctx);
  const b = Buffer.from(ctx.B64, 'base64');
  const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  ctx.buf = buf; ctx.O = ctx.META.off; ctx.NV = ctx.META.nv;
  ctx.pos = new Float32Array(buf, ctx.O.pos, ctx.NV * 3);
  ctx.nrm = new Int8Array(buf, ctx.O.nrm, ctx.NV * 3);
  ctx.idx = new Uint16Array(buf, ctx.O.idx, ctx.META.ni);

  vm.runInNewContext(bldSrc + ';this.solid=solid;this.GM=GM;', ctx);
  vm.runInNewContext(colSrc + ';this.ground=ground;this.blocked=blocked;', ctx);

  assert.equal(ctx.GM.Tree, undefined, 'GM.Tree foliage material must not be used for buildings');
  assert.equal(ctx.blocked(470.0, 4.0, -106.0), true, 'reclassified house front wall must block');
  assert.equal(ctx.blocked(470.0, 4.0, -108.3), false, 'reclassified house front doorway remains passable');
  assert.equal(ctx.blocked(477.0, 4.0, -108.3), true, 'reclassified house back wall must block');
  assert.ok(ctx.ground(473.5, -108.3, 12) > 9.5, 'reclassified house roof must support ground()');
  assert.equal(ctx.blocked(471.3, 4.0, -99.9), true, 'reclassified windmill leg must block');
  assert.ok(ctx.ground(-405.5, 381, 7) > 5.8, 'reclassified floor slab must support ground()');
  assert.ok(ctx.ground(-149.7, 291.6, 9) > 7.0, 'reclassified watchtower deck must support ground()');
});

test('Watchtower and building ladders register climbable paths up to decks and back down cleanly', () => {
  const bldSrc = read('js/04-buildings.js');
  const colSrc = read('js/05-collision.js');
  const loopSrc = read('js/21-main-loop-config.js');
  const inputSrc = read('js/11-player-input.js');

  assert.match(inputSrc, /ladder:\s*null/);
  assert.match(inputSrc, /__boisLadderInteract/);
  assert.match(loopSrc, /__boisStepLadder/);

  class Vec3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { return this.set(v.x, v.y, v.z); } }
  class Matrix4 { clone() { return new Matrix4(); } compose() { return this; } }
  class Obj3D {
    constructor() { this.position = new Vec3(); this.rotation = { x: 0, y: 0, z: 0, set() {} }; this.scale = new Vec3(1, 1, 1); this.matrix = new Matrix4(); this.children = []; this.userData = {}; }
    add(...a) { this.children.push(...a); }
    updateMatrix() {}
  }
  class BufferAttr { constructor(array, itemSize, normalized) { this.array = array; this.itemSize = itemSize; this.normalized = !!normalized; } }
  class BufferGeo { constructor() { this.attributes = {}; this.index = null; } setAttribute(k, v) { this.attributes[k] = v; } setIndex(i) { this.index = i; } computeVertexNormals() {} }
  class Mesh extends Obj3D { constructor(g, m) { super(); this.geometry = g; this.material = m; } }
  class InstMesh extends Mesh { constructor(g, m, c) { super(g, m); this.count = c; this.instanceMatrix = { needsUpdate: false }; } setMatrixAt() {} }
  class Sphere { constructor(c, r) { this.center = c; this.radius = r; } }
  const THREE = new Proxy({
    BufferAttribute: BufferAttr, Float32BufferAttribute: BufferAttr, BufferGeometry: BufferGeo,
    Mesh, Points: Mesh, InstancedMesh: InstMesh, Group: Obj3D, Object3D: Obj3D,
    Vector3: Vec3, Color: function () {}, Sphere,
    MeshStandardMaterial: function (o) { return Object.assign({}, o); },
    MeshBasicMaterial: function (o) { return Object.assign({}, o); },
    DoubleSide: 2, ClampToEdgeWrapping: 1001,
  }, { get: (t, k) => (k in t ? t[k] : class extends Obj3D {}) });
  const ctx = {
    THREE, window: {}, scene: { add() {} }, terrMat: () => ({}),
    lin: (r, g, b) => ({ r, g, b }), canvasTex: () => ({}), hAt: () => 0,
    AB: [], AP: {}, atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  };
  ctx.window = ctx;
  vm.runInNewContext(read('data/mesh-data.js') + ';this.META=META;this.B64=B64;', ctx);
  const b = Buffer.from(ctx.B64, 'base64');
  const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  ctx.buf = buf; ctx.O = ctx.META.off; ctx.NV = ctx.META.nv;
  ctx.pos = new Float32Array(buf, ctx.O.pos, ctx.NV * 3);
  ctx.nrm = new Int8Array(buf, ctx.O.nrm, ctx.NV * 3);
  ctx.idx = new Uint16Array(buf, ctx.O.idx, ctx.META.ni);
  ctx.hts = new Int16Array(buf, ctx.O.hts, ctx.META.hres * ctx.META.hres);

  vm.runInNewContext(read('js/03-terrain-heights.js') + ';this.hAt=hAt;', ctx);
  vm.runInNewContext(bldSrc + ';this.solid=solid;this.__boisRawLadders=__boisRawLadders;', ctx);
  vm.runInNewContext(colSrc + ';this.ground=ground;this.blocked=blocked;this.minColD2=minColD2;this.LADDERS=LADDERS;', ctx);

  const watchtowers = ctx.LADDERS.filter(l => l.wood);
  const buildingLadders = ctx.LADDERS.filter(l => !l.wood);
  assert.equal(watchtowers.length, 5, 'all 5 watchtower ladders must be registered');
  assert.ok(buildingLadders.length >= 10, 'ground-to-roof building ladders must be registered');

  for (const lad of ctx.LADDERS) {
    assert.equal(ctx.blocked(lad.climbX, lad.yBot, lad.climbZ), false, `base of ladder (${lad.x},${lad.z}) must be unblocked`);
    assert.equal(ctx.blocked(lad.climbX, lad.topY, lad.climbZ), false, `top climb position of ladder (${lad.x},${lad.z}) must clear roof/parapet`);
    assert.equal(ctx.blocked(lad.landX, lad.deckY, lad.landZ), false, `landing deck of ladder (${lad.x},${lad.z}) must be unblocked`);
    assert.ok(lad.deckY - lad.yBot >= 2.5, `ladder (${lad.x},${lad.z}) must lead to elevated deck/roof`);
  }

  // Simulate climbing Watchtower 0 up onto deck and back down using actual 21-main-loop-config ladder logic
  const helperStart = loopSrc.indexOf("if(typeof window!=='undefined'&&!window.__boisLadderApiReady)");
  const helperEnd = loopSrc.indexOf('  if(S.on&&!AP.lock&&!PR.on&&!CAR.on){');
  assert.ok(helperStart > 0 && helperEnd > helperStart);
  const w0 = watchtowers[0];
  const climbCtx = {
    window: {},
    S: { x: w0.x + w0.nx * 0.75, y: w0.yBot, z: w0.z + w0.nz * 0.75, vy: 0, yaw: Math.atan2(w0.nx, w0.nz), pitch: 0, fly: false, sw: false, on: true, ladder: null },
    keys: {}, jumpQ: false, AP: { lock: false }, PR: { on: false }, CAR: { on: false },
    LADDERS: ctx.LADDERS, ground: ctx.ground, blocked: ctx.blocked,
    showMsg() {}, auHit() {},
  };
  climbCtx.window = climbCtx;
  vm.runInNewContext(loopSrc.slice(helperStart, helperEnd), climbCtx);
  const sn = Math.sin(climbCtx.S.yaw), cs = Math.cos(climbCtx.S.yaw);
  for (let step = 0; step < 120; step++) {
    climbCtx.window.__boisStepLadder(0.02, 1, 0, sn, cs);
  }
  assert.equal(climbCtx.S.ladder, null, 'climbing up must finish and step onto watchtower deck');
  assert.ok(Math.abs(climbCtx.S.y - w0.deckY) < 0.05, 'player lands cleanly at watchtower deck height');
  assert.ok(Math.hypot(climbCtx.S.x - w0.landX, climbCtx.S.z - w0.landZ) < 0.05, 'player lands inside watchtower deck');

  assert.equal(climbCtx.window.__boisLadderInteract(), true, 'pressing E near top of ladder starts descending');
  climbCtx.keys.KeyS = 1;
  for (let step = 0; step < 150; step++) {
    climbCtx.window.__boisStepLadder(0.02, -1, 0, sn, cs);
  }
  assert.equal(climbCtx.S.ladder, null, 'climbing down must detach cleanly at ground');
  assert.ok(Math.abs(climbCtx.S.y - w0.yBot) < 0.15, 'player returns cleanly to ground height');

  // Refined hitbox + crouch clearance: all 4 watchtower parapet sides clear roof cap, and minColD2 increases away from wall
  assert.match(inputSrc, /crouch:\s*false/);
  assert.match(colSrc, /BH_CROUCH/);
  for (const [ox, oz] of [[0, 1.6], [0, -1.6], [-1.6, 0], [1.6, 0]]) {
    const px = w0.x - 0.06 + ox, pz = w0.z - 1.94 + oz;
    assert.equal(ctx.blocked(px, w0.deckY + 1.0, pz, false), false, 'refined standing hitbox clears watchtower parapet-to-roof gap');
    assert.equal(ctx.blocked(px, w0.deckY + 1.0, pz, true), false, 'crouched hitbox clears watchtower parapet-to-roof gap');
  }
  // Test minColD2 escape when slightly overlapping house outer front wall at (469.8, -106.0)
  const stuckY = 4.0;
  assert.equal(ctx.blocked(469.8, stuckY, -106.0, false), true);
  assert.ok(ctx.minColD2(469.7, stuckY, -106.0, false) > ctx.minColD2(469.8, stuckY, -106.0, false), 'moving away from wall increases minColD2 for unstick');
});
