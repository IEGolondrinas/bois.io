import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('__boisMergeStaticGroup disposes unshared geometries, preserves shared ones, and prunes empty anonymous groups', () => {
  const coreSrc = read('js/01-core-renderer.js');
  const start = coreSrc.indexOf('window.__boisMergeStaticGroup=function(rootGroup){');
  const end = coreSrc.indexOf('// Parche r128:', start);
  assert.ok(start > 0 && end > start, 'could not locate __boisMergeStaticGroup in 01-core-renderer.js');
  const fnSrc = coreSrc.slice(start, end);

  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    applyMatrix4() { return this; }
    applyMatrix3() { return this; }
    normalize() { return this; }
  }
  class Mat3 {
    getNormalMatrix() { return this; }
  }
  class Mat4 {
    constructor() { this.elements = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); }
    copy() { return this; }
    invert() { return this; }
    multiplyMatrices() { return this; }
    determinant() { return 1; }
    clone() { return new Mat4(); }
  }
  class BufferAttr {
    constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; }
  }
  class BufferGeo {
    constructor() { this.attributes = {}; this.index = null; this.userData = {}; this.disposed = false; }
    setAttribute(k, v) { this.attributes[k] = v; }
    setIndex(i) { this.index = i; }
    computeBoundingSphere() {}
    dispose() { this.disposed = true; }
  }
  class Obj3D {
    constructor() {
      this.name = '';
      this.position = new Vec3();
      this.scale = new Vec3(1, 1, 1);
      this.matrix = new Mat4();
      this.matrixWorld = new Mat4();
      this.matrixAutoUpdate = true;
      this.children = [];
      this.parent = null;
      this.userData = {};
    }
    add(...items) {
      for (const it of items) {
        it.parent = this;
        this.children.push(it);
      }
    }
    remove(it) {
      const idx = this.children.indexOf(it);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        it.parent = null;
      }
    }
    updateMatrix() {}
    updateMatrixWorld() {}
    traverse(cb) {
      cb(this);
      for (const ch of [...this.children]) ch.traverse(cb);
    }
  }
  class Mesh extends Obj3D {
    constructor(g, m) {
      super();
      this.isMesh = true;
      this.geometry = g;
      this.material = m;
      this.castShadow = false;
      this.receiveShadow = false;
      this.renderOrder = 0;
    }
  }

  const THREE = {
    BufferGeometry: BufferGeo,
    BufferAttribute: BufferAttr,
    Matrix4: Mat4,
    Matrix3: Mat3,
    Vector3: Vec3,
    Mesh,
    Object3D: Obj3D,
  };

  const ctx = { THREE, window: {} };
  vm.runInNewContext(fnSrc, ctx);

  const mkGeo = (shared) => {
    const g = new BufferGeo();
    g.setAttribute('position', new BufferAttr(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
    g.setIndex(new BufferAttr(new Uint16Array([0, 1, 2]), 1));
    if (shared) g.userData.shared = true;
    return g;
  };

  const matA = { uuid: 'mat-a' };
  const matB = { uuid: 'mat-b' };
  const root = new Obj3D();
  const anonWrapper = new Obj3D();
  const namedEmpty = new Obj3D(); namedEmpty.name = 'keepAnchor';
  const dynEmpty = new Obj3D(); dynEmpty.userData.dyn = true;

  const g1 = mkGeo(false);
  const g2 = mkGeo(false);
  const gShared = mkGeo(true);

  anonWrapper.add(new Mesh(g1, matA), new Mesh(g2, matA));
  root.add(anonWrapper, new Mesh(gShared, matB), new Mesh(gShared, matB), namedEmpty, dynEmpty);

  const mergedCount = ctx.window.__boisMergeStaticGroup(root);
  assert.equal(mergedCount, 2);
  assert.equal(g1.disposed, true, 'unshared geometry g1 should be disposed after merge');
  assert.equal(g2.disposed, true, 'unshared geometry g2 should be disposed after merge');
  assert.equal(gShared.disposed, false, 'shared geometry must never be disposed');
  assert.equal(root.children.includes(anonWrapper), false, 'empty anonymous wrapper group should be pruned');
  assert.equal(root.children.includes(namedEmpty), true, 'named empty anchor group must remain');
  assert.equal(root.children.includes(dynEmpty), true, 'dyn empty group must remain');
});

test('04-buildings.js consolidates architectural details into 6 InstancedMeshes with shared unitBoxGeo and freezes cityGrp', () => {
  const bldSrc = read('js/04-buildings.js');
  class Vec3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } }
  class Matrix4 { constructor(p = [0, 0, 0]) { this.p = p; } clone() { return new Matrix4([...this.p]); } compose(p) { this.p = [p.x, p.y, p.z]; return this; } }
  class Obj3D {
    constructor() { this.position = new Vec3(); this.rotation = { x: 0, y: 0, z: 0, set() {} }; this.scale = new Vec3(1, 1, 1); this.matrix = new Matrix4(); this.children = []; this.userData = {}; this.matrixAutoUpdate = true; }
    add(...a) { this.children.push(...a); }
    updateMatrix() { this.matrix.p = [this.position.x, this.position.y, this.position.z]; }
  }
  class BufferAttr { constructor(array, itemSize, normalized) { this.array = array; this.itemSize = itemSize; this.normalized = !!normalized; } }
  class BufferGeo { constructor() { this.attributes = {}; this.index = null; } setAttribute(k, v) { this.attributes[k] = v; } setIndex(i) { this.index = i; } }
  class Mesh extends Obj3D { constructor(g, m) { super(); this.isMesh = true; this.geometry = g; this.material = m; } }
  class InstMesh extends Mesh { constructor(g, m, c) { super(g, m); this.isInstancedMesh = true; this.count = c; this.instanceMatrix = { needsUpdate: false }; this._mats = []; } setMatrixAt(i, mat) { this._mats[i] = mat; } }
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
  vm.runInNewContext(bldSrc + ';this.GM=GM;', ctx);

  const cityGrp = added.find((o) => !o.isMesh && o.children && o.children.some((c) => c.isInstancedMesh));
  assert.ok(cityGrp, 'cityGrp must be added to scene');
  assert.equal(cityGrp.matrixAutoUpdate, false, 'cityGrp matrixAutoUpdate must be frozen to false');
  const insts = cityGrp.children.filter((c) => c.isInstancedMesh);
  assert.equal(insts.length, 6, '11 architectural batches should be consolidated into 6 InstancedMeshes');
  const sharedGeo = insts[0].geometry;
  assert.equal(sharedGeo.userData?.shared, true, 'unitBoxGeo must be marked userData.shared = true');
  assert.ok(insts.every((im) => im.geometry === sharedGeo), 'all 6 InstancedMeshes must share the single unitBoxGeo');

  const doorInst = insts.find((im) => im.castShadow === true && im.count === 78);
  assert.ok(doorInst, 'all 78 unique houses should have exactly 1 remodeled door (no split doors on tilted houses)');
  const glassInst = insts.find((im) => im.count === 390);
  assert.ok(glassInst, 'all 78 houses should have 4 windows + 1 door glass = 390 glass panes');
  for (let i = 0; i < doorInst._mats.length; i++) {
    for (let j = i + 1; j < doorInst._mats.length; j++) {
      const a = doorInst._mats[i].p, c = doorInst._mats[j].p;
      assert.ok(Math.hypot(a[0] - c[0], a[2] - c[2]) > 5, 'no two doors may overlap on the same house');
    }
  }
  const metalRawCount = ctx.META.groups.find((g) => g.name === 'metal').count;
  const metalMesh = added.find((o) => o.isMesh && o.material === ctx.GM.metal);
  assert.equal(metalMesh.geometry.index.array.length, metalRawCount - 72, '24 duplicate/buried metal slab tris should be deduplicated');
});

test('15c-cinematic-fx skips MSAA-breaking pass during normal walk and adaptive DPR reduction', () => {
  const fx = require('../js/15c-cinematic-fx.js');
  const q = { x: 0, y: 0, z: 0, w: 1 };

  // 5.0 m/s walk (0.08m in 16ms) stays inside deadzone (6.8 m/s) -> factor 0
  const walk = fx.computeMotionFactor({ x: 0, y: 0, z: 0 }, { x: 0.08, y: 0, z: 0 }, q, q, 0.016);
  assert.equal(walk.factor, 0);

  // 9.5 m/s sprint (0.152m in 16ms) activates motion blur gently
  const sprint = fx.computeMotionFactor({ x: 0, y: 0, z: 0 }, { x: 0.152, y: 0, z: 0 }, q, q, 0.016);
  assert.ok(sprint.factor > 0.05 && sprint.factor < 0.3);

  assert.equal(fx.shouldUseMotionBlurPass({ enabled: true, setting: 0.35, qi: 2, dprReduced: true }), false);
  assert.equal(fx.shouldUseMotionBlurPass({ enabled: true, setting: 0.35, qi: 2, dprReduced: false }), true);

  const src = read('js/15c-cinematic-fx.js');
  assert.match(src, /dprReduced:\s*typeof dpr\s*===\s*'number'\s*&&\s*typeof dprMax\s*===\s*'number'\s*&&\s*dpr\s*<\s*dprMax/);
  assert.match(src, /MB\.smoothMotion\s*<\s*0\.012/);
  assert.match(src, /if\s*\(ctx\.setting\s*<=\s*0\.005\s*\|\|\s*ctx\.qi\s*<=\s*0\s*\|\|\s*ctx\.dprReduced\)\s*releaseRenderTarget\(\)/);
});

test('08-fauna-journal optimizes shallow fish updates, owl positioning, underwater birds, and frog timers', () => {
  const faunaSrc = read('js/08-fauna-journal.js');
  assert.equal(faunaSrc.includes('1.55*1'), false, 'duplicate owl y calculation should be removed');
  assert.match(faunaSrc, /c\.m\.position\.y=st\.position\.y\+1\.4/);
  assert.match(faunaSrc, /if\(fl>WL-\.8\)\{if\(!b\.h\)\{b\.h=1;fb\.im\.setMatrixAt\(b\.i,ZM\);fd=1\}continue\}/);
  assert.match(faunaSrc, /const isUw=typeof uw!=='undefined'&&!!uw;\s*if\(bb\.im\.visible===isUw\)bb\.im\.visible=!isUw;\s*if\(!isUw\)/);
  assert.match(faunaSrc, /__boisRegisterDisposable.*clearTimeout\(c\._crT\)/);
});

test('Poolrooms warmup deduplicates by material and static world groups freeze matrices', () => {
  const prSrc = read('js/18-poolrooms.js');
  assert.match(prSrc, /seenMat=new Set\(\)/);
  assert.match(prSrc, /m\.visible=markMat\(m\.material\)/);
  assert.match(prSrc, /cam\.far=45;/);

  const btSrc = read('js/20-life-bridge-towers.js');
  assert.match(btSrc, /window\.__boisMergeStaticGroup\?\.\(g\);g\.updateMatrix\(\);g\.matrixAutoUpdate=false/);
  assert.match(btSrc, /window\.__boisMergeStaticGroup\?\.\(twrGrp\);twrGrp\.updateMatrix\(\);twrGrp\.matrixAutoUpdate=false/);
  assert.match(btSrc, /window\.__boisMergeStaticGroup\?\.\(skywalkGrp\);skywalkGrp\.updateMatrix\(\);skywalkGrp\.matrixAutoUpdate=false/);

  const trSrc = read('js/36h-night-train.js');
  assert.match(trSrc, /G\.add\(posts,heads\);G\.updateMatrix\(\);G\.matrixAutoUpdate=false/);
  assert.match(trSrc, /g\.userData\.shared=true/);

  for (const file of ['js/36-flocks-boats-fish.js', 'js/28-car-radio.js']) {
    assert.match(read(file), /userData\.shared\s*=\s*true/, `${file} must mark shared geometries`);
  }
});
