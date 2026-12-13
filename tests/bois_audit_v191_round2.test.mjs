import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('msFrame and aurFrame run safely in clear daytime without throwing ReferenceError on msVis', () => {
  const src = read('js/16-water-life-aurora.js');
  const fakeSprite = function () {
    return {
      userData: {},
      scale: { set() {} },
      position: { set() {} },
      material: { opacity: 0 },
      visible: false,
      renderOrder: 0,
    };
  };
  const ctx = {
    document: {
      createElement: () => ({
        width: 128,
        height: 128,
        getContext: () => ({
          createRadialGradient: () => ({ addColorStop() {} }),
          fillStyle: '',
          fillRect() {},
        }),
      }),
    },
    THREE: {
      CanvasTexture: function () { return {}; },
      sRGBEncoding: 3001,
      SpriteMaterial: function () { return { opacity: 0 }; },
      Sprite: fakeSprite,
    },
    WL: 1.4,
    tod: 0,
    uw: false,
    PR: { on: false },
    WX: { st: { rain: 0, aut: 0, fog: 0 } },
    PC: { night: 0 },
    water: { material: { emissive: { setRGB() {} }, emissiveIntensity: 0 } },
    scene: { add() {} },
    Math,
  };
  vm.createContext(ctx);
  vm.runInContext(src + '; this.msFrame = msFrame; this.aurFrame = aurFrame;', ctx);

  assert.doesNotThrow(() => {
    for (let i = 0; i < 10; i++) {
      ctx.aurFrame(0.016, i * 0.016);
    }
  });
});

test('Night train info exposes active state and music score activates night_train near running train', () => {
  const trainSrc = read('js/36h-night-train.js');
  assert.match(trainSrc, /active:\s*isActive/);

  const scoreSrc = read('js/07b-music-score.js');
  assert.match(scoreSrc, /ti\s*&&\s*\(ti\.active\s*\|\|\s*ti\.mode\s*===\s*'run'\)/);
});

test('Resume fallbacks sync camera transform on load and allow paused flush after start', () => {
  const resumeSrc = read('js/32-resume-fallbacks.js');
  let camPos = null;
  let camRot = null;
  let matrixUpdated = 0;
  const store = { bois_pos: JSON.stringify({ x: 42.5, z: -18.2, yaw: 1.25 }) };
  const ctx = {
    WX: { st: {} },
    S: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0.1, vy: 5, sw: true, on: false, ladder: {}, crouch: true },
    PR: { on: false },
    GM: {},
    WIN: { u: { value: 0 } },
    TER: { m: {} },
    R: { info: { programs: [] } },
    ground: () => 8.5,
    cam: {
      position: { set(x, y, z) { camPos = [x, y, z]; } },
      rotation: { set(x, y, z, o) { camRot = [x, y, z, o]; } },
      updateMatrixWorld() { matrixUpdated++; },
    },
    window: {},
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    },
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    isFinite,
    JSON,
    Math,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(resumeSrc, ctx);

  assert.equal(ctx.S.x, 42.5);
  assert.equal(ctx.S.z, -18.2);
  assert.equal(ctx.S.y, 10);
  assert.equal(ctx.S.crouch, false);
  assert.equal(ctx.S.ladder, null);
  assert.deepEqual(camPos, [42.5, 11.54, -18.2]);
  assert.deepEqual(camRot, [0.1, 1.25, 0, 'YXZ']);
  assert.equal(matrixUpdated, 1);

  // Paused flush after game start should persist updated coordinates
  ctx.__boisHasStartedGame = true;
  ctx.S.on = false;
  ctx.S.x = 77.3;
  ctx.S.z = -51.4;
  ctx.__savePos();
  assert.deepEqual(JSON.parse(store.bois_pos), { x: 77.3, z: -51.4, yaw: 1.25 });
});

test('Backup schema accepts optional ms boolean in bois_cfg', () => {
  const backupSrc = read('js/ui/backup.js');
  const ctx = {
    window: {},
    document: { getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    JSON, Array, Object, Number, String, RegExp, Set, Math,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(backupSrc, ctx);

  const mask = '1'.repeat(2500);
  const ok = ctx.__bkClean({
    bois_cfg: JSON.stringify({ q: 2, ms: false, au: true }),
    bois_explored: mask,
  });
  assert.ok(ok.bois_cfg);

  const bad = ctx.__bkClean({
    bois_cfg: JSON.stringify({ q: 2, ms: 'off' }),
    bois_explored: mask,
  });
  assert.equal(bad.bois_cfg, undefined);
});

test('Reset modal stops Escape propagation and teleport resets crouch', () => {
  const journalSrc = read('js/08-fauna-journal.js');
  assert.match(journalSrc, /e\.code==='Escape'&&resetModal&&resetModal\.style\.display!=='none'\)\{e\.preventDefault\(\);e\.stopPropagation\(\);closeMd\(\)\}/);

  const guideSrc = read('js/26-guide-map.js');
  assert.match(guideSrc, /S\.ladder=null;S\.crouch=false;/);

  const shinkaiSrc = read('js/36f-shinkai.js');
  assert.match(shinkaiSrc, /window\.__boisResetSunGlare\s*=/);

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /window\.__boisResetSunGlare\?\.\(\)/);
});
