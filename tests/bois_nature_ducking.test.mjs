import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadAudioDiscoverySandbox() {
  const wgTargetCalls = [];
  class FakeParam {
    constructor(v = 0) { this.value = v; }
    setTargetAtTime(v) { this.value = v; wgTargetCalls.push(v); }
    setValueAtTime(v) { this.value = v; }
    exponentialRampToValueAtTime(v) { this.value = v; }
    linearRampToValueAtTime(v) { this.value = v; }
  }
  class FakeNode {
    constructor() {
      this.gain = new FakeParam(1);
      this.frequency = new FakeParam(0);
      this.Q = new FakeParam(1);
      this.type = '';
      this.buffer = null;
      this.loop = false;
    }
    connect(target) { return target; }
    disconnect() {}
    start() {}
    stop() {}
  }
  const realDest = { id: 'real' };
  class FakeAudioContext {
    constructor() {
      this.sampleRate = 8000;
      this.currentTime = 1.5;
    }
    get destination() { return realDest; }
    createBuffer(_c, len) { return { getChannelData: () => new Float32Array(len) }; }
    createGain() { return new FakeNode(); }
    createBiquadFilter() { return new FakeNode(); }
    createBufferSource() { return new FakeNode(); }
  }

  let scoreState = { on: false, silenced: false, playing: false };
  const sb = {
    window: null,
    AudioContext: FakeAudioContext,
    Math,
    Number,
    Float32Array,
    console,
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    TRAIL_MASK_B64: Buffer.alloc(4096, 0).toString('base64'),
    S: { on: true, x: 0, y: 5, z: 0, vy: 0, fly: false, sw: false, pitch: 0, yaw: 0 },
    PR: { on: false },
    uw: false,
    keys: {},
    cam: { fov: 72, updateProjectionMatrix() {} },
    BOIS_SCORE: { getState: () => scoreState },
    BOIS_FILM: { on: false },
    setScoreState(next) { scoreState = Object.assign({}, scoreState, next); },
    wgTargetCalls,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(
    read('js/07-audio-discovery.js') +
      ';this.AU=AU;this.auInit=auInit;this.auUpd=auUpd;this.__boisNatureDuck=__boisNatureDuck;this.boisNatureDuckFactor=boisNatureDuckFactor;',
    sb
  );
  sb.auInit();
  return sb;
}

test('boisNatureDuckFactor computes expected ducking levels for score and music box', () => {
  const sb = loadAudioDiscoverySandbox();
  assert.equal(sb.boisNatureDuckFactor(null), 1);
  assert.equal(sb.boisNatureDuckFactor({ musicScoreActive: false, musicBoxActive: false }), 1);
  assert.equal(sb.boisNatureDuckFactor({ musicScoreActive: true, musicBoxActive: false }), 0.35);
  assert.equal(sb.boisNatureDuckFactor({ musicScoreActive: false, musicBoxActive: true }), 0.15);
  assert.equal(sb.boisNatureDuckFactor({ musicScoreActive: true, musicBoxActive: true }), 0.15);
});

test('07-audio-discovery dynamically ducks and restores wind gain when music score or music box is active', () => {
  const sb = loadAudioDiscoverySandbox();

  // Baseline: neither score nor music box playing
  sb.auUpd();
  const baseGain = sb.AU.wg.gain.value;
  assert.ok(baseGain > 0.01, `Expected positive wind base gain, got ${baseGain}`);
  assert.equal(sb.__boisNatureDuck(), 1);

  // Music score starts playing -> wind drops to 35%
  sb.setScoreState({ on: true, silenced: false, playing: true });
  sb.auUpd();
  const scoreDuckedGain = sb.AU.wg.gain.value;
  assert.equal(sb.__boisNatureDuck(), 0.35);
  assert.ok(Math.abs(scoreDuckedGain - baseGain * 0.35) < 1e-9);

  // Dramatic silence cue or music toggle off -> wind restores immediately to 100%
  sb.setScoreState({ on: true, silenced: true, playing: true });
  sb.auUpd();
  assert.equal(sb.__boisNatureDuck(), 1);
  assert.ok(Math.abs(sb.AU.wg.gain.value - baseGain) < 1e-9);

  sb.setScoreState({ on: false, silenced: false, playing: false });
  sb.auUpd();
  assert.equal(sb.__boisNatureDuck(), 1);
  assert.ok(Math.abs(sb.AU.wg.gain.value - baseGain) < 1e-9);
});

test('Background nature subsystems (birds/crickets/owl, rain, forestBirds, frogs) honor __boisNatureDuck', () => {
  assert.match(read('js/13-park-fireflies-rainbow.js'), /__boisNatureDuck/);
  assert.match(read('js/12-weather.js'), /__boisNatureDuck/);
  assert.match(read('js/10-lighting-time.js'), /__boisNatureDuck/);
  assert.match(read('js/08-fauna-journal.js'), /__boisNatureDuck/);
});
