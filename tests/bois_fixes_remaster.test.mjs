import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Renderer patches InstancedMesh Frustum culling, weather thins lightning, map draws bridge', () => {
  const core = read('js/01-core-renderer.js');
  assert.match(core, /THREE\.Frustum\.prototype\.intersectsObject/);
  assert.match(core, /object\.isInstancedMesh&&object\.boundingSphere/);

  const wx = read('js/12-weather.js');
  assert.match(wx, /w=(?:\(isCloud\?\.22:\.32\)|\.26)\+d\*\.0011/);

  const map = read('js/26-guide-map.js');
  assert.match(map, /Puente sobre el mar|-174\.4/);
  assert.match(map, /-\.98283/);
});

test('Car handles hill climbs and enlarges windshield in rain', () => {
  const car = read('js/28-car-radio.js') + '\n' + read('js/28-car-physics.js');
  assert.match(car, /CAR\.windshield\.scale\.x/);
  assert.match(car, /surface - yRef > 2\.05/);
});

test('Poolrooms removes jellyfish, becomes 7x7 checkpoint labyrinth without underwater dive', () => {
  const fauna = read('js/08-fauna-journal.js');
  assert.equal(/window\.__prInit/.test(fauna), false);
  assert.equal(/Medusa/.test(fauna), false);

  const loop = read('js/21-main-loop-config.js');
  assert.equal(/S\.sw&&S\.y<WL-PR\.D/.test(loop), false);

  const pool = read('js/18-poolrooms.js');
  assert.equal(/__prInit/.test(pool), false);
  assert.match(pool, /const PY=-300,CW=18,N=7/);
  assert.match(pool, /ROOM_TYPE/);
  assert.match(pool, /EDGE_SET/);
  assert.match(pool, /window\.__boisPrSetCheckpoint/);
});

test('Fireflies clamp pause deltas, reset PERF timers when idle, and stay slow after long pauses', () => {
  const loop = read('js/21-main-loop-config.js');
  assert.match(loop, /PERF\.life=0;PERF\.forest=0;PERF\.sky=0/);
  assert.match(loop, /lt=Math\.min\(PERF\.life,\.1\)/);

  const lifeSrc = read('js/20-life-bridge-towers.js');
  assert.match(lifeSrc, /stepDt=Math\.min\(\.08,Math\.max\(0,dt\|\|0\)\)/);
  assert.match(lifeSrc, /Math\.exp\(\(c\.isFF\?-1\.6:-1\.1\)\*stepDt\)/);

  // Extract mkLife and exercise it with a massive dt=300 spike (5-minute pause)
  const start = lifeSrc.indexOf('function mkLife()');
  const end = lifeSrc.indexOf('function lifeFrame(');
  assert.ok(start >= 0 && end > start);
  const mkLifeBody = lifeSrc.slice(start, end);

  class Vec3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    normalize() { const l = Math.hypot(this.x, this.y, this.z) || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  }
  const THREE = {
    Group: class { constructor() { this.children = []; this.visible = true; } add(o) { this.children.push(o); } },
    BufferGeometry: class { constructor() { this.attributes = {}; } setAttribute(k, a) { this.attributes[k] = a; } },
    BufferAttribute: class { constructor(a, n) { this.array = a; this.itemSize = n; this.needsUpdate = false; } setUsage() {} },
    ShaderMaterial: class { constructor(o) { this.uniforms = o.uniforms; } },
    Points: class { constructor(g, m) { this.geometry = g; this.material = m; this.visible = true; } },
    Line: class { constructor(g, m) { this.geometry = g; this.material = m; this.visible = true; } },
    LineBasicMaterial: class { constructor(o) { Object.assign(this, o); } },
    Color: class { constructor(c) { this.c = c; } },
    Vector3: Vec3,
    DynamicDrawUsage: 1,
    AdditiveBlending: 2,
  };
  const scene = { add() {} };
  const cam = { position: new Vec3(0, 2, 0) };
  const SKY = { ov: 0 };
  const PC = { night: 1, dusk: 0 };
  const fn = new Function('THREE', 'scene', 'cam', 'touch', 'hAt', 'WL', 'SKY', 'PC', 'window',
    mkLifeBody + ';return mkLife();');
  const life = fn(THREE, scene, cam, false, () => 2, 0, SKY, PC, {});
  const ffPts = life.g.children[0];
  // Warmup + normal tick
  life.upd(0.016, 1);
  life.upd(0.016, 1.016);
  const prev = Float32Array.from(ffPts.geometry.attributes.position.array);
  // Simulate returning from a 5-minute break with a huge raw dt
  life.upd(300, 301.016);
  const next = ffPts.geometry.attributes.position.array;
  let maxMove = 0;
  for (let i = 0; i < next.length; i += 3) {
    const d = Math.hypot(next[i] - prev[i], next[i + 1] - prev[i + 1], next[i + 2] - prev[i + 2]);
    if (d > maxMove) maxMove = d;
  }
  assert.ok(Number.isFinite(maxMove), 'positions must stay finite');
  assert.ok(maxMove < 0.25, `firefly moved too far in one resume step: ${maxMove}`);
});

test('Low-poly aesthetic overhaul covers faceted slopes, tree variants, sculpted moss rocks, boulders, stumps, petals, shore lotus, and facade gradients', () => {
  const terrain = read('js/02-terrain-material.js');
  assert.match(terrain, /facetW=smoothstep/);
  assert.match(terrain, /vec3 fN=cross\(q0,q1\)/);

  const veg = read('js/06-vegetation.js');
  assert.match(veg, /const cyp2=merge\(/);
  assert.match(veg, /const sak2=merge\(/);
  assert.match(veg, /\[\[pine,pine2\],\[oak,oak2\],\[birch,birch2\],\[cyp,cyp2\],\[sak,sak2\]\]/);
  assert.match(veg, /float tRim=pow/);

  const wp = read('js/36d-world-polish.js');
  assert.match(wp, /const applyLowPolyRim =/);
  assert.match(wp, /const makeLowPolyRock =/);
  assert.match(wp, /const stumpGeo = merge\(/);
  assert.match(wp, /const bouldersA = \[\]/);
  assert.match(wp, /nightGlowMat = mushroomMat/);
  assert.match(wp, /sakuraTrees\.push/);

  const shore = read('js/33-shore-life.js');
  assert.match(shore, /flatShading:true/);
  assert.match(shore, /const lotusGeo=merge\(lotusParts\)/);

  const bld = read('js/04-buildings.js');
  assert.match(bld, /float hLift=mix/);
  assert.match(bld, /float bdRim=pow/);
});


