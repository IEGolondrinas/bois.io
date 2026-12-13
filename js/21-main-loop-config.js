/* BOIS.IO · 21-main-loop-config.js — Bucle principal frame(), persistencia de configuración */
window.__boisMainLoopUnified=true;
const PERF={frame:0,forest:0,life:0,sound:0,win:0,water:0,sky:0,sun:0,shadow:0,cull:0,carNearby:0,aux400:0,worldPaused:false};
let __wlWarned=false;function worldLife(tt){try{if(globalThis.BOIS_LIFE&&PC)BOIS_LIFE(PC,tt)}catch(e){if(!__wlWarned){__wlWarned=true;console.warn('worldLife:',e)}}}
const __srErr={};const __srT={};function __safeRun(k,fn){if((__srErr[k]|0)>=3){if(performance.now()-(__srT[k]||0)<20000)return;__srErr[k]=1}try{fn()}catch(e){__srT[k]=performance.now();__srErr[k]=(__srErr[k]|0)+1;console.warn(k+':',e);if(__srErr[k]>=3)console.warn(k+': desactivado tras 3 errores')}}
let __waterShader=null, __lastSunQ=0, __lastSunQx=1e9, __lastSunQy=1e9, __lastSunQz=1e9, __lastSunDx=1e9, __lastSunDy=1e9, __lastSunDz=1e9, __lastShX=1e9, __lastShY=1e9, __lastShZ=1e9, __lastShYaw=1e9, __lastShPitch=1e9, __lastShSun=0;
function perfStep(dt){
  PERF.frame++;PERF.forest+=dt;PERF.life+=dt;PERF.sound+=dt;PERF.water+=dt;PERF.sky+=dt;PERF.sun+=dt;PERF.shadow+=dt;PERF.cull+=dt;PERF.carNearby+=dt;PERF.aux400+=dt;PERF.win++;
  return PERF;
}
let __boisCrouchT=0,__bcrBtn=undefined,__lastBcrHeld=null,__lastCullX=1e9,__lastCullY=1e9,__lastCullZ=1e9,__lastCullYaw=1e9,__lastCullPitch=1e9;
const __boisFrameScheduler=window.BOIS_FRAME_SCHEDULER.create({
  getContext:()=>typeof R!=='undefined'&&R&&typeof R.getContext==='function'?R.getContext():null,
  isStopped:()=>!!window.__boisStopFrameLoop,
  isSoftwareGl:()=>!!window.__boisIsSoftwareGl,
  requestAnimationFrame:cb=>requestAnimationFrame(cb),cancelAnimationFrame:id=>cancelAnimationFrame(id),
  setTimeout:(cb,ms)=>setTimeout(cb,ms),clearTimeout:id=>clearTimeout(id),now:()=>performance.now()
});
function __cancelFrameSchedule(){__boisFrameScheduler.cancel()}
function __scheduleFrame(didDraw,idle){__boisFrameScheduler.schedule(frame,didDraw,idle)}
window.__boisRequestFrame=()=>__boisFrameScheduler.request(frame);
const __boisFrameLifecycle=window.BOIS_FRAME_LIFECYCLE.create({
  getDocument:()=>document,getWindow:()=>window,
  isGuideOverlayOpen:()=>!!window.__boisGuideOverlayOpen,
  isPlaying:()=>!!S.on,
  isPoolrooms:()=>typeof PR!=='undefined'&&!!PR.on,
  isDriving:()=>typeof CAR!=='undefined'&&!!CAR.on
});
function frame(){
  __boisFrameScheduler.started();
  if(window.__boisStopFrameLoop){__cancelFrameSchedule();return}
  const rawDt=cl.getDelta(),dt=Math.min(rawDt,.05);
  window.BOIS_FX?.stepGrain?.(dt,!!S.on,false,false);
  if(document.hidden){PERF.life=0;PERF.forest=0;PERF.sky=0;typeof carSoundMute==='function'&&carSoundMute();for(const k in keys)keys[k]=0;jumpQ=false;jv.x=jv.y=0;window.BOIS_FX?.resetMotionHistory?.();__scheduleFrame(false,true);return}
  __boisFrameLifecycle.sync();
  if(window.__boisGuideOverlayOpen){PERF.life=0;PERF.forest=0;PERF.sky=0;typeof carSoundMute==='function'&&carSoundMute();window.__boisLoreTick?.();window.__boisStepTowerLift?.(0);window.__boisUpdateMinimap?.(performance.now());let drew=false;if(!PERF.worldPaused){window.__boisStepNightLights?.(0,performance.now()*.001);drawWorld();PERF.worldPaused=true;drew=true}__scheduleFrame(drew,true);return}
  PERF.worldPaused=false;
  // Si el jugador está en el menú/pausa, no gastar recursos del bucle.
  if(!S.on){
    PERF.life=0;PERF.forest=0;PERF.sky=0;
    typeof carSoundMute==='function'&&carSoundMute();
    window.__boisLoreTick?.();
    window.__boisStepTowerLift?.(0);
    window.BOIS_FX?.resetMotionHistory?.();
    window.__boisUpdateMinimap?.(performance.now());
    let drew=false;
    if(!idleRendered&&window.__boisHasStartedGame){window.__boisStepNightLights?.(0,performance.now()*.001);drawWorld();idleRendered=true;drew=true}
    __scheduleFrame(drew,true);
    return;
  }
  idleRendered=false;
  perfStep(dt);

  if(rawDt<=.14){fa+=rawDt;fc++}
  if(!window.__boisIsSoftwareGl&&fa>2){
    fps=fc/fa;const span=fa;fa=0;fc=0;
    window.__boisDprCooldown=Math.max(0,(window.__boisDprCooldown||0)-span);
    if(fps<46){__fpsLowTime+=span;__fpsHighTime=0}
    else if(fps>=58){__fpsHighTime+=span;__fpsLowTime=0}
    else{__fpsLowTime=Math.max(0,__fpsLowTime-span*.5);__fpsHighTime=Math.max(0,__fpsHighTime-span*.5)}
    if(window.__boisDprCooldown<=0){
      if(__fpsLowTime>=6&&dpr>.7){dpr=Math.max(.7,Math.round((dpr-.10)*100)/100);__fpsLowTime=0;window.__boisDprCooldown=20;resize()}
      else if(__fpsHighTime>=18&&dpr<dprMax){dpr=Math.min(dprMax,Math.round((dpr+.10)*100)/100);__fpsHighTime=0;window.__boisDprCooldown=20;resize()}
    }
  }

  // ---------- Controles del jugador y vehículo (solo activos fuera de cinemáticas) ----------
  if(S.on&&!AP.lock&&!PR.on&&CAR.on){S.ladder=null;S.crouch=false;carStep(dt);}
  if(S.on&&PERF.carNearby>=.10){PERF.carNearby=0;if(!CAR.on)checkCarNearby();window.__boisLoreTick?.();}
  if(S.on)carUiFrame(dt);
  if(typeof window!=='undefined'&&!window.__boisLadderApiReady){
    window.__boisLadderApiReady=true;
    let __ladderCd=0,__lastNearLadder=null;
    const __getLadders=()=>typeof LADDERS!=='undefined'?LADDERS:((typeof window!=='undefined'&&window.__boisLadders)||[]);
    const __findLadder=()=>{
      const list=__getLadders();if(!list||!list.length)return null;
      let best=null,bestScore=1e9;
      for(const lad of list){
        const dx=S.x-lad.x,dz=S.z-lad.z;
        const outDot=dx*lad.nx+dz*lad.nz;
        const lat=Math.abs(dx*(-lad.nz)+dz*lad.nx);
        if(outDot>-.20&&outDot<1.35&&lat<lad.halfW+.58&&S.y>=lad.yBot-.8&&S.y<=lad.topY-.12){
          const sc=Math.abs(outDot-.55)+lat;
          if(sc<bestScore){bestScore=sc;best={lad,side:'outside',outDot,lat}}
        }else if(outDot<=.35&&outDot>-1.85&&lat<lad.halfW+.85&&S.y>=lad.deckY-.45&&S.y<=lad.topY+.65){
          const sc=Math.abs(outDot+.7)+lat+.5;
          if(sc<bestScore){bestScore=sc;best={lad,side:'top',outDot,lat}}
        }
      }
      return best;
    };
    window.__boisLadderInteract=()=>{
      if(S.ladder){
        if(S.ladder.stepTo)return true;
        S.ladder=null;__ladderCd=.40;S.vy=0;return true;
      }
      const near=__findLadder();if(!near)return false;
      const lad=near.lad;
      S.vy=0;S.sw=false;
      if(near.side==='outside'){
        S.ladder={lad,rungAcc:0,stepTo:null};
        typeof showMsg==='function'&&showMsg('Subiendo escalera · W sube · S baja · E soltar');
      }else{
        S.ladder={lad,rungAcc:0,stepTo:{sx:S.x,sy:S.y,sz:S.z,tx:lad.climbX,ty:lad.topY-.35,tz:lad.climbZ,peakY:lad.topY,t:0,dur:.24,dir:-1}};
        typeof showMsg==='function'&&showMsg('Bajando escalera · S baja · W sube · E soltar');
      }
      return true;
    };
    window.__boisStepLadder=(dt,fx,sx,sn,cs)=>{
      __ladderCd=Math.max(0,__ladderCd-dt);
      if(S.fly||S.sw||window.__boisSitting||AP.lock||PR.on||CAR.on){S.ladder=null;return false}
      const near=!S.ladder?__findLadder():null;
      if(!S.ladder){
        if(near&&__ladderCd<=0){
          const key=near.lad.x.toFixed(1)+','+near.lad.z.toFixed(1)+':'+near.side;
          if(key!==__lastNearLadder){
            __lastNearLadder=key;
            typeof showMsg==='function'&&showMsg(near.side==='outside'?'Escalera · W / Espacio sube · S baja':'Escalera · pulsa E para bajar');
          }
          const lad=near.lad,fwdX=-sn,fwdZ=-cs;
          if(near.side==='outside'){
            const faceIn=-(fwdX*lad.nx+fwdZ*lad.nz);
            if((fx>.25&&faceIn>.25)||(jumpQ&&faceIn>.05&&near.outDot<1.1)){
              S.ladder={lad,rungAcc:0,stepTo:null};S.vy=0;jumpQ=false;
            }
          }else{
            const faceOut=fwdX*lad.nx+fwdZ*lad.nz;
            if(fx>.25&&faceOut>.35&&S.pitch<-.38){
              S.ladder={lad,rungAcc:0,stepTo:{sx:S.x,sy:S.y,sz:S.z,tx:lad.climbX,ty:lad.topY-.35,tz:lad.climbZ,peakY:lad.topY,t:0,dur:.24,dir:-1}};
              S.vy=0;jumpQ=false;
            }
          }
        }else if(!near){
          __lastNearLadder=null;
        }
      }
      if(!S.ladder)return false;
      const st=S.ladder.stepTo,lad=S.ladder.lad;
      if(st){
        st.t=Math.min(1,st.t+dt/st.dur);
        const u=st.t*st.t*(3-2*st.t);
        S.x=st.sx+(st.tx-st.sx)*u;
        S.z=st.sz+(st.tz-st.sz)*u;
        if(st.dir>0){
          S.y=u<.55?(st.sy+Math.sin(u*Math.PI)*.06):(st.sy+(st.ty-st.sy)*((u-.55)/.45));
        }else{
          S.y=u<.45?(st.sy+(st.peakY-st.sy)*(u/.45)):(st.peakY+(st.ty-st.peakY)*((u-.45)/.55));
        }
        S.vy=0;
        if(st.t>=1){
          S.x=st.tx;S.y=st.ty;S.z=st.tz;S.vy=0;
          if(st.dir>0){S.ladder=null;__ladderCd=.45;__lastNearLadder=null}
          else{S.ladder.stepTo=null}
        }
        jumpQ=false;
        return true;
      }
      const k=Math.min(1,dt*14),nxPos=S.x+(lad.climbX-S.x)*k,nzPos=S.z+(lad.climbZ-S.z)*k;
      if(!blocked(nxPos,S.y,nzPos)){S.x=nxPos;S.z=nzPos}
      let climb=Math.abs(fx)>.12?fx:0;
      if(keys.Space&&!keys.KeyS&&!keys.ArrowDown)climb=Math.max(climb,1);
      if(keys.KeyC)climb=Math.min(climb,-1);
      if(jumpQ&&(keys.KeyS||keys.ArrowDown)){
        S.ladder=null;__ladderCd=.45;S.vy=3.2;jumpQ=false;return false;
      }
      if(Math.abs(sx)>.65&&S.y<=lad.yBot+.45){
        const tx=S.x+cs*sx*.35,tz=S.z-sn*sx*.35;
        if(!blocked(tx,S.y,tz)){S.x=tx;S.z=tz;S.ladder=null;__ladderCd=.35;jumpQ=false;return false}
      }
      const py0=S.y,sp=keys.ShiftLeft?5.6:3.6;
      S.y+=climb*sp*dt;S.vy=0;
      S.ladder.rungAcc+=Math.abs(S.y-py0);
      if(S.ladder.rungAcc>=.42){
        S.ladder.rungAcc=0;
        if(typeof auHit==='function')auHit(lad.wood?460+Math.random()*90:920+Math.random()*140,.06,.05);
      }
      if(climb>0&&S.y>=lad.topY){
        S.y=lad.topY;
        S.ladder.stepTo={sx:S.x,sy:S.y,sz:S.z,tx:lad.landX,ty:lad.deckY,tz:lad.landZ,peakY:lad.topY,t:0,dur:.24,dir:1};
      }else if(climb<0){
        const g=ground(S.x,S.z,S.y);
        if(S.y<=g+.06){S.y=g;S.vy=0;S.ladder=null;__ladderCd=.35}
      }else if(S.y<lad.yBot){
        const g=ground(S.x,S.z,S.y);
        if(S.y<=g){S.y=g;S.vy=0;S.ladder=null;__ladderCd=.35}
      }
      jumpQ=false;
      return true;
    };
  }
  if(S.on&&!AP.lock&&!PR.on&&!CAR.on){
    const px0=S.x,pz0=S.z,sw0=S.sw;
    let fx=window.__boisSitting?0:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-jv.y,
        sx=window.__boisSitting?0:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+jv.x;
    const ln=Math.hypot(fx,sx);if(ln>1){fx/=ln;sx/=ln}
    if(S.crouch&&keys.ShiftLeft&&!S.fly&&!S.sw&&!S.ladder&&!blocked(S.x,S.y,S.z,false))S.crouch=false;
    const sp=S.fly?(keys.ShiftLeft?90:30):(S.sw?(keys.ShiftLeft||ln>.95&&touch?4.5:2.8):(S.crouch?2.8:(keys.ShiftLeft||ln>.95&&touch?9:5)));
    const sn=Math.sin(S.yaw),cs=Math.cos(S.yaw);
    const vx=(-sn*fx+cs*sx)*sp*dt,vz=(-cs*fx-sn*sx)*sp*dt;
    if(S.fly){
      S.ladder=null;S.sw=false;S.crouch=false;S.x+=vx;S.z+=vz;S.y+=((keys.Space?1:0)-(keys.KeyC?1:0))*sp*.6*dt;
      if(touch&&fx>0)S.y+=Math.sin(S.pitch)*sp*dt*fx;
      S.y=Math.max(S.y,hAt(S.x,S.z)+.5);
    }else if(window.__boisStepTowerLift&&window.__boisStepTowerLift(dt)){
      S.crouch=false;
      // Ascensor armónico de las torres gemelas: desplazamiento vertical guiado.
    }else if(window.__boisStepLadder&&window.__boisStepLadder(dt,fx,sx,sn,cs)){
      S.crouch=false;
      // Escalando escalera: gravedad y colisión horizontal normal pausadas hasta soltar o llegar arriba/abajo.
    }else{
      const ns=Math.min(4,Math.max(1,Math.ceil(Math.hypot(vx,vz)/.25))),ax_=vx/ns,az_=vz/ns;
      const canStep=(nx,nz)=>!blocked(nx,S.y,nz,S.crouch)||(typeof minColD2==='function'&&blocked(S.x,S.y,S.z,S.crouch)&&minColD2(nx,S.y,nz,S.crouch)>minColD2(S.x,S.y,S.z,S.crouch)+1e-7);
      for(let i=0;i<ns;i++){
        const ox=S.x,oz=S.z;
        if(canStep(S.x+ax_,S.z))S.x+=ax_;
        if(canStep(S.x,S.z+az_))S.z+=az_;
        if(S.x===ox&&S.z===oz&&(ax_||az_)){
          if(canStep(S.x+ax_,S.z+az_)){S.x+=ax_;S.z+=az_}
          else if(typeof colTrunkSlide==='function'){const sl=colTrunkSlide(S.x,S.y,S.z,ax_,az_,S.crouch);if(sl&&canStep(S.x+sl[0],S.z+sl[1])){S.x+=sl[0];S.z+=sl[1]}}
        }
      }
      const g=ground(S.x,S.z,S.y),dep=WL-g;
      if(S.sw?dep>.5:dep>1.3){
        if(!S.sw){S.sw=true;S.crouch=false;S.vy*=.3;showMsg('Nadando · Espacio sube · C baja')}
        let tv=((keys.Space?1:0)-(keys.KeyC?1:0))*2.4+Math.sin(S.pitch)*fx*sp;
        if(jumpQ)S.vy=Math.max(S.vy,3);
        if(Math.abs(tv)<.05)tv=(WL-1.55-S.y)*1.8;
        S.vy+=(tv-S.vy)*Math.min(1,dt*5);
        S.y=Math.min(Math.max(S.y+S.vy*dt,g+.05),WL-1.45);
      }else{
        S.sw=false;
        if(window.__boisSitting){S.vy=0}else{S.vy-=22*dt;if(jumpQ&&S.y<=g+.08){S.vy=7.2}S.y+=S.vy*dt}
        if(S.y<=g){S.y=g;S.vy=0}
        else if(S.vy<=0&&S.y-g<.35&&S.y-g>0){S.y-=Math.min(S.y-g,12*dt)}
      }
    }
    jumpQ=false;stepFx(px0,pz0,sw0);
    window.__boisStepPoolPortal?.(dt);
  }
  if(PR.on)PR.step(dt);
  const inSubZone=PR.on;
  if(inSubZone!==window.__boisLastInSubZone){
    window.__boisLastInSubZone=inSubZone;
    const shAllowed=!inSubZone&&!!QS[qi].sh&&!window.__boisIsSoftwareGl;
    if(typeof sun!=='undefined'&&sun&&sun.castShadow!==shAllowed){sun.castShadow=shAllowed}
    if(inSubZone){
      if(typeof gPool!=='undefined')for(const p of gPool)p.m.visible=false;
      if(typeof LIFE!=='undefined'&&LIFE)LIFE.g.visible=false;
      if(typeof arRB!=='undefined')arRB.visible=false;
      if(typeof arGP!=='undefined')arGP.visible=false;
      if(typeof arLights!=='undefined')for(const pl of arLights)pl.intensity=0;
      window.__boisStepNightLights?.(0,performance.now()*.001);
      window.__boisResetSunGlare?.();
      if(typeof rpFrame==='function')__safeRun('rpHide',()=>rpFrame(0,performance.now()*.001));
      if(typeof msFrame==='function')__safeRun('msHide',()=>msFrame(0,performance.now()*.001));
      if(typeof worldLife==='function')worldLife(performance.now()*.001);
      if(typeof worldPolishFrame==='function')__safeRun('worldPolish',()=>worldPolishFrame(0,performance.now()*.001));
    }else if(shAllowed){R.shadowMap.needsUpdate=true}
  }

  const now=performance.now(),tt=now*.001;
  if(S.on){
    const crouchGoal=S.crouch&&!S.fly&&!S.sw&&!S.ladder&&!CAR.on&&!window.__boisSitting&&!inSubZone?1:0;
    __boisCrouchT+=(crouchGoal-__boisCrouchT)*Math.min(1,dt*12);
    if(touch){const held=!!crouchGoal;if(__bcrBtn===undefined)__bcrBtn=$('bcr');if(__bcrBtn&&held!==__lastBcrHeld){__lastBcrHeld=held;__bcrBtn.classList.toggle('held',held)}}
    const eyeBase=window.__boisSitting?.96:(1.54-.58*__boisCrouchT);
    const eye=S.y+eyeBase+Math.sin(bobT)*bobA*(S.sw||window.__boisSitting||!BOIS_OPT.bob?0:(1-.45*__boisCrouchT))+(S.sw?Math.sin(tt*1.6)*.04:0);
    if(CAR.on){
      carCamera(dt);
      setUW(false);
    }else{
      cam.position.set(S.x,eye,S.z);
      setUW(inSubZone?false:(uw?eye<WL+.04:eye<WL-.06));
      cam.rotation.set(S.pitch,S.yaw,0,'YXZ');
    }
    camFx(dt);
  }else if(!inSubZone){
    setUW(uw?cam.position.y<WL+.04:cam.position.y<WL-.06);
  }

  // ---------- Entorno vivo continuo (se omiten sistemas exclusivos de la isla al entrar en Poolrooms) ----------
  const focusX=S.on?S.x:cam.position.x,focusY=S.on?S.y:cam.position.y,focusZ=S.on?S.z:cam.position.z;
  sky.position.copy(cam.position);
  if(!inSubZone){
    water.position.x=focusX;water.position.z=focusZ;
    if(!__waterShader&&waterMat.userData.waterShader)__waterShader=waterMat.userData.waterShader;
    if(__waterShader&&__waterShader.uniforms.uWaterTime)__waterShader.uniforms.uWaterTime.value=tt;
  }
  WX.upd(dt,tt);
  const skyTick=PERF.sky>=.030;
  if(PERF.water>=.033)PERF.water=0;
  if(skyTick){const sdt=Math.min(PERF.sky,.1);PERF.sky=0;if(!PR.on)skyFrame(sdt,tt);}
  if(PERF.forest>=.033){const ft=Math.min(PERF.forest,.1);PERF.forest=0;if(!inSubZone){updateForestMood(ft,tt);__safeRun('worldPolish',()=>worldPolishFrame(ft,tt))}}
  if(PERF.life>=.040){const lt=Math.min(PERF.life,.1);PERF.life=0;if(!inSubZone){lifeFrame(lt,tt);worldLife(tt)}}

  const d=sun.userData.d;
  if(!inSubZone&&d&&PERF.sun>=.033){
    PERF.sun=0;
    const qx=Math.round(focusX/2)*2,qy=Math.round(focusY/2)*2,qz=Math.round(focusZ/2)*2,
          dx=(d.x*50)|0,dy=(d.y*50)|0,dz=(d.z*50)|0;
    if(qx!==__lastSunQx||qy!==__lastSunQy||qz!==__lastSunQz||dx!==__lastSunDx||dy!==__lastSunDy||dz!==__lastSunDz){
      __lastSunQx=qx;__lastSunQy=qy;__lastSunQz=qz;__lastSunDx=dx;__lastSunDy=dy;__lastSunDz=dz;
      __lastSunQ++;
      sun.position.set(qx+d.x*150,qy+d.y*150,qz+d.z*150);
      sun.target.position.set(qx,qy,qz);
      sun.target.updateMatrixWorld();
    }
  }
  if(!inSubZone){
    __safeRun('fauna',()=>fauna(dt,tt));
    if(PC)__safeRun('art',()=>art(dt,tt));
    if(window.__boisParkLifeFrame)__safeRun('parkLife',()=>window.__boisParkLifeFrame(dt,tt));
    __safeRun('nightLights',()=>window.__boisStepNightLights?.(dt,tt));
    __safeRun('life2',()=>window.__life2&&window.__life2(dt,tt));
  }
  if(PERF.aux400>=.40){PERF.aux400=0;__safeRun('aux400',()=>{window.__boisCamFinderUpdate?.()})}
  if(S.on){
    if(typeof bgUpdate==='function')bgUpdate();
    window.__boisUpdateMinimap?.(now);
  }else{
    window.__boisCamFinderClose?.();
    if(typeof bgUpdate==='function')bgUpdate();
    window.__boisUpdateMinimap?.(now);
  }

  cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);FR.setFromProjectionMatrix(PM);
  if(!inSubZone){
    if(window.__boisTreeWind)window.__boisTreeWind.t.value=tt;
    try{grass(dt,tt)}catch(e){if(!window.__grWarned){window.__grWarned=1;console.warn('grass:',e)}}
    const cx=+(cam.position?.x||0),cy=+(cam.position?.y||0),cz=+(cam.position?.z||0),cyaw=+(cam.rotation?.y||0),cpitch=+(cam.rotation?.x||0);
    const camCullMoved=Math.abs(cx-__lastCullX)+Math.abs(cy-__lastCullY)+Math.abs(cz-__lastCullZ)>0.35||Math.abs(cyaw-__lastCullYaw)+Math.abs(cpitch-__lastCullPitch)>0.025;
    if(PERF.cull>=.050||camCullMoved){
      PERF.cull=0;__lastCullX=cx;__lastCullY=cy;__lastCullZ=cz;__lastCullYaw=cyaw;__lastCullPitch=cpitch;
      const perfReduced=dpr<dprMax;
      const tdExtra=perfReduced?-45:15;
      const tdLim=Math.max(165,QS[qi].td+tdExtra)**2;
      const shLim=R.shadowMap.enabled?(perfReduced?8100:12100):0;
      for(const c of treeChunks){const d2=c.s.center.distanceToSquared(cam.position);const vis=(FR.intersectsSphere(c.s)&&d2<tdLim)||(shLim>0&&d2<shLim);if(c.m.visible!==vis)c.m.visible=vis}
    }
  }
  const shTick=qi>=3?.55:qi>=2?.40:.28;
  const shBudgetBoost=dpr<dprMax?.35:0;
  if(!uw&&!inSubZone&&PERF.shadow>=shTick+shBudgetBoost){if(!R.shadowMap.enabled){PERF.shadow=0;}else{const shX=+(cam.position.x||0),shY=+(cam.position.y||0),shZ=+(cam.position.z||0),shYaw=+(cam.rotation.y||0),shPitch=+(cam.rotation.x||0),shSun=__lastSunQ,shMoved=CAR.on||(typeof TM!=='undefined'&&TM.mode===0)||(typeof trT!=='undefined'&&trT<1)||shSun!==__lastShSun||Math.abs(shX-__lastShX)+Math.abs(shY-__lastShY)+Math.abs(shZ-__lastShZ)>0.04||Math.abs(shYaw-__lastShYaw)+Math.abs(shPitch-__lastShPitch)>0.01;if(shMoved||PERF.shadow>=1.25){__lastShX=shX;__lastShY=shY;__lastShZ=shZ;__lastShYaw=shYaw;__lastShPitch=shPitch;__lastShSun=shSun;PERF.shadow=0;R.shadowMap.needsUpdate=true;}}}
  drawWorld();
  if(shot){
    shot=false;
    const dl=shotDl;shotDl=false;
    try{
      if(typeof window.__boisCapturePhoto==='function'){
        window.__boisCapturePhoto($('c'),dl);
      }else{
        camFlash();dl||showMsg('📷 Foto tomada');
        if(dl)$('c').toBlob(b=>{
          if(!b){showMsg('No se pudo guardar la foto');return}
          const url=URL.createObjectURL(b),a=document.createElement('a');
          a.href=url;a.download='bois-io-'+Date.now()+'.png';a.click();
          setTimeout(()=>URL.revokeObjectURL(url),4000);
          showMsg('📷 Foto guardada');
        });
      }
    }catch(e){console.warn(e)}
  }
  if(msgT>0){msgT-=dt;if(msgT<=0){msgBox.style.opacity='0';msgBox.style.transform='translate(-50%,8px)'}}
  if(PERF.sound>=.10){PERF.sound=0;auUpd();musTick();window.BOIS_SCORE?.tick?.()}
  __scheduleFrame(true,false);
}
// v107: restaurar realmente la configuración persistente y aplicar la calidad una sola vez.
try{
  const c=JSON.parse(localStorage.getItem('bois_cfg')||'{}');
  if(c.mu!==undefined)MU.on=!!c.mu;
  if(c.au!==undefined)AU.on=!!c.au;
  if(c.ms!==undefined&&window.BOIS_SCORE)window.BOIS_SCORE.on=!!c.ms;
  if(Number.isInteger(c.q)&&c.q>=0&&c.q<QS.length)qi=c.q;
  else if(window.__boisIsSoftwareGl)qi=0;
  if(Number.isFinite(c.s)&&c.s>0)SENS=c.s;
  if(Number.isFinite(c.v)&&c.v>=0&&c.v<=1)BOIS_OPT.vol=c.v;
  if(typeof c.hb==='boolean')BOIS_OPT.bob=c.hb;
  if(typeof c.iy==='boolean')BOIS_OPT.invY=c.iy;
  if(Number.isFinite(c.fg)&&c.fg>=0&&c.fg<=1)BOIS_OPT.grain=c.fg;
  if(Number.isFinite(c.mb)&&c.mb>=0&&c.mb<=1)BOIS_OPT.motionBlur=c.mb;
  if(Number.isFinite(c.bl)&&c.bl>=0&&c.bl<=1)BOIS_OPT.bloom=c.bl;
  if(Number.isFinite(c.ca)&&c.ca>=0&&c.ca<=1)BOIS_OPT.chromatic=c.ca;
  if(Number.isInteger(c.cf)&&c.cf>=0&&c.cf<=4)BOIS_OPT.colorFilter=c.cf;
  setQ(qi,0);
}catch(e){if(window.__boisIsSoftwareGl)qi=0;setQ(qi,0)}
if(typeof spawn==='function')spawn(0);
if(typeof setTod==='function')setTod(1);
if(typeof TM!=='undefined'){TM.mode=0;TM.timer=75}
if(typeof cam!=='undefined'&&cam&&typeof S!=='undefined'){cam.position.set(S.x,S.y+1.54,S.z);cam.rotation.set(0,S.yaw,0,'YXZ');cam.updateMatrixWorld()}
let __cfgLast='';
const saveBoisCfg=()=>{
  try{
    const j=JSON.stringify({mu:MU.on,au:AU.on,ms:window.BOIS_SCORE?!!window.BOIS_SCORE.on:true,q:qi,s:SENS,v:BOIS_OPT.vol,hb:BOIS_OPT.bob,iy:BOIS_OPT.invY,fg:BOIS_OPT.grain,mb:BOIS_OPT.motionBlur,bl:BOIS_OPT.bloom,ca:BOIS_OPT.chromatic,cf:BOIS_OPT.colorFilter});
    if(j===__cfgLast)return;__cfgLast=j;localStorage.setItem('bois_cfg',j);
  }catch(e){typeof __bw==='function'&&__bw('21-main-loop-config#1',e)}
};
window.__saveBoisCfg=saveBoisCfg;
setInterval(()=>{if(!document.hidden)saveBoisCfg()},5000);
addEventListener('keydown',e=>{if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(e.repeat||!S.on||window.__boisGuideOverlayOpen)return;if(e.code==='BracketLeft'||e.code==='BracketRight'){SENS=Math.max(.0008,Math.min(.006,SENS*(e.code==='BracketRight'?1.2:1/1.2)));window.__saveBoisCfg?.();showMsg('Sensibilidad: '+Math.round(SENS/.0022*100)+'%')}});
document.addEventListener('visibilitychange',()=>{const C=AU.ctx;if(C)document.hidden?C.suspend():C.resume();if(!document.hidden)window.__boisRequestFrame?.()});
