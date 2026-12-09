import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('v191 version unification holds across core, poolrooms, telemetry, HTML, and package.json', () => {
  const pkg = JSON.parse(read('package.json'));
  const html = read('index.html');
  const core = read('js/01-core-renderer.js');
  const pool = read('js/18-poolrooms.js');
  const tel = read('js/37c-telemetry.js');

  assert.equal(pkg.version, '1.91.0');
  assert.match(html, /<title>BOIS\.IO v191 /);
  assert.match(html, /<footer id="menuVer">v191 · BOIS Telemetry y modo desarrollador<\/footer>/);
  assert.match(core, /window\.BOIS_VERSION='v191'/);
  assert.match(core, /window\.BOIS_SEMVER='1\.91\.0'/);
  assert.equal(/v194/.test(pool), false, 'Poolrooms must not carry stray v194 label');
  assert.equal(/'v189'/.test(tel), false, 'Telemetry must not hardcode stale v189');
});

test('Dynamic systems expose working dispose() routines and clean up resources/listeners/timers', () => {
  const clearedIntervals = [];
  const clearedTimeouts = [];
  const removedDoc = [];
  const removedWin = [];
  const removedNodes = [];
  const disposedObjects = [];

  const makeEl = () => ({
    id: '',
    style: {},
    dataset: {},
    classList: { add() {}, remove() {}, contains: () => false },
    children: [],
    setAttribute() {},
    appendChild(c) { this.children.push(c); return c; },
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => makeEl(),
    remove() { removedNodes.push(this); },
  });

  // 1) Telemetry + Debug dispose unit test
  const telWin = {
    BOIS_VERSION: 'v191',
    BOIS_DEV: true,
    performance, Date, Math, JSON, Object, Array, Number, String, Error, Promise,
    Blob: class {}, URL: { createObjectURL: () => '', revokeObjectURL() {} },
    localStorage: { getItem: () => null, setItem() {} },
    navigator: { userAgent: 'node', hardwareConcurrency: 4 },
    screen: { width: 1280, height: 720 }, innerWidth: 1280, innerHeight: 720,
    setInterval: () => 42,
    clearInterval: (id) => clearedIntervals.push(id),
    setTimeout: () => 99,
    clearTimeout: (id) => clearedTimeouts.push(id),
    requestAnimationFrame: () => 77,
    cancelAnimationFrame: () => {},
    matchMedia: () => ({ matches: true }),
    addEventListener: () => {},
    removeEventListener: (t) => removedWin.push(t),
    document: {
      readyState: 'complete',
      hidden: false,
      body: makeEl(),
      head: makeEl(),
      createElement: () => makeEl(),
      getElementById: () => makeEl(),
      addEventListener: () => {},
      removeEventListener: (t) => removedDoc.push(t),
    },
    console: { warn() {}, error() {}, log() {} },
    __boisDisposables: [],
    __boisRegisterDisposable(fn) { this.__boisDisposables.push(fn); return fn; },
  };
  telWin.window = telWin;
  vm.createContext(telWin);
  vm.runInContext(read('js/37c-telemetry.js'), telWin);
  vm.runInContext(read('js/37b-debug.js'), telWin);

  assert.equal(typeof telWin.BOIS_TELEMETRY.dispose, 'function');
  assert.equal(typeof telWin.BOIS_DEBUG.dispose, 'function');
  assert.equal(telWin.__boisDisposables.length, 2);

  for (const fn of telWin.__boisDisposables) fn();
  assert.ok(clearedIntervals.includes(42), 'telemetry intervals should be cleared');
  assert.ok(removedWin.includes('keydown') && removedWin.includes('error'), 'window listeners should be removed');
  assert.ok(removedDoc.includes('visibilitychange') && removedDoc.includes('keydown'), 'document listeners should be removed');
  assert.ok(removedNodes.length >= 3, 'telemetry button & debug DOM elements should be removed');
  assert.equal(!!telWin.console.warn.__tel, false, 'console.warn wrapper should be restored');

  // 2) Night train dispose unit test
  const sceneChildren = [];
  const fakeMesh = () => ({
    position: { set() {}, copy() {} },
    rotation: { set() {} },
    scale: { set() {}, setScalar() {} },
    userData: {},
    geometry: { dispose() { disposedObjects.push('geo'); } },
    material: { dispose() { disposedObjects.push('mat'); }, opacity: 1 },
    children: [],
    add(...a) { this.children.push(...a); },
    traverse(fn) { fn(this); for (const c of this.children) if (c.traverse) c.traverse(fn); else fn(c); },
  });
  const THREE = new Proxy({}, {
    get: (_t, k) => {
      if (k === 'Vector3') return function () { return { x: 0, y: 0, z: 0, set() { return this; } }; };
      if (/Geometry$/.test(String(k))) return function () { return { dispose() { disposedObjects.push('geo'); } }; };
      if (/Material$/.test(String(k))) return function () { return { dispose() { disposedObjects.push('mat'); }, opacity: 1 }; };
      if (k === 'CanvasTexture') return function () { return { dispose() { disposedObjects.push('tex'); } }; };
      return function () { return fakeMesh(); };
    },
  });
  const baseLife = () => {};
  const worldWin = {
    THREE,
    scene: {
      add(o) { sceneChildren.push(o); },
      remove(o) { const i = sceneChildren.indexOf(o); if (i >= 0) sceneChildren.splice(i, 1); },
    },
    BOIS_LIFE: baseLife,
    document: { createElement: () => ({ width: 64, height: 64, getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }) }) },
    S: { on: true, x: 0, y: 5, z: 0 },
    CAR: { on: false }, PR: { on: false },
    WL: 1.4,
    hAt: () => 5,
    ground: () => 5,
    performance, Math, Object, Array, Set,
    __boisDisposables: [],
    __boisRegisterDisposable(fn) { this.__boisDisposables.push(fn); return fn; },
  };
  worldWin.window = worldWin;
  worldWin.globalThis = worldWin;
  vm.createContext(worldWin);
  vm.runInContext(read('js/36h-night-train.js'), worldWin);

  assert.notEqual(worldWin.BOIS_LIFE, baseLife);

  for (const fn of worldWin.__boisDisposables) fn();
  assert.equal(worldWin.BOIS_LIFE, baseLife, 'night train should restore prior BOIS_LIFE callback');
});

test('Audit regression: 37b-debug reads post-FX stats', () => {
  const mkNode = () => ({
    id: '', className: '', innerHTML: '', textContent: '', style: {},
    classList: { add() {}, remove() {} },
    setAttribute() {}, appendChild() {}, querySelector: () => mkNode(),
    addEventListener() {}, removeEventListener() {}, remove() {},
  });
  const gridNode = mkNode();

  // 37b-debug reads BOIS_DOF.getLastRenderInfo when post-pass reports 1 call
  let kdHandler = null;
  const dbgWin = {
    performance,
    BOIS_DOF: { getLastRenderInfo: () => ({ calls: 245, triangles: 512000 }) },
    R: { info: { render: { calls: 1, triangles: 2 }, memory: { geometries: 100, textures: 20 } }, isWebGLRenderer: true },
    S: { on: true, x: 1, y: 2, z: 3 },
    qi: 2, QS: [{ n: 'Baja' }, { n: 'Media' }, { n: 'Alta' }],
    document: {
      readyState: 'complete',
      body: mkNode(), head: mkNode(),
      createElement: () => mkNode(),
      getElementById: (id) => (id === 'boisDebugGrid' ? gridNode : null),
      addEventListener(t, fn) { if (t === 'keydown') kdHandler = fn; },
      removeEventListener() {},
    },
    addEventListener() {}, removeEventListener() {},
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
  };
  dbgWin.window = dbgWin;
  vm.createContext(dbgWin);
  vm.runInContext(read('js/37b-debug.js'), dbgWin);
  kdHandler({ code: 'F8', repeat: false, preventDefault() {} });
  assert.match(gridNode.innerHTML, /245/);
  assert.match(gridNode.innerHTML, /512[,.]000/);
});

