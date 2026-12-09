import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const LIFECYCLE = require(path.join(ROOT, 'js', '21b-frame-lifecycle.js'));

function fixture(overrides = {}) {
  const doc = { body: { dataset: { state: 'initial' } } };
  const state = { overlay: false, playing: false, poolrooms: false, driving: false };
  const env = {
    getDocument: () => doc,
    getWindow: () => ({}),
    isGuideOverlayOpen: () => state.overlay,
    isPlaying: () => state.playing,
    isPoolrooms: () => state.poolrooms,
    isDriving: () => state.driving,
  };
  Object.assign(env, overrides);
  return { doc, state, lifecycle: LIFECYCLE.create(env) };
}

test('menú es el estado inicial', () => {
  const f = fixture();
  f.lifecycle.sync();
  assert.equal(f.doc.body.dataset.state, 'menu');
});

test('clasifica correctamente los modos de juego', () => {
  const f = fixture();
  f.state.playing = true;
  f.lifecycle.sync();
  assert.equal(f.doc.body.dataset.state, 'playing');

  f.state.poolrooms = true;
  f.lifecycle.sync();
  assert.equal(f.doc.body.dataset.state, 'poolrooms');

  f.state.poolrooms = false;
  f.state.driving = true;
  f.lifecycle.sync();
  assert.equal(f.doc.body.dataset.state, 'driving');
});

test('el overlay tiene prioridad sobre el juego activo', () => {
  const f = fixture();
  f.state.playing = true;
  f.state.overlay = true;
  f.lifecycle.sync();
  assert.equal(f.doc.body.dataset.state, 'overlay');
});

test('no escribe el DOM si el estado no cambió', () => {
  const f = fixture();
  let writes = 0;
  Object.defineProperty(f.doc.body.dataset, 'state', {
    get() { return this._state; },
    set(v) { writes++; this._state = v; },
    configurable: true,
  });
  f.lifecycle.sync();
  f.lifecycle.sync();
  assert.equal(writes, 1);
});

test('la integración carga el adaptador antes del bucle y usa la API inyectada', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const main = fs.readFileSync(path.join(ROOT, 'js', '21-main-loop-config.js'), 'utf8');
  assert.match(html, /21b-frame-lifecycle\.js[\s\S]*21-main-loop-config\.js/);
  assert.match(main, /BOIS_FRAME_LIFECYCLE\.create/);
  assert.match(main, /__boisFrameLifecycle\.sync\(\)/);
});
