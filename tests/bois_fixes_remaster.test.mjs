import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Renderer patches InstancedMesh Frustum culling, weather thins lightning, map draws bridge', () => {
  const core = read('js/01-core-renderer.js');
  assert.match(core, /THREE\.Frustum\.prototype\.intersectsObject/);
  assert.match(core, /object\.isInstancedMesh&&object\.boundingSphere/);

  const wx = read('js/12-weather.js');
  assert.match(wx, /w=\.26\+d\*\.0011/);

  const map = read('js/26-guide-map.js');
  assert.match(map, /Puente sobre el mar|-174\.4/);
  assert.match(map, /-\.98283/);
});

test('Car handles hill climbs and enlarges windshield in rain', () => {
  const car = read('js/28-car-radio.js') + '\n' + read('js/28-car-physics.js');
  assert.match(car, /CAR\.windshield\.scale\.x/);
  assert.match(car, /surface - yRef > 2\.05/);
});

test('Poolrooms removes jellyfish, becomes 7x7 checkpoint labyrinth without underwater dive', () => {
  const fauna = read('js/08-fauna-journal.js');
  assert.equal(/window\.__prInit/.test(fauna), false);
  assert.equal(/Medusa/.test(fauna), false);

  const loop = read('js/21-main-loop-config.js');
  assert.equal(/S\.sw&&S\.y<WL-PR\.D/.test(loop), false);

  const pool = read('js/18-poolrooms.js');
  assert.equal(/__prInit/.test(pool), false);
  assert.match(pool, /const PY=-300,CW=18,N=7/);
  assert.match(pool, /ROOM_TYPE/);
  assert.match(pool, /EDGE_SET/);
  assert.match(pool, /window\.__boisPrSetCheckpoint/);
});
