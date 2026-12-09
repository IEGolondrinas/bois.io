/* BOIS.IO · 21a-frame-scheduler.js — Planificación del bucle de renderizado. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root && typeof root === 'object') {
    root.BOIS_FRAME_SCHEDULER = api;
    if (root.window && typeof root.window === 'object') root.window.BOIS_FRAME_SCHEDULER = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function create(env) {
    const e=env||{}, raf=e.requestAnimationFrame||((cb)=>requestAnimationFrame(cb)),
      caf=e.cancelAnimationFrame||((id)=>cancelAnimationFrame(id)),
      setTimer=e.setTimeout||((cb,ms)=>setTimeout(cb,ms)),
      clearTimer=e.clearTimeout||((id)=>clearTimeout(id)),
      now=e.now||(()=>performance.now()), stopped=e.isStopped||(()=>false),
      softwareGl=e.isSoftwareGl||(()=>false), getContext=e.getContext||(()=>null);
    let rafId=0,timerId=0,pendingSync=null;

    function clearPendingTimer(){
      if(timerId){clearTimer(timerId);timerId=0}
    }
    function releasePendingSync(){
      const pending=pendingSync;
      pendingSync=null;
      if(pending&&pending.gl&&pending.sync){
        try{pending.gl.deleteSync(pending.sync)}catch(_){}
      }
    }
    function cancel(){
      if(rafId){caf(rafId);rafId=0}
      clearPendingTimer();
      releasePendingSync();
    }
    function afterDraw(cb){
      const gl=getContext();
      if(!gl||typeof gl.fenceSync!=='function'){timerId=setTimer(cb,80);return}
      let sync=null;
      try{sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}catch(_){}
      if(!sync){timerId=setTimer(cb,80);return}
      pendingSync={gl,sync};
      try{gl.flush()}catch(_){releasePendingSync();timerId=setTimer(cb,80);return}
      const t0=now();
      const poll=()=>{
        timerId=0;
        if(stopped()){releasePendingSync();return}
        let status=0;
        try{status=gl.clientWaitSync(sync,0,0)}catch(_){status=gl.WAIT_FAILED}
        if(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED||status===gl.WAIT_FAILED||now()-t0>2500){
          releasePendingSync();
          timerId=setTimer(cb,80);
        }else timerId=setTimer(poll,5);
      };
      timerId=setTimer(poll,5);
    }
    function schedule(cb,didDraw,idle){
      cancel();
      if(stopped())return;
      if(idle){if(didDraw&&softwareGl()){afterDraw(cb);return}timerId=setTimer(cb,150);return}
      if(didDraw&&softwareGl()){afterDraw(cb);return}
      rafId=raf(cb);
    }
    function request(cb){
      if(stopped())return;
      clearPendingTimer();
      releasePendingSync();
      if(!rafId)rafId=raf(cb);
    }
    function started(){rafId=0;timerId=0}
    return {cancel,schedule,request,started};
  }
  return {create};
});
