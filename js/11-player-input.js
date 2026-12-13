/* BOIS.IO · 11-player-input.js — Jugador S, spawn, teclado/ratón/táctil, resize
   (líneas 1351–1443 de BOIS_IO_v119_Optimizado.html) */
// ---------- player
const S={x:0,y:20,z:0,vy:0,yaw:0,pitch:0,fly:false,on:false,ladder:null,crouch:false};
function spawn(i){const sp=META.spawns[i%META.spawns.length]||[0,0];S.x=sp[0];S.z=sp[1];S.y=ground(S.x,S.z,300)+1.5;S.vy=0;S.sw=false;S.ladder=null;S.crouch=false}
const keys={};const jv={x:0,y:0};let jumpQ=false;
const msgBox=document.createElement('div');msgBox.id='storyPrompt';msgBox.style.cssText='position:fixed;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translate(-50%,8px);z-index:6;max-width:min(90vw,560px);padding:9px 16px;border:1px solid rgba(235,230,215,.18);background:rgba(12,16,20,.82);color:#f1eee6;border-radius:3px;text-align:center;font:13px/1.45 Georgia,serif;letter-spacing:.3px;text-shadow:0 1px 5px #000;opacity:0;pointer-events:none;transition:opacity .35s,transform .35s';document.body.appendChild(msgBox);let msgT=0,msg='';function showMsg(m){msg=m;msgBox.textContent=m;msgT=2.8;msgBox.style.opacity='1';msgBox.style.transform='translate(-50%,0)'}
function start(){
  auInit();if(AU.ctx&&AU.ctx.resume)AU.ctx.resume();
  window.__boisHasStartedGame=true;
  $('ov').style.display='none';
  S.on=true;
  if(!touch)$('c').requestPointerLock?.();
  window.__boisRequestFrame?.();
}
function beginFromMenu(){
  start();
}
const __piKeydown=e=>{
if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
if(e.code==='Escape'&&!e.repeat&&!e.defaultPrevented&&S.on&&!window.__boisGuideOverlayOpen&&!(typeof camAlbum!=='undefined'&&camAlbum&&camAlbum.style.display==='flex')&&!document.pointerLockElement){
  e.preventDefault();
  if(window.__boisCamFinder&&window.__boisCamFinder.on){window.__boisCamFinderClose?.();return;}
  window.__boisCamFinderClose?.();for(const k in keys)keys[k]=0;jumpQ=false;S.on=false;$('go').textContent='Continuar paseo';$('go').disabled=false;$('ov').style.display='flex';return;
}
if(e.code==='KeyF'&&!e.repeat&&S.on&&!window.__boisGuideOverlayOpen&&!(typeof CAR!=='undefined'&&CAR.on)&&!(typeof PR!=='undefined'&&PR.on)){
  const b=window.__boisParkBench||(typeof arSpots!=='undefined'&&arSpots[0])||null;
  if(b&&Math.hypot(S.x-b.x,S.z-b.z)<4.8&&Math.abs(S.y-b.h)<5){
    if(!window.__boisSitting){
      const a=b.a,lx=.58;
      S.x=b.x+Math.cos(a)*lx;S.z=b.z-Math.sin(a)*lx;
      window.__boisSitGroundY=ground(S.x,S.z,S.y);
      S.y=b.h+.60;
      S.yaw=a+Math.PI;S.vy=0;S.fly=false;S.sw=false;S.ladder=null;S.crouch=false;
      window.__boisSitting=true;
      showMsg('Te sientas en la banca frente al lago · F: levantarte');
    }else{
      window.__boisSitting=false;
      S.y=ground(S.x,S.z,window.__boisSitGroundY??S.y);
      delete window.__boisSitGroundY;
      S.vy=0;
      showMsg('Te levantas de la banca');
    }
    e.preventDefault();return;
  }
}
// v117: salir del auto tiene prioridad y no depende del estado S.on / pointer lock.
if(e.code==='KeyE'&&!e.repeat&&typeof CAR!=='undefined'&&CAR.on&&!window.__boisGuideOverlayOpen&&!(typeof camAlbum!=='undefined'&&camAlbum&&camAlbum.style.display==='flex')&&!document.getElementById?.('menuModalLayer')?.classList?.contains?.('open')){
  e.preventDefault();e.stopImmediatePropagation();exitCar();return;
}
if(e.code==='KeyE'&&!e.repeat&&S.on&&!window.__boisGuideOverlayOpen){
  if(interactCar())return;
  if(!S.fly&&!S.sw&&!window.__boisSitting&&!(typeof PR!=='undefined'&&PR.on)&&typeof window.__boisTowerLiftInteract==='function'&&window.__boisTowerLiftInteract()){e.preventDefault();return;}
  if(!S.fly&&!S.sw&&!window.__boisSitting&&!(typeof PR!=='undefined'&&PR.on)&&typeof window.__boisLadderInteract==='function'&&window.__boisLadderInteract())return;
  if(typeof window.__boisLoreInteract==='function'&&window.__boisLoreInteract()){e.preventDefault();return;}
}
if(e.code==='KeyV'&&!e.repeat&&S.on&&!window.__boisGuideOverlayOpen){window.__boisCamFinderClose?.();openCameraGallery();return;}
if(!S.on||window.__boisGuideOverlayOpen)return;keys[e.code==='ShiftRight'?'ShiftLeft':e.code]=1;
 if(e.code==='Space'){jumpQ=true;e.preventDefault()}
 if(!e.repeat){
  const cf=window.__boisCamFinder;
  if(e.code==='KeyP'&&S.on&&!window.__boisGuideOverlayOpen){
   if(e.shiftKey){shot=true;shotDl=true}
   else if(cf&&!cf.on&&typeof window.__boisCamFinderOpen==='function'){window.__boisCamFinderOpen()}
   else{shot=true;shotDl=false}
  }
  if(cf&&cf.on){
   if(e.code==='Equal'||e.code==='NumpadAdd'||e.code==='KeyZ'){e.preventDefault();window.__boisCamFinderZoom?.(1)}
   else if(e.code==='Minus'||e.code==='NumpadSubtract'){e.preventDefault();window.__boisCamFinderZoom?.(-1)}
  }
  if(e.code==='KeyC'&&S.on&&typeof CAR!=='undefined'&&CAR.on){e.preventDefault();typeof toggleCarCamMode==='function'&&toggleCarCamMode();return;}
  if(e.code==='KeyC'&&S.on&&!(typeof CAR!=='undefined'&&CAR.on)&&!S.fly&&!S.sw&&!S.ladder&&!window.__boisTowerLiftActive?.()&&!window.__boisSitting&&!(typeof PR!=='undefined'&&PR.on)&&!window.__boisGuideOverlayOpen){
   e.preventDefault();
   if(S.crouch){
    if(typeof blocked==='function'&&blocked(S.x,S.y,S.z,false)){showMsg('No hay altura suficiente para levantarte');return;}
    S.crouch=false;
   }else{
    S.crouch=true;
   }
   return;
  }
  if(e.code==='KeyR'&&S.on&&CAR.on){setRadio();e.preventDefault();}
  if(e.code==='KeyN'){AU.on=!AU.on;if(!AU.on&&typeof carSoundMute==='function')carSoundMute();window.__saveBoisCfg?.();showMsg(AU.on?'Sonido activado':'Sonido silenciado')}
 }};
addEventListener('keydown',__piKeydown);
const __piKeyup=e=>{keys[e.code==='ShiftRight'?'ShiftLeft':e.code]=0};
const __piBlur=()=>{for(const k in keys)keys[k]=0;jumpQ=false;jv.x=jv.y=0};
const __piVis=()=>{if(document.hidden){for(const k in keys)keys[k]=0;jumpQ=false;jv.x=jv.y=0}};
const __piMousemove=e=>{if(document.pointerLockElement&&S.on){const dx=-e.movementX*SENS*cam.fov/72,dy=-(BOIS_OPT.invY?-1:1)*e.movementY*SENS*cam.fov/72;if(typeof CAR!=='undefined'&&CAR.on&&typeof carLookDelta==='function'){carLookDelta(dx,dy)}else{S.yaw+=dx;S.pitch=Math.max(-1.5,Math.min(1.5,S.pitch+dy))}}};
const __piMousedown=e=>{const cf=window.__boisCamFinder;if(!cf||!cf.on||!S.on||window.__boisGuideOverlayOpen)return;if(e.button===0&&document.pointerLockElement){e.preventDefault();shot=true;shotDl=e.shiftKey}else if(e.button===2){e.preventDefault();window.__boisCamFinderClose?.()}};
const __piContext=e=>{if(window.__boisCamFinder&&window.__boisCamFinder.on&&S.on&&!window.__boisGuideOverlayOpen)e.preventDefault()};
const __piWheel=e=>{if(window.__boisCamFinder&&window.__boisCamFinder.on&&S.on&&!window.__boisGuideOverlayOpen){window.__boisCamFinderZoom?.(e.deltaY<0?1:-1)}};
const __piPtrLock=()=>{if(window.__boisGuideIgnoreNextUnlock&&!document.pointerLockElement){window.__boisGuideIgnoreNextUnlock=false;return}if(!touch&&S.on&&!document.pointerLockElement&&!window.__boisGuideOverlayOpen){window.__boisCamFinderClose?.();for(const k in keys)keys[k]=0;jumpQ=false;S.on=false;$('go').textContent='Continuar paseo';$('go').disabled=false;$('ov').style.display='flex'}};
const __piCanvasClick=()=>{if(S.on&&!touch&&!document.pointerLockElement&&!window.__boisGuideOverlayOpen)$('c').requestPointerLock?.()};
addEventListener('keyup',__piKeyup);addEventListener('blur',__piBlur);document.addEventListener('visibilitychange',__piVis);
document.addEventListener('mousemove',__piMousemove);
document.addEventListener('mousedown',__piMousedown);
document.addEventListener('contextmenu',__piContext);
document.addEventListener('wheel',__piWheel,{passive:true});
document.addEventListener('pointerlockchange',__piPtrLock);
$('go').onclick=beginFromMenu;$('c')?.addEventListener('click',__piCanvasClick);
let __piTouchCleanups=[];
if(touch){$('tb').style.display='flex';$('bj').onclick=()=>jumpQ=true;$('be').onclick=()=>{for(const t of['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(t,{code:'KeyE',key:'e',bubbles:true}))};
 const handbrakeButton=$('bh');
 if(handbrakeButton){
  const releaseHandbrake=()=>{keys.Space=0;handbrakeButton.classList.remove('held');};
  const onHbDown=e=>{if(!CAR.on)return;e.preventDefault();keys.Space=1;handbrakeButton.classList.add('held');try{handbrakeButton.setPointerCapture(e.pointerId)}catch(_){typeof __bw==='function'&&__bw('11-player-input#3',_)}};
  const onHbUp=e=>{e.preventDefault?.();releaseHandbrake()};
  const onHbVis=()=>{if(document.hidden)releaseHandbrake()};
  handbrakeButton.addEventListener('pointerdown',onHbDown);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>handbrakeButton.addEventListener(type,onHbUp));
  addEventListener('blur',releaseHandbrake);
  document.addEventListener('visibilitychange',onHbVis);
  typeof __piTouchCleanups!=='undefined'&&__piTouchCleanups.push(()=>{
   handbrakeButton.removeEventListener('pointerdown',onHbDown);
   ['pointerup','pointercancel','lostpointercapture'].forEach(type=>handbrakeButton.removeEventListener(type,onHbUp));
   removeEventListener('blur',releaseHandbrake);
   document.removeEventListener('visibilitychange',onHbVis);
  });
 }
 // v122: atajos de teclado accesibles en pantallas táctiles (foto, diario, mapa, álbum, sentarse, radio).
 document.querySelectorAll('#tb [data-k]').forEach(b=>b.onclick=()=>{const code=b.dataset.k;for(const t of['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(t,{code,key:code.slice(3).toLowerCase(),bubbles:true}))});
 let ls=null,rs=null;const st=$('st'),kn=st.firstElementChild;
 const onTouchStart=e=>{for(const t of e.changedTouches){if(!S.on||t.target.closest('#tb'))continue;if(t.clientX<innerWidth/2&&!ls){ls={id:t.identifier,x:t.clientX,y:t.clientY};st.style.display='block';st.style.left=t.clientX+'px';st.style.top=t.clientY+'px'}else if(t.clientX>=innerWidth/2&&!rs)rs={id:t.identifier,x:t.clientX,y:t.clientY}}};
 const onTouchMove=e=>{if(!S.on){ls=null;rs=null;jv.x=jv.y=0;st.style.display='none';kn.style.transform='';return}for(const t of e.changedTouches){if(ls&&t.identifier===ls.id){let dx=t.clientX-ls.x,dy=t.clientY-ls.y;const l=Math.hypot(dx,dy),m=48;if(l>m){dx*=m/l;dy*=m/l}jv.x=dx/m;jv.y=dy/m;kn.style.transform=`translate(${dx}px,${dy}px)`}
  else if(rs&&t.identifier===rs.id){const dx=-(t.clientX-rs.x)*.005,dy=-(t.clientY-rs.y)*.005;if(typeof CAR!=='undefined'&&CAR.on&&typeof carLookDelta==='function'){carLookDelta(dx,dy)}else{S.yaw+=dx;S.pitch=Math.max(-1.5,Math.min(1.5,S.pitch+dy))}rs.x=t.clientX;rs.y=t.clientY}}};
 const releaseTouches=e=>{for(const t of e.changedTouches){if(ls&&t.identifier===ls.id){ls=null;jv.x=jv.y=0;st.style.display='none';kn.style.transform=''}if(rs&&t.identifier===rs.id)rs=null}};
 document.addEventListener('touchstart',onTouchStart,{passive:true});
 document.addEventListener('touchmove',onTouchMove,{passive:true});
 document.addEventListener('touchend',releaseTouches,{passive:true});document.addEventListener('touchcancel',releaseTouches,{passive:true});
 __piTouchCleanups.push(()=>{
  document.removeEventListener('touchstart',onTouchStart,{passive:true});
  document.removeEventListener('touchmove',onTouchMove,{passive:true});
  document.removeEventListener('touchend',releaseTouches,{passive:true});
  document.removeEventListener('touchcancel',releaseTouches,{passive:true});
 });
}
function resize(){R.setPixelRatio(dpr);R.setSize(innerWidth,innerHeight,false);idleRendered=false;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();window.BOIS_DOF?.resize?.();window.BOIS_FX?.resize?.()}
let __rz=0;
const __piResize=()=>{if(__rz)return;__rz=requestAnimationFrame(()=>{__rz=0;resize();window.__boisRequestFrame?.()})};
addEventListener('resize',__piResize);
resize();
window.__boisPlayerInputDispose=function(){
 if(__rz&&typeof cancelAnimationFrame==='function'){cancelAnimationFrame(__rz);__rz=0}
 __piBlur();
 try{
  if(typeof removeEventListener==='function'){
   removeEventListener('keydown',__piKeydown);removeEventListener('keyup',__piKeyup);
   removeEventListener('blur',__piBlur);removeEventListener('resize',__piResize);
  }
  document.removeEventListener?.('visibilitychange',__piVis);
  document.removeEventListener?.('mousemove',__piMousemove);
  document.removeEventListener?.('mousedown',__piMousedown);
  document.removeEventListener?.('contextmenu',__piContext);
  document.removeEventListener?.('wheel',__piWheel,{passive:true});
  document.removeEventListener?.('pointerlockchange',__piPtrLock);
  $('c')?.removeEventListener?.('click',__piCanvasClick);
  for(const fn of __piTouchCleanups)try{fn()}catch(_){}
  __piTouchCleanups.length=0;
 }catch(_){}
 msgBox.remove?.();
};
if(typeof window!=='undefined'&&typeof window.__boisRegisterDisposable==='function')window.__boisRegisterDisposable(window.__boisPlayerInputDispose);
