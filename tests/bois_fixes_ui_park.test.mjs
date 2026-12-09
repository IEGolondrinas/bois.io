import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('Park module clears trees near benches, adds opaque sign backing, and picks lamp lights without sorting allocations', () => {
  const parkSrc = read('js/13-park-fireflies-rainbow.js');
  assert.match(parkSrc, /const rLim=j===0\?8\.5:4\.5/);
  assert.match(parkSrc, /side:THREE\.FrontSide/);
  assert.match(parkSrc, /BoxGeometry\(2\.68,1\.38,\.08\)/);
  assert.match(parkSrc, /_arTopIdx=new Int32Array\(4\),_arTopD2=new Float64Array\(4\)/);
  assert.equal(/\.push\(\{l,d2,i\}\)/.test(parkSrc), false, 'art() must not allocate per-lamp objects every frame');
});

test('Viewfinder hides overlapping prompts, Escape closes viewfinder before menu, and CSS avoids menu/VHS overlap', () => {
  const camSrc = read('js/24-camera-album.js');
  assert.match(camSrc, /body\.cam-finder-active #carPrompt/);
  assert.match(camSrc, /body\.cam-finder-active #carHud/);
  assert.match(camSrc, /camAlbum\.style\.display\s*=\s*'none'/);

  const inputSrc = read('js/11-player-input.js');
  assert.match(inputSrc, /if\(window\.__boisCamFinder&&window\.__boisCamFinder\.on\)\{window\.__boisCamFinderClose\?\.\(\);return;\}/);
  assert.match(inputSrc, /camAlbum\.style\.display==='flex'/);

  const css = read('css/main.css');
  assert.match(css, /\.mNav button\s*\{[\s\S]*?white-space:\s*normal;/);
  assert.match(css, /#filmGrainFx\s*\{[\s\S]*?pointer-events:\s*none;/);
  assert.equal(/#vhsFx|body\.vhs-active/.test(css), false);
});
