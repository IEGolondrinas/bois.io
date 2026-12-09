import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Subzone guards prevent overworld ripples, mist, flocks, boats, fish, and grass in Poolrooms', () => {
  const waterLifeSrc = read('js/16-water-life-aurora.js');
  assert.equal(/RingGeometry/.test(waterLifeSrc), false, '3D white RingGeometry ripples should be removed');
  assert.match(waterLifeSrc, /function rpFrame\(\)\{\}/);
  assert.match(waterLifeSrc, /function aurFrame\(dt,tt\)\{rpFrame\(dt,tt\);msFrame\(dt,tt\);\s*if\(uw\|\|\(typeof PR!=='undefined'&&PR\.on\)\)return;/);

  const grassSrc = read('js/14-grass.js');
  assert.match(grassSrc, /PR\.on/);
  assert.match(grassSrc, /_lastGrassAu/);

  const lifeSrc = read('js/36-flocks-boats-fish.js');
  assert.match(lifeSrc, /const subOff=typeof PR!=='undefined'&&PR\.on/);
  assert.match(lifeSrc, /for\(const b of boats\)b\.g\.visible=false/);
  assert.match(lifeSrc, /waterH\(b\.x,b\.z,tt\)/);

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /uw\?eye<WL\+\.04:eye<WL-\.06/);
});

test('Hot-loop micro-optimizations eliminate per-frame allocations and redundant uploads', () => {
  const vegSrc = read('js/06-vegetation.js');
  assert.match(vegSrc, /window\.__boisTreeWind=TW/);
  const loopSrcWind = read('js/21-main-loop-config.js');
  assert.match(loopSrcWind, /if\(window\.__boisTreeWind\)window\.__boisTreeWind\.t\.value=tt/);

  const skySrc = read('js/09-sky.js');
  assert.match(skySrc, /function waterH\(x,z,ttIn\)\{\s*const tt=ttIn!==undefined\?ttIn:performance\.now\(\)\*\.001/);

  const weatherSrc = read('js/12-weather.js');
  assert.equal(/setRGB\(\.\.\.p\.(fog|cc)\)/.test(weatherSrc), false, 'WX.upd should not allocate spread arrays per frame');
  assert.match(weatherSrc, /lastLfOp/);
  assert.equal(/stepSplash|\bsplash\b/.test(weatherSrc), false, 'vertical white billboard splash rings should be removed');

  const towerLifeSrc = read('js/20-life-bridge-towers.js');
  assert.match(towerLifeSrc, /if\(onDirty\)c\.aOn\.needsUpdate=true/);
  assert.match(towerLifeSrc, /_msA=new THREE\.Vector3\(\),_msD=new THREE\.Vector3\(\)/);

  const lightSrc = read('js/10-lighting-time.js');
  assert.equal(/JSON\.parse\(JSON\.stringify/.test(lightSrc), false, 'cp_ should copy palette without JSON serialization');
  assert.match(lightSrc, /if\(op<=\.005\)\{forestMood\.visible=false;forestBirds\(dt\);return\}/);
});

test('Lighting skyStep and setUW restore live weather fog accurately', () => {
  const lightSrc = read('js/10-lighting-time.js');
  const bgObj = {
    r: 0, g: 0, b: 0,
    copy(c) { this.r = c.r; this.g = c.g; this.b = c.b; return this; },
    setRGB(r, g, b) { this.r = r; this.g = g; this.b = b; return this; },
    convertSRGBToLinear() { return this; },
  };
  const noopVec = function () {
    return {
      x: 0, y: 0, z: 0,
      set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; },
      normalize() { return this; },
      copy() { return this; },
    };
  };
  const noopMat = function () {
    return {
      color: { copy() { return this; }, setRGB() { return this; }, multiply() { return this; } },
      opacity: 1,
    };
  };
  const ctx = {
    THREE: {
      HemisphereLight: function () { return {}; },
      DirectionalLight: function () { return { shadow: { mapSize: { set() {} }, camera: {} }, target: {}, userData: {} }; },
      FogExp2: function () { return { color: { copy() {} }, density: 0.0012 }; },
      Group: function () { return { add() {}, position: { set() {} }, visible: true }; },
      BufferGeometry: function () { return { setAttribute() {}, attributes: { position: { array: new Float32Array(450), needsUpdate: false } } }; },
      BufferAttribute: function () { return { setUsage() {} }; },
      PointsMaterial: noopMat,
      Points: function () { return { frustumCulled: false }; },
      Vector3: noopVec,
      Color: function () { return { copy() { return this; }, setRGB() { return this; }, convertSRGBToLinear() { return this; } }; },
    },
    touch: false,
    scene: { add() {}, fog: { color: { copy() {} }, density: 0.0012 }, background: bgObj },
    cam: { position: { x: 0, y: 5, z: 0 }, far: 2600, updateProjectionMatrix() {} },
    sky: { visible: true, material: { uniforms: { uSun: { value: noopVec() }, uMoon: { value: noopVec() }, uTop: { value: noopVec() }, uMid: { value: noopVec() }, uHor: { value: noopVec() }, uSc: { value: noopVec() }, uDusk: { value: 0 }, uNight: { value: 0 }, uMoonK: { value: 0 }, uOv: { value: 0 }, uCs: { value: 0 }, uTime: { value: 0 } } } },
    sunSpr: { visible: true },
    stars: { visible: false, position: { copy() {} }, material: { uniforms: { uT: { value: 0 }, uD: { value: 1 }, uA: { value: 0 } } } },
    clouds: [],
    cloudMat: { color: {}, opacity: 1 },
    WIN: {}, PERF: { win: 0 }, R: { getPixelRatio: () => 1 },
    AU: {}, WX: { st: { rain: 0.5, fog: 0.2, sc: 0 } },
    QS: [{ fog: 0.002 }], qi: 0,
    PR: { on: false },
    S: { on: false },
    lin: () => ({ r: 0.07, g: 0.42, b: 0.5 }),
    $: () => ({ style: { display: 'none' } }),
    window: {},
    document: { hidden: false },
    Math, Array, Number, Object, Float32Array, setTimeout: () => 0, performance,
  };
  vm.createContext(ctx);
  vm.runInContext(lightSrc + '; this.setTod = setTod; this.skyStep = skyStep; this.setUW = setUW;', ctx);
  ctx.setTod(0, false);

  // Entering and exiting underwater restores live weather fog density, not hardcoded 0.0012
  ctx.setUW(true);
  assert.equal(ctx.scene.fog.density, 0.035);
  ctx.setUW(false);
  const expectedDensity = 0.002 * (1 + 0.5 * 1.6 + 0.2 * 10);
  assert.ok(Math.abs(ctx.scene.fog.density - expectedDensity) < 1e-6);
});

test('Input, camera album, and guide overlays guard against modal stacking', () => {
  const inputSrc = read('js/11-player-input.js');
  assert.match(inputSrc, /KeyF'[^;]*!window\.__boisGuideOverlayOpen/);
  assert.match(inputSrc, /KeyE'[^;]*!window\.__boisGuideOverlayOpen/);
  assert.match(inputSrc, /KeyV'[^;]*!window\.__boisGuideOverlayOpen/);
  assert.match(inputSrc, /KeyP'[^;]*!window\.__boisGuideOverlayOpen/);

  const guideSrc = read('js/26-guide-map.js');
  assert.match(guideSrc, /window\.__boisCloseGuideSilently=bgCloseSilently/);
  assert.match(guideSrc, /bgMap\.classList\.remove\('open'\);BOIS_GUIDE\.map=false/);
  assert.match(guideSrc, /bgJournal\.classList\.remove\('open'\);BOIS_GUIDE\.journal=false/);

  const albumSrc = read('js/24-camera-album.js');
  assert.match(albumSrc, /window\.__boisCloseGuideSilently === 'function'\) window\.__boisCloseGuideSilently\(\)/);
});

test('server.js bundles game scripts atomically and core tracks script load errors', () => {
  const serverSrc = read('server.js');
  assert.match(serverSrc, /app\.get\('\/bois-game\.js'/);
  assert.match(serverSrc, /<script src="bois-game\.js"><\/script>/);

  const coreSrc = read('js/01-core-renderer.js');
  assert.match(coreSrc, /e\.target\.tagName==='SCRIPT'/);
});
