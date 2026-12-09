import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function makeMatrix(x, y, z, sx, sy) {
  return [
    sx, 0, 0, 0,
    0, sy, 0, 0,
    0, 0, sx, 0,
    x, y, z, 1
  ];
}

function loadCollisionWithTrees(chunks) {
  const src = read('js/05-collision.js');
  const ctx = {
    Math,
    Map,
    Set,
    Array,
    Number,
    Float32Array,
    solid: [],
    pos: new Float32Array(0),
    hAt: () => 10,
    AB: [],
    AP: {},
    treeChunks: chunks
  };
  vm.runInNewContext(
    src + ';this.blocked=blocked;this.minColD2=minColD2;this.syncTreeCols=syncTreeCols;this.addTreeCol=addTreeCol;this.colTrunkSlide=colTrunkSlide;this.TRUNK_COLS=TRUNK_COLS;',
    ctx
  );
  ctx.syncTreeCols();
  return ctx;
}

test('tree trunk colliders block player and car, ignore zeroed/compacted trees, and preserve extras', () => {
  const matActive = makeMatrix(20, 9.8, 30, 1.2, 1.3);
  const matZeroed = makeMatrix(40, 9.8, 30, 0, 0);
  const matCompactedOut = makeMatrix(60, 9.8, 30, 1.2, 1.3);
  const chunks = [
    {
      sp: 1, // roble (r=0.33, h=2.7) -> r = 0.396, y0 = 9.5, y1 = 13.31
      m: {
        count: 2,
        geometry: { userData: { __treeSp: 1 } },
        instanceMatrix: {
          array: new Float32Array([...matActive, ...matZeroed, ...matCompactedOut])
        }
      }
    }
  ];

  const ctx = loadCollisionWithTrees(chunks);
  assert.equal(ctx.TRUNK_COLS.length, 1, 'only active non-zeroed instances within im.count are indexed');

  // Player standing & crouching right at trunk bark (dx = 0.45 < 0.396 + 0.30)
  assert.equal(ctx.blocked(20.45, 10.0, 30.0, false), true, 'standing player blocked by oak trunk');
  assert.equal(ctx.blocked(20.45, 10.0, 30.0, true), true, 'crouching player blocked by oak trunk');
  // Car footprint check at yRef + 0.55
  assert.equal(ctx.blocked(20.45, 10.55, 30.0, false), true, 'car blocked by oak trunk');
  // Clear outside trunk + player radius (dx = 0.78 > 0.696)
  assert.equal(ctx.blocked(20.78, 10.0, 30.0, false), false, 'space outside trunk bark is passable');
  // Above trunk top
  assert.equal(ctx.blocked(20.0, 14.0, 30.0, false), false, 'space well above trunk top is passable');

  // Zero-scaled (Chapter 4 school) and compacted-out (park benches) trees do NOT block
  assert.equal(ctx.blocked(40.0, 10.0, 30.0, false), false, 'zero-scaled tree does not create ghost collider');
  assert.equal(ctx.blocked(60.0, 10.0, 30.0, false), false, 'compacted-out tree does not create ghost collider');

  // Extra trunk (Katherin sakura) survives syncTreeCols
  ctx.addTreeCol(-12, 18, 0.30, 9.5, 12.2, 'katherin_sakura');
  assert.equal(ctx.blocked(-12.2, 10.0, 18.0, false), true, 'extra sakura trunk blocks player');
  ctx.syncTreeCols();
  assert.equal(ctx.blocked(-12.2, 10.0, 18.0, false), true, 'extra sakura trunk survives syncTreeCols');
});

test('minColD2 unsticks outward, colTrunkSlide glides around curve, and cell boundaries hold', () => {
  // Place a pine trunk right across an 8m spatial cell boundary (x = 8.05)
  const chunks = [
    {
      sp: 0, // pino (r=0.27, h=3.6)
      m: {
        count: 1,
        geometry: { userData: { __treeSp: 0 } },
        instanceMatrix: {
          array: new Float32Array(makeMatrix(8.05, 9.8, 8.05, 1.0, 1.0))
        }
      }
    }
  ];
  const ctx = loadCollisionWithTrees(chunks);

  // Check from neighboring cell (7.95, 7.95)
  assert.equal(ctx.blocked(7.95, 10.0, 7.95, false), true, 'cell boundary trunk blocks across CS=8 cell seam');

  // Overlapping inside trunk: minColD2 must strictly increase moving outward
  assert.ok(
    ctx.minColD2(7.90, 10.0, 7.90, false) > ctx.minColD2(8.00, 10.0, 8.00, false),
    'moving outward from trunk center increases minColD2'
  );

  // Diagonal approach against trunk produces smooth tangent slide
  const startX = 8.05 - 0.42;
  const startZ = 8.05 - 0.40;
  const sl = ctx.colTrunkSlide(startX, 10.0, startZ, 0.08, 0.04, false);
  assert.ok(Array.isArray(sl) && sl.length === 2, 'diagonal hit produces tangent slide vector');
  assert.equal(ctx.blocked(startX + sl[0], 10.0, startZ + sl[1], false), false, 'tangent slide step lands unblocked');
});

test('vegetation, park, car, and main loop wire up trunk collision', () => {
  assert.match(read('js/06-vegetation.js'), /syncTreeCols/);
  assert.match(read('js/13-park-fireflies-rainbow.js'), /syncTreeCols/);
  assert.match(read('js/13-park-fireflies-rainbow.js'), /addTreeCol\([^)]*park_sakura/);
  assert.match(read('js/21-main-loop-config.js'), /colTrunkSlide/);
  assert.match(read('js/28-car-radio.js'), /\[\s*-1\.08,\s*-1\.20\s*\]/);
});
