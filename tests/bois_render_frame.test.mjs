import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const FRAME = require(path.join(ROOT, 'js', '15-render-frame.js'));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function fixture(exposure = 1) {
  const calls = [];
  const renderer = {
    toneMappingExposure: exposure,
    render: (scene, camera) => calls.push(['render', scene, camera])
  };
  return { calls, renderer, scene: { id: 'world' }, camera: { id: 'camera' } };
}

test('render normal usa la escena del mundo y ejecuta primero el frame del capítulo', () => {
  const f = fixture(1.25);
  const order = [];
  FRAME.draw({
    chapterFrame: () => order.push('chapter'),
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera
  });

  assert.deepEqual(order, ['chapter']);
  assert.deepEqual(f.calls, [['render', f.scene, f.camera]]);
  assert.equal(f.renderer.toneMappingExposure, 1.25);
});

test('Poolrooms selecciona su escena y fija la exposición base antes del factor de película', () => {
  const f = fixture(1.8);
  const poolScene = { id: 'poolrooms' };
  FRAME.draw({
    pool: { on: true, scene: poolScene },
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera,
    film: { on: true },
    filmExposureK: 0.72
  });

  assert.deepEqual(f.calls, [['render', poolScene, f.camera]]);
  assert.equal(f.renderer.toneMappingExposure, 1);
});

test('el pase DoF puede resolver el frame sin render normal y restaura la exposición', () => {
  const f = fixture(1.4);
  const dofCalls = [];
  FRAME.draw({
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera,
    film: { on: true },
    filmExposureK: 0.8,
    dof: {
      render: (...args) => {
        dofCalls.push(args);
        return true;
      }
    }
  });

  assert.deepEqual(dofCalls, [[f.renderer, f.scene, f.camera]]);
  assert.deepEqual(f.calls, []);
  assert.equal(f.renderer.toneMappingExposure, 1.4);
});

test('si DoF no dibuja, se ejecuta el render normal y se restaura la exposición', () => {
  const f = fixture(1.6);
  FRAME.draw({
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera,
    film: { on: true },
    filmExposureK: 0.5,
    dof: { render: () => false }
  });

  assert.deepEqual(f.calls, [['render', f.scene, f.camera]]);
  assert.equal(f.renderer.toneMappingExposure, 1.6);
});

test('la exposición se restaura incluso si falla el pase DoF o el render', () => {
  const f = fixture(1.3);
  assert.throws(() => FRAME.draw({
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera,
    film: { on: true },
    filmExposureK: 0.6,
    dof: { render: () => { throw new Error('dof failed'); } }
  }), /dof failed/);
  assert.equal(f.renderer.toneMappingExposure, 1.3);

  f.renderer.render = () => { throw new Error('render failed'); };
  assert.throws(() => FRAME.draw({
    scene: f.scene,
    renderer: f.renderer,
    camera: f.camera,
    film: { on: true },
    filmExposureK: 0.6
  }), /render failed/);
  assert.equal(f.renderer.toneMappingExposure, 1.3);
});

test('drawWorld conserva el contrato global y el orden de carga clásico', () => {
  const html = read('index.html');
  const renderFrame = read('js/15-render-frame.js');
  const mainLoop = read('js/21-main-loop-config.js');

  assert.match(html, /js\/15-render-frame\.js[\s\S]*js\/15b-cinematic-dof\.js/);
  assert.match(renderFrame, /function drawWorld\(\)/);
  assert.match(renderFrame, /window\.BOIS_DOF\s*&&\s*window\.BOIS_DOF\.render/);
  assert.match(renderFrame, /window\.BOIS_RENDER_FRAME\.draw/);
  assert.match(mainLoop, /drawWorld\(\)/);
});
