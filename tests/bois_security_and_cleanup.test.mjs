import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function httpGet(server, urlPath) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request({
      host: '127.0.0.1',
      port: addr.port,
      path: urlPath,
      method: 'GET',
      headers: { 'Accept-Encoding': 'identity' },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('server.js serves allowlisted game assets and blocks private diaries, tools, tests, and config files', async () => {
  const { app } = require(path.join(ROOT, 'server.js'));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    for (const okPath of ['/', '/bois-game.js', '/css/main.css', '/public/assets/menu-bg.jpg']) {
      const res = await httpGet(server, okPath);
      assert.equal(res.status, 200, `${okPath} should return 200`);
      assert.equal(res.headers['x-content-type-options'], 'nosniff');
      assert.equal(res.headers['referrer-policy'], 'same-origin');
      assert.equal(res.headers['x-powered-by'], undefined, 'x-powered-by header must be disabled');
    }

    for (const bundlePath of ['/', '/bois-game.js']) {
      const res = await httpGet(server, bundlePath);
      assert.match(res.headers['cache-control'] || '', /no-cache/);
      assert.equal(/no-store/i.test(res.headers['cache-control'] || ''), false, `${bundlePath} should allow ETag caching instead of no-store`);
    }

    for (const blockedPath of [
      '/server.js',
      '/package.json',
      '/tools/build.py',
      '/tests/bois_film_script.test.mjs',
      '/dist/BOIS_IO.html',
      '/public/assets/aistudio/bois-io-1796862554718_06380815.png',
      '/public/assets/aistudio/bois_telemetria_20261213_1212_b9e7edec.md',
      '/public/assets/%61istudio/bois-io-1796862554718_06380815.png',
      '/public/assets/%41istudio/bois_telemetria_20261213_1212_b9e7edec.md',
      '/public/assets/./aistudio/bois-io-1796862554718_06380815.png',
      '/public/assets//aistudio/bois_telemetria_20261213_1212_b9e7edec.md',
      '/public/assets/music/../aistudio/bois-io-1796862554718_06380815.png',
      '/public/assets/%2561istudio/bois-io-1796862554718_06380815.png',
      '/public/assets/aistudio/bois_telemetria_20261213_1212_b9e7edec.%6dd',
      '/public/assets/music/..%2f..%2fserver.js',
      '/public/assets/notas.md',
      '/public/assets/notas.%6dd',
    ]) {
      const res = await httpGet(server, blockedPath);
      assert.equal(res.status, 404, `${blockedPath} must be blocked with 404`);
    }

    const malformed = await httpGet(server, '/public/assets/%ZZ');
    assert.equal(malformed.status, 400, 'malformed percent-encoding must return 400');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('index.html has description/OG meta tags, no unreachable #historyModal, and clean player footer via menu-scene.js', () => {
  const html = read('index.html');
  assert.match(html, /<meta name="description" content="BOIS\.IO/);
  assert.match(html, /<meta property="og:title" content="BOIS\.IO/);
  assert.match(html, /<meta property="og:description" content=/);
  assert.equal(/id="historyModal"/.test(html), false, 'dead #historyModal should be removed');

  const modalsJs = read('js/ui/menu-modals.js');
  assert.equal(/menuHistory/.test(modalsJs), false, 'dead #menuHistory listener should be removed');

  const menuVerListeners = [];
  const menuVer = {
    id: 'menuVer',
    textContent: 'v191 · BOIS Telemetry y modo desarrollador',
    style: {},
    dataset: {},
    addEventListener(ev, fn) { if (ev === 'click') menuVerListeners.push(fn); },
  };
  const makeEl = (id = '') => ({
    id, textContent: '', hidden: false, disabled: false, className: '', dataset: {}, style: {},
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    setAttribute() {}, appendChild() {}, addEventListener() {}, querySelectorAll() { return []; }, click() {},
  });
  const els = new Map([
    ['ov', makeEl('ov')],
    ['menuVer', menuVer],
    ['go', makeEl('go')],
  ]);
  const devStore = new Map();
  let reloaded = 0;
  const ctx = {
    localStorage: {
      getItem: (k) => (devStore.has(k) ? devStore.get(k) : null),
      setItem: (k, v) => devStore.set(k, String(v)),
      removeItem: (k) => devStore.delete(k),
    },
    document: {
      hidden: false, activeElement: null, body: makeEl('body'),
      getElementById: (id) => els.get(id) || null,
      createElement: () => makeEl(), addEventListener() {},
    },
    window: null,
    BOIS_DEV: false,
    BOIS_VERSION: 'v191',
    location: { search: '', reload() { reloaded++; } },
    setTimeout(fn, ms) { if (ms < 1000) fn(); return 1; },
    clearTimeout() {},
    addEventListener() {},
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('js/ui/menu-scene.js'), ctx, { filename: 'menu-scene.js' });
  assert.equal(menuVer.textContent, 'v191 · Isla libre');

  ctx.BOIS_DEV = true;
  ctx.__boisSyncMenuMeta();
  assert.equal(menuVer.textContent, 'v191 · BOIS Telemetry y modo desarrollador');

  assert.equal(menuVerListeners.length, 1);
  // 4 clicks should not activate dev mode
  for (let i = 0; i < 4; i++) menuVerListeners[0]();
  assert.equal(devStore.get('bois_dev'), undefined);
  // 5th click activates dev mode and reloads
  menuVerListeners[0]();
  assert.equal(devStore.get('bois_dev'), '1');
  assert.equal(reloaded, 1);
  // Another 5 clicks disables dev mode
  for (let i = 0; i < 5; i++) menuVerListeners[0]();
  assert.equal(devStore.get('bois_dev'), undefined);
  assert.equal(reloaded, 2);
});

test('24-camera-album.js rejects non-raster/script photo URIs from localStorage', () => {
  const mixedPhotos = JSON.stringify([
    null,
    { id: 'bad_js', img: 'javascript:alert(1)', place: 'XSSJS' },
    { id: 'bad_svg', img: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', place: 'XSSSVG' },
    { id: 'good_jpg', img: 'data:image/jpeg;base64,/9j/4AAQ', place: 'El lago', date: 'hoy', ts: 123, note: 'luz' },
  ]);

  const makeEl = (id = '') => ({
    id, innerHTML: '', textContent: '', value: '', disabled: false, style: {}, dataset: {},
    classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
    setAttribute() {}, appendChild() {}, addEventListener() {}, remove() {},
    querySelector: () => makeEl(), querySelectorAll: () => [], closest: () => null,
  });
  const makeStorage = () => {
    const m = new Map([['bois_user_photos', mixedPhotos]]);
    return {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, String(v)),
      removeItem: (k) => m.delete(k),
    };
  };
  const makeSandbox = () => {
    const byId = new Map();
    const registerEl = (el) => {
      if (el && el.id) byId.set(el.id, el);
      return el;
    };
    const sb = {
      localStorage: makeStorage(),
      document: {
        head: { appendChild: registerEl },
        body: { appendChild: registerEl, classList: { toggle() {}, add() {}, remove() {} } },
        createElement: () => makeEl(),
        getElementById: (id) => byId.get(id) || makeEl(id),
        addEventListener() {},
      },
      window: null,
      setTimeout: () => 0,
      clearTimeout() {},
      setInterval: () => 0,
      clearInterval() {},
      addEventListener() {},
      console,
      Math, Array, Object, Number, String, JSON, Date, RegExp,
    };
    sb.window = sb;
    return sb;
  };

  const camSb = makeSandbox();
  vm.createContext(camSb);
  vm.runInContext(read('js/24-camera-album.js'), camSb, { filename: '24-camera-album.js' });
  assert.equal(camSb.__boisUserPhotoCount(), 1, '24-camera-album.js must retain only the safe raster JPEG photo');
});
