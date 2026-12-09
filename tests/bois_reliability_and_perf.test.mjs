import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function makeClassList(initial = []) {
  const set = new Set(initial);
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (x, force) => {
      const next = force === undefined ? !set.has(x) : !!force;
      if (next) set.add(x); else set.delete(x);
      return next;
    },
    contains: (x) => set.has(x),
  };
}

function makeEl(tag = 'DIV') {
  const listeners = new Map();
  const attrs = new Map();
  const el = {
    tagName: tag,
    id: '',
    value: '',
    textContent: '',
    innerHTML: '',
    files: [],
    style: { cssText: '', display: '' },
    dataset: {},
    children: [],
    parentNode: null,
    classList: makeClassList(),
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    addEventListener: (t, fn) => {
      if (!listeners.has(t)) listeners.set(t, []);
      listeners.get(t).push(fn);
    },
    removeEventListener: (t, fn) => {
      const arr = listeners.get(t);
      if (arr) {
        const idx = arr.indexOf(fn);
        if (idx >= 0) arr.splice(idx, 1);
      }
    },
    dispatchEvent: (ev) => {
      ev.target = ev.target || el;
      for (const fn of (listeners.get(ev.type) || []).slice()) fn(ev);
    },
    click: () => {
      const ev = { type: 'click', target: el, preventDefault() {}, stopPropagation() {} };
      if (typeof el.onclick === 'function') el.onclick(ev);
      for (const fn of (listeners.get('click') || []).slice()) fn(ev);
    },
    appendChild: (c) => { el.children.push(c); c.parentNode = el; return c; },
    removeChild: (c) => { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); c.parentNode = null; return c; },
    append: (...cs) => cs.forEach(c => el.appendChild(c)),
    insertBefore: (c) => { el.children.push(c); c.parentNode = el; return c; },
    remove: () => {
      if (el.parentNode) {
        const i = el.parentNode.children.indexOf(el);
        if (i >= 0) el.parentNode.children.splice(i, 1);
        el.parentNode = null;
      }
    },
    focus: () => {},
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
  };
  return el;
}

test('No blocking native confirm/alert/open calls exist across app HTML/JS', () => {
  const dirs = ['index.html', 'js/ui', 'js'];
  const files = ['index.html'];
  for (const name of fs.readdirSync(path.join(ROOT, 'js'))) {
    const p = path.join(ROOT, 'js', name);
    if (fs.statSync(p).isFile() && name.endsWith('.js')) files.push(`js/${name}`);
  }
  for (const name of fs.readdirSync(path.join(ROOT, 'js/ui'))) {
    const p = path.join(ROOT, 'js/ui', name);
    if (fs.statSync(p).isFile() && name.endsWith('.js')) files.push(`js/ui/${name}`);
  }
  for (const rel of files) {
    const src = read(rel);
    assert.equal(/\b(?:window\.)?(?:confirm|alert)\s*\(/.test(src), false, `${rel} must not call window.confirm/alert`);
    assert.equal(/\bwindow\.open\s*\(/.test(src), false, `${rel} must not call window.open`);
  }
});

test('backup.js uses inline two-step confirmation without blocking dialogs', async () => {
  const src = read('js/ui/backup.js');
  const ex = makeEl('BUTTON'); ex.id = 'bkExport';
  const im = makeEl('BUTTON'); im.id = 'bkImport'; im.textContent = 'Importar';
  const fi = makeEl('INPUT'); fi.id = 'bkFile';
  const msg = makeEl('DIV'); msg.id = 'bkMsg';
  const row = makeEl('DIV');
  row.append(im);
  const byId = { bkExport: ex, bkImport: im, bkFile: fi, bkMsg: msg };
  const store = {
    bois_cfg: JSON.stringify({ q: 1 }),
    bois_pos: JSON.stringify({ x: 1, y: 2, z: 3 }),
  };

  const document = {
    getElementById: (id) => byId[id] || row.children.find(c => c.id === id) || null,
    createElement: (tag) => makeEl(tag.toUpperCase()),
    body: makeEl('BODY'),
  };

  let reloaded = false;
  class MockFileReader {
    readAsText(file) {
      this.result = file._text;
      if (typeof this.onload === 'function') this.onload();
    }
  }
  const ctx = {
    document,
    FileReader: MockFileReader,
    window: {
      __boisShowSettingTip: () => {},
      __boisMarkBackupClean: () => {},
    },
    localStorage: {
      get length() { return Object.keys(store).length; },
      key: (i) => Object.keys(store)[i],
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    location: { reload: () => { reloaded = true; } },
    confirm: () => { throw new Error('Must never call native confirm()'); },
    Blob: class { constructor(parts) { this.parts = parts; } },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    Date, JSON, Set, Array, Object, Number, Math, String, RegExp,
    setTimeout: (fn, ms) => { if (ms === 600) fn(); return 1; },
    clearTimeout: () => {},
  };
  ctx.window.document = document;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);

  const payload = JSON.stringify({
    juego: 'BOIS.IO',
    version: 1,
    datos: {
      bois_cfg: JSON.stringify({ q: 2 }),
      bois_pos: JSON.stringify({ x: 4, y: 5, z: 6 }),
    },
  });
  fi.files = [{ _text: payload }];

  // Selecting file triggers inline confirmation state instead of overwriting immediately
  fi.dispatchEvent({ type: 'change' });
  assert.equal(im.textContent, 'Confirmar');
  const cancelBtn = row.children.find(c => c.id === 'bkCancel');
  assert.ok(cancelBtn, 'Inline cancel button #bkCancel should be inserted');
  assert.equal(JSON.parse(store.bois_cfg).q, 1, 'Progress must not overwrite before clicking Confirmar');

  // Clicking cancel clears pending import cleanly
  cancelBtn.click();
  assert.equal(im.textContent, 'Importar');
  assert.equal(row.children.find(c => c.id === 'bkCancel'), undefined);

  // Re-select file and click Confirmar applies imported backup without native confirm()
  fi.files = [{ _text: payload }];
  fi.dispatchEvent({ type: 'change' });
  assert.equal(im.textContent, 'Confirmar');
  im.click();
  assert.equal(JSON.parse(store.bois_cfg).q, 2);
  assert.equal(JSON.parse(store.bois_pos).x, 4);
  assert.equal(reloaded, true);
});

test('21-main-loop-config paces software-GL frames with fenceSync + 80ms yield and wakes on __boisRequestFrame', () => {
  const src = read('js/21-main-loop-config.js');
  let rafCbs = [];
  let timers = [];
  let nextId = 1;
  let flushCalls = 0;
  let waitCalls = 0;
  let deleteCalls = 0;

  const glMock = {
    SYNC_GPU_COMMANDS_COMPLETE: 0x9117,
    ALREADY_SIGNALED: 0x911A,
    CONDITION_SATISFIED: 0x911C,
    WAIT_FAILED: 0x911D,
    fenceSync: () => ({ id: 1 }),
    flush: () => { flushCalls++; },
    clientWaitSync: () => { waitCalls++; return waitCalls >= 2 ? 0x911A : 0x911B; },
    deleteSync: () => { deleteCalls++; },
  };

  const docListeners = {};
  const ctx = {
    window: {
      __boisIsSoftwareGl: true,
      __boisHasStartedGame: true,
      __boisUpdateMinimap: () => {},
      __boisCamFinderClose: () => {},
    },
    document: {
      hidden: false,
      body: { dataset: {}, classList: makeClassList() },
      addEventListener: (t, fn) => { docListeners[t] = fn; },
    },
    addEventListener: () => {},
    requestAnimationFrame: (fn) => { const id = nextId++; rafCbs.push({ id, fn }); return id; },
    cancelAnimationFrame: (id) => { rafCbs = rafCbs.filter(r => r.id !== id); },
    setTimeout: (fn, ms) => { const id = nextId++; timers.push({ id, fn, ms }); return id; },
    clearTimeout: (id) => { timers = timers.filter(t => t.id !== id); },
    setInterval: () => 999,
    performance: { now: () => 1000 },
    localStorage: { getItem: () => '{}', setItem: () => {} },
    cl: { getDelta: () => 0.016 },
    S: { on: true, x: 0, y: 2, z: 0, vy: 0, yaw: 0, pitch: 0, fly: false, sw: false },
    AP: { lock: true },
    PR: { on: false },
    CAR: { on: false },
    AU: { ctx: null, on: true },
    MU: { on: true },
    QS: [{ sh: 0, td: 100 }],
    qi: 0,
    SENS: 0.0022,
    BOIS_OPT: { vol: 1, bob: true, invY: false },
    dpr: 1, dprMax: 1, fa: 0, fc: 0, fps: 60, __fpsLowTime: 0, __fpsHighTime: 0,
    idleRendered: false,
    touch: false,
    uw: false,
    bobT: 0, bobA: 0, WL: 1.4, PC: null,
    sky: { position: { copy() {} } },
    water: { position: { x: 0, z: 0 } },
    waterMat: { userData: {} },
    WX: { upd() {} },
    sun: { userData: {}, position: { set() {} }, target: { position: { set() {} }, updateMatrixWorld() {} } },
    cam: { updateMatrixWorld() {}, matrixWorld: {}, matrixWorldInverse: { copy() { return this; }, invert() {} }, projectionMatrix: {}, position: { set() {} }, rotation: { set() {} } },
    PM: { multiplyMatrices() {} },
    FR: { setFromProjectionMatrix() {} },
    treeChunks: [],
    R: { getContext: () => glMock, shadowMap: { enabled: false, needsUpdate: false } },
    shot: false, shotDl: false, msgT: 0,
    keys: {}, jumpQ: false, jv: { x: 0, y: 0 },
    setQ: () => {},
    setUW: () => {},
    camFx: () => {},
    skyFrame: () => {},
    updateForestMood: () => {},
    worldPolishFrame: () => {},
    lifeFrame: () => {},
    fauna: () => {},
    animateAwakeItems: () => {},
    animatePhotos: () => {},
    grass: () => {},
    worldLife: () => {},
    drawWorld: () => {},
    auUpd: () => {},
    musTick: () => {},
    carUiFrame: () => {},
    checkPhotos: () => {},
    JSON, Math, Number, Array, Object,
  };
  ctx.globalThis = ctx;
  ctx.$ = () => null;
  vm.createContext(ctx);
  vm.runInContext(read('js/21a-frame-scheduler.js'), ctx);
  vm.runInContext(read('js/21b-frame-lifecycle.js'), ctx);
  vm.runInContext(src + '; this.frame = frame; this.__syncBodyState = () => __boisFrameLifecycle.sync();', ctx);

  // Active gameplay frame in software GL schedules fenceSync poll (5ms), then 80ms cooldown
  ctx.frame();
  assert.equal(rafCbs.length, 0, 'Active software-GL frame must not schedule back-to-back rAF');
  assert.equal(flushCalls, 1);
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 5);
  assert.equal(ctx.document.body.dataset.state, 'playing');

  // First 5ms poll returns TIMEOUT_EXPIRED -> schedules another 5ms poll
  timers.shift().fn();
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 5);

  // Second 5ms poll sees ALREADY_SIGNALED -> deletes sync & yields 80ms before next frame
  timers.shift().fn();
  assert.equal(deleteCalls, 1);
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 80);

  // Menu idle state schedules 150ms sleep after initial render, and __boisRequestFrame cancels timer & queues rAF
  timers.length = 0;
  ctx.S.on = false;
  ctx.frame(); // draws idleRendered=true -> software-GL yields
  timers.length = 0;
  ctx.frame(); // second idle tick does not draw -> 150ms sleep
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 150);
  assert.equal(ctx.document.body.dataset.state, 'menu');

  ctx.window.__boisRequestFrame();
  assert.equal(timers.length, 0);
  assert.equal(rafCbs.length, 1);
});

test('sunRayBox unrolled AABB matches expected intersections without array allocations', () => {
  const full = read('js/36f-shinkai.js');
  const start = full.indexOf('// <sun-occlusion>');
  const end = full.indexOf('// </sun-occlusion>');
  assert.ok(start >= 0 && end > start);
  const snippet = full.slice(start, end);
  assert.equal(/\[px,\s*py,\s*pz\]/.test(snippet), false, 'sunRayBox must not allocate [px,py,pz]');

  const ctx = { Math };
  vm.createContext(ctx);
  vm.runInContext(snippet + '; this.sunRayBox = sunRayBox;', ctx);

  // Direct hit along +Z
  const hitT = ctx.sunRayBox(0, 1, -5, 0, 0, 1, -1, 1, 0, 2, -1, 1, 20);
  assert.ok(Math.abs(hitT - 4) < 1e-6);

  // Parallel ray outside X bounds
  assert.equal(ctx.sunRayBox(2, 1, -5, 0, 0, 1, -1, 1, 0, 2, -1, 1, 20), -1);

  // Hit beyond maxT clamped out
  assert.equal(ctx.sunRayBox(0, 1, -5, 0, 0, 1, -1, 1, 0, 2, -1, 1, 3), -1);

  // Origin inside box exits through tmax > 0.05
  const insideT = ctx.sunRayBox(0, 1, 0, 0, 0, 1, -1, 1, 0, 2, -1, 1, 20);
  assert.ok(Math.abs(insideT - 1) < 1e-6);
});

test('Typing in inputs/textareas never triggers player or poolrooms shortcuts', () => {
  const keyHandlers = [];
  const docHandlers = {};
  const ctx = {
    window: {
      __boisGuideOverlayOpen: false,
      __boisEmojiOpen: false,
      __boisRegisterDisposable: () => {},
      __boisCameraAlbumDispose: () => {},
    },
    document: {
      body: makeEl('BODY'),
      head: makeEl('HEAD'),
      getElementById: () => makeEl('DIV'),
      createElement: (t) => makeEl(t.toUpperCase()),
      addEventListener: (t, fn) => { (docHandlers[t] ||= []).push(fn); },
      removeEventListener: () => {},
      querySelectorAll: () => [],
    },
    addEventListener: (t, fn) => { if (t === 'keydown') keyHandlers.push(fn); },
    removeEventListener: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    matchMedia: () => ({ matches: false }),
    innerWidth: 1280, innerHeight: 720, dpr: 1,
    S: { x: 0, y: 2, z: 0, vy: 0, yaw: 0, pitch: 0, fly: false, sw: false, on: true },
    CAR: { on: true },
    PR: { on: false },
    BEACH: [0, 0],
    META: { spawns: [[0, 0]] },
    BOIS_OPT: { invY: false },
    SENS: 0.0022,
    touch: false,
    AU: { on: true },
    R: { setPixelRatio() {}, setSize() {} },
    cam: { aspect: 1, updateProjectionMatrix() {}, position: { set() {} }, rotation: { set() {} }, updateMatrixWorld() {} },
    performance: { now: () => 0 },
    Math, Object, Array, Number, RegExp, String,
  };
  let exitedCar = false;
  ctx.exitCar = () => { exitedCar = true; };
  ctx.$ = () => makeEl('DIV');

  // Test 11-player-input.js keydown with TEXTAREA target
  vm.createContext(ctx);
  vm.runInContext(read('js/11-player-input.js'), ctx);

  let prevented = false;
  const textareaEv = {
    code: 'KeyE',
    repeat: false,
    target: { tagName: 'TEXTAREA' },
    preventDefault: () => { prevented = true; },
    stopImmediatePropagation: () => {},
  };
  for (const h of keyHandlers) h(textareaEv);
  assert.equal(exitedCar, false, 'KeyE inside TEXTAREA must not exit car');
  assert.equal(prevented, false);

  // Also test KeyE exitCar when __boisGuideOverlayOpen is true
  ctx.window.__boisGuideOverlayOpen = true;
  const overlayEv = {
    code: 'KeyE',
    repeat: false,
    target: { tagName: 'BODY' },
    preventDefault: () => {},
    stopImmediatePropagation: () => {},
  };
  for (const h of keyHandlers) h(overlayEv);
  assert.equal(exitedCar, false, 'KeyE while guide overlay is open must not exit car');

  // Confirm poolrooms Backspace guard against inputs & overlays
  const prSrc = read('js/18-poolrooms.js');
  assert.match(prSrc, /e\.code!=='Backspace'\|\|!P\.on\)return;if\(e\.target&&\/\^\(INPUT\|TEXTAREA\|SELECT\)\$\/\.test\(e\.target\.tagName\)\)return/);
});

test('26-guide-map bgBuildBase writes valid terrain pixels without array allocation helpers', () => {
  const src = read('js/26-guide-map.js');
  assert.equal(/\bconst mix=\(a,b,t\)=>\[/.test(src), false, 'bgBuildBase should avoid [r,g,b] array mix helper');
  assert.match(src, /const _miniNorthOut=\{x:0,y:0,clamped:false\}/);
});
