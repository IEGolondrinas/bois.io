import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('BOIS_TELEMETRY reads real calls/triangles from BOIS_FX when motion blur runs full-screen pass', () => {
  const telSrc = read('js/37c-telemetry.js');
  const fxSrc = read('js/15c-cinematic-fx.js');

  const ctx = {
    window: null,
    document: { hidden: false, readyState: 'complete', addEventListener() {}, removeEventListener() {} },
    localStorage: { getItem: () => null, setItem() {} },
    performance: { now: () => 1000 },
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: () => 1,
    setInterval: () => 1,
    R: {
      info: {
        render: { calls: 1, triangles: 2 },
        memory: { geometries: 392, textures: 72 },
        programs: new Array(120)
      }
    },
    BOIS_DEV: false,
    Math, Object, Array, Number, String, JSON, Date, Set, Map, console
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fxSrc, ctx, { filename: '15c-cinematic-fx.js' });
  vm.runInContext(telSrc, ctx, { filename: '37c-telemetry.js' });

  ctx.BOIS_FX = {
    getLastRenderInfo: () => ({ calls: 164, triangles: 1120450 })
  };
  let probed = ctx.BOIS_TELEMETRY.probe();
  assert.equal(probed.calls, 164);
  assert.equal(probed.tris, 1120450);

  // When DoF also rendered, DoF stats take precedence over stale/inactive FX
  ctx.BOIS_DOF = {
    getLastRenderInfo: () => ({ calls: 141, triangles: 810497 })
  };
  probed = ctx.BOIS_TELEMETRY.probe();
  assert.equal(probed.calls, 141);
  assert.equal(probed.tris, 810497);
});

test('Night train spreads route search, train build, and warmup across frames while grass culls outer corners', () => {
  const trnSrc = read('js/36h-night-train.js');
  assert.match(trnSrc, /function stepTrainBuild\(\)/);
  assert.match(trnSrc, /stepRouteSearch\(forced\?90:35\)/);
  assert.match(trnSrc, /warmQueue\.splice\(0,1\)/);

  const grassSrc = read('js/14-grass.js');
  assert.match(grassSrc, /GN=touch\?360:1050/);
  assert.match(grassSrc, /if\(Math\.abs\(dx\)===GR&&Math\.abs\(dz\)===GR\)continue;/);
  assert.match(grassSrc, /if\(nFill>=1\)\{pend=true;continue\}/);
  assert.match(grassSrc, /const gSph=new THREE\.Sphere\(\),_gHave=new Set\(\),_gFree=\[\]/);
  assert.match(grassSrc, /dpr<dprMax\)\?0\.6/);

  const lifeSrc = read('js/20-life-bridge-towers.js');
  assert.match(lifeSrc, /if\(A<=\.01\)\{c\.pts\.visible=false;return\}/);
  assert.match(lifeSrc, /if\(!LIFE\)\{LIFE=mkLife\(\);LIFE\.g\.visible=false;return\}/);
  assert.match(lifeSrc, /window\.__boisWarmupLife=function\(\)/);
});

test('World avoids DoF shader thrash and dense viewports enable real frustum/distance culling', () => {
  const dofSrc = read('js/15b-cinematic-dof.js');
  const trnSrc = read('js/36h-night-train.js');
  const vegSrc = read('js/06-vegetation.js');
  const loopSrc = read('js/21-main-loop-config.js');
  const parkSrc = read('js/13-park-fireflies-rainbow.js');
  const boatsSrc = read('js/36-flocks-boats-fish.js');

  assert.match(dofSrc, /uAmount\.value\s*=\s*0\.05[\s\S]{0,200}render\(STATE\.quadScene,\s*STATE\.quadCam\)/);

  assert.match(trnSrc, /function startTrackBuild\(/);
  assert.match(trnSrc, /function stepTrackBuild\(/);
  assert.match(trnSrc, /b\.mergeTarget\s*=/);
  assert.match(trnSrc, /__boisComputeInstBounds/);

  assert.match(vegSrc, /im\.boundingSphere\s*=\s*sph;\s*im\.frustumCulled\s*=\s*true/);
  assert.match(vegSrc, /window\.__boisTreeWind\s*=\s*TW/);
  assert.match(loopSrc, /window\.__boisTreeWind\.t\.value\s*=\s*tt/);
  assert.match(parkSrc, /parkDecor\.visible\s*!==\s*nearParkEnv/);
  assert.match(boatsSrc, /__boisMergeStaticGroup\?\.\(g\)/);
});

