/* BOIS.IO · 15-render-frame.js — Adaptador de dibujo del frame.
   La política de renderizado vive en BOIS_RENDER_FRAME; drawWorld conserva
   el contrato global que consume el bucle principal clásico. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && typeof root === 'object') root.BOIS_RENDER_FRAME = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Dibuja una escena con las reglas actuales de BOIS.IO.
   * Las dependencias llegan explícitamente para poder probar esta unidad sin
   * inicializar Three.js ni el resto del mundo.
   */
  function draw(ctx) {
    const c = ctx || {};
    const renderer = c.renderer;
    const pool = c.pool;

    if (typeof c.chapterFrame === 'function') c.chapterFrame();

    const renderScene = pool && pool.on && pool.scene ? pool.scene : c.scene;
    if (pool && pool.on) renderer.toneMappingExposure = 1;

    // La exposición especial de película se aplica después del ajuste Poolrooms.
    // Se restaura en finally, incluso si el pase DoF o el render fallan.
    const filmK = (c.film && c.film.on && c.filmExposureK) || 1;
    const exposureBeforeFilm = renderer.toneMappingExposure;
    if (filmK !== 1) renderer.toneMappingExposure = exposureBeforeFilm * filmK;

    try {
      if (c.dof && typeof c.dof.render === 'function' &&
          c.dof.render(renderer, renderScene, c.camera)) {
        if (c.fx && typeof c.fx.syncHistory === 'function') c.fx.syncHistory(c.camera);
        return;
      }
      if (c.fx && typeof c.fx.render === 'function' &&
          c.fx.render(renderer, renderScene, c.camera)) return;
      renderer.render(renderScene, c.camera);
    } finally {
      if (filmK !== 1) renderer.toneMappingExposure = exposureBeforeFilm;
    }
  }

  return { draw };
});

/* Puente temporal: mantiene el nombre global usado por 21-main-loop-config.js. */
function drawWorld() {
  const dof = window.BOIS_DOF && window.BOIS_DOF.render ? window.BOIS_DOF : null;
  const fx = window.BOIS_FX && window.BOIS_FX.render ? window.BOIS_FX : null;
  return window.BOIS_RENDER_FRAME.draw({
    pool: PR,
    scene: scene,
    renderer: R,
    camera: cam,
    dof: dof,
    fx: fx
  });
}
