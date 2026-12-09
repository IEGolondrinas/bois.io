import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadMenuScene(isDev = false) {
  const src = read('js/ui/menu-scene.js');
  const makeEl = (id = '') => ({
    id,
    textContent: '',
    hidden: false,
    disabled: false,
    className: '',
    dataset: {},
    style: {},
    children: [],
    appendChild(c) { this.children.push(c); return c; },
    addEventListener() {},
    querySelectorAll() { return []; },
    click() {},
  });
  const els = new Map([
    ['ov', makeEl('ov')],
    ['menuScene', makeEl('menuScene')],
    ['menuVer', makeEl('menuVer')],
    ['menuMotto', makeEl('menuMotto')],
    ['go', makeEl('go')],
  ]);
  const ctx = {
    BOIS_DEV: isDev,
    BOIS_VERSION: 'v191',
    localStorage: { getItem: () => null },
    document: {
      hidden: false,
      activeElement: null,
      body: makeEl('body'),
      getElementById: (id) => els.get(id) || null,
      createElement: () => makeEl(),
      addEventListener() {},
    },
    window: null,
    location: { search: '' },
    addEventListener() {},
    requestAnimationFrame: () => 0,
    matchMedia: () => ({ matches: false }),
  };
  ctx.window = ctx;
  ctx.window.addEventListener = () => {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: 'menu-scene.js' });
  return { ctx, els };
}

test('Menu version sync reflects player vs dev labels cleanly', () => {
  const { els } = loadMenuScene(false);
  assert.equal(els.get('menuVer').textContent, 'v191 · Isla libre');

  const dev = loadMenuScene(true);
  assert.equal(dev.els.get('menuVer').textContent, 'v191 · BOIS Telemetry y modo desarrollador');
});

test('Menu markup and CSS provide direct open-world entry and remove story controls', () => {
  const html = read('index.html');
  assert.match(html, /<button id="go" class="mPrimary" data-start="true"[^>]*>[^<]+<\/button>/);
  assert.match(read('js/37-boot.js'), /Explorar la isla/);
  assert.match(html, /class="mUtilRow"[\s\S]*id="menuExit" class="mExitLink"/);
  for (const removed of ['menuProgressBadge', 'menuFreeRoam', 'resetProgress', 'Lo que nunca dije']) {
    assert.equal(html.includes(removed), false, `index.html should not contain story element: ${removed}`);
  }

  const css = read('css/main.css');
  assert.match(css, /\.mNav button\.mLink\s*\{[\s\S]*background:\s*transparent;/);

  assert.match(html, /<img id="menuScene" src="public\/assets\/menu-bg\.jpg"/);
  assert.equal(/<svg id="menuScene"/.test(html), false, 'SVG menuScene should be replaced by 2D key-art image');
  assert.equal(fs.existsSync(path.join(ROOT, 'public/assets/menu-bg.jpg')), true, '2D menu background asset must exist');
});
