import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const DOF = require(path.join(ROOT, 'js', '15b-cinematic-dof.js'));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('linearizeDepth converts normalized depth buffer values accurately across near/far range', () => {
  assert.ok(Math.abs(DOF.linearizeDepth(0, 0.1, 2600) - 0.1) < 1e-6);
  assert.equal(DOF.linearizeDepth(1, 0.1, 2600), 2600);
  // NDC z = 0 -> depthSample = 0.5 -> d = 2*n*f/(f+n) ~ 0.19999
  const mid = DOF.linearizeDepth(0.5, 0.1, 2600);
  assert.ok(mid > 0.19 && mid < 0.21);
});

test('computeCircleOfConfusion keeps character focal zone razor-sharp and blurs near/far smoothly', () => {
  // Strictly sharp on character at focusDist = 3.2m (range = 1.2m)
  assert.equal(DOF.computeCircleOfConfusion(3.2, 3.2, 1.2, 0.85), 0);
  assert.equal(DOF.computeCircleOfConfusion(4.1, 3.2, 1.2, 0.85), 0);
  assert.equal(DOF.computeCircleOfConfusion(2.6, 3.2, 1.2, 0.85), 0);

  // Near foreground produces negative CoC
  const nearCoc = DOF.computeCircleOfConfusion(0.7, 3.2, 1.2, 0.85);
  assert.ok(nearCoc < -0.15 && nearCoc >= -0.85);

  // Far background (trees/horizon) produces positive CoC growing monotonically
  const midBg = DOF.computeCircleOfConfusion(12.0, 3.2, 1.2, 0.85);
  const farBg = DOF.computeCircleOfConfusion(85.0, 3.2, 1.2, 0.85);
  assert.ok(midBg > 0.15 && farBg > midBg && farBg <= 0.85);

  // Zero strength -> zero blur everywhere
  assert.equal(DOF.computeCircleOfConfusion(85.0, 3.2, 1.2, 0), 0);
});

test('resolveDofTarget activates in dialogue/cinematics, focuses on hero character, and deactivates in free roam', () => {
  // 1) Normal free-roam exploration -> inactive
  const roam = DOF.resolveDofTarget({
    cinOn: false,
    filmOn: false,
    camPos: { x: 0, y: 1.7, z: 0 }
  });
  assert.equal(roam.eligible, false);

  // 2) Dialogue with explicit camTarget (e.g. talking to Katherin on her bench 2.4m away)
  const cinWithTarget = DOF.resolveDofTarget({
    cinOn: true,
    filmOn: false,
    camPos: { x: 0, y: 1.7, z: 2.4 },
    cinTarget: { x: 0, y: 1.35, z: 0 }
  });
  assert.equal(cinWithTarget.eligible, true);
  assert.equal(cinWithTarget.source, 'cin_target');
  assert.ok(Math.abs(cinWithTarget.focusDist - Math.hypot(2.4, 0.35)) < 0.01);
  assert.ok(cinWithTarget.strength >= 0.8);

  // 3) Dialogue without camTarget auto-focuses Katherin in front of camera
  const cinAutoKat = DOF.resolveDofTarget({
    cinOn: true,
    filmOn: false,
    camPos: { x: 0, y: 1.7, z: 4.0 },
    camForward: { x: 0, y: 0, z: -1 },
    katherinVisible: true,
    katherinPos: { x: 0.2, y: 1.4, z: 0 }
  });
  assert.equal(cinAutoKat.eligible, true);
  assert.equal(cinAutoKat.source, 'dialogue_katherin');
  assert.ok(cinAutoKat.focusDist > 3.5 && cinAutoKat.focusDist < 4.5);

  // 4) Film close-up portrait vs wide horizon vista
  const filmClose = DOF.resolveDofTarget({
    filmOn: true,
    filmShotId: 'park_katherin_close',
    camPos: { x: 0, y: 1.4, z: 1.8 },
    katherinVisible: true,
    katherinPos: { x: 0, y: 1.3, z: 0 }
  });
  assert.equal(filmClose.eligible, true);
  assert.equal(filmClose.source, 'film_katherin');
  assert.ok(filmClose.strength >= 0.85);

  const filmWide = DOF.resolveDofTarget({
    filmOn: true,
    filmShotId: 'park_lake_wide',
    camPos: { x: 0, y: 5, z: 0 },
    filmLook: { x: 0, y: 2, z: -50 }
  });
  assert.equal(filmWide.eligible, true);
  assert.ok(filmWide.strength < filmClose.strength, 'Wide vistas must soften DoF strength compared to portrait shots');

  // 5) Disabled during wake-up eye animation
  const wake = DOF.resolveDofTarget({
    cinOn: true,
    wakeLock: true,
    camPos: { x: 0, y: 1.7, z: 0 }
  });
  assert.equal(wake.eligible, false);
});

test('stepDofState damps rack-focus distance and blend amount smoothly without snapping', () => {
  let st = { amount: 0, focusDist: 5, focusRange: 1.8, strength: 0.78 };
  const targetIn = { eligible: true, focusDist: 2.2, focusRange: 0.9, strength: 0.88, source: 'cin_target' };

  st = DOF.stepDofState(st, targetIn, 0.05);
  assert.ok(st.amount > 0.15 && st.amount < 0.35);
  assert.ok(Math.abs(st.focusDist - 2.2) < 0.01, 'Initial engage snaps focal distance cleanly before fade-in');

  // Advance ~0.9s to reach full focus
  for (let i = 0; i < 20; i++) st = DOF.stepDofState(st, targetIn, 0.05);
  assert.ok(st.amount > 0.96);

  // Pull focus to another subject smoothly (rack focus)
  const targetFar = { eligible: true, focusDist: 9.0, focusRange: 3.0, strength: 0.75, source: 'film_look' };
  const midPull = DOF.stepDofState(st, targetFar, 0.05);
  assert.ok(midPull.focusDist > 2.2 && midPull.focusDist < 9.0, 'Focus pull must interpolate smoothly');

  // Exit dialogue fades amount cleanly back down to 0
  let exitSt = st;
  for (let i = 0; i < 30; i++) exitSt = DOF.stepDofState(exitSt, { eligible: false, source: 'none' }, 0.05);
  assert.equal(exitSt.amount, 0);
});

test('BOIS_DOF is wired cleanly into index.html, drawWorld, and resize', () => {
  const html = read('index.html');
  assert.match(html, /js\/15-render-frame\.js[\s\S]*js\/15b-cinematic-dof\.js/);

  const rf = read('js/15-render-frame.js');
  assert.match(rf, /window\.BOIS_DOF\s*&&\s*window\.BOIS_DOF\.render/);

  const pi = read('js/11-player-input.js');
  assert.match(pi, /BOIS_DOF\?\.resize\?\./);
});

test('BOIS_DOF skips blackout/ended film frames and exposes warmup()', () => {
  assert.equal(typeof DOF.warmup, 'function');
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, filmStage: 'salon', filmEnded: false, qi: 2 }), true);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, filmStage: 'blackout', filmEnded: false, qi: 2 }), false);
  assert.equal(DOF.shouldUseDofPass({ filmOn: true, filmStage: 'salon', filmEnded: true, qi: 2 }), false);
  assert.equal(DOF.resolveDofTarget({ filmOn: true, filmStage: 'blackout', camPos: { x: 0, y: 1, z: 0 } }).eligible, false);
});

test('BOIS_DOF calibrates Prologue wide shoreline vs water reflection vs seated epigraph', () => {
  const wide = DOF.resolveDofTarget({
    filmOn: true,
    filmStage: 'lago',
    filmShotId: 'lago_orilla_amplio',
    camPos: { x: -8, y: 2, z: -4 },
    dofTargetOverride: { x: -2, y: 1.5, z: 0 }
  });
  const water = DOF.resolveDofTarget({
    filmOn: true,
    filmStage: 'lago',
    filmShotId: 'lago_reflejo_cielo',
    camPos: { x: 0, y: 1.4, z: 2.2 },
    dofTargetOverride: { x: 0.15, y: 0, z: 10 }
  });
  const epi = DOF.resolveDofTarget({
    filmOn: true,
    filmStage: 'lago',
    filmShotId: 'lago_sentado_epigrafe',
    camPos: { x: -2, y: 1.2, z: -2.5 },
    dofTargetOverride: { x: 0, y: 1.05, z: 0 }
  });
  assert.ok(wide.strength <= 0.35, 'Wide lake vista should keep gentle DoF');
  assert.ok(water.strength > wide.strength && water.strength <= 0.55);
  assert.ok(epi.strength > water.strength && epi.strength <= 0.78);
});
