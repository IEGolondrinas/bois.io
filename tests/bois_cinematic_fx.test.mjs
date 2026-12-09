import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const FX = require(path.join(ROOT, 'js', '15c-cinematic-fx.js'));
const FRAME = require(path.join(ROOT, 'js', '15-render-frame.js'));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('VHS overlay, F6 toggle, and VHS CSS are completely removed and replaced by filmGrainFx', () => {
  const html = read('index.html');
  const css = read('css/main.css');
  const boot = read('js/37-boot.js');
  const loop = read('js/21-main-loop-config.js');

  assert.equal(/vhsFx|vhsNoise|vhsOsd|vhsMode/i.test(html), false);
  assert.equal(/#vhsFx|vhs-active|vhsJitter|vhsBlink|vhsNoise/.test(css), false);
  assert.equal(/BOIS_VHS_ON|vhs-active|F6/.test(boot), false);
  assert.equal(/BOIS_VHS_ON|vhs-active|__boisLastVhsState/.test(loop), false);

  assert.ok(html.includes('id="filmGrainFx"'));
  assert.ok(html.includes('id="menuGrain"'));
  assert.ok(html.includes('id="menuMotionBlur"'));
  assert.match(html, /js\/15b-cinematic-dof\.js[\s\S]*js\/15c-cinematic-fx\.js/);
  assert.match(css, /#filmGrainFx\s*\{/);
  assert.match(css, /body\.film-grain-active\s+#filmGrainFx\s*\{/);
});

test('BOIS_FX motion factor detects movement/rotation, keeps deadzone crisp, and rejects camera cuts', () => {
  const q0 = { x: 0, y: 0, z: 0, w: 1 };
  const p0 = { x: 0, y: 1.7, z: 0 };

  // Stationary camera -> 0 motion factor (native MSAA preserved)
  const still = FX.computeMotionFactor(p0, { x: 0.01, y: 1.7, z: 0 }, q0, q0, 0.016);
  assert.equal(still.isCut, false);
  assert.equal(still.factor, 0);

  // Fast lateral movement / sprinting / driving -> positive motion factor
  const fastMove = FX.computeMotionFactor(p0, { x: 0.35, y: 1.7, z: 0 }, q0, q0, 0.016);
  assert.equal(fastMove.isCut, false);
  assert.ok(fastMove.factor > 0.4);

  // Fast camera turn -> high motion factor
  const qTurn = { x: 0, y: Math.sin(0.03), z: 0, w: Math.cos(0.03) };
  const turn = FX.computeMotionFactor(p0, p0, q0, qTurn, 0.016);
  assert.equal(turn.isCut, false);
  assert.ok(turn.factor > 0.7);

  // Teleport or camera cut -> rejected cleanly
  const cut = FX.computeMotionFactor(p0, { x: 45, y: 1.7, z: -20 }, q0, q0, 0.016);
  assert.equal(cut.isCut, true);
  assert.equal(cut.factor, 0);
});

test('BOIS_FX shouldUseMotionBlurPass respects quality, photo capture, blackout, and slider setting', () => {
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0.35, qi: 2 }), true);
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0, qi: 2 }), false);
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0.5, qi: 0 }), false);
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0.5, qi: 2, takingPhoto: true }), false);
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0.5, qi: 2, filmStage: 'blackout' }), false);
  assert.equal(FX.shouldUseMotionBlurPass({ enabled: true, setting: 0.5, qi: 2, softwareGl: true }), false);
});

test('BOIS_RENDER_FRAME routes to fx when DoF is inactive and syncs history when DoF renders', () => {
  const calls = [];
  const renderer = { toneMappingExposure: 1, render: (s, c) => calls.push(['render', s, c]) };
  const scene = { id: 'world' };
  const camera = { id: 'cam' };

  let fxRendered = 0;
  let fxSynced = 0;
  FRAME.draw({
    scene,
    renderer,
    camera,
    dof: { render: () => false },
    fx: { render: () => { fxRendered++; return true; }, syncHistory: () => { fxSynced++; } }
  });
  assert.equal(fxRendered, 1);
  assert.equal(fxSynced, 0);
  assert.equal(calls.length, 0);

  FRAME.draw({
    scene,
    renderer,
    camera,
    dof: { render: () => true },
    fx: { render: () => { fxRendered++; return true; }, syncHistory: () => { fxSynced++; } }
  });
  assert.equal(fxRendered, 1);
  assert.equal(fxSynced, 1);
});

test('Settings modal, persistence, and backup validator handle grain (fg) and motionBlur (mb)', () => {
  const loop = read('js/21-main-loop-config.js');
  assert.match(loop, /fg:BOIS_OPT\.grain,mb:BOIS_OPT\.motionBlur/);
  assert.match(loop, /BOIS_OPT\.grain=c\.fg/);
  assert.match(loop, /BOIS_OPT\.motionBlur=c\.mb/);

  const sb = { window: {}, document: { getElementById: () => null } };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(read('js/ui/backup.js'), sb);
  const clean = sb.window.__bkClean;
  const baseStory = JSON.stringify({ flags: {} });

  const ok = clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, fg: 0.4, mb: 0.65 }) });
  assert.ok(ok.bois_cfg);

  const badFg = clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, fg: 1.5 }) });
  assert.equal(badFg.bois_cfg, undefined);

  const badMb = clean({ bois_story: baseStory, bois_cfg: JSON.stringify({ q: 2, mb: 'high' }) });
  assert.equal(badMb.bois_cfg, undefined);
});
