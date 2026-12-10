import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function makeLoreSandbox(initialStore = {}) {
  const byId = new Map();
  const docListeners = [];
  const removedDoc = [];
  const store = new Map(Object.entries(initialStore));
  const disposables = [];
  const lockCalls = { req: 0, exit: 0 };

  const makeEl = (tag = 'div', id = '') => {
    const cls = new Set();
    const listeners = [];
    let _html = '';
    const el = {
      tagName: String(tag).toUpperCase(),
      id,
      textContent: '',
      style: {},
      dataset: {},
      children: [],
      classList: {
        add: (...a) => a.forEach((c) => cls.add(c)),
        remove: (...a) => a.forEach((c) => cls.delete(c)),
        toggle: (c, f) => (f === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : f ? cls.add(c) : cls.delete(c)),
        contains: (c) => cls.has(c),
      },
      setAttribute() {},
      appendChild(c) {
        this.children.push(c);
        if (c && c.id) byId.set(c.id, c);
        return c;
      },
      addEventListener(t, f, o) { listeners.push({ t, f, o }); },
      removeEventListener() {},
      remove() { if (this.id) byId.delete(this.id); },
      get innerHTML() { return _html; },
      set innerHTML(v) {
        _html = String(v);
        const matches = [..._html.matchAll(/id="([^"]+)"/g)];
        for (const m of matches) {
          if (!byId.has(m[1])) byId.set(m[1], makeEl('div', m[1]));
        }
      },
    };
    el._listeners = listeners;
    return el;
  };

  const canvas = makeEl('canvas', 'c');
  canvas.requestPointerLock = () => { lockCalls.req++; };
  byId.set('c', canvas);

  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const sb = {
    window: null,
    document: {
      hidden: false,
      pointerLockElement: canvas,
      head: makeEl('head'),
      body: makeEl('body'),
      createElement: (t) => makeEl(t),
      getElementById: (id) => byId.get(id) || null,
      exitPointerLock: () => { lockCalls.exit++; sb.document.pointerLockElement = null; },
      addEventListener(t, f, o) { docListeners.push({ t, f, o }); },
      removeEventListener(t, f, o) { removedDoc.push({ t, f, o }); },
    },
    THREE,
    S: { on: true, x: 420, y: 2.9, z: -380, yaw: 0, pitch: 0, fly: false, sw: false, ladder: null },
    CAR: { on: false, near: false, radio: -1 },
    PR: { on: false, built: false, scene: null },
    AU: { on: false },
    PC: { night: 0 },
    BEACH: [420, -380],
    WL: 1.4,
    touch: false,
    scene: new THREE.Scene(),
    ground: () => 2.9,
    hAt: () => 2.9,
    auHit() {},
    showMsg() {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    __boisRegisterDisposable: (fn) => disposables.push(fn),
    __boisIsOverlayOpen: () => sb.__boisLoreModalOpen(),
    __boisRequestFrame() {},
    __boisMarkBackupDirtyCalls: 0,
    __boisMarkBackupDirty: () => { sb.__boisMarkBackupDirtyCalls++; },
    Math, Array, Object, Number, String, JSON, Set, Map, console,
  };
  sb.window = sb;
  return { sb, byId, store, disposables, docListeners, removedDoc, lockCalls };
}

test('36i-lore.js sanitizes localStorage, handles discovery, modal Escape/E, journal HTML, and idempotent dispose()', () => {
  const env = makeLoreSandbox({
    bois_lore_notes: JSON.stringify(['playa_barcaza', '<script>', 'unknown_id', 'playa_barcaza']),
  });
  vm.createContext(env.sb);
  vm.runInContext(read('js/36i-lore.js'), env.sb, { filename: '36i-lore.js' });

  assert.equal(env.sb.__boisLoreCount(), 1, 'only valid deduplicated lore IDs should load');
  const items = env.sb.__boisLoreItems();
  assert.equal(items.length, 10);
  assert.ok(items.every((it) => Number.isFinite(it.x) && Number.isFinite(it.z)));

  // Move to Torres Gemelas vestige (-18, -32) and discover it
  env.sb.S.x = -18.0;
  env.sb.S.z = -32.0;
  env.sb.__boisLoreTick();
  const promptEl = env.byId.get('lorePrompt');
  assert.equal(promptEl.classList.contains('on'), true, 'prompt should appear near undiscovered vestige');

  const opened = env.sb.__boisLoreInteract();
  assert.equal(opened, true);
  assert.equal(env.sb.__boisLoreCount(), 2);
  assert.equal(env.sb.__boisLoreModalOpen(), true);
  assert.equal(env.sb.__boisGuideOverlayOpen, true);
  assert.equal(env.sb.__boisMarkBackupDirtyCalls, 1);

  const saved = JSON.parse(env.store.get('bois_lore_notes'));
  assert.deepEqual(saved, ['playa_barcaza', 'torres_calibracion']);

  const journalHtml = env.sb.__boisLoreJournalHTML();
  assert.match(journalHtml, /Archivo de la isla \(2 \/ 10\)/);
  assert.match(journalHtml, /data-lore="torres_calibracion"/);
  assert.match(journalHtml, /Vestigio sin examinar/);

  // Close with Escape via document listener
  const keyListeners = env.docListeners.filter((l) => l.t === 'keydown');
  assert.ok(keyListeners.length >= 1);
  let prevented = false;
  keyListeners[0].f({
    code: 'Escape',
    repeat: false,
    preventDefault() { prevented = true; },
    stopImmediatePropagation() {},
  });
  assert.equal(prevented, true);
  assert.equal(env.sb.__boisLoreModalOpen(), false);
  assert.equal(env.sb.__boisGuideOverlayOpen, false);
  assert.equal(env.lockCalls.req, 1);

  // Poolrooms vestige (#10) activates cleanly in Sanctuary when PR.on is true
  const prScene = new env.sb.THREE.Scene();
  env.sb.PR = { on: true, built: true, scene: prScene };
  env.sb.S.x = 36.0;
  env.sb.S.y = -300.0;
  env.sb.S.z = -13.6;
  env.sb.__boisLoreTick();
  assert.equal(env.sb.__boisLoreInteract(), true);
  assert.equal(env.sb.__boisLoreCount(), 3);
  assert.ok(prScene.children.length > 0, 'poolrooms lectern prop should attach when PR.scene is built');

  // Idempotent dispose()
  assert.equal(env.disposables.length, 1);
  assert.doesNotThrow(() => env.disposables[0]());
  assert.doesNotThrow(() => env.disposables[0]());
  assert.ok(env.removedDoc.some((l) => l.t === 'keydown'));
});

test('All island and Poolrooms lore coordinates sit on walkable, non-blocked ground', () => {
  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const sb = {
    window: null,
    document: {
      createElement: () => ({
        getContext: () => ({
          fillRect() {}, clearRect() {}, putImageData() {},
          createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
          beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fill() {}, arc() {},
          fillText() {}, strokeText() {}, strokeRect() {},
        }),
        style: {},
        classList: { add() {}, remove() {}, toggle() {} },
        setAttribute() {},
        addEventListener() {},
        appendChild() {},
      }),
      getElementById: () => null,
      head: { appendChild() {} },
      body: { appendChild() {} },
      addEventListener() {},
      documentElement: { classList: { add() {} } },
    },
    THREE,
    performance, Math, Array, Object, Number, String, JSON, Date, Set, Map,
    Float32Array, Uint8Array, Int32Array, Uint16Array, Int16Array, Int8Array, Float64Array,
    console, atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    touch: false, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    addEventListener() {}, removeEventListener() {}, setTimeout() {}, clearTimeout() {}, requestAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, removeItem() {} },
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('data/mesh-data.js'), sb);
  vm.runInContext(read('data/terrain-textures.js'), sb);
  vm.runInContext(read('data/trail-mask.js'), sb);
  vm.runInContext(`
    function dec(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
    const buf=dec(B64),O=META.off,NV=META.nv;
    const pos=new Float32Array(buf,O.pos,NV*3),nrm=new Int8Array(buf,O.nrm,NV*3),idx=new Uint16Array(buf,O.idx,META.ni),hts=new Int16Array(buf,O.hts,META.hres*META.hres);
    const WL=1.4, touch=false;
    const terrMat=()=>new THREE.MeshBasicMaterial();
  `, sb);
  sb.scene = new THREE.Scene();
  sb.cam = { position: new THREE.Vector3(), rotation: new THREE.Euler(), updateProjectionMatrix() {} };
  sb.R = { setPixelRatio() {}, setSize() {}, shadowMap: { enabled: true }, capabilities: { getMaxAnisotropy: () => 4 } };
  sb.spU = { uT0: { value: null }, uT1: { value: null }, uT2: { value: null }, uSp: { value: null }, uOn: { value: 0 }, uHQ: { value: 1 }, uWet: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3() }, uSunCol: { value: new THREE.Color() }, uNight: { value: 0 }, uFogH: { value: 0 } };
  sb.lin = (r, g, b) => new THREE.Color(r, g, b);
  sb.canvasTex = () => new THREE.Texture();
  vm.runInContext(read('js/03-terrain-heights.js'), sb);
  vm.runInContext(read('js/04-buildings.js'), sb);
  vm.runInContext(read('js/05-collision.js'), sb);
  vm.runInContext(read('js/27-world-constants.js'), sb);
  vm.runInContext(read('js/36i-lore.js'), sb);

  const items = sb.__boisLoreItems();
  const islandItems = items.filter((it) => it.realm === 'island');
  assert.equal(islandItems.length, 9);
  for (const it of islandItems) {
    const gy = sb.ground(it.x, it.z, 300);
    assert.ok(Number.isFinite(gy) && gy >= 1.7, `${it.id} should be above water (${gy})`);
    assert.equal(sb.blocked(it.x, gy + 0.1, it.z, false), false, `${it.id} should not sit inside collision`);
  }

  const poolItem = items.find((it) => it.realm === 'poolrooms');
  assert.ok(poolItem);
  // Room (5,2) bounds: O=-63, CW=18 -> x:[27..45], z:[-27..-9]
  assert.ok(poolItem.x > 28 && poolItem.x < 44);
  assert.ok(poolItem.z > -26 && poolItem.z < -10);
});

test('backup.js validates and cleans bois_lore_notes safely', () => {
  const sb = {
    window: null,
    document: { getElementById: () => null },
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/ui/backup.js'), sb);

  const cleaned = sb.__bkClean({
    bois_lore_notes: JSON.stringify(['playa_barcaza', '<script>', 'torres_calibracion', 'playa_barcaza']),
    bois_story: '{"flags":{}}',
  });
  assert.equal('bois_story' in cleaned, false);
  assert.deepEqual(JSON.parse(cleaned.bois_lore_notes), ['playa_barcaza', 'torres_calibracion']);
});
