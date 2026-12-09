import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const DOF = require(path.join(ROOT, 'js', '15b-cinematic-dof.js'));

function httpGet(server, urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request({
      host: '127.0.0.1',
      port: addr.port,
      path: urlPath,
      method: 'GET',
      headers: Object.assign({ 'Accept-Encoding': 'identity' }, headers),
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

test('shouldUseDofPass and computeDofRenderScale gate offscreen DoF on low quality and software GL', () => {
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 0, softwareGl: false }), false);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 2, softwareGl: true }), false);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 0, softwareGl: true, forceDof: true }), true);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 1, softwareGl: false }), true);
  assert.equal(DOF.shouldUseDofPass({ cinOn: true, qi: 2, softwareGl: false }), true);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 2, hidden: true }), false);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 2, guideOpen: true }), false);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, qi: 2, wakeLock: true }), false);

  assert.equal(DOF.computeDofRenderScale({ filmOn: true, qi: 0 }), 0);
  assert.equal(DOF.computeDofRenderScale({ filmOn: true, qi: 1 }), 0.78);
  assert.equal(DOF.computeDofRenderScale({ filmOn: true, qi: 2 }), 1.0);
  assert.equal(DOF.computeDofRenderScale({ filmOn: true, qi: 3 }), 1.0);

  // When bypassed via update(..., ctxOpt), amount resets cleanly to 0 without allocating RT
  DOF.update(null, 0.016, { enabled: true, filmOn: true, qi: 0, softwareGl: true });
  const st = DOF.getState();
  assert.equal(st.active, false);
  assert.equal(st.amount, 0);
  assert.equal(st.hasRenderTarget, false);
});

test('server.js serves 304 Not Modified on matching ETag and caches static assets', async () => {
  const { app } = require(path.join(ROOT, 'server.js'));
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const htmlRes = await httpGet(server, '/');
    assert.equal(htmlRes.status, 200);
    assert.ok(htmlRes.headers.etag, 'HTML response should include an ETag');
    const html304 = await httpGet(server, '/', { 'If-None-Match': htmlRes.headers.etag });
    assert.equal(html304.status, 304);

    const jsRes = await httpGet(server, '/bois-game.js');
    assert.equal(jsRes.status, 200);
    assert.ok(jsRes.headers.etag);
    assert.match(jsRes.headers['cache-control'], /no-cache/);

    const js304 = await httpGet(server, '/bois-game.js', { 'If-None-Match': `W/${jsRes.headers.etag}` });
    assert.equal(js304.status, 304);

    const jsMiss = await httpGet(server, '/bois-game.js', { 'If-None-Match': '"stale-etag"' });
    assert.equal(jsMiss.status, 200);

    const vendorRes = await httpGet(server, '/vendor/three.min.js');
    assert.equal(vendorRes.status, 200);
    assert.match(vendorRes.headers['cache-control'], /max-age=86400/);

    const bgRes = await httpGet(server, '/public/assets/menu-bg.jpg');
    assert.equal(bgRes.status, 200);
    assert.match(bgRes.headers['cache-control'], /max-age=86400/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('render loop, vegetation, and quality implement audit optimizations cleanly', () => {
  const qualitySrc = read('js/17-quality.js');
  assert.match(qualitySrc, /Math\.min\(q\.dpr,\.85\)/);
  assert.match(qualitySrc, /if\(on\)R\.shadowMap\.needsUpdate=true/);

  const loopSrc = read('js/21-main-loop-config.js');
  assert.match(loopSrc, /__lastSunQx/);
  assert.equal(/qx\+','\+qy\+','\+qz/.test(loopSrc), false, 'per-frame sun string allocation should be removed');
  assert.match(loopSrc, /if\(!R\.shadowMap\.enabled\)\{PERF\.shadow=0;\}/);

  const vegSrc = read('js/06-vegetation.js');
  assert.match(vegSrc, /im\.boundingSphere\s*=\s*sph/);
  assert.match(loopSrc, /FR\.intersectsSphere\(c\.s\)\s*&&\s*d2\s*<\s*tdLim/);
});
