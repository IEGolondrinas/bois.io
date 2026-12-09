import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Terrain shader exposes wet shore, rain puddle roughness, shared uniforms, and valley height fog', () => {
  const src = read('js/02-terrain-material.js');
  for (const token of [
    'uWet:{value:0}',
    'uRain:{value:0}',
    'uTime:{value:0}',
    'uSunDir:',
    'uSunCol:',
    'uNight:{value:0}',
    'uFogH:{value:0}',
    'tgShW=',
    'tgPud=',
    'roughnessFactor=mix(rBase,.045,tgPud)',
    'if(uFogH>.001)',
  ]) {
    assert.ok(src.includes(token), `02-terrain-material.js missing realism token: ${token}`);
  }
});

test('Water shader reflects analytic clouds, emits backlit wave scatter, and blends valley height fog', () => {
  const src = read('js/09-sky.js');
  assert.match(src, /vec2 wcp=r\.xz\/\(y\+\.28\)/);
  assert.match(src, /float wclM=smoothstep\(\.50,\.76,wcl\)/);
  assert.match(src, /float wBack=pow\(max\(dot\(-wV,uSunD\),0\.\),3\.\)/);
  assert.match(src, /uniform float uFogH;/);
  assert.match(src, /if\(uFogH>\.001\)/);
});

test('Vegetation and grass shaders inject vertical AO, wet rain sheen, backlit SSS, and valley height fog cleanly in VM', () => {
  const veg = read('js/06-vegetation.js');
  assert.match(veg, /vTreeH=position\.y/);
  assert.match(veg, /float tFol=smoothstep/);
  assert.match(veg, /totalEmissiveRadiance\+=diffuseColor\.rgb\*uSunCol\*tSss/);
  assert.match(veg, /float _tHf=\(1\.-smoothstep\(1\.2,11\.5,vTreeWPos\.y\)\)/);

  const grass = read('js/14-grass.js');
  assert.match(grass, /vBladeH=clamp\(position\.y\/\.72,0\.,1\.\)/);
  assert.match(grass, /mix\(\.60,1\.06,vBladeH\)/);
  assert.match(grass, /roughnessFactor=mix\(\.95,\.36,clamp\(uWet,0\.,1\.\)\*vBladeH\)/);
  assert.match(grass, /totalEmissiveRadiance\+=diffuseColor\.rgb\*uSunCol\*\(gBack\*\.48\+\.08\)\*gSun\*vBladeH\*\.42/);

  // Validate grass material hooks compile safely even when spU is partially mocked
  const shaderObj = {
    uniforms: {},
    vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n#include <fog_fragment>',
  };
  let capturedMat = null;
  const ctx = {
    THREE: {
      BufferGeometry: function () { return { setAttribute() {} }; },
      Float32BufferAttribute: function () {},
      BufferAttribute: function () {},
      Color: function () { return { setRGB() { return this; }, convertSRGBToLinear() { return this; }, copy() { return this; }, multiplyScalar() { return this; } }; },
      Vector3: function () { return { set() { return this; } }; },
      Euler: function () {},
      Quaternion: function () { return { setFromEuler() {} }; },
      Matrix4: function () { return { compose() {} }; },
      Sphere: function () { return { center: { set() {} }, radius: 0 }; },
      MeshStandardMaterial: function (o) { capturedMat = Object.assign({}, o); return capturedMat; },
      InstancedMesh: function () { return { count: 0, frustumCulled: false, visible: false, receiveShadow: false, setColorAt() {}, setMatrixAt() {}, instanceMatrix: {}, instanceColor: {} }; },
    },
    touch: false,
    spU: { uSp: { value: {} }, uWet: { value: 0.5 }, uFogH: { value: 0.4 } },
    scene: { add() {} },
    arNB: () => false,
    TRAIL_MASK_B64: Buffer.from(new Uint8Array(32768)).toString('base64'),
    AP: { cr: [] },
    window: {},
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    Math, Set, Array, Object, Number,
  };
  vm.createContext(ctx);
  vm.runInContext(grass, ctx);
  assert.equal(typeof capturedMat.onBeforeCompile, 'function');
  assert.doesNotThrow(() => capturedMat.onBeforeCompile(shaderObj));
  assert.equal(shaderObj.uniforms.uWet.value, 0.5);
  assert.equal(shaderObj.uniforms.uFogH.value, 0.4);
  assert.ok(shaderObj.fragmentShader.includes('vBladeH'));
  assert.ok(shaderObj.fragmentShader.includes('uFogH'));
});

test('Weather tracks surface wetness st.wet, drives spU, and lighting syncs uSunDir/uSunCol/uNight', () => {
  const wxSrc = read('js/12-weather.js');
  assert.match(wxSrc, /wet:0,/);
  assert.match(wxSrc, /st\.wet\+\=\(wetT-st\.wet\)/);
  assert.match(wxSrc, /spU\.uWet\.value=subOff\?0:st\.wet/);
  assert.match(wxSrc, /spU\.uFogH\.value=subOff\?0:/);

  const lightSrc = read('js/10-lighting-time.js');
  assert.match(lightSrc, /spU\.uSunDir\.value\.copy\(SD\)/);
  assert.match(lightSrc, /spU\.uSunCol\.value\.setRGB/);
  assert.match(lightSrc, /spU\.uNight\.value=p\.night/);
});

test('World polish builds static contact shadows and buildings bind per-vertex ground AO', () => {
  const wpSrc = read('js/36d-world-polish.js');
  assert.match(wpSrc, /let aoMesh = null/);
  assert.match(wpSrc, /aoMesh = new THREE\.InstancedMesh\(shGeo,shMat,shItems\.length\)/);
  assert.match(wpSrc, /contactShadows:shItems\.length/);

  const bldSrc = read('js/04-buildings.js');
  assert.match(bldSrc, /const gao=new THREE\.BufferAttribute\(aoRaw,1,true\)/);
  assert.match(bldSrc, /g\.setAttribute\('aGroundAo',gao\)/);
  assert.match(bldSrc, /attribute float aGroundAo/);
  assert.match(bldSrc, /mix\(\.64,1\.,vBdAo\)/);
});

test('Footsteps classify water, asphalt bridge/parking, wood decks, rocky slopes, gravel trail, sand, and grass', () => {
  const audioSrc = read('js/07-audio-discovery.js');
  const ctx = {
    window: {},
    BOIS_OPT: null,
    WL: 1.4,
    TRAIL_MASK_B64: Buffer.from(new Uint8Array(32768)).toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    hAt: (x, z) => {
      if (x === 0 && z === 0) return 0.9; // shallow water
      if (x === 50 && z === 50) return 2.2; // sand
      if (x === 200 && z === 200) return 8.0 + x * 0; // flat grass
      if (x > 290) return (x - 290) * 1.2; // steep rocky slope
      return 4.0;
    },
    S: { x: 0, y: 1.42, z: 0 },
    WX: { st: { wet: 0.7 } },
    __spyHit: (...args) => calls.push(args),
    Math, Set, Object, Array, Number, setTimeout: (fn) => { fn(); return 0; },
  };
  const calls = [];
  vm.createContext(ctx);
  vm.runInContext(audioSrc + '; auHit = __spyHit; this.boisStepSurfaceKind = boisStepSurfaceKind; this.stepSurface = stepSurface;', ctx);

  assert.equal(ctx.boisStepSurfaceKind(0, 1.42, 0), 'water');
  assert.equal(ctx.boisStepSurfaceKind(99, 2.0, -174.4), 'asphalt'); // coastal bridge
  assert.equal(ctx.boisStepSurfaceKind(52.1, 4.4, 7.25), 'asphalt'); // parking garage
  assert.equal(ctx.boisStepSurfaceKind(200, 10.5, 200), 'wood'); // deck > 0.25m over grass
  assert.equal(ctx.boisStepSurfaceKind(300, 12.0, 0), 'rock'); // steep terrain slope
  assert.equal(ctx.boisStepSurfaceKind(50, 2.25, 50), 'sand');
  assert.equal(ctx.boisStepSurfaceKind(200, 8.05, 200), 'grass');

  // Wet ground step adds puddle splash secondary sound
  ctx.S = { x: 200, y: 8.05, z: 200 };
  calls.length = 0;
  ctx.stepSurface();
  assert.equal(calls.length, 2, 'Wet grass step triggers both base step and puddle splash');
});

test('Car surface physics and FX classify water, sand, trail, paved, and wetness', () => {
  const carSrc = read('js/28-car-physics.js');
  assert.match(carSrc, /water:\s*water,\s*trail:\s*trail,\s*paved:\s*paved,\s*wet:\s*wet/);
  assert.match(carSrc, /const spray = !CAR\.air && \(sf\.water \|\| \(sf\.wet > 0\.35 && auSpd > 8\)\)/);
  assert.match(carSrc, /const dust = !CAR\.air && !spray && \(sf\.sand \|\| sf\.trail\) && sf\.wet < 0\.35 && auSpd > 9/);
  assert.match(carSrc, /const sf = CAR\._lastSf \|\| \{\}/);
});

test('3D white water ripple RingGeometry and billboard splash meshes are removed across sea, fish, weather, and lake swans', () => {
  const waterLifeSrc = read('js/16-water-life-aurora.js');
  const lifeSrc = read('js/36-flocks-boats-fish.js');
  const parkSrc = read('js/13-park-fireflies-rainbow.js');
  const wxSrc = read('js/12-weather.js');

  assert.equal(/RingGeometry|rpM|rpAdd/.test(waterLifeSrc), false);
  assert.match(waterLifeSrc, /function rpFrame\(\)\{\}/);
  assert.equal(/RingGeometry|\brings\b|\brGeo\b/.test(lifeSrc), false);
  assert.equal(/swanRippleGeo|\.ripple\b/.test(parkSrc), false);
  assert.equal(/stepSplash|\bsplash\b/.test(wxSrc), false);
});

