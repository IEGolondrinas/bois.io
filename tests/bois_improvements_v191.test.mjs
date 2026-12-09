import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('canAutoInitAudioContext prevents ungesture-locked WebAudio/HTMLAudio autoplay warnings', () => {
  const score = require('../js/07b-music-score.js');
  assert.equal(typeof score.canAutoInitAudioContext, 'function');
  assert.equal(score.canAutoInitAudioContext(), true);

  let auInitCalls = 0;
  let playCalls = 0;
  function FakeAudio(src) {
    this.src = src;
    this.loop = false;
    this.preload = '';
    this.volume = 0;
    this.paused = true;
    this.readyState = 4;
  }
  FakeAudio.prototype.play = function () {
    playCalls++;
    this.paused = false;
    return Promise.resolve();
  };
  FakeAudio.prototype.pause = function () {
    this.paused = true;
  };

  const sandbox = {
    module: { exports: {} },
    exports: {},
    navigator: { userActivation: { hasBeenActive: false } },
    Audio: FakeAudio,
    AU: { on: true, ctx: null },
    auInit: () => { auInitCalls++; },
    window: {},
    setInterval: () => 1,
    clearInterval: () => {}
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(read('js/07b-music-score.js'), sandbox);
  const browserScore = sandbox.module.exports;

  assert.equal(browserScore.canAutoInitAudioContext(), false);
  assert.equal(browserScore.canAutoInitAudioContext({ fromGesture: true }), true);

  browserScore.syncFilm({ filmOn: true, stage: 'habitacion', theme: 'dawn' });
  assert.equal(auInitCalls, 0, 'should not initialize AudioContext before user gesture');
  assert.equal(playCalls, 0, 'should not invoke HTMLAudio.play() before user gesture');

  sandbox.navigator.userActivation.hasBeenActive = true;
  browserScore.unlockAndStart({ fromGesture: true });
  assert.equal(auInitCalls, 1, 'should initialize AudioContext upon user gesture');
  assert.ok(playCalls >= 1, 'should start music deck playback once activated by user gesture');
});

test('boisEnvNeedsRescan skips steady-state traversals while catching scene child count changes', () => {
  const code = read('js/10-lighting-time.js');
  const match = code.match(/function boisEnvNeedsRescan\([\s\S]*?\n\}/);
  assert.ok(match, 'boisEnvNeedsRescan helper should exist in 10-lighting-time.js');
  const fn = vm.runInNewContext(`(${match[0]})`);

  assert.equal(fn({ first: true, lastCount: 10, scan: 5 }, 10), true);
  assert.equal(fn({ first: false, lastCount: 10, scan: 9.5 }, 10), false);
  assert.equal(fn({ first: false, lastCount: 10, scan: 9.5 }, 11), true);
  assert.equal(fn({ first: false, lastCount: 10, scan: 0 }, 10), true);
  assert.ok(code.includes('__boisEnv.scan=12.0'));
});

test('boot sequence enables Play immediately without waiting on Poolrooms preload', () => {
  const boot = read('js/37-boot.js');
  assert.equal(boot.includes('Preparando Poolrooms…'), false);
  assert.ok(boot.includes('window.__boisBootReady=true'));
  assert.ok(boot.includes('PR.preload({priority:false})'));
  assert.equal(boot.includes('WebGLRenderTarget'), false);
  assert.equal(boot.includes('R.compile('), false);
});

test('HUD CSS avoids backdrop-filter and keeps grain overlay non-blocking', () => {
  const mainCss = read('css/main.css');
  assert.match(mainCss, /#filmGrainFx\s*\{/);
  assert.equal(mainCss.includes('#vhsFx'), false);
  assert.equal(mainCss.includes('backdrop-filter'), false);
});
