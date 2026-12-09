import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const SCORE = require(path.join(ROOT, 'js', '07b-music-score.js'));

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('midiToFreq maps standard pitches accurately', () => {
  assert.ok(Math.abs(SCORE.midiToFreq(69) - 440) < 0.001);
  assert.ok(Math.abs(SCORE.midiToFreq(60) - 261.6256) < 0.01);
  assert.ok(Math.abs(SCORE.midiToFreq(57) - 220) < 0.001);
});

test('THEME_CATALOG maps all 9 emotional states to existing real MP3 piano files', () => {
  const keys = Object.keys(SCORE.THEME_CATALOG);
  assert.deepEqual(keys.sort(), [
    'dawn',
    'farewell',
    'hope',
    'menu_stillness',
    'night_train',
    'nostalgia',
    'poolrooms',
    'tension',
    'towers',
  ]);
  for (const id of keys) {
    const t = SCORE.THEME_CATALOG[id];
    assert.equal(t.id, id);
    assert.ok(typeof t.mp3 === 'string' && t.mp3.startsWith('public/assets/music/') && t.mp3.endsWith('.mp3'));
    assert.ok(t.baseVolume > 0 && t.baseVolume <= 1);
    const fullPath = path.join(ROOT, t.mp3);
    assert.ok(fs.existsSync(fullPath), `Missing MP3 file: ${t.mp3}`);
    const stat = fs.statSync(fullPath);
    assert.ok(stat.size > 100 * 1024, `MP3 file too small: ${t.mp3} (${stat.size} bytes)`);
    const head = fs.readFileSync(fullPath).subarray(0, 3);
    assert.ok(head.toString('ascii') === 'ID3' || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0), `Invalid MP3 header in ${t.mp3}`);
  }
});

test('selectScoreTheme adapts cleanly to Escena I stages, explicit themes, silence, and free-roam story moments', () => {
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, stage: 'habitacion' }), 'dawn');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, stage: 'salon' }), 'nostalgia');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, theme: 'hope' }), 'hope');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, theme: 'poolrooms' }), 'poolrooms');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, theme: 'tension' }), 'tension');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, theme: 'silence' }), 'silence');
  assert.equal(SCORE.selectScoreTheme({ filmOn: true, stage: 'habitacion', sfx: 'silence' }), 'silence');

  assert.equal(SCORE.selectScoreTheme({ filmOn: false, menuOpen: true }), 'menu_stillness');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, inPoolrooms: true }), 'poolrooms');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, inCh6: true }), 'towers');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, nightTrainNear: true }), 'night_train');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, nearPark: true }), 'nostalgia');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, rainbowActive: true }), 'hope');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, rain: 0.7 }), 'towers');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, night: 0.7 }), 'night_train');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, sunset: 0.5 }), 'farewell');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false }), 'dawn');
});

test('computeDuckFactor respects mute, pause, silence, storyDuck, Car Radio, and underwater states', () => {
  assert.equal(SCORE.computeDuckFactor({ musicOn: false, audioOn: true }), 0);
  assert.equal(SCORE.computeDuckFactor({ musicOn: true, audioOn: false }), 0);
  assert.equal(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, hidden: true }), 0);
  assert.equal(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, paused: true }), 0);
  assert.equal(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, silenced: true }), 0);
  assert.ok(Math.abs(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, themeId: 'nostalgia', storyDuck: 0.12 }) - 0.12) < 1e-6);
  assert.ok(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, carRadioPlaying: true }) <= 0.12);
  assert.ok(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, underwater: true }) < 0.5);
  assert.ok(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, themeId: 'menu_stillness' }) < 0.75);
  assert.equal(SCORE.computeDuckFactor({ musicOn: true, audioOn: true, themeId: 'dawn' }), 1.0);
});

test('BOIS_SCORE plays MP3 decks smoothly and disposes cleanly', () => {
  const html = read('index.html');
  assert.match(html, /js\/07-audio-discovery\.js[\s\S]*js\/07b-music-score\.js/);
  assert.match(html, /id="menuMusic"/);

  const radio = read('js/28-car-radio-audio.js');
  assert.match(radio, /CAR_RADIO_MP3/);
  assert.match(radio, /public\/assets\/music\//);

  const createdAudios = [];
  class MockAudio {
    constructor(src) {
      this.src = src;
      this.loop = false;
      this.volume = 0;
      this.paused = true;
      this.currentTime = 0;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() { this.src = ''; }
    load() {}
  }

  const removed = [];
  const cleared = [];
  const disposables = [];
  const sandbox = {
    window: null,
    Audio: MockAudio,
    document: { hidden: false, body: { dataset: {} }, getElementById: () => null },
    addEventListener: () => {},
    removeEventListener: (ev) => removed.push(ev),
    setInterval: () => 777,
    clearInterval: (id) => cleared.push(id),
    __boisRegisterDisposable: (fn) => disposables.push(fn),
    performance: { now: () => 1000 },
    Math, Object, Array, Number, String, JSON, Promise,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('js/07b-music-score.js'), sandbox);
  assert.equal(disposables.length, 1);

  sandbox.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'hope' });
  const st1 = sandbox.BOIS_SCORE.getState();
  assert.equal(st1.themeId, 'hope');
  assert.equal(st1.mp3, 'public/assets/music/aprendiendo_a_vivir.mp3');
  assert.equal(createdAudios.length, 1);
  assert.equal(createdAudios[0].paused, false);

  sandbox.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'poolrooms' });
  const st2 = sandbox.BOIS_SCORE.getState();
  assert.equal(st2.themeId, 'poolrooms');
  assert.equal(st2.mp3, 'public/assets/music/eco_de_ceramica.mp3');
  assert.equal(createdAudios.length, 2, 'Crossfade should allocate second deck cleanly');

  sandbox.BOIS_SCORE.setEnabled(false);
  assert.equal(sandbox.BOIS_SCORE.getState().on, false);
  sandbox.BOIS_SCORE.setEnabled(true);
  assert.equal(sandbox.BOIS_SCORE.getState().on, true);
  sandbox.BOIS_SCORE.dispose();
  assert.ok(removed.includes('keydown'));
  assert.ok(removed.includes('pointerdown'));
});

test('Equal-power crossfade curve preserves constant loudness and smooth sad-to-happy transitions', () => {
  assert.equal(SCORE.crossfadeCurve(0), 0);
  assert.ok(Math.abs(SCORE.crossfadeCurve(1) - 1) < 1e-9);
  assert.ok(Math.abs(SCORE.crossfadeCurve(0.5) - Math.SQRT1_2) < 1e-6);
  for (let p = 0; p <= 1.0001; p += 0.1) {
    const a = SCORE.crossfadeCurve(p);
    const b = SCORE.crossfadeCurve(1 - p);
    assert.ok(Math.abs(a * a + b * b - 1) < 1e-6, `Equal power violated at p=${p}`);
  }

  let nowMs = 1000;
  const createdAudios = [];
  class MockAudio {
    constructor(src) {
      this.src = src;
      this.loop = false;
      this.volume = 0;
      this.paused = true;
      this.currentTime = 0;
      this.readyState = 4;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() { this.src = ''; }
    load() {}
  }

  const sb = {
    window: null,
    Audio: MockAudio,
    document: { hidden: false, body: { dataset: {} }, getElementById: () => null },
    addEventListener: () => {},
    removeEventListener: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    performance: { now: () => nowMs },
    Math, Object, Array, Number, String, JSON, Promise,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/07b-music-score.js'), sb);

  // 1) Start in sad/tense theme and advance to full fade
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'tension' });
  for (let i = 0; i < 65; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'tension');
  assert.ok(sb.BOIS_SCORE.getState().activeFade > 0.99);
  const sadDeck = createdAudios[0];
  sadDeck.currentTime = 14.5;

  // 2) Transition to happy theme ('hope')
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'hope' });
  assert.equal(createdAudios.length, 2);
  const happyDeck = createdAudios[1];
  assert.equal(happyDeck.paused, false);
  assert.equal(sadDeck.paused, false, 'Outgoing sad deck must stay playing during crossfade');

  // Advance halfway (~1.1s): both tracks smoothly overlap at equal power
  for (let i = 0; i < 27; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  const midState = sb.BOIS_SCORE.getState();
  assert.equal(midState.crossfading, true);
  assert.ok(sadDeck.volume > 0.1 && happyDeck.volume > 0.1, 'Both tracks must be audible mid-crossfade');

  // 3) Return mid-crossfade to tension -> resumes exact outgoing deck without resetting currentTime
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'tension' });
  assert.equal(createdAudios.length, 2);
  assert.equal(sadDeck.currentTime, 14.5);

  // 4) Finish crossfade to hope so sad deck fades out and pauses cleanly
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'hope' });
  for (let i = 0; i < 65; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().crossfading, false);
  assert.equal(sadDeck.paused, true);
  assert.equal(sadDeck.volume, 0);
  assert.ok(happyDeck.volume > 0.45);

  // 5) Rapid 3-theme jump while two decks are mid-crossfade uses 3rd deck cleanly without clipping
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'poolrooms' });
  for (let i = 0; i < 10; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'farewell' });
  assert.equal(createdAudios.length, 3, 'Rapid 3rd theme switch should preserve both fading decks with 3rd slot');
  assert.equal(happyDeck.paused, false);
  assert.equal(createdAudios[0].paused, false);
  assert.equal(createdAudios[2].paused, false);

  sb.BOIS_SCORE.dispose();
});

test('Incoming unbuffered MP3 holds outgoing track briefly so no silence gap occurs', () => {
  let nowMs = 1000;
  const createdAudios = [];
  class BufferingMockAudio {
    constructor(src) {
      this.src = src;
      this.loop = false;
      this.volume = 0;
      this.paused = true;
      this.currentTime = 0;
      this.readyState = 4;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() {}
    load() {}
  }

  const sb = {
    window: null,
    Audio: BufferingMockAudio,
    document: { hidden: false, body: { dataset: {} }, getElementById: () => null },
    addEventListener: () => {},
    removeEventListener: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    performance: { now: () => nowMs },
    Math, Object, Array, Number, String, JSON, Promise,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/07b-music-score.js'), sb);

  sb.BOIS_SCORE.syncFilm({ filmOn: true, stage: 'habitacion', theme: 'dawn' });
  for (let i = 0; i < 60; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  const volBeforeSwitch = createdAudios[0].volume;

  let nextReady = 0;
  sb.Audio = class extends BufferingMockAudio {
    constructor(src) {
      super(src);
      this.readyState = nextReady;
    }
  };
  sb.BOIS_SCORE.syncFilm({ filmOn: true, stage: 'salon', theme: 'nostalgia' });
  for (let i = 0; i < 5; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.ok(Math.abs(createdAudios[0].volume - volBeforeSwitch) < 1e-6, 'Outgoing track must hold steady while incoming MP3 buffers');
  assert.equal(createdAudios[1].volume, 0);

  nextReady = 4;
  createdAudios[1].readyState = 4; // buffered!
  for (let i = 0; i < 15; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.ok(createdAudios[1].volume > 0.01 && createdAudios[0].volume < volBeforeSwitch);
  sb.BOIS_SCORE.dispose();
});

test('Menu stillness prelude crossfades cleanly into Dawn scene without reusing same MP3', () => {
  assert.notEqual(SCORE.THEME_CATALOG.menu_stillness.mp3, SCORE.THEME_CATALOG.dawn.mp3);
  assert.equal(SCORE.THEME_CATALOG.menu_stillness.mp3, 'public/assets/music/brisa_en_el_alba.mp3');

  let nowMs = 2000;
  const createdAudios = [];
  class MockAudio {
    constructor(src) {
      this.src = src; this.loop = false; this.volume = 0; this.paused = true; this.currentTime = 0; this.readyState = 4;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() {}
    load() {}
  }
  const sb = {
    window: null,
    Audio: MockAudio,
    S: { on: false },
    document: { hidden: false, body: { dataset: {} }, getElementById: (id) => (id === 'ov' ? { style: { display: 'flex' } } : null) },
    addEventListener: () => {},
    removeEventListener: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    performance: { now: () => nowMs },
    Math, Object, Array, Number, String, JSON, Promise,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/07b-music-score.js'), sb);
  sb.BOIS_SCORE.unlockAndStart();
  for (let i = 0; i < 60; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'menu_stillness');
  assert.equal(createdAudios[0].paused, false);

  sb.BOIS_SCORE.syncFilm({ filmOn: true, stage: 'habitacion', theme: 'dawn' });
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'dawn');
  assert.equal(createdAudios.length, 2);
  for (let i = 0; i < 25; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().crossfading, true);
  assert.ok(createdAudios[0].volume > 0.05 && createdAudios[1].volume > 0.05);
  sb.BOIS_SCORE.dispose();
});

test('Car radio 3-deck equal-power crossfader, metadata resolution, and auChime triad', () => {
  const radioSrc = read('js/28-car-radio-audio.js');
  // Extract pure car radio helper section up to carRadioAmbientMood in lightweight sandbox
  const startIdx = radioSrc.indexOf('const CAR_RADIO_MP3 = {');
  const endIdx = radioSrc.indexOf('function carRadioAmbientMood()');
  assert.ok(startIdx >= 0 && endIdx > startIdx);
  const helperSlice = radioSrc.slice(startIdx, endIdx);
  const helperSb = { window: {}, __boisStopCarRadio: null, __boisRegisterDisposable: () => {}, Math, Object, Array, Number, String, JSON };
  helperSb.window = helperSb;
  vm.createContext(helperSb);
  vm.runInContext(helperSlice, helperSb);

  const H = helperSb.window.__boisCarRadioHelpers;
  assert.ok(H, 'Car radio helpers must be exposed');
  for (let p = 0; p <= 1.0001; p += 0.1) {
    const a = H.carRadioCrossfadeCurve(p);
    const b = H.carRadioCrossfadeCurve(1 - p);
    assert.ok(Math.abs(a * a + b * b - 1) < 1e-6);
  }
  assert.equal(H.advanceCarRadioFade(0, 1, 0.625, 1.25), 0.5);
  assert.equal(H.resolveCarRadioTrack(1).title, 'Tardes de octubre');
  assert.equal(H.resolveCarRadioTrack(2).title, 'Tren de medianoche');
  assert.equal(H.resolveCarRadioTrack(3).title, 'Aprendiendo a vivir');
  assert.equal(H.resolveCarRadioTrack(4, { key: 'oct' }).src, 'public/assets/music/brisa_en_el_alba.mp3');
  assert.equal(H.resolveCarRadioTrack(4, { key: 'swan' }).title, 'Dos ventanas bajo la lluvia');
  assert.equal(H.resolveCarRadioTrack(4, { key: 'quiet' }).title, 'Lo que queda en la banca');

  for (const rel of Object.values(H.CAR_RADIO_MP3)) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing car radio MP3: ${rel}`);
  }

  // Warm triad auChime check
  const auSrc = read('js/07-audio-discovery.js');
  assert.match(auSrc, /\[523\.25,\s*659\.25,\s*783\.99\]/);
  assert.match(auSrc, /createBiquadFilter/);
});

test('Free-roam weather rain threshold avoids premature switches on light drizzle', () => {
  // Light drizzle (0.38) no longer hijacks dawn into towers; real rain (>= 0.52) does
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, rain: 0.38 }), 'dawn');
  assert.equal(SCORE.selectScoreTheme({ filmOn: false, rain: 0.55 }), 'towers');
});

test('Transitions never leave overlapping ghost tracks when paused, ducked by Radio, or rapidly switched', () => {
  let nowMs = 1000;
  const createdAudios = [];
  class MockAudio {
    constructor(src) {
      this.src = src; this.loop = false; this.volume = 0; this.paused = true; this.currentTime = 0; this.readyState = 4;
      createdAudios.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() { this.src = ''; }
    load() {}
  }

  let carAudible = false;
  const wx = { rain: 0 };
  const sb = {
    window: null,
    Audio: MockAudio,
    S: { on: true, x: 0, y: 5, z: 0 },
    WX: { st: wx },
    PC: { night: 0, sunset: 0 },
    document: { hidden: false, body: { dataset: {} }, getElementById: () => null },
    addEventListener: () => {},
    removeEventListener: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    __boisCarRadioAudible: () => carAudible,
    performance: { now: () => nowMs },
    Math, Object, Array, Number, String, JSON, Promise,
  };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/07b-music-score.js'), sb);

  // 1) Free-roam rain hysteresis: stays dawn at 0.38, switches at 0.60, holds at 0.32, exits below 0.25
  sb.BOIS_SCORE.unlockAndStart();
  for (let i = 0; i < 120; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); } // 4.8s > FREE_ROAM_DWELL_SEC
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'dawn');
  wx.rain = 0.38;
  for (let i = 0; i < 10; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'dawn');
  wx.rain = 0.60;
  for (let i = 0; i < 5; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'towers');
  wx.rain = 0.32;
  for (let i = 0; i < 120; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'towers');
  wx.rain = 0.15;
  for (let i = 0; i < 10; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(sb.BOIS_SCORE.getState().themeId, 'dawn');

  // 2) Rapid 3-theme switch clears secondary outgoing track cleanly inside 1s instead of piling 3 tracks
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'tension' });
  for (let i = 0; i < 50; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'hope' });
  for (let i = 0; i < 8; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  sb.BOIS_SCORE.syncFilm({ filmOn: true, theme: 'farewell' });
  for (let i = 0; i < 18; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); } // 0.72s later
  const activeCount = createdAudios.filter((a) => !a.paused && a.volume > 0.01).length;
  assert.ok(activeCount <= 2, `Expected at most 2 audible decks after 0.72s rapid switch, got ${activeCount}`);

  // 3) Switching while silenced/ducked by Car Radio or Swan does not resume two tracks together
  sb.BOIS_SCORE.syncFilm(null);
  carAudible = true;
  for (let i = 0; i < 30; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  assert.equal(createdAudios.every((a) => a.paused && a.volume === 0), true);
  carAudible = false;
  for (let i = 0; i < 10; i++) { nowMs += 40; sb.BOIS_SCORE.tick(); }
  const audibleAfterResume = createdAudios.filter((a) => !a.paused && a.volume > 0.005).length;
  assert.equal(audibleAfterResume, 1, 'Resuming from car radio must only play 1 active track');

  sb.BOIS_SCORE.dispose();
});



