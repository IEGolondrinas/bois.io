import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function createTowerSandbox() {
  const THREE = require(path.join(ROOT, 'vendor/three.min.js'));
  const byId = new Map();
  const makeEl = (tag = 'div', id = '') => ({
    tagName: String(tag).toUpperCase(),
    id,
    textContent: '',
    style: {},
    dataset: {},
    children: [],
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    appendChild(c) {
      this.children.push(c);
      if (c && c.id) byId.set(c.id, c);
      return c;
    },
    remove() {
      if (this.id) byId.delete(this.id);
    },
    getContext: () => null,
  });

  const disposables = [];
  const messages = [];
  const audioHits = [];

  const sb = {
    THREE,
    Math, Array, Object, Number, String, JSON, Set, Map,
    Uint8Array, Float32Array, Int8Array, Uint16Array, Int16Array, Uint32Array, Int32Array,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    window: null,
    document: {
      hidden: false,
      body: makeEl('body'),
      createElement: (t) => makeEl(t),
      getElementById: (id) => byId.get(id) || null,
    },
    navigator: { hardwareConcurrency: 8 },
    matchMedia: () => ({ matches: false }),
    devicePixelRatio: 1,
    $: () => ({ classList: { toggle() {} } }),
    scene: new THREE.Scene(),
    cam: new THREE.PerspectiveCamera(72, 1.5, 0.1, 1000),
    terrMat: () => new THREE.MeshBasicMaterial(),
    lin: (r, g, b) => new THREE.Color(r, g, b),
    canvasTex: () => new THREE.Texture(),
    sunTex: new THREE.Texture(),
    spU: {},
    WIN: { n: 0, u: { value: 0 }, t: { value: 0 }, upd: null },
    PC: { night: 0, dusk: 0 },
    PR: { on: false },
    CAR: { on: false },
    AU: { on: false, ctx: null },
    WX: { st: { wet: 0 } },
    S: { on: true, x: -18, y: 4.5, z: -16.5, vy: 0, yaw: 0, pitch: 0, fly: false, sw: false, ladder: null, crouch: false },
    uw: false,
    touch: false,
    setTimeout: (fn) => { if (typeof fn === 'function') fn(); return 0; },
    clearTimeout: () => {},
    showMsg: (m) => messages.push(m),
    auHit: (...args) => audioHits.push(args),
    __spyAuHit: (...args) => audioHits.push(args),
    __boisRegisterDisposable: (fn) => disposables.push(fn),
    __boisMergeStaticGroup: null,
    __boisComputeInstBounds: null,
    console,
  };
  sb.window = sb;
  vm.createContext(sb);

  vm.runInContext(read('data/trail-mask.js'), sb, { filename: 'trail-mask.js' });
  vm.runInContext(read('data/mesh-data.js'), sb, { filename: 'mesh-data.js' });
  vm.runInContext(`
    function dec(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
    const buf=dec(B64),O=META.off,NV=META.nv;
    const pos=new Float32Array(buf,O.pos,NV*3),nrm=new Int8Array(buf,O.nrm,NV*3),idx=new Uint16Array(buf,O.idx,META.ni),hts=new Int16Array(buf,O.hts,META.hres*META.hres);
    const solid=[];
    for(const G of META.groups){if(G.name!=='Tree'&&G.name!=='Default-Diffuse')solid.push(idx.subarray(G.start,G.start+G.count))}
  `, sb);
  vm.runInContext(read('js/03-terrain-heights.js'), sb, { filename: '03-terrain-heights.js' });
  vm.runInContext(read('js/05-collision.js'), sb, { filename: '05-collision.js' });
  vm.runInContext(read('js/07-audio-discovery.js') + '; auHit = __spyAuHit;', sb, { filename: '07-audio-discovery.js' });
  vm.runInContext(read('js/20-life-bridge-towers.js'), sb, { filename: '20-life-bridge-towers.js' });

  vm.runInContext(`
    globalThis.__testApi = {
      ground, blocked, minColD2, boisStepSurfaceKind, stepSurface,
      WIN, PC, S
    };
  `, sb);

  return { sb, api: { ...sb.__testApi, audioHits, messages, disposables, byId } };
}

test('Twin towers skywalk is continuously walkable between towers, keeps ground plaza unaffected, and enforces safety railings', () => {
  const { api } = createTowerSandbox();

  // Plaza underneath bridge at y = 4.5 must NOT snap up to the 64m skywalk
  assert.ok(Math.abs(api.ground(-17.53, -16.56, 6.0) - 4.5) < 0.05);

  // Continuous walkable support & zero wall collision along both skywalk lanes (-26.5 -> -8.5)
  for (const z of [-18.55, -14.56]) {
    for (let x = -27.5; x <= -7.5; x += 0.75) {
      const g = api.ground(x, z, 65.0);
      assert.ok(g >= 64.15 && g <= 64.35, `expected walkable skywalk floor at (${x.toFixed(2)}, ${z}), got ${g}`);
      assert.equal(api.blocked(x, g + 0.05, z, false), false, `lane (${x.toFixed(2)}, ${z}) must be unblocked`);
    }
  }

  // Skywalk North & South glass railings block player from walking off edge
  assert.equal(api.blocked(-17.53, 64.26, -19.65, false), true, 'north glass railing must block');
  assert.equal(api.blocked(-17.53, 64.26, -13.45, false), true, 'south glass railing must block');

  // Floor 10 perimeter glass curtain walls block players from walking out of tower windows
  assert.equal(api.blocked(-46.2, 64.2, -16.88, false), true, 'Tower W outer west glass wall must contain player');
  assert.equal(api.blocked(11.1, 64.2, -16.25, false), true, 'Tower E outer east glass wall must contain player');

  // Glass footstep audio surface on the skywalk
  assert.equal(api.boisStepSurfaceKind(-17.53, 64.26, -18.55), 'glass');
  api.S.x = -17.53;
  api.S.y = 64.26;
  api.S.z = -18.55;
  api.stepSurface();
  assert.ok(api.audioHits.some((a) => a[0] > 2000), 'skywalk glass steps should trigger high crystalline chime');
});

test('Twin towers harmonic lift carries player from ground to skywalk (64.17m) and back, animates lore dials, and disposes cleanly', () => {
  const { sb, api } = createTowerSandbox();
  const stations = sb.__boisTowerLiftStations;
  assert.equal(stations.length, 2);

  // Move player to Tower W ground lift pad
  api.S.x = stations[0].x;
  api.S.y = stations[0].yBot;
  api.S.z = stations[0].z;
  api.S.on = true;

  // Step once to update prompt
  sb.__boisStepTowerLift(0.016);
  const promptEl = api.byId.get('towerLiftPrompt');
  assert.ok(promptEl && promptEl.textContent.includes('subir a la pasarela'), 'prompt should invite player to ascend');

  // Trigger lift ascent
  assert.equal(sb.__boisTowerLiftInteract(), true);
  assert.equal(sb.__boisTowerLiftActive(), true);

  for (let i = 0; i < 20; i++) {
    sb.__boisStepTowerLift(0.15);
  }
  assert.equal(sb.__boisTowerLiftActive(), false);
  assert.ok(Math.abs(api.S.y - stations[0].yTop) < 0.02, `expected arrival at 64.17m, got ${api.S.y}`);

  // Walk onto center of skywalk and verify lake echo whisper triggers once
  api.S.x = -17.53;
  api.S.z = -16.56;
  api.S.y = 64.26;
  sb.__boisStepTowerLift(0.016);
  assert.ok(api.messages.some((m) => m.includes('eco lejano del lago')));

  // Descend from Tower E top lift pad back to plaza
  api.S.x = stations[1].x;
  api.S.z = stations[1].z;
  api.S.y = stations[1].yTop;
  assert.equal(sb.__boisTowerLiftInteract(), true);
  for (let i = 0; i < 20; i++) {
    sb.__boisStepTowerLift(0.15);
  }
  assert.ok(Math.abs(api.S.y - stations[1].yBot) < 0.02, `expected return to plaza 4.50m, got ${api.S.y}`);

  // Night calibration update executes cleanly
  api.PC.night = 1;
  api.WIN.upd(api.PC, 12.5);

  // Idempotent cleanup
  sb.__boisTowerLiftDispose();
  sb.__boisTowerLiftDispose();
  assert.equal(api.byId.has('towerLiftPrompt'), false);
});
