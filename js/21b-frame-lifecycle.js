/* BOIS.IO · 21b-frame-lifecycle.js — Estado visual del documento durante el bucle. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && typeof root === 'object') {
    root.BOIS_FRAME_LIFECYCLE = api;
    if (root.window && typeof root.window === 'object') root.window.BOIS_FRAME_LIFECYCLE = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function create(env) {
    const e=env||{};
    let lastState='';
    function sync(){
      const doc=typeof e.getDocument==='function'?e.getDocument():null;
      if(!doc||!doc.body||!doc.body.dataset)return;
      let state='menu';
      if(e.isGuideOverlayOpen&&e.isGuideOverlayOpen())state='overlay';
      else if(e.isPlaying&&e.isPlaying()){
        if(e.isPoolrooms&&e.isPoolrooms())state='poolrooms';
        else if(e.isDriving&&e.isDriving())state='driving';
        else state='playing';
      }
      if(state!==lastState){lastState=state;doc.body.dataset.state=state}
    }
    return {sync};
  }
  return {create};
});
