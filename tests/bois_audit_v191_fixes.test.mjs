import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('DoF and motion blur recreate WebGLRenderTarget + DepthTexture on resize instead of calling setSize', () => {
  for (const rel of ['js/15b-cinematic-dof.js', 'js/15c-cinematic-fx.js']) {
    const src = read(rel);
    assert.equal(/\.rt\.setSize\(/.test(src), false, `${rel} must not call rt.setSize() when DepthTexture is attached`);
  }

  let rtCreations = 0;
  let rtDisposes = 0;
  let dtDisposes = 0;
  let drawW = 800;
  let drawH = 600;
  class DepthTex {
    constructor(w, h) { this.w = w; this.h = h; }
    dispose() { dtDisposes++; }
  }
  class RenderTarget {
    constructor(w, h, opts) {
      rtCreations++;
      this.w = w;
      this.h = h;
      this.depthTexture = opts.depthTexture;
      this.texture = { encoding: 0, generateMipmaps: false };
    }
    dispose() { rtDisposes++; }
  }
  class Vec2 { set(x, y) { this.x = x; this.y = y; } }
  class Vec3 { set() {} }
  const ctx15b = {
    THREE: {
      DepthTexture: DepthTex,
      WebGLRenderTarget: RenderTarget,
      DepthFormat: 1026,
      UnsignedIntType: 1014,
      UnsignedShortType: 1012,
      NearestFilter: 1003,
      LinearFilter: 1006,
      RGBAFormat: 1023,
      UnsignedByteType: 1009,
      sRGBEncoding: 3001,
      Vector2: Vec2,
      Vector3: Vec3,
      Scene: function () { return { add() {} }; },
      OrthographicCamera: function () { return {}; },
      PlaneBufferGeometry: function () { return { dispose() {} }; },
      ShaderMaterial: function (cfg) { return { uniforms: cfg.uniforms, dispose() {} }; },
      Mesh: function () { return { frustumCulled: true }; },
    },
    window: { __boisForceDof: true, __boisIsSoftwareGl: false, __boisRegisterDisposable() {} },
    document: { hidden: false },
    qi: 2,
    Math, Number, Object, Array, performance,
  };
  ctx15b.globalThis = ctx15b;
  vm.createContext(ctx15b);
  vm.runInContext(read('js/15b-cinematic-dof.js'), ctx15b);
  const dof = ctx15b.BOIS_DOF;
  const renderer = {
    capabilities: { isWebGL2: true },
    extensions: { get: () => null },
    outputEncoding: 3001,
    getDrawingBufferSize: (out) => { out.x = drawW; out.y = drawH; },
  };
  dof.warmup(renderer);
  assert.equal(rtCreations, 1);
  drawW = 1280; drawH = 720;
  dof.resize();
  dof.warmup(renderer);
  assert.equal(rtDisposes, 1, 'old RT must be disposed on resize');
  assert.equal(dtDisposes, 1, 'old DepthTexture must be disposed on resize');
  assert.equal(rtCreations, 2, 'fresh RT + DepthTexture must be created at new size');
});

test('15c-cinematic-fx skips camera syncHistory matrix math when motion blur is disabled', () => {
  let matrixCalls = 0;
  const ctx = {
    THREE: {
      Euler: function () { return {}; },
      Vector2: function () { return { set() {} }; },
      Vector3: function () { return { x: 0, y: 0, z: 0, set() {}, copy() {}, subVectors() {}, length() { return 0; } }; },
      Quaternion: function () { return { x: 0, y: 0, z: 0, w: 1, copy() {}, dot() { return 1; } }; },
      Matrix4: function () { return { multiplyMatrices() { matrixCalls++; return this; }, copy() { return this; }, invert() { return this; } }; },
    },
    window: { __boisIsSoftwareGl: false },
    document: { hidden: false },
    qi: 2,
    dpr: 1,
    dprMax: 1,
    BOIS_OPT: { motionBlur: 0, grain: 0 },
    Math, Number, Object, Array, performance,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/15c-cinematic-fx.js'), ctx);
  const cam = {
    projectionMatrix: {},
    matrixWorldInverse: {},
    updateMatrixWorld() { matrixCalls++; },
    getWorldPosition() {},
    getWorldQuaternion() {},
  };
  const res = ctx.BOIS_FX.render({}, {}, cam);
  assert.equal(res, false);
  assert.equal(matrixCalls, 0, 'motion blur disabled should not execute per-frame matrix math');
});

test('07b-music-score derives sunset mood from PC.dusk and tod at sunset', () => {
  const ctx = {
    window: {},
    document: { getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {} },
    S: { on: true, x: 0, z: 0 },
    PR: { on: false },
    PC: { dusk: 1.0, night: 0.12 },
    tod: 1,
    WX: { st: { rain: 0 } },
    CAR: { on: false, radio: 0 },
    Math, Number, Object, Array, performance,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/07b-music-score.js'), ctx);
  ctx.BOIS_SCORE.tick();
  const st = ctx.BOIS_SCORE.getState();
  assert.equal(st.themeId, 'farewell', 'sunset phase should trigger farewell soundtrack theme');
});

test('12-weather isolates bolts in boltGroup, guards shake by S.on, and cleans up resources on dispose', () => {
  const disposables = [];
  const added = [];
  const removed = [];
  const cleared = [];
  class Vec3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; } sub() { return this; } multiplyScalar() { return this; } distanceToSquared() { return 0; } length() { return 0; } normalize() { return this; } }
  class Col { constructor() { this.r = 0; this.g = 0; this.b = 0; } setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; return this; } convertSRGBToLinear() { return this; } lerp() { return this; } multiplyScalar() { return this; } copy() { return this; } }
  class Group { constructor() { this.children = []; this.userData = {}; } add(o) { this.children.push(o); } remove(o) { this.children = this.children.filter(c => c !== o); } }
  const ctx = {
    THREE: {
      Color: Col, Vector3: Vec3, Group,
      SphereGeometry: function () { return { dispose() {} }; },
      ShaderMaterial: function (o) { return Object.assign({ dispose() {} }, o); },
      SpriteMaterial: function (o) { return Object.assign({ dispose() {} }, o); },
      Sprite: function (m) { return { scale: { set() {} }, position: new Vec3(), userData: {}, material: m }; },
      BufferGeometry: function () { return { setAttribute() {}, setDrawRange() {}, attributes: { position: {} }, dispose() {} }; },
      BufferAttribute: function () { return {}; },
      LineBasicMaterial: function (o) { return Object.assign({ dispose() {} }, o); },
      LineSegments: function (g, m) { return { geometry: g, material: m, userData: {} }; },
      Points: function (g, m) { return { geometry: g, material: m, userData: {} }; },
      PointsMaterial: function (o) { return Object.assign({ dispose() {} }, o); },
      MeshBasicMaterial: function (o) { return Object.assign({ dispose() {} }, o); },
      Mesh: function (g, m) { return { geometry: g, material: m, userData: {} }; },
      BackSide: 1, AdditiveBlending: 2, DoubleSide: 2,
    },
    window: { __boisRegisterDisposable: (fn) => disposables.push(fn) },
    document: { hidden: false, body: { classList: { toggle() {} } } },
    scene: { add: (o) => added.push(o), remove: (o) => removed.push(o), fog: { color: new Col(), density: 0 } },
    cam: { position: new Vec3(0, 5, 0) },
    S: { on: false },
    PR: { on: false },
    AP: {},
    AU: { ctx: null, on: true, nb: null },
    R: { toneMappingExposure: 1 },
    QS: [{ fog: 0.001 }], qi: 0,
    WL: 1.4, CS: 16, uw: false, touch: false,
    cells: new Map(), TER: null, treeChunks: [], GM: {},
    sun: { color: new Col(), intensity: 1 },
    hemi: { color: new Col(), groundColor: new Col(), intensity: 1 },
    sky: { material: { color: new Col() } },
    SKY: {}, sunSpr: { material: { opacity: 1 } },
    cloudMat: { color: new Col(), opacity: 1 }, storm: [], stars: { visible: false },
    waterMat: { userData: {} },
    canvasTex: () => ({ dispose() {} }),
    hash: () => 0.5, lin: () => new Col(), hAt: () => 2, ground: () => 2,
    skyStep: () => ({ si: 1, sc: [1, 1, 1], hi: 1, hs: [1, 1, 1], hg: [0, 0, 0], ex: 1, fog: [0, 0, 0], cc: [1, 1, 1], sd: [0, 1, 0], night: 0, dusk: 0 }),
    $: () => ({ style: {} }),
    setTimeout: () => 777, clearTimeout: (id) => cleared.push(id),
    Math, Number, Object, Array, Float32Array, Set,
  };
  vm.createContext(ctx);
  vm.runInContext(read('js/12-weather.js') + ';this.WX=WX;', ctx);
  const childCountBeforeStrike = added.length;
  ctx.WX.strike();
  assert.equal(added.length, childCountBeforeStrike, 'lightning strike must add bolts to persistent boltGroup rather than root scene');
  assert.equal(ctx.WX.st.shake, 0, 'shake must remain 0 when S.on is false');
  assert.equal(disposables.length, 1);
  disposables[0]();
  assert.ok(cleared.includes(777), 'disposal must clear pending thunder timeouts');
  assert.ok(removed.length > 0, 'disposal must remove weather objects from scene');
});

test('36h-night-train hides smoke in Poolrooms and 34-lake-postcard computes lily bounds + disposal', () => {
  const trSrc = read('js/36h-night-train.js');
  assert.match(trSrc, /if\(typeof PR!=='undefined'&&PR\.on\)\{[^}]*for\(const m of smoke\)m\.visible=false/);

  const lpSrc = read('js/34-lake-postcard.js');
  assert.match(lpSrc, /window\.__boisComputeInstBounds/);
  assert.match(lpSrc, /window\.__boisRegisterDisposable/);
});

test('28-car-radio preserves eyeAnchor, spot targets, and windshield after __boisMergeStaticGroup', () => {
  const carSrc = read('js/28-car-radio.js');
  assert.match(carSrc, /eyeAnchor\.name\s*=\s*'carEyeAnchor'/);
  assert.match(carSrc, /eyeAnchor\.userData\.noMerge\s*=\s*true/);
  assert.match(carSrc, /spot\.target\.userData\.noMerge\s*=\s*true/);
  assert.match(carSrc, /CAR\.windshield\.userData\.noMerge\s*=\s*true/);
  assert.match(carSrc, /CAR\.windshieldTrim\.userData\.noMerge\s*=\s*true/);

  const THREE = awaitThreeMock();
  const coreSrc = read('js/01-core-renderer.js');
  const mergeStart = coreSrc.indexOf('window.__boisMergeStaticGroup=function(rootGroup){');
  const mergeEnd = coreSrc.indexOf('// Parche r128:', mergeStart);
  assert.ok(mergeStart > 0 && mergeEnd > mergeStart);

  const ctx = {
    THREE,
    window: {},
    Math, Number, Object, Array, Float32Array, Uint16Array, Uint32Array, Map, Set,
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(coreSrc.slice(mergeStart, mergeEnd), ctx);

  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);

  const mat = { id: 1, transparent: false };
  const geoA = new THREE.BufferGeometry();
  geoA.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
  const m1 = new THREE.Mesh(geoA, mat);
  const m2 = new THREE.Mesh(geoA, mat);
  body.add(m1, m2);

  const ws = new THREE.Mesh(geoA, mat);
  ws.userData.noMerge = true;
  body.add(ws);

  const spotTarget = new THREE.Object3D();
  spotTarget.name = 'carHeadTargetL';
  spotTarget.userData.noMerge = true;
  spotTarget.userData.dyn = true;
  body.add(spotTarget);

  const eyeAnchor = new THREE.Object3D();
  eyeAnchor.name = 'carEyeAnchor';
  eyeAnchor.userData.noMerge = true;
  eyeAnchor.userData.dyn = true;
  eyeAnchor.position.set(-0.3, 1.255, 0.105);
  body.add(eyeAnchor);

  const mergedCount = ctx.window.__boisMergeStaticGroup(body);
  assert.equal(mergedCount, 1);
  assert.equal(eyeAnchor.parent, body, 'eyeAnchor must stay attached to body after static merge');
  assert.equal(spotTarget.parent, body, 'spotTarget must stay attached to body after static merge');
  assert.equal(ws.parent, body, 'noMerge windshield must stay attached to body');

  g.position.set(140, 6, -85);
  g.updateMatrixWorld(true);
  const wp = { x: 0, y: 0, z: 0 };
  eyeAnchor.getWorldPosition(wp);
  assert.ok(Math.abs(wp.x - 139.7) < 1e-4 && Math.abs(wp.y - 7.255) < 1e-4 && Math.abs(wp.z + 84.895) < 1e-4);
});

function awaitThreeMock() {
  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    applyMatrix4(m) {
      this.x += m.tx || 0; this.y += m.ty || 0; this.z += m.tz || 0; return this;
    }
    applyMatrix3() { return this; }
    normalize() { return this; }
  }
  class Mat3 { getNormalMatrix() { return this; } }
  class Mat4 {
    constructor() { this.tx = 0; this.ty = 0; this.tz = 0; }
    copy(m) { this.tx = m.tx; this.ty = m.ty; this.tz = m.tz; return this; }
    clone() { return new Mat4().copy(this); }
    determinant() { return 1; }
    invert() { this.tx = -this.tx; this.ty = -this.ty; this.tz = -this.tz; return this; }
    multiplyMatrices(a, b) {
      this.tx = (a.tx || 0) + (b.tx || 0);
      this.ty = (a.ty || 0) + (b.ty || 0);
      this.tz = (a.tz || 0) + (b.tz || 0);
      return this;
    }
  }
  class Obj3D {
    constructor() {
      this.children = []; this.parent = null; this.userData = {}; this.name = '';
      this.position = new Vec3(); this.scale = new Vec3(1, 1, 1);
      this.matrix = new Mat4(); this.matrixWorld = new Mat4();
      this.visible = true; this.matrixAutoUpdate = true;
    }
    add(...objs) {
      for (const o of objs) {
        if (o.parent) o.parent.remove(o);
        o.parent = this;
        this.children.push(o);
      }
    }
    remove(o) {
      this.children = this.children.filter(c => c !== o);
      if (o.parent === this) o.parent = null;
    }
    updateMatrix() {
      this.matrix.tx = this.position.x; this.matrix.ty = this.position.y; this.matrix.tz = this.position.z;
    }
    updateMatrixWorld() {
      this.updateMatrix();
      if (this.parent) {
        this.matrixWorld.tx = this.parent.matrixWorld.tx + this.matrix.tx;
        this.matrixWorld.ty = this.parent.matrixWorld.ty + this.matrix.ty;
        this.matrixWorld.tz = this.parent.matrixWorld.tz + this.matrix.tz;
      } else {
        this.matrixWorld.copy(this.matrix);
      }
      for (const c of this.children) c.updateMatrixWorld(true);
    }
    getWorldPosition(out) {
      out.x = this.matrixWorld.tx; out.y = this.matrixWorld.ty; out.z = this.matrixWorld.tz;
      return out;
    }
    traverse(fn) { fn(this); for (const c of this.children) c.traverse(fn); }
  }
  class Group extends Obj3D {}
  class Mesh extends Obj3D {
    constructor(g, m) { super(); this.isMesh = true; this.geometry = g; this.material = m; }
  }
  class BufferAttribute {
    constructor(arr, itemSize) { this.array = arr; this.itemSize = itemSize; this.count = arr.length / itemSize; }
  }
  class BufferGeometry {
    constructor() { this.attributes = {}; this.userData = {}; this.index = null; }
    setAttribute(k, v) { this.attributes[k] = v; }
    setIndex(idx) { this.index = idx; }
    computeBoundingSphere() {}
    dispose() {}
  }
  return { Vector3: Vec3, Matrix3: Mat3, Matrix4: Mat4, Object3D: Obj3D, Group, Mesh, BufferAttribute, BufferGeometry };
}

