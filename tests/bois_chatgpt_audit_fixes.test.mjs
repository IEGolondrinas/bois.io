import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('README.md and index.html controls documentation accurately reflect open-world controls without stale Q shortcut', () => {
  const readme = read('README.md');
  assert.equal(/\bQ\s+calidad\s+gr[aá]fica/i.test(readme), false, 'README must not claim Q sets graphics quality');
  for (const key of ['`H`', '`O`', '`N`', '`U`', 'Configuración', 'grano cinematográfico', 'desenfoque de movimiento', 'Mundo libre', 'verify.py', 'node --test']) {
    assert.ok(readme.includes(key), `README missing accurate documentation for ${key}`);
  }

  const html = read('index.html');
  assert.match(html, /<h3>Exploración a pie<\/h3>/);
  assert.equal(/<span class="ctrlKey">Q<\/span>/i.test(html), false, 'controlsPanel must not advertise nonexistent Q shortcut');
});

test('index.html script order has zero true top-level global declaration collisions and valid dependencies', () => {
  const html = read('index.html');
  const srcs = [...html.matchAll(/<script\s+src="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((s) => s !== 'vendor/three.min.js');

  assert.ok(srcs.length >= 35);
  const idxOf = (name) => srcs.indexOf(name);
  assert.ok(idxOf('js/01-core-renderer.js') < idxOf('js/21-main-loop-config.js'));
  assert.ok(idxOf('js/ui/menu-scene.js') < idxOf('js/37-boot.js'));

  const globals = new Map();
  for (const rel of srcs) {
    const code = read(rel);
    let depth = 0;
    let inStr = null;
    let esc = false;
    let inLineCmt = false;
    let inBlkCmt = false;
    let line = 1;
    let lineBuf = '';
    const flush = () => {
      if (depth === 0) {
        const m = /^\s*(const|let|class|function|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)/.exec(lineBuf);
        if (m) {
          const name = m[2];
          if (!globals.has(name)) globals.set(name, []);
          globals.get(name).push(`${rel}:${line}`);
        }
      }
      lineBuf = '';
    };
    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      const nx = code[i + 1];
      if (ch === '\n') {
        inLineCmt = false;
        flush();
        line++;
        continue;
      }
      if (inLineCmt) continue;
      if (inBlkCmt) {
        if (ch === '*' && nx === '/') {
          inBlkCmt = false;
          i++;
        }
        continue;
      }
      if (inStr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '/' && nx === '/') { inLineCmt = true; i++; continue; }
      if (ch === '/' && nx === '*') { inBlkCmt = true; i++; continue; }
      if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') depth = Math.max(0, depth - 1);
      lineBuf += ch;
    }
    flush();
  }

  const dups = [...globals.entries()].filter(([, locs]) => locs.length > 1);
  assert.deepEqual(dups, [], `Duplicate top-level declarations found: ${JSON.stringify(dups)}`);
});

test('Guide map labels and procedural shore reeds/world polish/grass clear Swan Park benches (arSpots)', () => {
  const guide = read('js/26-guide-map.js');
  assert.match(guide, /return'El puente'/);
  assert.match(guide, /return'Graderías'/);

  for (const rel of ['js/33-shore-life.js', 'js/36d-world-polish.js', 'js/14-grass.js']) {
    const src = read(rel);
    assert.match(src, /arSpots/, `${rel} must exclude arSpots park benches`);
  }
});
