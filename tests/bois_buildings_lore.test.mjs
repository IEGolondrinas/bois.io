import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createWorldEnv() {
  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const stubCanvas = () => ({
    width: 256,
    height: 256,
    style: {},
    dataset: {},
    getContext: () => ({
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: '',
      textBaseline: '',
      fillRect() {},
      strokeRect() {},
      clearRect() {},
      fillText() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      arc() {},
      closePath() {},
      fill() {},
      stroke() {},
      save() {},
      restore() {},
      translate() {},
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    }),
    addEventListener() {},
    removeEventListener() {},
    classList: { toggle() {}, add() {}, remove() {} },
  });

  const disposables = [];
  const sb = {
    BOIS_DEV: false,
    __boisDisposables: disposables,
    __boisRegisterDisposable: (fn) => {
      if (typeof fn === 'function' && disposables.indexOf(fn) === -1) disposables.push(fn);
      return fn;
    },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1,
    navigator: { hardwareConcurrency: 8 },
    document: {
      documentElement: { classList: { add() {} } },
      getElementById: () => stubCanvas(),
      createElement: () => stubCanvas(),
      body: { appendChild() {} },
      head: { appendChild() {} },
      addEventListener() {},
    },
    location: { search: '', pathname: '/' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    Element: function Element() {},
    THREE,
    terrMat: () => new THREE.MeshStandardMaterial(),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    $: () => stubCanvas(),
    canvasTex: (w, h, draw) => {
      const c = stubCanvas();
      c.width = w;
      c.height = h;
      if (draw) draw(c.getContext(), w, h);
      return new THREE.CanvasTexture(c);
    },
    lin: (r, g, b) => new THREE.Color(r, g, b),
    scene: new THREE.Scene(),
    AB: [],
    AP: {},
    Math,
    Array,
    Object,
    Number,
    String,
    JSON,
    Set,
    Map,
    Float32Array,
    Uint8Array,
    Int32Array,
    Uint16Array,
    Int16Array,
    Int8Array,
    console,
  };
  sb.Element.prototype = { requestPointerLock() {} };
  sb.window = sb;
  sb.self = sb;

  const coreSrc = read('js/01-core-renderer.js');
  const mBounds = coreSrc.match(/window\.__boisComputeInstBounds=function[\s\S]*?\n\};\n/);
  const mMerge = coreSrc.match(/window\.__boisMergeStaticGroup=function[\s\S]*?\n\};\n/);
  assert.ok(mBounds && mMerge, 'core renderer helpers must exist');

  vm.createContext(sb);
  vm.runInContext(`${mBounds[0]}\n${mMerge[0]}`, sb);
  vm.runInContext(read('data/mesh-data.js'), sb);
  vm.runInContext(`
    function dec(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
    var buf=dec(B64),O=META.off,NV=META.nv;
    var pos=new Float32Array(buf,O.pos,NV*3),nrm=new Int8Array(buf,O.nrm,NV*3),idx=new Uint16Array(buf,O.idx,META.ni),hts=new Int16Array(buf,O.hts,META.hres*META.hres);
  `, sb);
  vm.runInContext(read('js/27-world-constants.js'), sb);
  vm.runInContext(read('js/03-terrain-heights.js'), sb);
  vm.runInContext(read('js/04-buildings.js'), sb);
  vm.runInContext(read('js/05-collision.js'), sb);
  vm.runInContext(read('js/04b-buildings-lore.js'), sb);
  return { sb, disposables };
}

test('index.html loads 04b-buildings-lore.js after collision and preserves cityGrp invariants', () => {
  const html = read('index.html');
  const iCol = html.indexOf('js/05-collision.js');
  const iLoreArch = html.indexOf('js/04b-buildings-lore.js');
  assert.ok(iCol > 0 && iLoreArch > iCol, '04b-buildings-lore.js should load after 05-collision.js');
});

test('04b-buildings-lore.js enriches all 78 houses, 14 commercial buildings, landmarks, night glow, and clearances', () => {
  const { sb, disposables } = createWorldEnv();

  const metrics = vm.runInContext(`(() => {
    const grp = window.__boisLoreArchGroup;
    const cityGrp = scene.children.find(c => c.name === 'BOIS_CITY_REMODEL');
    const insts = grp.children.filter(c => c.isInstancedMesh);

    let nanCount = 0;
    for (const im of insts) {
      const a = im.instanceMatrix.array;
      for (let i = 0; i < im.count * 16; i++) if (!Number.isFinite(a[i])) nanCount++;
      if (!im.boundingSphere || !Number.isFinite(im.boundingSphere.radius)) nanCount++;
    }

    let ladderBlocked = 0;
    for (const l of LADDERS) {
      if (blocked(l.climbX, l.yBot, l.climbZ, false)) ladderBlocked++;
      if (blocked(l.landX, l.deckY, l.landZ, false)) ladderBlocked++;
    }

    const DIRS = { E:[1,0], W:[-1,0], S:[0,1], N:[0,-1] };
    const COMS = [
      [-30.81,-46.90,'E'],[284.57,-446.57,'E'],[-405.38,324.36,'E'],[283.57,-390.57,'N'],
      [-4.22,-44.40,'W'],[311.16,-445.72,'W'],[-405.47,381.00,'E'],[364.25,272.47,'E'],
      [-30.80,3.60,'S'],[-381.56,347.16,'W'],[309.70,-471.30,'W'],
      [-381.57,380.10,'N'],[-7.00,10.49,'N'],[284.30,-472.20,'E']
    ];
    let doorBlocked = 0;
    for (const [cx, cz, side] of COMS) {
      const [fx, fz] = DIRS[side], rx = -fz, rz = fx;
      const fy = ground(cx + fx * 2 + rx * 2, cz + fz * 2 + rz * 2, hAt(cx, cz) + 0.35);
      for (const f of [-6.5, -5.4, -4.0]) {
        if (blocked(cx + fx * f + rx * 4.35, fy, cz + fz * f + rz * 4.35, false)) doorBlocked++;
      }
    }

    const lorePoints = [
      [420, -380], [-13.0, 42.5], [52.0, 40.0], [-18.0, -32.0],
      [336.0, 372.0], [-175.0, -280.0], [102.33, -172.18], [-15.0, -55.0], [-17.5, 400.0]
    ];
    let loreBlocked = 0;
    for (const [lx, lz] of lorePoints) {
      if (blocked(lx, ground(lx, lz, 300), lz, false)) loreBlocked++;
    }

    let parkingLaneBlocked = 0;
    for (let x = 42.0; x <= 46.8; x += 0.8) {
      if (blocked(x, ground(x, -19.6, 6), -19.6, false)) parkingLaneBlocked++;
    }

    const highBlockBoxes = BLOCK_BOXES.filter(b => b.tag && b.y0 > 7.0).length;

    const watcher = grp.children.find(c => c.userData && c.userData.noMerge);
    WIN.u.value = 0;
    watcher.onBeforeRender();
    const curtainDay = insts[3].material.emissiveIntensity;
    WIN.u.value = 1;
    watcher.onBeforeRender();
    const curtainNight = insts[3].material.emissiveIntensity;

    const unitGeo = insts[0].geometry;
    let sharedDisposeCalls = 0;
    const origDispose = unitGeo.dispose.bind(unitGeo);
    unitGeo.dispose = () => { sharedDisposeCalls++; origDispose(); };

    const hadParent = !!grp.parent;
    window.__boisLoreArchDispose();
    window.__boisLoreArchDispose();
    const hasParentAfterDispose = !!grp.parent;

    return {
      cityInstCount: cityGrp.children.filter(c => c.isInstancedMesh).length,
      matrixAutoUpdate: grp.matrixAutoUpdate,
      instCounts: insts.map(i => i.count),
      nanCount,
      ladderBlocked,
      doorBlocked,
      loreBlocked,
      parkingLaneBlocked,
      highBlockBoxes,
      curtainDay,
      curtainNight,
      hadParent,
      hasParentAfterDispose,
      sharedDisposeCalls,
    };
  })()`, sb);

  assert.equal(metrics.cityInstCount, 6);
  assert.equal(metrics.matrixAutoUpdate, false);
  assert.deepEqual(metrics.instCounts.slice(0, 11), [624, 312, 312, 624, 78, 156, 78, 78, 78, 78, 78]);
  assert.equal(metrics.nanCount, 0);
  assert.equal(metrics.ladderBlocked, 0);
  assert.equal(metrics.doorBlocked, 0);
  assert.equal(metrics.loreBlocked, 0);
  assert.equal(metrics.parkingLaneBlocked, 0);
  assert.equal(metrics.highBlockBoxes, 0);
  assert.ok(metrics.curtainNight > metrics.curtainDay + 0.4, 'curtains should brighten at night via WIN.u');
  assert.equal(metrics.hadParent, true);
  assert.equal(metrics.hasParentAfterDispose, false);
  assert.equal(metrics.sharedDisposeCalls, 0, 'shared instanced unit geometry must not be disposed');
  assert.ok(disposables.includes(sb.__boisLoreArchDispose));
});

test('04b-buildings-lore.js avoids TDZ errors when bundled ahead of const WL and const BEACH', () => {
  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const sb = {
    THREE,
    scene: new THREE.Scene(),
    META: { groups: [] },
    pos: new Float32Array(0),
    idx: new Uint16Array(0),
    nrm: new Int8Array(0),
    hAt: () => 2,
    ground: () => 2,
    blocked: () => false,
    LADDERS: [],
    WIN: { u: { value: 0 } },
    lin: (r, g, b) => new THREE.Color(r, g, b),
    canvasTex: () => new THREE.Texture(),
    Math, Array, Object, Number, String, JSON, Set, Map, Float32Array, Uint16Array, Int8Array, Int32Array, console,
  };
  sb.window = sb;
  vm.createContext(sb);
  const bundled = `${read('js/04b-buildings-lore.js')}\nconst WL = 1.4;\nconst BEACH = [420, -380];\n`;
  assert.doesNotThrow(() => vm.runInContext(bundled, sb));
  assert.ok(sb.__boisLoreArchGroup, 'lore architecture group should initialize inside bundled script');
});

test('04-buildings.js makes residential glass translucent, builds 3 distinct billboards, and 04b adds walkable bleachers & 78 house interiors', () => {
  const { sb } = createWorldEnv();
  const check = vm.runInContext(`(() => {
    const grp = window.__boisLoreArchGroup;
    const insts = grp.children.filter(c => c.isInstancedMesh);
    const cityGrp = scene.children.find(c => c.name === 'BOIS_CITY_REMODEL');
    const winMesh = cityGrp.children.find(c => c.isInstancedMesh && c.material && c.material.transparent);
    const bleacherWalk = WALK_BOXES.filter(w => w.tag && w.tag.startsWith('bleacher_tier_'));
    const bleacherGround = ground(-17.5, 394.0, 12);
    const lore9Blocked = blocked(-17.5, ground(-17.5, 400.0, 12), 400.0, false);
    const watcher = grp.children.find(c => c.userData && c.userData.noMerge);
    watcher.onBeforeRender();
    const houseInteriorCounts = insts.filter(im => im.userData && im.userData.houseInterior).map(im => im.count);
    const houseFloorWalks = WALK_BOXES.filter(w => w.tag && w.tag.startsWith('house_floor_'));
    let houseFloorBuried = 0;
    for (const f of houseFloorWalks) {
      const cx = (f.x0 + f.x1) * 0.5, cz = (f.z0 + f.z1) * 0.5;
      if (ground(cx, cz, f.yTop + 0.5) > f.yTop + 0.01) houseFloorBuried++;
    }
    const fridgeCandidates = insts.filter(im => im.userData && im.userData.houseInterior && im.material && im.material.color && im.material.color.r > 0.7 && im.count === 78 && !im.material.map);
    const parkFloorH = hAt(52.1, 7.25);
    const parkFloorG = ground(52.1, 7.25, 6);
    const parkSeH = hAt(66.0, 22.0);
    const parkSeG = ground(66.0, 22.0, 6);
    const fm = new THREE.Matrix4(), fp = new THREE.Vector3(), fq = new THREE.Quaternion(), fs = new THREE.Vector3();
    let fridgeH = 0;
    for (const im of fridgeCandidates) { im.getMatrixAt(0, fm); fm.decompose(fp, fq, fs); if (fs.y > fridgeH) fridgeH = fs.y; }
    return {
      winTransparent: !!winMesh,
      winOpacity: winMesh ? winMesh.material.opacity : 1,
      bleacherTierCount: bleacherWalk.length,
      bleacherGround,
      lore9Blocked,
      houseInteriorCounts,
      houseFloorCount: houseFloorWalks.length,
      houseFloorBuried,
      fridgeH,
      parkFloorH,
      parkFloorG,
      parkSeH,
      parkSeG,
    };
  })()`, sb);

  assert.equal(check.winTransparent, true, 'window glass must be translucent to reveal house interiors');
  assert.ok(check.winOpacity < 0.65);
  assert.equal(check.bleacherTierCount, 3, 'Graderías del Sur should expose 3 walkable tiers');
  assert.ok(check.bleacherGround > 4.8);
  assert.equal(check.lore9Blocked, false, 'Lore #09 lectern at (-17.5, 400.0) must stay unblocked');
  assert.equal(check.houseFloorCount, 78, 'all 78 researcher cabins must register interior walkable wood floors');
  assert.equal(check.houseFloorBuried, 0, 'all 78 house wood floors must sit cleanly above metal floorSlabs');
  assert.ok(check.fridgeH >= 1.90, 'full-size refrigerator should stand taller than eye height');
  assert.ok(check.houseInteriorCounts.length >= 34, 'expected full multi-zone interior furniture instanced groups');
  assert.ok(check.houseInteriorCounts.every(cnt => cnt >= 78 && cnt % 78 === 0), 'every house interior prop group must populate all 78 cabins');
  assert.ok(check.parkFloorH <= 4.30 && Math.abs(check.parkFloorG - 4.38) < 0.02, 'parking Level 1 concrete slab must sit cleanly above terrain');
  assert.ok(check.parkSeH <= 4.30 && Math.abs(check.parkSeG - 4.38) < 0.02, 'parking SE wing Level 1 slab must clear sloped terrain');

  const bldSrc = read('js/04-buildings.js');
  assert.match(bldSrc, /PLAZA CENTRAL · BOIS\.IO/);
  assert.match(bldSrc, /SECTOR ESTE · RUTA LOGÍSTICA/);
  assert.match(bldSrc, /SECTOR NORTE · LA CUMBRE/);
  assert.match(bldSrc, /3 NIVELES · ACCESO LIBRE/);
  assert.doesNotMatch(bldSrc, /4 NIVELES/);
  assert.doesNotMatch(bldSrc, /18\.46/);
});

test('Poolrooms and Car lore upgrades initialize without blocking spawn or Dra. Valeria lectern', async () => {
  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const prTexSrc = read('js/18a-poolrooms-tex.js');
  const prSrc = read('js/18-poolrooms.js');
  const stubCtx = () => ({
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
    fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {}, globalCompositeOperation: '',
  });
  const sb = {
    THREE,
    window: null,
    document: {
      createElement: () => ({ width: 256, height: 256, style: {}, getContext: stubCtx, setAttribute() {} }),
      body: { appendChild() {} },
    },
    addEventListener() {},
    setTimeout, clearTimeout,
    requestAnimationFrame: () => 0,
    touch: false,
    scene: new THREE.Scene(),
    R: { shadowMap: { enabled: false }, info: { memory: {}, programs: [] }, compile() {}, setRenderTarget() {}, render() {} },
    cam: { far: 100, near: 0.1, position: new THREE.Vector3(), rotation: new THREE.Euler(), quaternion: new THREE.Quaternion(), updateProjectionMatrix() {}, updateMatrixWorld() {}, lookAt() {} },
    S: { x: 0, y: -300, z: 0, yaw: 0, on: true },
    AU: { on: false },
    showMsg() {},
    keys: {},
    jumpQ: false,
    Math, Array, Object, Number, String, JSON, Set, Map, Float32Array, Int32Array, Uint8Array, performance, console,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(prTexSrc, sb);
  assert.equal(typeof sb.sanctuarySteleTex, 'function');
  vm.runInContext(prSrc + '\nthis.PR = PR;', sb);
  await sb.PR.preload({ priority: true });
  assert.equal(sb.PR.built, true, 'Poolrooms should build cleanly with Sanctuary stele and expedition gear');
  assert.ok(sb.PR.M && sb.PR.M.st, 'Sanctuary stele material M.st should exist');
  assert.equal(sb.PR.geo.hit(0, 0), false, 'Poolrooms spawn (0, 0) must stay clear');
  assert.equal(sb.PR.geo.hit(36.0, -13.6), false, 'Dra. Valeria lectern (36, -13.6) must stay clear');
  assert.equal(sb.PR.geo.hit(36.0, -18.0), true, 'Sanctuary altar stele at (36, -18) should have collision');
  assert.equal(sb.PR.geo.hit(-6.8, 6.4), true, 'Atrium toolchest should have collision');
  assert.match(prTexSrc, /SILENCIO.*AGUA.*MEMORIA.*REGRESO.*CALMA/);

  const carRadioSrc = read('js/28-car-radio.js');
  const carPhysSrc = read('js/28-car-physics.js');
  assert.match(carRadioSrc, /keychainPivot/);
  assert.match(carRadioSrc, /PARQ\. 1-3/);
  assert.match(carRadioSrc, /FREC\. 29/);
  assert.match(carPhysSrc, /CAR\.keychainPivot/);
});

test('Galería del Lago lakeside entrance and Poolrooms South exit staircase provide seamless physical round-trip', () => {
  const { sb } = createWorldEnv();
  const check = vm.runInContext(`(() => {
    const stepSamples = [];
    for (const x of [17.0, 15.4, 12.7, 11.7, 10.7, 9.7, 8.7, 7.7, 5.4, 4.2]) {
      const g = ground(x, 104.0, 4.0);
      const b = blocked(x, g, 104.0, false);
      const dep = 1.4 - g;
      stepSamples.push({ x, g: +g.toFixed(2), b, swim: dep > 1.3 });
    }
    const wallBlocked = blocked(8.3, 2.5, 100.4, false) && blocked(8.3, 2.5, 107.6, false);

    let entered = null;
    globalThis.PR = { on: false, enter(retPos, retYaw) { entered = { retPos, retYaw }; this.on = true; } };
    globalThis.S = { x: 5.2, y: 1.15, z: 104.0, vy: 0, yaw: Math.PI / 2, fly: false, on: true };
    globalThis.CAR = { on: false };
    AP.lock = false;
    window.__boisStepPoolPortal(0.016);
    const firstEnter = entered;

    // Cooldown prevents instant re-entry after exiting back to pier
    PR.on = false;
    entered = null;
    window.__boisSetPoolPortalCooldown(3.2);
    window.__boisStepPoolPortal(0.016);
    const blockedDuringCooldown = entered;

    return { stepSamples, wallBlocked, firstEnter, blockedDuringCooldown };
  })()`, sb);

  for (const s of check.stepSamples) {
    assert.equal(s.b, false, `path along Galería del Lago at x=${s.x} must be unblocked`);
    assert.equal(s.swim, false, `basin/step at x=${s.x} (g=${s.g}) must stay above swimming threshold`);
  }
  assert.equal(check.wallBlocked, true, 'side tiled walls of Galería del Lago must block sideways exit');
  assert.deepEqual(Array.from(check.firstEnter?.retPos || []), [15.4, 104.0], 'physical portal returns to safe East pier deck');
  assert.equal(check.blockedDuringCooldown, null, 'cooldown prevents immediate re-entry loop');

  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const prTexSrc = read('js/18a-poolrooms-tex.js');
  const prSrc = read('js/18-poolrooms.js');
  const stubCtx = () => ({
    fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
    fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {},
    createLinearGradient: () => ({ addColorStop() {} }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {}, globalCompositeOperation: '',
  });
  const prCtx = {
    THREE,
    window: null,
    document: {
      createElement: () => ({ width: 256, height: 256, style: {}, getContext: stubCtx, setAttribute() {} }),
      body: { appendChild() {} },
    },
    addEventListener() {},
    setTimeout, clearTimeout,
    requestAnimationFrame: () => 0,
    touch: false,
    scene: new THREE.Scene(),
    R: { shadowMap: { enabled: false }, info: { memory: {}, programs: [] }, compile() {}, setRenderTarget() {}, render() {} },
    cam: { far: 100, near: 0.1, position: new THREE.Vector3(), rotation: new THREE.Euler(), quaternion: new THREE.Quaternion(), updateProjectionMatrix() {}, updateMatrixWorld() {}, lookAt() {} },
    S: { x: 0, y: -300, z: 0, yaw: 0, vy: 0, sw: false, on: true },
    WL: 1.4,
    ground: (x, z) => (x >= 13.15 && x <= 15.85 && Math.abs(z - 104) <= 2.4 ? 2.52 : 2.0),
    hAt: () => 2.1,
    AU: { on: false },
    auHit() {},
    showMsg() {},
    keys: {},
    jv: { x: 0, y: 0 },
    jumpQ: false,
    Math, Array, Object, Number, String, JSON, Set, Map, Float32Array, Int32Array, Uint8Array, performance, console,
  };
  prCtx.window = prCtx;
  vm.createContext(prCtx);
  vm.runInContext(prTexSrc + '\n' + prSrc + '\nthis.PR = PR;', prCtx);
  prCtx.PR.enter([15.4, 104.0], -Math.PI / 2);
  // Walk up the South exit staircase step by step
  prCtx.S.yaw = Math.PI; // face +Z (South)
  prCtx.keys.KeyW = 1;
  for (let i = 0; i < 120 && prCtx.PR.on; i++) {
    prCtx.PR.step(0.05);
  }
  assert.equal(prCtx.PR.on, false, 'walking up South exit staircase must physically exit Poolrooms');
  assert.ok(Math.abs(prCtx.S.x - 15.4) < 0.01 && Math.abs(prCtx.S.z - 104.0) < 0.01);
  assert.ok(prCtx.S.y >= 2.58, 'exit must place player cleanly on top of pier deck WALK_BOX');
});

test('Night illumination lights all houses, commercial storefronts, parking levels, and village streetlamps without blocking trails', () => {
  const { sb } = createWorldEnv();
  const check = vm.runInContext(`(() => {
    const grp = window.__boisLoreArchGroup;
    const cityGrp = scene.children.find(c => c.name === 'BOIS_CITY_REMODEL');
    const winMesh = cityGrp.children.find(c => c.isInstancedMesh && c.material && c.material.transparent);
    const nightGrp = grp.children.find(c => c.name === 'BOIS_NIGHT_GLOW');
    const poolIm = nightGrp ? nightGrp.children.find(c => c.isInstancedMesh && c.material && c.material.blending === THREE.AdditiveBlending) : null;
    const haloPts = nightGrp ? nightGrp.children.find(c => c.isPoints) : null;

    const watcher = grp.children.find(c => c.userData && c.userData.noMerge);
    const cityWatcher = cityGrp.children.find(c => c.userData && c.userData.noMerge);
    WIN.u.value = 0;
    watcher.onBeforeRender();
    cityWatcher.onBeforeRender();
    const winOpDay = winMesh.material.opacity;
    const poolOpDay = poolIm.material.opacity;
    const haloVisDay = haloPts.visible;

    WIN.u.value = 1;
    watcher.onBeforeRender();
    cityWatcher.onBeforeRender();
    const winOpNight = winMesh.material.opacity;
    const winEmNight = winMesh.material.emissiveIntensity;
    const poolOpNight = poolIm.material.opacity;
    const haloVisNight = haloPts.visible;
    const haloUniformNight = haloPts.material.uniforms.uNight.value;

    globalThis.cam = { position: new THREE.Vector3(-18, 8, -10) };
    globalThis.PR = { on: false };
    globalThis.uw = false;
    window.__boisStepNightLights(0.016, 1.0);
    const dynLights = scene.children.filter(c => c.isPointLight && c.userData && c.userData.dyn);
    const activeNightLights = dynLights.filter(l => l.intensity > 0.5).length;

    PR.on = true;
    window.__boisStepNightLights(0.016, 1.0);
    const activeInPoolrooms = dynLights.filter(l => l.intensity > 0.01).length;

    PR.on = false;
    WIN.u.value = 0;
    window.__boisStepNightLights(0.016, 1.0);
    const activeInDay = dynLights.filter(l => l.intensity > 0.01).length;

    window.__boisLoreArchDispose();
    const dynLightsAfterDispose = scene.children.filter(c => c.isPointLight && c.userData && c.userData.dyn).length;

    return {
      winOpDay,
      winOpNight,
      winEmNight,
      poolCount: poolIm ? poolIm.count : 0,
      poolOpDay,
      poolOpNight,
      haloCount: haloPts ? haloPts.geometry.attributes.position.count : 0,
      haloVisDay,
      haloVisNight,
      haloUniformNight,
      dynLightsCount: dynLights.length,
      activeNightLights,
      activeInPoolrooms,
      activeInDay,
      dynLightsAfterDispose,
    };
  })()`, sb);

  assert.ok(check.winOpDay < 0.6 && check.winOpNight > 0.8, 'house window opacity must stay see-through by day and glowing at night');
  assert.ok(check.winEmNight > 2.2, 'house windows must shine brightly at night');
  assert.ok(check.poolCount >= 220, 'houses, shops, and landmarks must project warm ground light pools');
  assert.equal(check.poolOpDay, 0);
  assert.ok(check.poolOpNight > 0.6);
  assert.ok(check.haloCount >= 180, 'distant glowing halos must outline settlements across the valley');
  assert.equal(check.haloVisDay, false);
  assert.equal(check.haloVisNight, true);
  assert.equal(check.haloUniformNight, 1);
  assert.equal(check.dynLightsCount, 3);
  assert.equal(check.activeNightLights, 3, 'closest 3 PointLights must illuminate nearby houses and streets at night');
  assert.equal(check.activeInPoolrooms, 0, 'village PointLights must turn off inside Poolrooms');
  assert.equal(check.activeInDay, 0, 'village PointLights must turn off during daytime');
  assert.equal(check.dynLightsAfterDispose, 0, 'PointLights must be removed cleanly on disposal');

  // Verify trail streetlamps with TRAIL_MASK_B64 loaded
  const { sb: sbTrails } = (() => {
    const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
    const stubCanvas = () => ({
      width: 256, height: 256, style: {}, dataset: {},
      getContext: () => ({
        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '', textAlign: '', textBaseline: '',
        fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {}, beginPath() {}, moveTo() {}, lineTo() {}, arc() {}, closePath() {}, fill() {}, stroke() {}, save() {}, restore() {}, translate() {},
        createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
      }),
      addEventListener() {}, removeEventListener() {}, classList: { toggle() {}, add() {}, remove() {} },
    });
    const env = {
      THREE, BOIS_DEV: false, __boisRegisterDisposable: () => {},
      addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false }),
      devicePixelRatio: 1, navigator: { hardwareConcurrency: 8 },
      document: { documentElement: { classList: { add() {} } }, getElementById: () => stubCanvas(), createElement: () => stubCanvas(), body: { appendChild() {} }, head: { appendChild() {} }, addEventListener() {} },
      location: { search: '', pathname: '/' }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      Element: function Element() {}, terrMat: () => new THREE.MeshStandardMaterial(),
      atob: (s) => Buffer.from(s, 'base64').toString('binary'), $: () => stubCanvas(),
      canvasTex: (w, h, draw) => { const c = stubCanvas(); c.width = w; c.height = h; if (draw) draw(c.getContext(), w, h); return new THREE.CanvasTexture(c); },
      lin: (r, g, b) => new THREE.Color(r, g, b), scene: new THREE.Scene(), AB: [], AP: {},
      Math, Array, Object, Number, String, JSON, Set, Map, Float32Array, Uint8Array, Int32Array, Uint16Array, Int16Array, Int8Array, console,
    };
    env.window = env; env.self = env;
    const coreSrc = read('js/01-core-renderer.js');
    const mBounds = coreSrc.match(/window\.__boisComputeInstBounds=function[\s\S]*?\n\};\n/);
    const mMerge = coreSrc.match(/window\.__boisMergeStaticGroup=function[\s\S]*?\n\};\n/);
    vm.createContext(env);
    vm.runInContext(`${mBounds[0]}\n${mMerge[0]}`, env);
    vm.runInContext(read('data/mesh-data.js'), env);
    vm.runInContext(read('data/trail-mask.js'), env);
    vm.runInContext(`
      function dec(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
      var buf=dec(B64),O=META.off,NV=META.nv;
      var pos=new Float32Array(buf,O.pos,NV*3),nrm=new Int8Array(buf,O.nrm,NV*3),idx=new Uint16Array(buf,O.idx,META.ni),hts=new Int16Array(buf,O.hts,META.hres*META.hres);
    `, env);
    vm.runInContext(read('js/27-world-constants.js'), env);
    vm.runInContext(read('js/03-terrain-heights.js'), env);
    vm.runInContext(read('js/04-buildings.js'), env);
    vm.runInContext(read('js/05-collision.js'), env);
    vm.runInContext(read('js/04b-buildings-lore.js'), env);
    return { sb: env };
  })();

  const trailLampStats = vm.runInContext(`(() => {
    const nightGrp = window.__boisLoreArchGroup.children.find(c => c.name === 'BOIS_NIGHT_GLOW');
    const insts = nightGrp.children.filter(c => c.isInstancedMesh);
    const posts = insts.find(im => im.count > 10 && im.count < 40);
    return { lampPosts: posts ? posts.count : 0 };
  })()`, sbTrails);
  assert.ok(trailLampStats.lampPosts >= 18, 'village streetlamps should populate Centro, Pueblo SO, and Pueblo NE');
});

test('All 14 commercial interiors are richly furnished with clear front/rear doors, walkable aisles, and night displays', () => {
  const { sb } = createWorldEnv();
  const res = vm.runInContext(`(() => {
    const DIRS = { E:[1,0], W:[-1,0], S:[0,1], N:[0,-1] };
    const COMS = [
      { cx:-30.81, cz:-46.90, side:'E', kind:'pizza', idx:0 },
      { cx:284.57, cz:-446.57, side:'E', kind:'pizza', idx:1 },
      { cx:-405.38, cz:324.36, side:'E', kind:'pizza', idx:2 },
      { cx:283.57, cz:-390.57, side:'N', kind:'pizza', idx:3 },
      { cx:-4.22, cz:-44.40, side:'W', kind:'med', idx:0 },
      { cx:311.16, cz:-445.72, side:'W', kind:'med', idx:1 },
      { cx:-405.47, cz:381.00, side:'E', kind:'med', idx:2 },
      { cx:364.25, cz:272.47, side:'E', kind:'med', idx:3 },
      { cx:-30.80, cz:3.60, side:'S', kind:'cafe', idx:0 },
      { cx:-381.56, cz:347.16, side:'W', kind:'cafe', idx:1 },
      { cx:309.70, cz:-471.30, side:'W', kind:'cafe', idx:2 },
      { cx:-381.57, cz:380.10, side:'N', kind:'sup', idx:0 },
      { cx:-7.00, cz:10.49, side:'N', kind:'sup', idx:1 },
      { cx:284.30, cz:-472.20, side:'E', kind:'sup', idx:2 }
    ];

    let frontBlocked = 0, rearBlocked = 0, aisleBlocked = 0;
    for (const c of COMS) {
      const [fx, fz] = DIRS[c.side], rx = -fz, rz = fx;
      const fy = ground(c.cx + fx * 2 + rx * 2, c.cz + fz * 2 + rz * 2, hAt(c.cx, c.cz) + 0.35);
      for (const f of [5.2, 4.0, 2.8]) {
        if (blocked(c.cx + fx * f, fy, c.cz + fz * f, false)) frontBlocked++;
      }
      for (const f of [-6.5, -5.4, -4.0, -2.9]) {
        if (blocked(c.cx + fx * f + rx * 4.35, fy, c.cz + fz * f + rz * 4.35, false)) rearBlocked++;
      }
      const interiorWalk =
        c.kind === 'pizza' ? [[2.4, 0.8], [0.5, 0.8], [-2.5, 0.8], [-3.2, 4.2]] :
        c.kind === 'med'   ? [[2.2, 0.0], [-2.5, 0.0], [1.4, -3.5], [-2.8, -1.6]] :
        c.kind === 'cafe'  ? [[2.4, 0.5], [0.2, 0.5], [-3.0, 0.5], [-2.8, 3.6]] :
                             [[2.2, 0.0], [-1.8, 0.0], [-2.0, -3.5], [0.2, -3.5]];
      for (const [f, r] of interiorWalk) {
        if (blocked(c.cx + fx * f + rx * r, fy, c.cz + fz * f + rz * r, false)) aisleBlocked++;
      }
    }

    const expectedTags = [
      'pizza_prep_0', 'pizza_cooler_0', 'pizza_counter_0', 'pizza_tbl1_0', 'pizza_tbl2_3',
      'med_sink_0', 'med_wait_0', 'med_wait_3',
      'cafe_shelf_0', 'cafe_tbl1_0', 'cafe_tbl2_0', 'cafe_sofa_0', 'cafe_lounge_2',
      'sup_bench_0', 'sup_island_0', 'sup_island_2'
    ];
    const tags = new Set(BLOCK_BOXES.map(b => b.tag).filter(Boolean));
    const missingTags = expectedTags.filter(t => !tags.has(t));

    const grp = window.__boisLoreArchGroup;
    const watcher = grp.children.find(c => c.userData && c.userData.noMerge);
    const glows = [];
    grp.traverse(o => {
      if (o.isMesh && o.material && o.material.emissiveMap) glows.push(o.material);
    });
    WIN.u.value = 0;
    watcher.onBeforeRender();
    const minDay = Math.min(...glows.map(m => m.emissiveIntensity));
    WIN.u.value = 1;
    watcher.onBeforeRender();
    const minNight = Math.min(...glows.map(m => m.emissiveIntensity));

    return { frontBlocked, rearBlocked, aisleBlocked, missingTags, glowCount: glows.length, minDay, minNight };
  })()`, sb);

  assert.equal(res.frontBlocked, 0, 'all 14 commercial front entrances must remain clear');
  assert.equal(res.rearBlocked, 0, 'all 14 commercial rear doors and exit corridors must remain clear');
  assert.equal(res.aisleBlocked, 0, 'interior walking lanes inside all 14 commercial buildings must remain unobstructed');
  assert.deepEqual(Array.from(res.missingTags), [], 'all new commercial interior colliders must be registered');
  assert.ok(res.glowCount >= 6, 'commercial posters, menus, and X-ray displays should register emissive materials');
  assert.ok(res.minNight > res.minDay + 0.25, 'commercial interior wall displays should brighten cleanly at night');
});




